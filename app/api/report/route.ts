import { getDb } from "../../../lib/db";
import { optimizeWorkload } from "../../../lib/optimize";
import { saveReport } from "../../../lib/reports";
import { workloadSchema } from "../../../lib/schema";
import { checkLeadLimitShared } from "../../../lib/sharedLimits";

// Creates a shareable report. The browser sends only the workload; the server checks it,
// recalculates the result itself and saves it. No personal data is involved.
export async function POST(req: Request) {
  let body: { lines?: unknown };
  try {
    body = (await req.json()) as { lines?: unknown };
  } catch {
    return Response.json({ error: "That request could not be read." }, { status: 400 });
  }

  const workload = workloadSchema.safeParse({ lines: body.lines });
  if (!workload.success) {
    return Response.json({ error: "The workload details were not valid." }, { status: 400 });
  }

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const limit = await checkLeadLimitShared(`report:${ip}`);
  if (!limit.ok) {
    return Response.json({ error: "Too many reports created. Please try again later." }, { status: 429 });
  }

  try {
    const lines = workload.data.lines;
    const id = await saveReport(getDb(), lines, optimizeWorkload(lines));
    return Response.json({ ok: true, reportId: id });
  } catch (err) {
    console.error("report save failed:", err instanceof Error ? err.message : err);
    return Response.json({ error: "Sorry, we could not create the link. Please try again." }, { status: 500 });
  }
}