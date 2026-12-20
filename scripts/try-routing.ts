import { type WorkloadLine } from "../lib/cost";
import { bestDowngrade } from "../lib/downgrade";
import { cachingSavings } from "../lib/caching";
import { batchSavings } from "../lib/batch";
import { routingSavings } from "../lib/routing";
import { meterlineSavings } from "../lib/meterline";

const lines: Record<string, WorkloadLine> = {
  supportBot: {
    modelId: "anthropic-claude-sonnet-5.5",
    requestsPerMonth: 40_000, avgInputTokens: 3000, avgOutputTokens: 400,
    taskType: "chat", qualityNeed: "good_enough",
    repeatedPrefixShare: 0.6, batchableShare: 0,
  },
  ticketTagger: {
    modelId: "openai-gpt-6-luna",
    requestsPerMonth: 200_000, avgInputTokens: 500, avgOutputTokens: 50,
    taskType: "classification_extraction", qualityNeed: "cheapest",
    repeatedPrefixShare: 0.5, batchableShare: 1,
  },
  frontierCoder: {
    modelId: "anthropic-claude-fable-5.2",
    requestsPerMonth: 10_000, avgInputTokens: 4000, avgOutputTokens: 1000,
    taskType: "code_generation", qualityNeed: "frontier",
    repeatedPrefixShare: 0.3, batchableShare: 0.5,
  },
};

for (const [name, line] of Object.entries(lines)) {
  const down = bestDowngrade(line);
  const cache = cachingSavings(down.recommended, line);
  const batch = batchSavings(down.recommended, line, cache.monthlySavings);
  const afterBatch = down.recommendedCost - cache.monthlySavings - batch.monthlySavings;
  const routing = routingSavings(down.recommended, line, afterBatch);
  const afterRouting = afterBatch - routing.monthlySavings;
  const meter = meterlineSavings(afterRouting);
  const final = afterRouting - meter;

  console.log(`\n${name}`);
  console.log(`  today: $${down.currentCost.toFixed(2)}`);
  console.log(`  1 downgrade -> ${down.recommended.name}: $${down.recommendedCost.toFixed(2)}`);
  console.log(`  2 caching saves $${cache.monthlySavings.toFixed(2)}`);
  console.log(`  3 batch saves $${batch.monthlySavings.toFixed(2)}`);
  console.log(
    routing.applicable
      ? `  4 routing saves $${routing.monthlySavings.toFixed(2)} (to ${routing.routedTo!.name})`
      : `  4 routing: not applicable (${routing.reason})`
  );
  console.log(`  5 Meterline 20% saves $${meter.toFixed(2)}`);
  console.log(`  final: $${final.toFixed(2)}`);
}
