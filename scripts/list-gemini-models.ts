export {};
// Lists the Gemini models your key can use. Never prints the key itself.
const key = process.env.GEMINI_API_KEY;

if (!key) {
  console.log("GEMINI_API_KEY was not found.");
  console.log("Check that .env.local is in the project root and the line starts with GEMINI_API_KEY=");
  process.exit(1);
}

async function main() {
  const res = await fetch("https://generativelanguage.googleapis.com/v1beta/models?pageSize=200", {
    headers: { "x-goog-api-key": key as string },
  });

  if (!res.ok) {
    console.log(`The request failed with status ${res.status}.`);
    const text = await res.text();
    // Show Google's own error message, trimmed. It does not contain your key.
    console.log(text.slice(0, 300));
    process.exit(1);
  }

  const data = (await res.json()) as {
    models?: { name: string; supportedGenerationMethods?: string[] }[];
  };

  const usable = (data.models ?? [])
    .filter((m) => m.supportedGenerationMethods?.includes("generateContent"))
    .map((m) => m.name.replace("models/", ""))
    .sort();

  console.log("Key works. Models you can call:");
  for (const name of usable) console.log("  " + name);
}

main().catch((err) => {
  console.log("Could not reach Google:", err instanceof Error ? err.message : err);
  process.exit(1);
});