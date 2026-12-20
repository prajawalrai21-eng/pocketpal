import { getDb } from "../../../lib/db";
import { leadSchema } from "../../../lib/leadSchema";
import { sendReportEmail } from "../../../lib/email";
import { optimizeWorkload } from "../../../lib/optimize";
import { saveReport } from "../../../lib/reports";
import { workloadSchema } from "../../../lib/schema";
import { checkEmailLimitsShared, checkLeadLimitShared } from "../../../lib/sharedLimits";

// Saves a lead and the report it came from. Runs on the server only.
export async function POST(req: Request) {
  let body: { lead?: unknown; lines?: unknown };
  try {
    body = (await req.json()) as { lead?: unknown; lines?: unknown };
  } catch {
    return Response.json({ error: "That request could not be read." }, { status: 400 });
  }

  const lead = leadSchema.safeParse(body.lead);
  if (!lead.success) {
    return Response.json({ error: lead.error.issues[0]?.message ?? "Please check your details." }, { status: 400 });
  }

  // Bots fill the hidden field. Pretend it worked and save nothing.
  if (lead.data.website && lead.data.website.length > 0) {
    return Response.json({ ok: true });
  }

  // Never trust a report sent by the browser. Check the workload and recalculate it here.
  const workload = workloadSchema.safeParse({ lines: body.lines });
  if (!workload.success) {
    return Response.json({ error: "The workload details were not valid." }, { status: 400 });
  }

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const limit = await checkLeadLimitShared(ip);
  if (!limit.ok) {
    return Response.json({ error: limit.reason }, { status: 429 });
  }

  try {
    const db = getDb();
    const report = optimizeWorkload(workload.data.lines);
    const reportId = await saveReport(db, workload.data.lines, report);

    const { error } = await db.from("leads").insert({
      email: lead.data.email,
      company: lead.data.company || null,
      role: lead.data.role || null,
      spend_band: lead.data.spendBand ?? null,
      kind: lead.data.kind,
      report_id: reportId,
    });
    if (error) throw new Error(error.message);

    // The lead is already safe in the database. Sending the email is a bonus: if it
    // fails or is limited, we still report success for the signup itself.
    let emailStatus: "sent" | "limited" | "failed" = "limited";
    if ((await checkEmailLimitsShared(lead.data.email)).ok) {
      const siteUrl = process.env.SITE_URL ?? new URL(req.url).origin;
      const result = await sendReportEmail({
        to: lead.data.email,
        kind: lead.data.kind,
        reportUrl: `${siteUrl}/r/${reportId}`,
        report,
      });
      emailStatus = result.sent ? "sent" : "failed";
      if (!result.sent) console.error("email not sent:", result.reason);
    } else {
      console.log("email skipped: daily email limit for this address or for the site");
    }

    return Response.json({ ok: true, reportId, emailStatus });
  } catch (err) {
    console.error("lead save failed:", err instanceof Error ? err.message : err);
    return Response.json({ error: "Sorry, we could not save that. Please try again." }, { status: 500 });
  }
}