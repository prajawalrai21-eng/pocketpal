import { type WorkloadLine } from "../lib/cost";
import { bestDowngrade } from "../lib/downgrade";
import { cachingSavings } from "../lib/caching";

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
  const down = bestDowngrade(line);
  // Caching is worked out on the model we recommend, not the one being replaced.
  const cache = cachingSavings(down.recommended, line);
  const afterCaching = down.recommendedCost - cache.monthlySavings;

  console.log(`\n${name}`);
  console.log(`  today: ${down.currentModel.name} $${down.currentCost.toFixed(2)}`);
  console.log(`  after downgrade: ${down.recommended.name} $${down.recommendedCost.toFixed(2)}`);
  console.log(
    cache.applicable
      ? `  caching saves $${cache.monthlySavings.toFixed(2)} -> $${afterCaching.toFixed(2)}`
      : `  caching: not applicable (${cache.reason})`
  );
}

// For comparison only: caching on the model the user is about to leave.
const bot = lines.supportBot!;
const old = bestDowngrade(bot).currentModel;
console.log(
  `\n(Not a real saving: caching on ${old.name} would save $${cachingSavings(old, bot).monthlySavings.toFixed(2)} before the downgrade.)`
);
