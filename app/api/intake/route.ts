import { extractWorkload } from "../../../lib/intake";
import { MAX_INPUT_CHARS } from "../../../lib/limits";
import { checkLimitsShared } from "../../../lib/sharedLimits";

// Runs on the server only. The Gemini key is read here and never sent to the browser.
export async function POST(req: Request) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) {
    return Response.json({ error: "The AI helper is not set up. Please use the form." }, { status: 503 });
  }

  let text = "";
  try {
    const body = (await req.json()) as { text?: unknown };
    text = typeof body.text === "string" ? body.text.trim() : "";
  } catch {
    return Response.json({ error: "That request could not be read." }, { status: 400 });
  }

  if (text.length === 0) {
    return Response.json({ error: "Please describe how you use AI models." }, { status: 400 });
  }
  if (text.length > MAX_INPUT_CHARS) {
    return Response.json(
      { error: `Please keep it under ${MAX_INPUT_CHARS} characters.` },
      { status: 413 }
    );
  }

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const limit = await checkLimitsShared(ip);
  if (!limit.ok) {
    return Response.json({ error: limit.reason }, { status: 429 });
  }

  try {
    const lines = await extractWorkload(text, key);
    if (lines.length === 0) {
      return Response.json(
        { error: "I could not find any workload in that text. Please use the form." },
        { status: 422 }
      );
    }
    return Response.json({ lines });
  } catch (err) {
    // Details go to the server logs (status codes and short messages only, never the
    // visitor's text or any key) and are never shown to visitors.
    console.error("intake failed:", err instanceof Error ? err.message : "unknown error");
    return Response.json(
      { error: "The AI helper is unavailable right now. Please use the form." },
      { status: 502 }
    );
  }
}