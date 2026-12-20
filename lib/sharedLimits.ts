// Shared rate limits, stored in Upstash Redis (free), so the counts are the same on
// every server Vercel starts. If the Upstash keys are missing or Upstash is down, each
// function falls back to the in-memory version in ./limits, so the app never breaks.
//
// Counting method: one counter per visitor per time slot. Each request adds 1 to the
// counter, and Redis deletes the counter by itself when the slot is over.

import { createHash } from "node:crypto";
import {
  checkEmailLimits,
  checkLeadLimit,
  checkLimits,
  LEAD_WINDOW_MS,
  MAX_CALLS_PER_DAY,
  MAX_CALLS_PER_IP,
  MAX_EMAILS_PER_ADDRESS_PER_DAY,
  MAX_EMAILS_PER_DAY,
  MAX_LEADS_PER_IP,
  WINDOW_MS,
  type LimitResult,
} from "./limits";

let httpFetch: typeof fetch = (...args) => fetch(...args);
// For tests only: lets a test pretend to be Upstash.
export function setFetchForTests(f: typeof fetch) {
  httpFetch = f;
}

let warned = false;

// Adds 1 to a counter and returns the new value, or null if Upstash cannot be used.
async function bump(key: string, ttlSeconds: number): Promise<number | null> {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) {
    if (!warned) {
      warned = true;
      console.warn("Upstash keys not set: using in-memory limits (fine on your computer, not in production).");
    }
    return null;
  }
  try {
    const res = await httpFetch(`${url.replace(/\/$/, "")}/multi-exec`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify([
        ["INCR", key],
        ["EXPIRE", key, String(ttlSeconds), "NX"],
      ]),
    });
    if (!res.ok) throw new Error(`Upstash answered ${res.status}`);
    const data = (await res.json()) as Array<{ result?: number; error?: string }>;
    const count = data?.[0]?.result;
    if (typeof count !== "number") throw new Error(data?.[0]?.error ?? "unexpected answer");
    return count;
  } catch (err) {
    console.error("limits: Upstash unavailable, using memory:", err instanceof Error ? err.message : err);
    return null;
  }
}

const day = (now: number) => new Date(now).toISOString().slice(0, 10);
const slot = (now: number, ms: number) => Math.floor(now / ms);
const clean = (s: string) => s.slice(0, 64);

export async function checkLimitsShared(ip: string, now: number = Date.now()): Promise<LimitResult> {
  const perIp = await bump(`pp:ai:ip:${clean(ip)}:${slot(now, WINDOW_MS)}`, Math.ceil(WINDOW_MS / 1000));
  if (perIp === null) return checkLimits(ip, now);
  if (perIp > MAX_CALLS_PER_IP) {
    return { ok: false, reason: "Too many requests from you in a short time. Please wait a few minutes or use the form." };
  }
  const total = await bump(`pp:ai:day:${day(now)}`, 2 * 24 * 3600);
  if (total !== null && total > MAX_CALLS_PER_DAY) {
    return { ok: false, reason: "The AI helper has reached its daily limit. Please fill in the form by hand, or try again tomorrow." };
  }
  return { ok: true };
}

export async function checkLeadLimitShared(ip: string, now: number = Date.now()): Promise<LimitResult> {
  const n = await bump(`pp:lead:${clean(ip)}:${slot(now, LEAD_WINDOW_MS)}`, Math.ceil(LEAD_WINDOW_MS / 1000));
  if (n === null) return checkLeadLimit(ip, now);
  if (n > MAX_LEADS_PER_IP) return { ok: false, reason: "Too many submissions from you. Please try again later." };
  return { ok: true };
}

export async function checkEmailLimitsShared(address: string, now: number = Date.now()): Promise<LimitResult> {
  // The address is hashed so the email itself is never stored in Redis.
  const hash = createHash("sha256").update(address.trim().toLowerCase()).digest("hex").slice(0, 32);
  const perAddress = await bump(`pp:email:addr:${day(now)}:${hash}`, 2 * 24 * 3600);
  if (perAddress === null) return checkEmailLimits(address, now);
  if (perAddress > MAX_EMAILS_PER_ADDRESS_PER_DAY) {
    return { ok: false, reason: "That address has already received emails today." };
  }
  const total = await bump(`pp:email:day:${day(now)}`, 2 * 24 * 3600);
  if (total !== null && total > MAX_EMAILS_PER_DAY) return { ok: false, reason: "Daily email limit reached." };
  return { ok: true };
}