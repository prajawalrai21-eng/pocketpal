import { linesFromIntake } from "../lib/intakeToForm";
import type { IntakeLine } from "../lib/intake";

// The two real answers you got from the AI.
const fromAi: IntakeLine[] = [
  {
    values: { modelId: "anthropic-claude-sonnet-5.5", requestsPerMonth: 30000, avgInputTokens: 3000, avgOutputTokens: 400, taskType: "chat", qualityNeed: "good_enough" },
    inferred: ["requestsPerMonth"],
    missing: ["repeatedPrefixShare", "batchableShare"],
  },
  {
    values: { modelId: "openai-gpt-6-luna", requestsPerMonth: 200000, taskType: "classification_extraction", qualityNeed: "cheapest", batchableShare: 1 },
    inferred: ["batchableShare"],
    missing: ["avgInputTokens", "avgOutputTokens", "repeatedPrefixShare"],
  },
];

const { drafts, notes } = linesFromIntake(fromAi);
console.log(JSON.stringify(drafts, null, 2));
console.log(JSON.stringify(notes, null, 2));
