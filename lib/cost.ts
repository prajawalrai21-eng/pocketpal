import {
  getModel,
  type ModelInfo,
  type QualityNeed,
  type TaskType,
} from "../data/models";

// One row of the user's workload, e.g. "support chat bot on Model A".
export type WorkloadLine = {
  modelId: string;
  requestsPerMonth: number;
  avgInputTokens: number;
  avgOutputTokens: number;
  taskType: TaskType;
  qualityNeed: QualityNeed;
  repeatedPrefixShare: number; // 0 to 1: share of input that is the same every time
  batchableShare: number; // 0 to 1: share of requests that can wait up to 24 hours
};

// Full-price monthly cost of a line on a given model: no caching, no batch.
export function listCost(model: ModelInfo, line: WorkloadLine): number {
  const inputTokens = line.requestsPerMonth * line.avgInputTokens;
  const outputTokens = line.requestsPerMonth * line.avgOutputTokens;

  const inputCost = (inputTokens / 1_000_000) * model.inputPerM;
  const outputCost = (outputTokens / 1_000_000) * model.outputPerM;
  return inputCost + outputCost;
}

// What the line costs today, on the model the user picked.
export function currentMonthlyCost(line: WorkloadLine): number {
  const model = getModel(line.modelId);
  if (!model) {
    throw new Error(`Unknown model: ${line.modelId}`);
  }
  return listCost(model, line);
}