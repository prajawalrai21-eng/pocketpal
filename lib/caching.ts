import { type ModelInfo } from "../data/models";
import { type WorkloadLine } from "./cost";

// Assumptions, stated so the results page can show them.
export const CACHE_HIT_RATE = 0.9; // share of repeated-prefix tokens read from cache
export const MIN_CACHEABLE_TOKENS = 1024; // shorter prefixes are treated as not cacheable

export type CachingResult = {
  applicable: boolean;
  monthlySavings: number;
  reason: string;
};

// Lever 2: savings from caching the repeated part of the prompt, on a given model.
export function cachingSavings(model: ModelInfo, line: WorkloadLine): CachingResult {
  if (model.cachedInputPerM === null) {
    return {
      applicable: false,
      monthlySavings: 0,
      reason: `${model.name} does not offer prompt caching.`,
    };
  }

  const prefixTokensPerRequest = line.avgInputTokens * line.repeatedPrefixShare;
  if (prefixTokensPerRequest < MIN_CACHEABLE_TOKENS) {
    return {
      applicable: false,
      monthlySavings: 0,
      reason: `The repeated part of the prompt is under ${MIN_CACHEABLE_TOKENS} tokens, too short to cache.`,
    };
  }

  const prefixTokens = line.requestsPerMonth * prefixTokensPerRequest;

  // Per million repeated tokens: most are cache reads, the rest pay full price
  // times the provider's cache-write multiplier (1 means no extra fee).
  const blendedPrice =
    CACHE_HIT_RATE * model.cachedInputPerM +
    (1 - CACHE_HIT_RATE) * model.inputPerM * model.cacheWriteMultiplier;

  const savings = (prefixTokens / 1_000_000) * (model.inputPerM - blendedPrice);
  if (savings <= 0) {
    return {
      applicable: false,
      monthlySavings: 0,
      reason: `Caching would not lower the cost on ${model.name}.`,
    };
  }

  return {
    applicable: true,
    monthlySavings: savings,
    reason: `${Math.round(CACHE_HIT_RATE * 100)}% of the repeated prompt part is read from cache.`,
  };
}
