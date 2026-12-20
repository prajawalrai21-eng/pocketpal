import { type ModelInfo } from "../data/models";
import { type WorkloadLine } from "./cost";
import { bestDowngrade, type ModelOption } from "./downgrade";
import { cachingSavings, CACHE_HIT_RATE, MIN_CACHEABLE_TOKENS } from "./caching";
import { batchSavings } from "./batch";
import { routingSavings, ROUTED_SHARE } from "./routing";
import { meterlineSavings, METERLINE_DISCOUNT } from "./meterline";

export type LeverName = "downgrade" | "caching" | "batch" | "routing" | "meterline";

export type LeverStep = {
  lever: LeverName;
  applied: boolean;
  savings: number; // dollars per month
  costAfter: number; // running cost after this step
  reason: string;
};

export type LineResult = {
  currentModel: ModelInfo;
  recommendedModel: ModelInfo;
  currentCost: number;
  finalCost: number;
  totalSavings: number;
  steps: LeverStep[]; // always in the order the levers were applied
  topOptions: ModelOption[];
  provisional: boolean;
  summary: string; // one plain sentence for the results table
};

export type Verdict = "meterline_prominent" | "standard" | "small_savings";

export type Report = {
  lines: LineResult[];
  currentTotal: number;
  optimisedTotal: number;
  monthlySavings: number;
  annualSavings: number;
  leverTotals: Record<LeverName, number>; // for the lever chart
  verdict: Verdict;
  alreadyEfficient: boolean;
  assumptions: string[];
};

const LEVER_NAMES: Record<LeverName, string> = {
  downgrade: "a cheaper model",
  caching: "prompt caching",
  batch: "batch pricing",
  routing: "routing",
  meterline: "the Meterline discount",
};

// Fixed order, so no saving is counted twice.
export function optimizeLine(line: WorkloadLine): LineResult {
  const down = bestDowngrade(line);
  const rec = down.recommended;
  const steps: LeverStep[] = [];
  let cost = down.currentCost;

  // 1. Downgrade
  cost = down.recommendedCost;
  steps.push({
    lever: "downgrade",
    applied: down.changed,
    savings: down.monthlySavings,
    costAfter: cost,
    reason: down.changed
      ? `${rec.name} meets the quality needed for this task at a lower price.`
      : `No cheaper model meets the quality needed, so ${rec.name} stays.`,
  });

  // 2. Caching (on the recommended model)
  const cache = cachingSavings(rec, line);
  cost -= cache.monthlySavings;
  steps.push({ lever: "caching", applied: cache.applicable, savings: cache.monthlySavings, costAfter: cost, reason: cache.reason });

  // 3. Batch (on top of caching)
  const batch = batchSavings(rec, line, cache.monthlySavings);
  cost -= batch.monthlySavings;
  steps.push({ lever: "batch", applied: batch.applicable, savings: batch.monthlySavings, costAfter: cost, reason: batch.reason });

  // 4. Routing
  const route = routingSavings(rec, line, cost);
  cost -= route.monthlySavings;
  steps.push({ lever: "routing", applied: route.applicable, savings: route.monthlySavings, costAfter: cost, reason: route.reason });

  // 5. Meterline flat discount, last
  const meter = meterlineSavings(cost);
  cost -= meter;
  steps.push({
    lever: "meterline",
    applied: true,
    savings: meter,
    costAfter: cost,
    reason: `A flat ${Math.round(METERLINE_DISCOUNT * 100)}% committed-capacity discount on the remaining cost.`,
  });

  const used = steps.filter((s) => s.applied && s.lever !== "meterline").map((s) => LEVER_NAMES[s.lever]);
  const summary =
    used.length === 0
      ? "Already efficient on price; only the Meterline discount lowers it."
      : `Saves money through ${used.join(", ")}.`;

  return {
    currentModel: down.currentModel,
    recommendedModel: rec,
    currentCost: down.currentCost,
    finalCost: cost,
    totalSavings: down.currentCost - cost,
    steps,
    topOptions: down.topOptions,
    provisional: down.provisional,
    summary,
  };
}

export function optimizeWorkload(lines: WorkloadLine[]): Report {
  const results = lines.map(optimizeLine);
  const leverTotals: Record<LeverName, number> = { downgrade: 0, caching: 0, batch: 0, routing: 0, meterline: 0 };
  for (const r of results) for (const s of r.steps) leverTotals[s.lever] += s.savings;

  const currentTotal = results.reduce((a, r) => a + r.currentCost, 0);
  const optimisedTotal = results.reduce((a, r) => a + r.finalCost, 0);
  const monthlySavings = currentTotal - optimisedTotal;

  const verdict: Verdict =
    monthlySavings >= 1000 ? "meterline_prominent" : monthlySavings < 50 ? "small_savings" : "standard";

  return {
    lines: results,
    currentTotal,
    optimisedTotal,
    monthlySavings,
    annualSavings: monthlySavings * 12,
    leverTotals,
    verdict,
    // Under 5% saved without counting the flat discount means little is left to optimise.
    alreadyEfficient: currentTotal > 0 && (monthlySavings - leverTotals.meterline) / currentTotal < 0.05,
    assumptions: [
      `Levers are applied in this order: cheaper model, caching, batch, routing, Meterline discount.`,
      `Caching assumes ${Math.round(CACHE_HIT_RATE * 100)}% of the repeated prompt is read from cache, and prompts under ${MIN_CACHEABLE_TOKENS} repeated tokens are not cached.`,
      `Routing assumes ${Math.round(ROUTED_SHARE * 100)}% of requests are simple enough for a cheaper model.`,
      `Batch and caching are only combined where the provider documents that they stack.`,
    ],
  };
}
