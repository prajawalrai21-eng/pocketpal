# TESTS.md

24 automated tests in three files, using Node's built-in test runner (`node:test`) through `tsx`. They need no network, no database and no API keys.

## How to run

```
npm install
npm test
```

`npm test` runs `tsx --test tests/*.test.ts`. The same command runs in GitHub Actions on every push to `main` (`.github/workflows/ci.yml`), together with lint and a type-check.

## `tests/cost-engine.test.ts` (12 tests, cost engine)

| # | What it covers |
|---|---|
| 1 | List cost equals tokens times price per million (hand-calculated $400) |
| 2 | An unknown model id throws instead of returning a wrong cost |
| 3 | Caching: a repeated prefix under 1,024 tokens is not cached |
| 4 | Caching: savings match a hand calculation ($119.52) |
| 5 | Caching: a model without a cache price gets no caching saving |
| 6 | Batch: a model with no batch API gets no batch saving |
| 7 | **Levers are never double-counted.** For all 20 models, the lever savings add up exactly to the total saving, the running cost never rises, and it never goes below zero |
| 8 | Levers run in the fixed order, and the Meterline discount is exactly 20% of what is left |
| 9 | Routing never sends a frontier-quality workload to a weaker model |
| 10 | Verdicts: big savings highlight Meterline, tiny savings get the honest message |
| 11 | Report totals equal the sum of the lines, annual equals 12 times monthly, lever totals add up to the monthly saving |
| 12 | Price data sanity: positive prices, https sources, cached price not above input price, no provisional tiers |

## `tests/intake-validation.test.ts` (7 tests, validating the LLM's output)

| # | What it covers |
|---|---|
| 13 | An answer that is not the expected shape gives no lines |
| 14 | Invalid values become "missing" and valid ones are kept |
| 15 | A made-up model, a negative number and a made-up task type are rejected |
| 16 | Instruction text placed in a field never reaches the form |
| 17 | `inferred` keeps only real field names that actually have a value |
| 18 | More than 10 lines is rejected |
| 19 | The prompt lists every valid model id and treats the description as data |

## `tests/schema-and-limits.test.ts` (5 tests, form schema and abuse limits)

| # | What it covers |
|---|---|
| 20 | A valid workload passes the form schema |
| 21 | Zero requests, a share above 1 and an empty list are rejected |
| 22 | One visitor is blocked after the per-IP limit; another visitor is not |
| 23 | The rate-limit window slides, so a visitor can try again later |
| 24 | One email address cannot be emailed more than the daily maximum |

## Do the tests catch real bugs?

Yes. Three deliberate breakages were tried and each made tests fail: raising the Meterline discount to 25% (test 8 failed), counting the caching saving twice (tests 7 and 11 failed), and letting any value through the intake check (tests 14 to 17 failed). The original code passes all 24.

## Not covered by automated tests

The live AI call, the database, the email service and the browser pages. These were checked by hand on the live site, and the offline scripts in `scripts/` exercise some of them.
