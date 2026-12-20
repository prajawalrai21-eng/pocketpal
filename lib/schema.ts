import { z } from "zod";
import { MODELS } from "../data/models";

const modelIds = MODELS.map((m) => m.id) as [string, ...string[]];

// One workload line = one way a team uses an AI model.
// Every user-supplied value, typed or filled in by the AI, must pass this check
// before any cost is calculated.
export const workloadLineSchema = z.object({
  modelId: z.enum(modelIds, { error: "Pick a model from the list." }),
  requestsPerMonth: z
    .number({ error: "Enter a number of requests." })
    .int("Requests must be a whole number.")
    .min(1, "Requests per month must be at least 1.")
    .max(1_000_000_000, "That is more than 1 billion requests a month; please check it."),
  avgInputTokens: z
    .number({ error: "Enter the average input tokens." })
    .int("Tokens must be a whole number.")
    .min(1, "Input tokens must be at least 1.")
    .max(2_000_000, "Input tokens above 2 million are not supported."),
  avgOutputTokens: z
    .number({ error: "Enter the average output tokens." })
    .int("Tokens must be a whole number.")
    .min(0, "Output tokens cannot be negative.")
    .max(500_000, "Output tokens above 500,000 are not supported."),
  taskType: z.enum(
    ["classification_extraction", "summarisation", "chat", "rag_qa", "code_generation", "agentic"],
    { error: "Pick a task type." }
  ),
  qualityNeed: z.enum(["frontier", "good_enough", "cheapest"], {
    error: "Pick how much quality you need.",
  }),
  repeatedPrefixShare: z
    .number({ error: "Enter a share between 0 and 1." })
    .min(0, "The share cannot be below 0.")
    .max(1, "The share cannot be above 1."),
  batchableShare: z
    .number({ error: "Enter a share between 0 and 1." })
    .min(0, "The share cannot be below 0.")
    .max(1, "The share cannot be above 1."),
});

export const workloadSchema = z.object({
  lines: z
    .array(workloadLineSchema)
    .min(1, "Add at least one workload line.")
    .max(10, "Up to 10 lines at a time."),
});

export type WorkloadInput = z.infer<typeof workloadSchema>;
