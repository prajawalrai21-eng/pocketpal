import { workloadSchema } from "../lib/schema";

const good = {
  lines: [
    {
      modelId: "anthropic-claude-sonnet-5.5",
      requestsPerMonth: 40000,
      avgInputTokens: 3000,
      avgOutputTokens: 400,
      taskType: "chat",
      qualityNeed: "good_enough",
      repeatedPrefixShare: 0.6,
      batchableShare: 0,
    },
  ],
};

const bad = {
  lines: [
    {
      modelId: "made-up-model",
      requestsPerMonth: -5,
      avgInputTokens: 3000.5,
      avgOutputTokens: 400,
      taskType: "chat",
      qualityNeed: "good_enough",
      repeatedPrefixShare: 1.5,
      batchableShare: 0,
    },
  ],
};

const a = workloadSchema.safeParse(good);
console.log("good input accepted:", a.success);

const b = workloadSchema.safeParse(bad);
console.log("bad input accepted:", b.success);
if (!b.success) {
  for (const issue of b.error.issues) {
    console.log(`  - ${issue.path.join(".")}: ${issue.message}`);
  }
}
