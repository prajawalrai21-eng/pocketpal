import test from "node:test";
import assert from "node:assert/strict";
import { workloadSchema } from "../lib/schema";
import {
  checkLimits,
  checkEmailLimits,
  resetLimits,
  MAX_CALLS_PER_IP,
  MAX_EMAILS_PER_ADDRESS_PER_DAY,
  WINDOW_MS,
} from "../lib/limits";

const validLine = {
  modelId: "anthropic-claude-sonnet-5.5",
  requestsPerMonth: 1000,
  avgInputTokens: 500,
  avgOutputTokens: 100,
  taskType: "chat",
  qualityNeed: "good_enough",
  repeatedPrefixShare: 0.2,
  batchableShare: 0,
};

test("form schema: a valid workload passes", () => {
  assert.equal(workloadSchema.safeParse({ lines: [validLine] }).success, true);
});

test("form schema: zero requests, a share above 1 and an empty list are all rejected", () => {
  assert.equal(workloadSchema.safeParse({ lines: [{ ...validLine, requestsPerMonth: 0 }] }).success, false);
  assert.equal(workloadSchema.safeParse({ lines: [{ ...validLine, batchableShare: 1.5 }] }).success, false);
  assert.equal(workloadSchema.safeParse({ lines: [] }).success, false);
});

test("abuse limit: one visitor is blocked after the per-IP limit, others are not", () => {
  resetLimits();
  const now = Date.now();
  for (let i = 0; i < MAX_CALLS_PER_IP; i++) assert.equal(checkLimits("1.1.1.1", now).ok, true);
  assert.equal(checkLimits("1.1.1.1", now).ok, false);
  assert.equal(checkLimits("2.2.2.2", now).ok, true);
});

test("abuse limit: the window slides, so the visitor can try again later", () => {
  resetLimits();
  const now = Date.now();
  for (let i = 0; i < MAX_CALLS_PER_IP; i++) checkLimits("3.3.3.3", now);
  assert.equal(checkLimits("3.3.3.3", now).ok, false);
  assert.equal(checkLimits("3.3.3.3", now + WINDOW_MS + 1000).ok, true);
});

test("abuse limit: one email address cannot be sent more than the daily maximum", () => {
  resetLimits();
  const now = Date.now();
  for (let i = 0; i < MAX_EMAILS_PER_ADDRESS_PER_DAY; i++) assert.equal(checkEmailLimits("a@example.com", now).ok, true);
  assert.equal(checkEmailLimits("a@example.com", now).ok, false);
  assert.equal(checkEmailLimits("b@example.com", now).ok, true);
});
