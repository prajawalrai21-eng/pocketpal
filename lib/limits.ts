// Abuse protection for the AI intake endpoint.
//
// IMPORTANT: these counters live in the server's memory. That is fine on your own
// computer, but on Vercel each request may hit a different server instance, so the
// counts would not be shared. Before deploying we swap this file to Upstash Redis
// (free) with the same functions. The hard dollar cap does not depend on this file:
// the Gemini key stays on Google's free tier with no billing attached, so Google
// cannot charge anything.

export const MAX_INPUT_CHARS = 1500; // longest description we accept
export const MAX_CALLS_PER_IP = 5; // AI calls per visitor...
export const WINDOW_MS = 10 * 60 * 1000; // ...per 10 minutes
export const MAX_CALLS_PER_DAY = 300; // all visitors together, per UTC day

const perIp = new Map<string, number[]>();
let dayKey = "";
let dayCount = 0;

export type LimitResult = { ok: true } | { ok: false; reason: string };

export function checkLimits(ip: string, now: number = Date.now()): LimitResult {
  // Daily cap, shared by everyone.
  const today = new Date(now).toISOString().slice(0, 10);
  if (today !== dayKey) {
    dayKey = today;
    dayCount = 0;
  }
  if (dayCount >= MAX_CALLS_PER_DAY) {
    return { ok: false, reason: "The AI helper has reached its daily limit. Please fill in the form by hand, or try again tomorrow." };
  }

  // Per-visitor limit in a sliding window.
  const recent = (perIp.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= MAX_CALLS_PER_IP) {
    return { ok: false, reason: "Too many requests from you in a short time. Please wait a few minutes or use the form." };
  }

  recent.push(now);
  perIp.set(ip, recent);
  dayCount += 1;
  return { ok: true };
}

// Separate, stricter limit for the email form: 5 signups per visitor per hour.
export const MAX_LEADS_PER_IP = 5;
export const LEAD_WINDOW_MS = 60 * 60 * 1000;
const leadHits = new Map<string, number[]>();

export function checkLeadLimit(ip: string, now: number = Date.now()): LimitResult {
  const recent = (leadHits.get(ip) ?? []).filter((t) => now - t < LEAD_WINDOW_MS);
  if (recent.length >= MAX_LEADS_PER_IP) {
    return { ok: false, reason: "Too many submissions from you. Please try again later." };
  }
  recent.push(now);
  leadHits.set(ip, recent);
  return { ok: true };
}

// Email limits. A form that emails any address can be abused to annoy a stranger, so
// each address gets at most 2 emails a day, and all emails together are capped
// below Resend's free allowance of 100 a day.
export const MAX_EMAILS_PER_ADDRESS_PER_DAY = 2;
export const MAX_EMAILS_PER_DAY = 50;
const emailHits = new Map<string, number>();
let emailDay = "";
let emailCount = 0;

export function checkEmailLimits(address: string, now: number = Date.now()): LimitResult {
  const today = new Date(now).toISOString().slice(0, 10);
  if (today !== emailDay) {
    emailDay = today;
    emailCount = 0;
    emailHits.clear();
  }
  if (emailCount >= MAX_EMAILS_PER_DAY) {
    return { ok: false, reason: "Daily email limit reached." };
  }
  const key = address.toLowerCase();
  const used = emailHits.get(key) ?? 0;
  if (used >= MAX_EMAILS_PER_ADDRESS_PER_DAY) {
    return { ok: false, reason: "That address has already received emails today." };
  }
  emailHits.set(key, used + 1);
  emailCount += 1;
  return { ok: true };
}

// For tests only.
export function resetLimits() {
  emailHits.clear();
  emailDay = "";
  emailCount = 0;
  leadHits.clear();
  perIp.clear();
  dayKey = "";
  dayCount = 0;
}
