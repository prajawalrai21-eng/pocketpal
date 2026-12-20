import { MODELS, MIN_TIER, getModel, meetsTier, type ModelInfo } from "../data/models";
import { listCost, type WorkloadLine } from "./cost";

export type ModelOption = {
  model: ModelInfo;
  monthlyCost: number;
};

export type DowngradeResult = {
  currentModel: ModelInfo;
  currentCost: number;
  recommended: ModelInfo; // same as currentModel when nothing cheaper qualifies
  recommendedCost: number;
  monthlySavings: number;
  changed: boolean;
  provisional: boolean; // true if the recommendation rests on a provisional tier
  topOptions: ModelOption[]; // the three cheapest models that meet the quality need
};

// Lever 1: swap to the cheapest model that still meets the quality need.
export function bestDowngrade(line: WorkloadLine): DowngradeResult {
  const current = getModel(line.modelId);
  if (!current) {
    throw new Error(`Unknown model: ${line.modelId}`);
  }
  const currentCost = listCost(current, line);
  const minTier = MIN_TIER[line.taskType][line.qualityNeed];

  // Every model that is good enough, cheapest first.
  const options: ModelOption[] = MODELS.filter((m) => meetsTier(m, minTier))
    .map((m) => ({ model: m, monthlyCost: listCost(m, line) }))
    .sort((a, b) => a.monthlyCost - b.monthlyCost);

  const topOptions = options.slice(0, 3);
  const cheapest = options[0];

  if (cheapest !== undefined && cheapest.monthlyCost < currentCost) {
    return {
      currentModel: current,
      currentCost,
      recommended: cheapest.model,
      recommendedCost: cheapest.monthlyCost,
      monthlySavings: currentCost - cheapest.monthlyCost,
      changed: true,
      provisional: cheapest.model.tierProvisional,
      topOptions,
    };
  }

  // Nothing cheaper qualifies, so keep the current model.
  return {
    currentModel: current,
    currentCost,
    recommended: current,
    recommendedCost: currentCost,
    monthlySavings: 0,
    changed: false,
    provisional: false,
    topOptions,
  };
}