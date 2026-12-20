import { cleanLines } from "../lib/intake";
import { checkLimits, resetLimits, MAX_CALLS_PER_IP } from "../lib/limits";

// Pretend answer from an AI, with deliberate mistakes in it.
const messy = {
  lines: [
    {
      modelId: "anthropic-claude-sonnet-5.5",
      requestsPerMonth: 30000,
      avgInputTokens: 3000,
      avgOutputTokens: 400,
      taskType: "chat",
      qualityNeed: "good_enough",
      repeatedPrefixShare: null,
      batchableShare: 7, // invalid: must be 0 to 1
      inferred: ["requestsPerMonth", "madeUpField", "batchableShare"],
    },
    { modelId: "totally-made-up-model", requestsPerMonth: -3, taskType: "poetry" },
  ],
};
console.log(JSON.stringify(cleanLines(messy), null, 2));
console.log("garbage input ->", JSON.stringify(cleanLines("hello")));

resetLimits();
const results = Array.from({ length: MAX_CALLS_PER_IP + 2 }, () => checkLimits("1.2.3.4").ok);
console.log("same visitor, calls allowed:", results.join(", "));
console.log("different visitor allowed:", checkLimits("9.9.9.9").ok);
