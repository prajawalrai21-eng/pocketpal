import { currentMonthlyCost, type WorkloadLine } from "../lib/cost";

const supportBot: WorkloadLine = {
  modelId: "anthropic-claude-sonnet-5.5",
  requestsPerMonth: 40_000,
  avgInputTokens: 3000,
  avgOutputTokens: 400,
  taskType: "chat",
  qualityNeed: "good_enough",
  repeatedPrefixShare: 0.6,
  batchableShare: 0,
};

const ticketTagger: WorkloadLine = {
  modelId: "openai-gpt-6-luna",
  requestsPerMonth: 200_000,
  avgInputTokens: 500,
  avgOutputTokens: 50,
  taskType: "classification_extraction",
  qualityNeed: "cheapest",
  repeatedPrefixShare: 0.5,
  batchableShare: 1,
};

console.log("Support bot:", currentMonthlyCost(supportBot));
console.log("Ticket tagger:", currentMonthlyCost(ticketTagger));
console.log("Total:", currentMonthlyCost(supportBot) + currentMonthlyCost(ticketTagger));