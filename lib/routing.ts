import { MODELS, MIN_TIER, meetsTier, type ModelInfo } from "../data/models";
import { type WorkloadLine, listCost } from "./cost";

// Assumptions, stated so the results page can show them.
export const ROUTED_SHARE = 0.6; // 60% of requests are "easy" and go to the cheaper model

export type RoutingResult = {
  applicable: boolean;
  monthlySavings: number;
  routedTo: ModelInfo | null;
  reason: string;
};

// Lever 4: send the easy share of requests to a cheaper model, keep the rest
// on the recommended model. costBefore = the cost after downgrade, caching and batch.
export function routingSavings(
  recommended: ModelInfo,
  line: WorkloadLine,
  costBefore: number
): RoutingResult {
  const none = (reason: string): RoutingResult => ({
    applicable: false,
    monthlySavings: 0,
    routedTo: null,
    reason,
  });

  // Someone who asked for frontier quality should not have requests quietly
  // sent to a weaker model.
  if (line.qualityNeed === "frontier") {
    return none("Frontier quality was requested, so no requests are routed to a weaker model.");
  }

  if (recommended.tier > 2) {
    return none(`${recommended.name} is already a low-cost tier, so there is little to route away from.`);
  }

  // Cheapest confirmed (not provisional) model that still meets the lowest tier
  // this task type allows.
  const floor = MIN_TIER[line.taskType].cheapest;
  const candidates = MODELS.filter(
    (m) => meetsTier(m, floor) && !m.tierProvisional
  ).sort((a, b) => listCost(a, line) - listCost(b, line));
  const target = candidates[0];

  if (!target || listCost(target, line) >= listCost(recommended, line)) {
    return none("No cheaper model of suitable quality is available to route to.");
  }

  // The routed slice is charged at the target's plain list price (no caching or
  // batch), which keeps the estimate conservative and avoids double-counting.
  const currentSlice = costBefore * ROUTED_SHARE;
  const routedSlice = listCost(target, line) * ROUTED_SHARE;
  const savings = currentSlice - routedSlice;

  if (savings <= 0) {
    return none("Earlier levers already made this cheaper than routing would.");
  }

  return {
    applicable: true,
    monthlySavings: savings,
    routedTo: target,
    reason: `Assumes ${Math.round(ROUTED_SHARE * 100)}% of requests are simple enough for ${target.name}; the rest stay on ${recommended.name}.`,
  };
}
