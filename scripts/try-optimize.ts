import { type WorkloadLine } from "../lib/cost";
import { optimizeWorkload } from "../lib/optimize";

const lines: WorkloadLine[] = [
  {
    modelId: "anthropic-claude-sonnet-5.5",
    requestsPerMonth: 40_000, avgInputTokens: 3000, avgOutputTokens: 400,
    taskType: "chat", qualityNeed: "good_enough",
    repeatedPrefixShare: 0.6, batchableShare: 0,
  },
  {
    modelId: "openai-gpt-6-luna",
    requestsPerMonth: 200_000, avgInputTokens: 500, avgOutputTokens: 50,
    taskType: "classification_extraction", qualityNeed: "cheapest",
    repeatedPrefixShare: 0.5, batchableShare: 1,
  },
  {
    modelId: "anthropic-claude-fable-5.2",
    requestsPerMonth: 10_000, avgInputTokens: 4000, avgOutputTokens: 1000,
    taskType: "code_generation", qualityNeed: "frontier",
    repeatedPrefixShare: 0.3, batchableShare: 0.5,
  },
];

const r = optimizeWorkload(lines);
console.log(`Current spend:   $${r.currentTotal.toFixed(2)}/month`);
console.log(`Optimised spend: $${r.optimisedTotal.toFixed(2)}/month`);
console.log(`Annual savings:  $${r.annualSavings.toFixed(2)}`);
console.log(`Verdict: ${r.verdict}, already efficient: ${r.alreadyEfficient}`);
console.log("\nSavings by lever:");
for (const [k, v] of Object.entries(r.leverTotals)) console.log(`  ${k}: $${v.toFixed(2)}`);
console.log("\nPer line:");
for (const l of r.lines) {
  console.log(`  ${l.currentModel.name} -> ${l.recommendedModel.name}: $${l.currentCost.toFixed(2)} -> $${l.finalCost.toFixed(2)} | ${l.summary}`);
}
