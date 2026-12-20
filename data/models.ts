// data/models.ts
// Source of truth for prices and quality tiers.
// Every number here comes from PRICING_SOURCES.md and MODEL_TIERS.md.
// Prices are USD per 1M tokens, standard processing, short context.

export const DATA_AS_OF = "2026-12-17";

export type Provider =
  | "openai"
  | "anthropic"
  | "google"
  | "mistral"
  | "deepseek"
  | "groq";

// 1 = best (frontier), 4 = lightest. See MODEL_TIERS.md.
export type Tier = 1 | 2 | 3 | 4;

export type ModelInfo = {
  id: string;
  provider: Provider;
  name: string;
  tier: Tier;
  tierProvisional: boolean; // true when no benchmark score was found yet
  aaScore: number | null; // Artificial Analysis Intelligence Index score
  inputPerM: number;
  outputPerM: number;
  cachedInputPerM: number | null; // price when input is read from cache; null = caching not offered
  cacheWriteMultiplier: number; // cache write price as a multiple of input price (1 = no extra fee)
  batchDiscount: number; // 0.5 = 50% off; 0 = no batch API
  batchStacksWithCache: boolean; // true only where the provider says both discounts combine
  notes?: string;
  sourceUrl: string;
};

const OPENAI = "https://developers.openai.com/api/docs/pricing";
const ANTHROPIC = "https://platform.claude.com/docs/about-claude/pricing";
const GOOGLE = "https://ai.google.dev/gemini-api/docs/pricing";
const MISTRAL = "https://docs.mistral.ai/inference/pricing";
const DEEPSEEK = "https://api-docs.deepseek.com/quick_start/pricing";
const GROQ = "https://console.groq.com/docs/models";

// batchStacksWithCache is false wherever the provider's page does not say the
// two discounts combine. That keeps our savings estimates conservative.
export const MODELS: ModelInfo[] = [
  // ---------- OpenAI ----------
  {
    id: "openai-gpt-6.3-astra",
    provider: "openai",
    name: "gpt-6.3-astra",
    tier: 1,
    tierProvisional: false,
    aaScore: 64,
    inputPerM: 8.0,
    outputPerM: 40.0,
    cachedInputPerM: 0.4,
    cacheWriteMultiplier: 1.25,
    batchDiscount: 0.5,
    batchStacksWithCache: false,
    sourceUrl: OPENAI,
  },
  {
    id: "openai-gpt-6.2-sol",
    provider: "openai",
    name: "gpt-6.2-sol",
    tier: 2,
    tierProvisional: false,
    aaScore: 57,
    inputPerM: 2.0,
    outputPerM: 10.0,
    cachedInputPerM: 0.1,
    cacheWriteMultiplier: 1.25,
    batchDiscount: 0.5,
    batchStacksWithCache: false,
    sourceUrl: OPENAI,
  },
  {
    id: "openai-gpt-6.1-terra",
    provider: "openai",
    name: "gpt-6.1-terra",
    tier: 2,
    tierProvisional: false,
    aaScore: 51,
    inputPerM: 1.0,
    outputPerM: 5.0,
    cachedInputPerM: 0.05,
    cacheWriteMultiplier: 1.25,
    batchDiscount: 0.5,
    batchStacksWithCache: false,
    sourceUrl: OPENAI,
  },
  {
    id: "openai-gpt-6-luna",
    provider: "openai",
    name: "gpt-6-luna",
    tier: 3,
    tierProvisional: false,
    aaScore: 28,
    inputPerM: 0.1,
    outputPerM: 0.5,
    cachedInputPerM: 0.01,
    cacheWriteMultiplier: 1.25,
    batchDiscount: 0.5,
    batchStacksWithCache: false,
    sourceUrl: OPENAI,
  },

  // ---------- Anthropic ----------
  {
    id: "anthropic-claude-fable-5.2",
    provider: "anthropic",
    name: "Claude Fable 5.2",
    tier: 1,
    tierProvisional: false,
    aaScore: 65,
    inputPerM: 8.0,
    outputPerM: 40.0,
    cachedInputPerM: 0.2,
    cacheWriteMultiplier: 1.25,
    batchDiscount: 0.5,
    batchStacksWithCache: true,
    sourceUrl: ANTHROPIC,
  },
  {
    id: "anthropic-claude-opus-5.5",
    provider: "anthropic",
    name: "Claude Opus 5.5",
    tier: 2,
    tierProvisional: false,
    aaScore: 59,
    inputPerM: 4.0,
    outputPerM: 20.0,
    cachedInputPerM: 0.2,
    cacheWriteMultiplier: 1.25,
    batchDiscount: 0.5,
    batchStacksWithCache: true,
    notes: "Score is one point under the Tier 1 cut-off.",
    sourceUrl: ANTHROPIC,
  },
  {
    id: "anthropic-claude-sonnet-5.5",
    provider: "anthropic",
    name: "Claude Sonnet 5.5",
    tier: 2,
    tierProvisional: false,
    aaScore: 55,
    inputPerM: 2.0,
    outputPerM: 10.0,
    cachedInputPerM: 0.1,
    cacheWriteMultiplier: 1.25,
    batchDiscount: 0.5,
    batchStacksWithCache: true,
    sourceUrl: ANTHROPIC,
  },
  {
    id: "anthropic-claude-haiku-5.5",
    provider: "anthropic",
    name: "Claude Haiku 5.5",
    tier: 3,
    tierProvisional: false,
    aaScore: 37,
    inputPerM: 0.1,
    outputPerM: 0.5,
    cachedInputPerM: 0.01,
    cacheWriteMultiplier: 1.25,
    batchDiscount: 0.5,
    batchStacksWithCache: true,
    notes: "Prices are for prompts up to 100K tokens; longer prompts cost more.",
    sourceUrl: ANTHROPIC,
  },

  // ---------- Google ----------
  {
    id: "google-gemini-4-argon",
    provider: "google",
    name: "gemini-4-argon",
    tier: 2,
    tierProvisional: false,
    aaScore: 51,
    inputPerM: 4.0,
    outputPerM: 20.0,
    cachedInputPerM: 0.2,
    cacheWriteMultiplier: 1,
    batchDiscount: 0.5,
    batchStacksWithCache: true,
    notes: "Price applies from 1 Dec 2026. Implicit caching only.",
    sourceUrl: GOOGLE,
  },
  {
    id: "google-gemini-3.8-flash",
    provider: "google",
    name: "gemini-3.8-flash",
    tier: 2,
    tierProvisional: false,
    aaScore: 59, // AA index v4.1.1, high reasoning (medium 57, low 52)
    inputPerM: 0.75,
    outputPerM: 3.75,
    cachedInputPerM: 0.075,
    cacheWriteMultiplier: 1,
    batchDiscount: 0.5,
    batchStacksWithCache: true,
    notes:
      "Price rises to 1.50 in / 7.50 out on 1 Jan 2027. Explicit-cache storage fee ignored. Score: https://artificialanalysis.ai/models/gemini-3-8-flash",
    sourceUrl: GOOGLE,
  },
  {
    id: "google-gemini-3.5-flash-lite",
    provider: "google",
    name: "gemini-3.5-flash-lite",
    tier: 4,
    tierProvisional: false,
    aaScore: 12,
    inputPerM: 0.3,
    outputPerM: 2.5,
    cachedInputPerM: 0.03,
    cacheWriteMultiplier: 1,
    batchDiscount: 0.5,
    batchStacksWithCache: true,
    notes: "Explicit-cache storage fee ignored.",
    sourceUrl: GOOGLE,
  },

  // ---------- Mistral ----------
  {
    id: "mistral-large-4",
    provider: "mistral",
    name: "Mistral Large 4",
    tier: 3,
    tierProvisional: false,
    aaScore: 26,
    inputPerM: 0.7,
    outputPerM: 2.1,
    cachedInputPerM: 0.07,
    cacheWriteMultiplier: 1,
    batchDiscount: 0.5,
    batchStacksWithCache: false,
    sourceUrl: MISTRAL,
  },
  {
    id: "mistral-medium-3.5",
    provider: "mistral",
    name: "Mistral Medium 3.5",
    tier: 4,
    tierProvisional: false,
    aaScore: 5,
    inputPerM: 1.5,
    outputPerM: 7.5,
    cachedInputPerM: 0.15,
    cacheWriteMultiplier: 1,
    batchDiscount: 0.5,
    batchStacksWithCache: false,
    notes: "Cached price comes from a second Mistral page; verify.",
    sourceUrl: "https://docs.mistral.ai/models/pricing",
  },
  {
    id: "mistral-small-4",
    provider: "mistral",
    name: "Mistral Small 4",
    tier: 4,
    tierProvisional: false,
    aaScore: 4,
    inputPerM: 0.15,
    outputPerM: 0.6,
    cachedInputPerM: 0.015,
    cacheWriteMultiplier: 1,
    batchDiscount: 0.5,
    batchStacksWithCache: false,
    notes: "Cached price comes from a second Mistral page; verify.",
    sourceUrl: "https://docs.mistral.ai/models/pricing",
  },
  {
    id: "mistral-ministral-3-3b",
    provider: "mistral",
    name: "Ministral 3 (3B)",
    tier: 4,
    tierProvisional: false,
    aaScore: 7, // AA model page; other AA pages show 5 to 6. All are under 20, so T4
    inputPerM: 0.1,
    outputPerM: 0.1,
    cachedInputPerM: 0.01,
    cacheWriteMultiplier: 1,
    batchDiscount: 0.5,
    batchStacksWithCache: false,
    notes:
      "Cached price comes from a second Mistral page; verify. Score: https://artificialanalysis.ai/models/ministral-3-3b",
    sourceUrl: "https://docs.mistral.ai/models/pricing",
  },

  // ---------- DeepSeek (peak-hour prices; off-peak is half) ----------
  {
    id: "deepseek-v4-pro",
    provider: "deepseek",
    name: "deepseek-v4-pro",
    tier: 3,
    tierProvisional: false,
    aaScore: 23,
    inputPerM: 1.32,
    outputPerM: 3.96,
    cachedInputPerM: 0.044,
    cacheWriteMultiplier: 1,
    batchDiscount: 0,
    batchStacksWithCache: false,
    notes: "Peak-hour price used (conservative). No batch API.",
    sourceUrl: DEEPSEEK,
  },
  {
    id: "deepseek-flash",
    provider: "deepseek",
    name: "deepseek-flash (V4.1 Flash)",
    tier: 2,
    tierProvisional: false,
    aaScore: 41,
    inputPerM: 0.3,
    outputPerM: 1.2,
    cachedInputPerM: 0.006,
    cacheWriteMultiplier: 1,
    batchDiscount: 0,
    batchStacksWithCache: false,
    notes:
      "Peak-hour price used (conservative). No batch API. Borderline tier: AA pages show 38 to 41 and the T2/T3 line is 40.",
    sourceUrl: DEEPSEEK,
  },

  // ---------- Groq (open-weight models) ----------
  {
    id: "groq-gpt-oss-120b",
    provider: "groq",
    name: "gpt-oss-120b",
    tier: 4,
    tierProvisional: false,
    aaScore: 4,
    inputPerM: 0.33,
    outputPerM: 0.71,
    cachedInputPerM: 0.165,
    cacheWriteMultiplier: 1,
    batchDiscount: 0.5,
    batchStacksWithCache: false,
    notes: "Cached input is 50% off. Batch and caching do not stack.",
    sourceUrl: GROQ,
  },
  {
    id: "groq-gpt-oss-20b",
    provider: "groq",
    name: "gpt-oss-20b",
    tier: 4,
    tierProvisional: false,
    aaScore: 14, // AA, low reasoning. High reasoning is not scored on the current index
    inputPerM: 0.17,
    outputPerM: 0.36,
    cachedInputPerM: 0.085,
    cacheWriteMultiplier: 1,
    batchDiscount: 0.5,
    batchStacksWithCache: false,
    notes:
      "Cached input is 50% off. Batch and caching do not stack. Score: https://artificialanalysis.ai/models/gpt-oss-20b-low",
    sourceUrl: GROQ,
  },
  {
    id: "groq-qwen3.8-27b-preview",
    provider: "groq",
    name: "Qwen3.8-27B (preview)",
    tier: 3,
    tierProvisional: false,
    aaScore: 35, // AA, non-reasoning mode. Reasoning modes score 44 to 52 (T2); T3 is the cautious choice
    inputPerM: 0.8,
    outputPerM: 4.0,
    cachedInputPerM: null,
    cacheWriteMultiplier: 1,
    batchDiscount: 0.5,
    batchStacksWithCache: false,
    notes:
      "Preview model. Caching is only offered on the gpt-oss models. Score: https://artificialanalysis.ai/models/qwen3-8-27b-non-reasoning",
    sourceUrl: GROQ,
  },
];

// ---------- Task types and quality requirements ----------

export type TaskType =
  | "chat"
  | "classification_extraction"
  | "summarisation"
  | "code_generation"
  | "rag_qa"
  | "agentic";

export type QualityNeed = "frontier" | "good_enough" | "cheapest";

// Minimum acceptable tier for each task and quality need (MODEL_TIERS.md, section 3).
export const MIN_TIER: Record<TaskType, Record<QualityNeed, Tier>> = {
  classification_extraction: { cheapest: 4, good_enough: 3, frontier: 1 },
  summarisation: { cheapest: 3, good_enough: 3, frontier: 1 },
  chat: { cheapest: 3, good_enough: 2, frontier: 1 },
  rag_qa: { cheapest: 3, good_enough: 2, frontier: 1 },
  code_generation: { cheapest: 2, good_enough: 2, frontier: 1 },
  agentic: { cheapest: 2, good_enough: 2, frontier: 1 },
};

// A model qualifies when its tier number is the minimum or better (1 is best).
export function meetsTier(model: ModelInfo, minTier: Tier): boolean {
  return model.tier <= minTier;
}

export function getModel(id: string): ModelInfo | undefined {
  return MODELS.find((m) => m.id === id);
}