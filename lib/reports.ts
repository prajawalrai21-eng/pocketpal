import { randomBytes } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { WorkloadLine } from "./cost";
import type { Report } from "./optimize";

// Short random id for the public URL. 9 random bytes is about 72 bits, so ids
// cannot be guessed.
export function newReportId(): string {
  return randomBytes(9).toString("base64url");
}

// Saves a workload and its calculated report. No personal data goes in here.
export async function saveReport(
  db: SupabaseClient,
  lines: WorkloadLine[],
  report: Report
): Promise<string> {
  const id = newReportId();
  const { error } = await db.from("reports").insert({ id, input: { lines }, result: report });
  if (error) throw new Error(`Could not save the report: ${error.message}`);
  return id;
}

// Public ids are exactly what newReportId() makes: 12 URL-safe characters.
export const REPORT_ID_PATTERN = /^[A-Za-z0-9_-]{12}$/;

// Loads a saved report for the public page. Returns null if it does not exist.
export async function getReport(db: SupabaseClient, id: string): Promise<Report | null> {
  if (!REPORT_ID_PATTERN.test(id)) return null;
  const { data, error } = await db.from("reports").select("result").eq("id", id).maybeSingle();
  if (error || !data) return null;
  return data.result as Report;
}
