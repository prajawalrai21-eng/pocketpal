import { type ModelInfo } from "../data/models";
import { type WorkloadLine, listCost } from "./cost";

export type BatchResult = {
  applicable: boolean;
  monthlySavings: number; // extra saving ON TOP of caching
  reason: string;
};

// Lever 3: batch pricing for the share of requests that can wait up to 24 hours.
// cachingSavings = what the caching lever already saved on the whole line.
export function batchSavings(
  model: ModelInfo,
  line: WorkloadLine,
  cachingSavingsOnLine: number
): BatchResult {
  if (model.batchDiscount === 0) {
    return {
      applicable: false,
      monthlySavings: 0,
      reason: `${model.name} has no batch API.`,
    };
  }
  if (line.batchableShare <= 0) {
    return {
      applicable: false,
      monthlySavings: 0,
      reason: "None of this workload can wait for a delayed (batch) answer.",
    };
  }

  // Only the batchable slice of the workload is affected.
  const sliceList = listCost(model, line) * line.batchableShare;
  const sliceCaching = cachingSavingsOnLine * line.batchableShare;

  let extra: number;
  let reason: string;
  if (model.batchStacksWithCache) {
    // Both discounts combine: batch discounts what is left after caching.
    extra = (sliceList - sliceCaching) * model.batchDiscount;
    reason = `${Math.round(line.batchableShare * 100)}% of requests run in batch at ${Math.round(model.batchDiscount * 100)}% off, on top of caching.`;
  } else {
    // Provider does not say they combine: on this slice take whichever is better.
    extra = Math.max(0, sliceList * model.batchDiscount - sliceCaching);
    reason = `${model.name} is not documented to combine batch with caching, so the better of the two is used on the batch slice.`;
  }

  if (extra <= 0) {
    return {
      applicable: false,
      monthlySavings: 0,
      reason: "Caching already saves more than batch would on this workload.",
    };
  }
  return { applicable: true, monthlySavings: extra, reason };
}
