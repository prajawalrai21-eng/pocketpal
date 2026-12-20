export {};
// Sends one tiny request to a few candidate models and reports which ones answer.
// Never prints the key.
const key = process.env.GEMINI_API_KEY;
if (!key) {
  console.log("GEMINI_API_KEY was not found. Run with: npx tsx --env-file=.env.local scripts/try-gemini.ts");
  process.exit(1);
}

const candidates = [
  "gemini-3.5-flash-lite",
  "gemini-3.1-flash-lite",
  "gemini-flash-lite-latest",
  "gemini-2.5-flash-lite",
  "gemini-3.8-flash",
];

async function tryModel(model: string) {
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key as string },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              {
                text: 'Read this sentence and answer in JSON with the keys "requestsPerMonth" (number) and "task" (string): "We run a support chatbot that handles about 40,000 chats a month."',
              },
            ],
          },
        ],
        generationConfig: { responseMimeType: "application/json", maxOutputTokens: 300 },
      }),
    }
  );

  if (!res.ok) {
    const body = (await res.text()).replace(/\s+/g, " ").slice(0, 160);
    console.log(`FAIL  ${model}  (status ${res.status}) ${body}`);
    return false;
  }

  const data = (await res.json()) as {
    candidates?: { content?: { parts?: { text?: string }[] } }[];
  };
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text ?? "(empty answer)";
  console.log(`OK    ${model}  ->  ${text.replace(/\s+/g, " ").slice(0, 120)}`);
  return true;
}

async function main() {
  for (const model of candidates) {
    try {
      await tryModel(model);
    } catch (err) {
      console.log(`FAIL  ${model}  (${err instanceof Error ? err.message : err})`);
    }
  }
}

main();