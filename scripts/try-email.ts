import { sendReportEmail } from "../lib/email";
import { optimizeWorkload } from "../lib/optimize";

const to = process.argv[2];
if (!to) {
  console.log("Usage: npx tsx --env-file=.env.local scripts/try-email.ts your-resend-signup-address@example.com");
  process.exit(1);
}

const key = process.env.RESEND_API_KEY;
console.log("RESEND_API_KEY found:        ", key ? "yes" : "NO");
console.log("Key starts with re_:         ", key ? String(key.startsWith("re_")) : "n/a");
console.log("SITE_URL:                    ", process.env.SITE_URL ?? "(not set)");
console.log("Sending to:                  ", to);

const report = optimizeWorkload([
  { modelId: "anthropic-claude-sonnet-5.5", requestsPerMonth: 40000, avgInputTokens: 3000, avgOutputTokens: 400, taskType: "chat", qualityNeed: "good_enough", repeatedPrefixShare: 0.6, batchableShare: 0 },
]);

async function main() {
  const result = await sendReportEmail({
    to: to as string,
    kind: "contact",
    reportUrl: `${process.env.SITE_URL ?? "http://localhost:3000"}/r/test-only-123`,
    report,
  });
  console.log("\nRESULT:", result.sent ? "SENT. Check your inbox and spam folder." : `NOT SENT. Reason: ${result.reason}`);
}
main();