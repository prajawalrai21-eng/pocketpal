import { APP_NAME } from "./brand";
import type { Report } from "./optimize";

// Sends the confirmation email through Resend's HTTP API. Server only.
// Only numbers and our own wording go into the email, never text typed by the visitor,
// so nobody can use the form to put their own words into an email we send.

const DEFAULT_FROM = `${APP_NAME} <onboarding@resend.dev>`;

const money = (n: number) =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

export type SendResult = { sent: boolean; reason?: string };

export function buildEmail(kind: "contact" | "price_alert", reportUrl: string, report: Report) {
  const headline = `You could save about ${money(report.annualSavings)} a year (${money(
    report.currentTotal
  )} a month down to ${money(report.optimisedTotal)}).`;

  const followUp =
    kind === "contact"
      ? "Meterline has your details and will be in touch about turning these savings into a plan."
      : "We will email you when model prices change in a way that matters for your setup.";

  const subject = `Your ${APP_NAME} savings report`;
  const text = [
    headline,
    "",
    `Your report: ${reportUrl}`,
    "",
    followUp,
    "",
    "Estimates use list prices and the assumptions shown on the report.",
    "If you did not ask for this email, you can ignore it.",
  ].join("\n");

  const html = `<div style="font-family:Arial,sans-serif;max-width:560px;color:#111827">
<h1 style="font-size:20px">Your ${APP_NAME} savings report</h1>
<p>${headline}</p>
<p><a href="${reportUrl}">Open your report</a></p>
<p>${followUp}</p>
<p style="color:#4b5563;font-size:13px">Estimates use list prices and the assumptions shown on the report.<br>If you did not ask for this email, you can ignore it.</p>
</div>`;

  return { subject, text, html };
}

export async function sendReportEmail(
  args: { to: string; kind: "contact" | "price_alert"; reportUrl: string; report: Report },
  fetchImpl: typeof fetch = fetch
): Promise<SendResult> {
  const key = process.env.RESEND_API_KEY;
  if (!key) return { sent: false, reason: "RESEND_API_KEY is not set" };

  const { subject, text, html } = buildEmail(args.kind, args.reportUrl, args.report);
  try {
    const res = await fetchImpl("https://api.resend.com/emails", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
      body: JSON.stringify({
        from: process.env.EMAIL_FROM ?? DEFAULT_FROM,
        to: [args.to],
        subject,
        text,
        html,
      }),
    });
    if (!res.ok) {
      const body = (await res.text()).replace(/\s+/g, " ").slice(0, 200);
      return { sent: false, reason: `Resend returned ${res.status}: ${body}` };
    }
    return { sent: true };
  } catch (err) {
    return { sent: false, reason: err instanceof Error ? err.message : "network error" };
  }
}