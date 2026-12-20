import { buildEmail, sendReportEmail } from "../lib/email";
import { optimizeWorkload } from "../lib/optimize";
import { checkEmailLimits, resetLimits } from "../lib/limits";

const report = optimizeWorkload([
  { modelId: "anthropic-claude-sonnet-5.5", requestsPerMonth: 40000, avgInputTokens: 3000, avgOutputTokens: 400, taskType: "chat", qualityNeed: "good_enough", repeatedPrefixShare: 0.6, batchableShare: 0 },
]);

const mail = buildEmail("contact", "http://localhost:3000/r/abc123abc123", report);
console.log("SUBJECT:", mail.subject);
console.log(mail.text);

async function main() {
  process.env.RESEND_API_KEY = "fake-key-for-test";
  let sentBody = "";
  const ok = await sendReportEmail(
    { to: "a@b.co", kind: "contact", reportUrl: "http://x/r/1", report },
    (async (_url: unknown, init: RequestInit) => { sentBody = String(init.body); return new Response("{}", { status: 200 }); }) as unknown as typeof fetch
  );
  console.log("\nsuccess case:", ok, "| sent to:", JSON.parse(sentBody).to);

  const blocked = await sendReportEmail(
    { to: "a@b.co", kind: "contact", reportUrl: "http://x/r/1", report },
    (async () => new Response('{"message":"You can only send testing emails to your own email address"}', { status: 403 })) as unknown as typeof fetch
  );
  console.log("provider refuses:", blocked);

  delete process.env.RESEND_API_KEY;
  console.log("no key:", await sendReportEmail({ to: "a@b.co", kind: "contact", reportUrl: "x", report }));

  resetLimits();
  const results = [1, 2, 3].map(() => checkEmailLimits("Same@Person.com").ok);
  console.log("same address 3 times:", results.join(", "), "| another address:", checkEmailLimits("other@x.com").ok);
}
main();