import { getDb } from "../../../lib/db";
import { renderOgImage, OG_SIZE } from "../../../lib/ogImage";
import { getReport } from "../../../lib/reports";

export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "Estimated savings on AI API costs";

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  let report = null;
  try {
    report = await getReport(getDb(), id);
  } catch {
    // If the database is unreachable we still return a generic card.
  }
  return renderOgImage(report);
}
