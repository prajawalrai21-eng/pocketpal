// Tests the shared limits against a pretend Upstash (no internet needed), then, if your
// real Upstash keys exist, against the real one.
import {
  checkEmailLimitsShared,
  checkLeadLimitShared,
  checkLimitsShared,
  setFetchForTests,
} from "../lib/sharedLimits";
import { resetLimits, MAX_CALLS_PER_IP } from "../lib/limits";

async function main() {
  const realUrl = process.env.UPSTASH_REDIS_REST_URL;
  const realToken = process.env.UPSTASH_REDIS_REST_TOKEN;

  // --- Part 1: pretend Upstash -------------------------------------------------
  const counters = new Map<string, number>();
  let sawAuth = "";
  setFetchForTests((async (_url: unknown, init?: RequestInit) => {
    sawAuth = String((init?.headers as Record<string, string>).Authorization);
    const cmds = JSON.parse(String(init?.body)) as string[][];
    const key = cmds[0][1];
    counters.set(key, (counters.get(key) ?? 0) + 1);
    return new Response(JSON.stringify([{ result: counters.get(key) }, { result: 1 }]), { status: 200 });
  }) as typeof fetch);
  process.env.UPSTASH_REDIS_REST_URL = "https://fake.example";
  process.env.UPSTASH_REDIS_REST_TOKEN = "fake-token";

  const ai = [];
  for (let i = 0; i < MAX_CALLS_PER_IP + 2; i++) ai.push((await checkLimitsShared("1.2.3.4")).ok);
  console.log("1. same visitor:", ai.join(", "));
  console.log("2. different visitor allowed:", (await checkLimitsShared("9.9.9.9")).ok);
  const em = [];
  for (let i = 0; i < 3; i++) em.push((await checkEmailLimitsShared("Same@Person.com")).ok);
  console.log("3. same email 3 times:", em.join(", "), "| other address:", (await checkEmailLimitsShared("o@x.com")).ok);
  console.log("4. email stored in plain text:", [...counters.keys()].some((k) => k.includes("person")));
  console.log("5. token sent as Bearer:", sawAuth === "Bearer fake-token");

  // --- Part 2: Upstash broken -> falls back to memory --------------------------
  setFetchForTests((async () => new Response("boom", { status: 500 })) as typeof fetch);
  resetLimits();
  const fb = [];
  for (let i = 0; i < MAX_CALLS_PER_IP + 1; i++) fb.push((await checkLimitsShared("7.7.7.7")).ok);
  console.log("6. Upstash down, memory fallback still limits:", fb.join(", "));

  // --- Part 3: no keys at all -> memory ----------------------------------------
  delete process.env.UPSTASH_REDIS_REST_URL;
  delete process.env.UPSTASH_REDIS_REST_TOKEN;
  resetLimits();
  console.log("7. no keys, lead limit works:", (await checkLeadLimitShared("8.8.8.8")).ok);

  // --- Part 4: the real Upstash, if keys exist ---------------------------------
  if (realUrl && realToken) {
    process.env.UPSTASH_REDIS_REST_URL = realUrl;
    process.env.UPSTASH_REDIS_REST_TOKEN = realToken;
    setFetchForTests((...a) => fetch(...a));
    const ip = `selftest-${Date.now()}`;
    const real = [];
    for (let i = 0; i < MAX_CALLS_PER_IP + 1; i++) real.push((await checkLimitsShared(ip)).ok);
    console.log("8. REAL Upstash:", real.join(", "));
  } else {
    console.log("8. REAL Upstash: skipped (keys not found in the environment)");
  }
}
main();