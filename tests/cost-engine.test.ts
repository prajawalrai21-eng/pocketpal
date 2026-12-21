import test from "node:test";
import assert from "node:assert/strict";
import { MODELS } from "../data/models";
import { currentMonthlyCost, listCost, type WorkloadLine } from "../lib/cost";
import { cachingSavings } from "../lib/caching";
import { batchSavings } from "../lib/batch";
import { optimizeLine, optimizeWorkload } from "../lib/optimize";
import { getModel } from "../data/models";

// A chat workload on Claude Sonnet 5.5 ($2 in / $10 out per 1M tokens).
const chat: WorkloadLine = {
  modelId: "anthropic-claude-sonnet-5.5",
  requestsPerMonth: 40_000,
  avgInputTokens: 3000,
  avgOutputTokens: 400,
  taskType: "chat",
  qualityNeed: "good_enough",
  repeatedPrefixShare: 0.6,
  batchableShare: 0,
};

const close = (a: number, b: number, tol = 1e-6) =>
  assert.ok(Math.abs(a - b) < tol, `expected ${b}, got ${a}`);

test("list cost = tokens x price per million (hand-calculated $400)", () => {
  // 40,000 x 3,000 = 120M input tokens -> $240. 40,000 x 400 = 16M output tokens -> $160.
  close(currentMonthlyCost(chat), 400);
});

test("an unknown model id throws instead of returning a wrong cost", () => {
  assert.throws(() => currentMonthlyCost({ ...chat, modelId: "no-such-model" }), /Unknown model/);
});

test("caching: a repeated prefix under 1,024 tokens is not cached", () => {
  const model = getModel(chat.modelId)!;
  const r = cachingSavings(model, { ...chat, avgInputTokens: 1000, repeatedPrefixShare: 0.5 });
  assert.equal(r.applicable, false);
  assert.equal(r.monthlySavings, 0);
});

test("caching: savings match a hand calculation (90% reads, 10% writes)", () => {
  // Prefix = 40,000 x 3,000 x 0.6 = 72M tokens.
  // Blended price = 0.9 x 0.10 + 0.1 x 2.00 x 1.25 = 0.34. Saving = 72 x (2.00 - 0.34) = 119.52.
  const r = cachingSavings(getModel(chat.modelId)!, chat);
  assert.equal(r.applicable, true);
  close(r.monthlySavings, 119.52);
});

test("caching: a model without a cache price gets no caching saving", () => {
  const noCache = MODELS.find((m) => m.cachedInputPerM === null);
  assert.ok(noCache, "expected at least one model without caching");
  const r = cachingSavings(noCache, chat);
  assert.equal(r.applicable, false);
});

test("batch: a model with no batch API gets no batch saving", () => {
  const noBatch = MODELS.find((m) => m.batchDiscount === 0);
  assert.ok(noBatch, "expected at least one model without batch");
  const r = batchSavings(noBatch, { ...chat, batchableShare: 1 }, 0);
  assert.equal(r.applicable, false);
});

test("levers are never double-counted: lever savings add up to the total, in every model", () => {
  for (const m of MODELS) {
    const line: WorkloadLine = { ...chat, modelId: m.id, batchableShare: 0.5 };
    const r = optimizeLine(line);
    const sum = r.steps.reduce((a, s) => a + s.savings, 0);
    close(sum, r.currentCost - r.finalCost, 1e-6);
    // Running cost never goes up, and never goes below zero.
    let previous = r.currentCost;
    for (const s of r.steps) {
      assert.ok(s.costAfter <= previous + 1e-9, `${m.id}: ${s.lever} raised the cost`);
      assert.ok(s.costAfter >= -1e-9, `${m.id}: ${s.lever} made the cost negative`);
      previous = s.costAfter;
    }
  }
});

test("levers are applied in the fixed order and the Meterline discount is exactly 20% of what is left", () => {
  const r = optimizeLine({ ...chat, batchableShare: 0.5 });
  assert.deepEqual(
    r.steps.map((s) => s.lever),
    ["downgrade", "caching", "batch", "routing", "meterline"]
  );
  const meter = r.steps[4];
  const beforeMeter = r.steps[3].costAfter;
  close(meter.savings, beforeMeter * 0.2);
  close(r.finalCost, beforeMeter * 0.8);
});

test("routing: a workload that needs frontier quality is never routed to a weaker model", () => {
  const r = optimizeLine({
    ...chat,
    modelId: "anthropic-claude-fable-5.2",
    taskType: "code_generation",
    qualityNeed: "frontier",
  });
  const routing = r.steps.find((s) => s.lever === "routing")!;
  assert.equal(routing.applied, false);
  assert.equal(r.recommendedModel.tier, 1);
});

test("verdict: big savings highlight Meterline, tiny savings get the honest message", () => {
  const big = optimizeWorkload([{ ...chat, requestsPerMonth: 2_000_000 }]);
  assert.equal(big.verdict, "meterline_prominent");
  assert.ok(big.monthlySavings >= 1000);

  const tiny = optimizeWorkload([{ ...chat, requestsPerMonth: 500, avgInputTokens: 200, avgOutputTokens: 50 }]);
  assert.equal(tiny.verdict, "small_savings");
  assert.ok(tiny.monthlySavings < 50);
});

test("report totals are the sum of the lines and annual = 12 x monthly", () => {
  const lines: WorkloadLine[] = [
    chat,
    { ...chat, modelId: "openai-gpt-6-luna", taskType: "classification_extraction", qualityNeed: "cheapest", requestsPerMonth: 200_000 },
  ];
  const r = optimizeWorkload(lines);
  close(r.currentTotal, r.lines.reduce((a, l) => a + l.currentCost, 0));
  close(r.optimisedTotal, r.lines.reduce((a, l) => a + l.finalCost, 0));
  close(r.annualSavings, r.monthlySavings * 12);
  close(
    Object.values(r.leverTotals).reduce((a, b) => a + b, 0),
    r.monthlySavings
  );
});

test("price data sanity: positive prices, https source, cached price not above input, no provisional tiers", () => {
  for (const m of MODELS) {
    assert.ok(m.inputPerM > 0 && m.outputPerM > 0, `${m.id}: prices must be positive`);
    assert.ok(m.sourceUrl.startsWith("https://"), `${m.id}: source must be an https link`);
    if (m.cachedInputPerM !== null) assert.ok(m.cachedInputPerM <= m.inputPerM, `${m.id}: cached price above input`);
    assert.equal(m.tierProvisional, false, `${m.id}: tier is still provisional`);
  }
  assert.ok(listCost(MODELS[0], chat) > 0);
});
