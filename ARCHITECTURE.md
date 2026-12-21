# ARCHITECTURE.md

PocketPal is a free web app that estimates how much a team could save on LLM API costs. It was built for the Meterline "LLM Cost Optimizer" brief.

Live site: https://pocketpal-mu.vercel.app
Code: https://github.com/prajawalrai21-eng/pocketpal

## 1. Overview

```
Browser                         Server (Vercel functions)                 Services
-------                         -------------------------                 --------
Describe usage  --POST /api/intake-->  length check, rate limit  -->  Gemini (free tier)
Review form     <-- checked fields --  Zod checks every field
Calculate       (runs in browser using the same deterministic engine)
Share link      --POST /api/report--> validate, recalculate, save -->  Supabase Postgres
Email form      --POST /api/lead----> validate, limits, save lead -->  Supabase Postgres
                                      send confirmation email    -->  Resend
Open /r/<id>    <-- server-rendered report + preview image <------  Supabase Postgres
Rate limit counters                                              -->  Upstash Redis
```

### Data flow, from plain English to final report

```mermaid
flowchart TD
  A[Visitor types a description] --> B[POST /api/intake]
  B --> C{Under 1,500 characters and under the rate limits?}
  C -- no --> M[Friendly message, manual form]
  C -- yes --> D[Gemini reads the text and returns JSON]
  D --> E[cleanLines: Zod checks every field]
  E --> F[Form filled in, guesses marked, blanks flagged]
  D -. AI fails .-> M
  M --> F
  F --> G[Visitor reviews, edits, presses Calculate]
  G --> H[optimizeWorkload: downgrade, caching, batch, routing, Meterline]
  H --> I[Results page: headline numbers, per-line reasons, top 3, lever chart]
  I --> J[Share: server recalculates and saves to Supabase]
  J --> K[Public page /r/id with preview image]
  I --> L[Lead form: saved to Supabase, confirmation email via Resend]
```

The AI appears once, at the start, and only fills in a form. Everything after the visitor presses Calculate is plain TypeScript.

Three principles run through the design:

1. **The AI only reads, code does the maths.** The LLM turns text into form fields. Every number in the results comes from TypeScript in `lib/`.
2. **Never trust the browser.** The server re-validates every request and recalculates every saved report itself.
3. **Secrets stay on the server.** No key is in the repository or the client bundle.

## 2. Frontend choice and why

**Next.js (App Router) with TypeScript and Tailwind CSS**, hosted on Vercel.

- **Server functions keep keys private.** Route handlers in `app/api/` call Gemini, Supabase and Resend. The browser never receives those keys. A plain single-page app would need a separate backend for this.
- **One codebase for pages, API and share previews.** The public report page, its Open Graph and Twitter preview images (`opengraph-image.tsx`, `twitter-image.tsx`) and the API all live in one project and deploy with one `git push`.
- **Fast by default.** The home page is prerendered. The report page is a server component that streams the report from the database inside a `<Suspense>` boundary, which is required because the project enables `cacheComponents`.
- **TypeScript end to end.** The Zod schemas in `lib/schema.ts` and `lib/leadSchema.ts` define the rules once, and both the form and the server use them.
- **Tailwind with no UI kit and no template.** Every component is written by hand. The chart is built from CSS bars instead of a chart library, to keep the JavaScript small. The font (Nunito) is installed from the `@fontsource-variable/nunito` package and served from the same site, so no request goes to Google Fonts. There are no images on the home page.

Alternatives considered: a Vite single-page app (needs a separate server for secrets), and a server-rendered framework in another language (loses shared TypeScript types).

## 3. The cost engine

All code is in `lib/` and is covered by runnable scripts in `scripts/`. Every price comes from `data/models.ts`, and each price traces to an official page recorded in `PRICING_SOURCES.md`. Quality tiers and their evidence are in `MODEL_TIERS.md`.

Levers are applied in a fixed order, each on what is left after the one before, so nothing is counted twice:

1. **Cheaper model** (`downgrade.ts`): the cheapest model that meets the minimum tier for the task type and quality need.
2. **Prompt caching** (`caching.ts`): applies to the repeated share of the prompt. Assumes 90% of the repeated prefix is read from cache, and prompts under 1,024 repeated tokens are not cached.
3. **Batch pricing** (`batch.ts`): applies to the share that can wait up to 24 hours. Combines with caching only where the provider documents that they stack. Otherwise the better of the two is used on that share.
4. **Routing** (`routing.ts`): assumes 60% of requests are simple enough for a cheaper model. It is skipped for frontier-quality workloads, and the target model must meet the task's minimum tier and must not have a provisional tier.
5. **Meterline discount** (`meterline.ts`): a flat 20% committed-capacity discount on what remains.

`optimize.ts` runs the levers for each workload line and returns a report. Each lever's savings are recorded per step, and the five lever savings add up exactly to the total saving. Assumptions are shown on the results page.

Verdicts:

- Savings of $1,000 a month or more: the Meterline box is shown prominently.
- Savings under $50 a month, or an already-efficient setup: an honest "not much to save" message and a "Tell me when prices drop" signup.
- Otherwise: standard results.

## 4. Data and security

**Database: Supabase (Postgres, free plan).** Two tables:

- `reports(id, input, result, created_at)` holds only workloads and calculated results. It has no personal data, which is why report links can be public.
- `leads(id, email, company, role, spend_band, kind, report_id, created_at)` holds the visitor's details. Leads are never shown on a report.

**Row Level Security is on for both tables, with no policies.** That means no key meant for browsers could read or write them. The server uses a secret key (`SUPABASE_SECRET_KEY`, no `NEXT_PUBLIC_` prefix) that only exists in server code (`lib/db.ts`) and in Vercel's environment settings. The key's role has explicit grants on the two tables.

**Report links.** An id is 12 characters from 9 random bytes (72 bits), so ids cannot be guessed or counted. The report page checks the id format before querying. Report pages are marked `noindex` so shared links do not appear in search results. This costs the report page its Lighthouse SEO score (60), which is a deliberate privacy trade-off, and SEO is not one of the required scores.

**Server-side recalculation.** `/api/report` and `/api/lead` accept only the workload inputs from the browser. They validate them with Zod and compute the report again on the server before saving, so nobody can save a fake report.

**Secrets.** `.env.local` is ignored by Git (checked with `git check-ignore`). Production secrets live in Vercel's Environment Variables. The only variables are `GEMINI_API_KEY`, `SUPABASE_URL`, `SUPABASE_SECRET_KEY`, `RESEND_API_KEY`, `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`. `SITE_URL` is intentionally not set in production, and the code falls back to the request's own address. Error messages never print a key, an address or a password.

## 5. Abuse protection

| Protection | Limit | Where |
|---|---|---|
| Description length | 1,500 characters | `app/api/intake/route.ts`, checked before any AI call |
| AI calls per visitor | 5 per 10 minutes | `lib/sharedLimits.ts` |
| AI calls, all visitors | 300 per day | `lib/sharedLimits.ts` |
| Signups per visitor | 5 per hour (also applied to creating share links, counted separately) | `lib/sharedLimits.ts` |
| Emails per address | 2 per day | `lib/sharedLimits.ts` |
| Emails, all visitors | 50 per day (below Resend's free allowance) | `lib/sharedLimits.ts` |
| Bot trap | A hidden form field. If filled, the request pretends to succeed and saves nothing. | `app/api/lead/route.ts` |
| AI output size | At most 1,500 tokens per call | `lib/intake.ts` |

**Shared counters.** Counters are stored in Upstash Redis (free), so they are shared by every serverless instance. Each counter is an `INCR` with an expiry set in the same transaction. Email addresses are hashed before they are used in a key. If Upstash is missing or down, each check falls back to in-memory counters in `lib/limits.ts`, so the site keeps working with weaker protection instead of failing.

**Hard cap on spend.** The brief says a visitor must not be able to run up more than $5 a day on the AI key. The design uses layers:

1. The Gemini key belongs to a Google AI Studio project on the **free tier with no billing account attached**, so the provider cannot charge anything. At the free tier's limits it refuses requests, and the app then shows the manual form.
2. The app's own limits bound the volume: 300 calls a day in total, each with at most 1,500 characters of input and 1,500 tokens of output.
3. The cost of every other service is also zero: Supabase, Upstash, Resend and Vercel are all on free plans.

If a billing account is ever attached to the AI key, set a budget alert and a quota in that provider's console and lower the daily limit in `lib/sharedLimits.ts` before the change.

## 6. Email

Resend sends a confirmation with a link to the report (`lib/email.ts`). Only numbers and our own wording go into the email, never the visitor's free text. The lead is saved first, and a failed email never fails the signup. The page tells the visitor honestly whether the email was sent, skipped by the limits, or failed.

**Known limit:** without a verified sending domain, Resend can only deliver from `onboarding@resend.dev` to the account owner's own address. In production with a domain, set `EMAIL_FROM` and verify the domain. This is a Resend sandbox rule, not a bug.

## 7. Performance and accessibility

Measured with PageSpeed Insights (Lighthouse, mobile) on the deployed site on 2026-12-20:

| Page | Performance | Accessibility | Best Practices | SEO |
|---|---|---|---|---|
| Home | 100 | 100 | 100 | 100 |
| Shared report | 99 | 100 | 100 | 60 (deliberate `noindex`) |

How the scores are kept high: no client-side chart or UI library, a self-hosted variable font, no images on the page, a mostly static home page, and a form built with labelled inputs, visible focus rings, colour contrast above 4.5:1, and `aria-live` regions for results and errors. After each result appears, focus moves to it.

## 8. Naming

The product is called PocketPal. The name and tagline live in one file (`lib/brand.ts`), so renaming means editing that file.

## 9. Known limitations and next steps

- Prices are list prices as of 2026-12-17 and change often. `DATA_AS_OF` is shown on every results page.
- Quality tiers come from the Artificial Analysis index, which is re-versioned often, so scores differ between its pages. `deepseek-flash` is a borderline T2 (scores of 38 to 41 against a cut of 40), and `MODEL_TIERS.md` says so.
- The AI call has no explicit timeout of its own; latency is bounded by short input and output caps and the platform's function limit (see section 10). Adding an abort timer that falls back to the manual form is a next step.
- The rate limit uses fixed time slots, so a visitor can use up the limit at the end of one slot and again at the start of the next.
- Visitor IP addresses come from the `x-forwarded-for` header, which Vercel sets itself. Behind a different host this should be revisited.
- Transactional email to arbitrary addresses needs a verified domain (see section 6).
- Bonus items from the brief were left until the MVP worked end to end.

## 10. How LLM cost and latency are kept bounded

**Cost.** One AI call happens per "read my description" press, and nowhere else.

| Bound | Value | Effect |
|---|---|---|
| Input per call | at most 1,500 characters, plus a fixed system prompt (roughly 700 tokens, estimated) | A call can never be large |
| Output per call | at most 1,500 tokens (`maxOutputTokens`) | The reply can never be large |
| Calls per visitor | 5 per 10 minutes | One person cannot loop the endpoint |
| Calls in total | 300 per day | A hard daily ceiling for all visitors |
| Key type | Google AI Studio free tier, no billing account | The provider refuses requests instead of charging |

Even if the free tier were replaced by a paid one at the model's list price (about $0.30 per 1M input and $2.50 per 1M output tokens), 300 calls of roughly 1,000 input and 500 output tokens would cost about $0.50 a day, well below the brief's $5 limit.

**Latency.** The page waits for one short model call (a small prompt and a short JSON reply), and a fallback model is tried only if the first fails. Everything else is pure arithmetic that runs in milliseconds, so the results appear instantly after the visitor presses Calculate. If the AI is slow or down, the visitor can fill in the form by hand at any time.

## 11. What would change at 10,000 reports a day

10,000 reports a day is about one every nine seconds on average, and perhaps 1 to 2 a second at a busy peak. The cost engine is not the problem: it is a few milliseconds of CPU per report. These parts would break first, in this order:

1. **The AI free tier.** Its daily request limits are lower than that, and the app's own cap is 300 a day. Move to a paid tier with a budget and alerts, raise the cap, and cache answers for repeated descriptions. At about 1,500 input and 300 output tokens per call, 10,000 calls cost roughly $12 a day (15M input tokens at $0.30 and 3M output tokens at $2.50 per 1M).
2. **Database size and writes.** Every shared report is a row. Keep only shared reports (already the case), store the input and not the full result, add an expiry for old reports, and move off the free plan.
3. **Rate-limit counters.** Each request makes one to three Redis commands, which would exceed a free plan. Move to a paid plan or a token-bucket limiter at the edge.
4. **Email.** Confirmation emails need a verified domain and a paid plan, and sending should move to a queue with retries.
5. **Preview images.** Generated on demand today. At this scale they should be cached at the CDN (long cache headers) so each report renders its image once.

Not changing: the cost engine and the report page, which are stateless, so more traffic only means more server instances.
