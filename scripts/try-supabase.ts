import { createClient } from "@supabase/supabase-js";

const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_SECRET_KEY;

if (!url || !key) {
  console.log("Missing SUPABASE_URL or SUPABASE_SECRET_KEY.");
  console.log("Check .env.local and run with: npx tsx --env-file=.env.local scripts/try-supabase.ts");
  process.exit(1);
}

const db = createClient(url, key, { auth: { persistSession: false } });

async function main() {
  const reportId = `test-${Date.now()}`;

  const r = await db.from("reports").insert({ id: reportId, input: { test: true }, result: { test: true } });
  console.log(r.error ? `FAIL  insert report: ${r.error.message}` : "OK    inserted a test report");
  if (r.error) return;

  const l = await db
    .from("leads")
    .insert({ email: "test@example.com", kind: "contact", report_id: reportId });
  console.log(l.error ? `FAIL  insert lead: ${l.error.message}` : "OK    inserted a test lead");

  const back = await db.from("leads").select("email, kind, report_id").eq("report_id", reportId);
  console.log(back.error ? `FAIL  read back: ${back.error.message}` : `OK    read it back: ${JSON.stringify(back.data)}`);

  // Clean up so the test leaves nothing behind.
  await db.from("leads").delete().eq("report_id", reportId);
  const del = await db.from("reports").delete().eq("id", reportId);
  console.log(del.error ? `FAIL  clean up: ${del.error.message}` : "OK    cleaned up the test rows");
}

main().catch((e) => {
  console.log("FAIL ", e instanceof Error ? e.message : e);
  process.exit(1);
});
