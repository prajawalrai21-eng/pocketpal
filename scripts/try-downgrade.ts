import { type WorkloadLine } from "../lib/cost";
import { bestDowngrade } from "../lib/downgrade";

const lines: Record<string, WorkloadLine> = {
  supportBot: {
    modelId: "anthropic-claude-sonnet-5.5",
    requestsPerMonth: 40_000,
    avgInputTokens: 3000,
    avgOutputTokens: 400,
    taskType: "chat",
    qualityNeed: "good_enough",
    repeatedPrefixShare: 0.6,
    batchableShare: 0,
  },
  ticketTagger: {
    modelId: "openai-gpt-6-luna",
    requestsPerMonth: 200_000,
    avgInputTokens: 500,
    avgOutputTokens: 50,
    taskType: "classification_extraction",
    qualityNeed: "cheapest",
    repeatedPrefixShare: 0.5,
    batchableShare: 1,
  },
  frontierCoder: {
    modelId: "anthropic-claude-fable-5.2",
    requestsPerMonth: 10_000,
    avgInputTokens: 4000,
    avgOutputTokens: 1000,
    taskType: "code_generation",
    qualityNeed: "frontier",
    repeatedPrefixShare: 0.3,
    batchableShare: 0,
  },
};

for (const [name, line] of Object.entries(lines)) {
  const r = bestDowngrade(line);
  console.log(`\n${name}: ${r.currentModel.name} costs $${r.currentCost.toFixed(2)}`);
  if (r.changed) {
    console.log(
      `  switch to ${r.recommended.name}: $${r.recommendedCost.toFixed(2)} (saves $${r.monthlySavings.toFixed(2)})` +
        (r.provisional ? "  [provisional tier]" : "")
    );
  } else {
    console.log("  no cheaper model meets the quality need");
  }
  console.log(
    "  top 3:",
    r.topOptions.map((o) => `${o.model.name} $${o.monthlyCost.toFixed(2)}`).join(" | ")
  );
}