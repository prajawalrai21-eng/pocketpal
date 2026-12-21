# BUILD_LOG.md

One entry per day. Hours are the candidate's own figures.

## Day 1 — 2026-12-16
**Hours worked:** 5
**Shipped today:** Read and simplified the brief. Chose the stack: Next.js, TypeScript, Tailwind, Zod, Supabase, Resend, Upstash, Vercel. Installed Node.js and VS Code, created the project with `create-next-app`, and had the starter page running on localhost.
**Learned:** What prompt caching and batch pricing are, and why the LLM must only read the description while code does the maths. How a Next.js project is laid out and how to run it.
**Stuck on:** Terminal commands run from the wrong folder (one level above the project), which produced "file not found" and the wrong `package.json`.
**Tomorrow:** Research official prices and quality tiers for at least six providers and turn them into data.

## Day 2 — 2026-12-17
**Hours worked:** 5
**Shipped today:** Read the official pricing pages for OpenAI, Anthropic, Google, Mistral, DeepSeek and Groq. Wrote `PRICING_SOURCES.md` and `MODEL_TIERS.md` (first draft). Turned them into `data/models.ts` (20 models, four tiers). Wrote the first cost function (`lib/cost.ts`) and the model-downgrade lever (`lib/downgrade.ts`).
**Learned:** Price and quality do not line up (a cheaper DeepSeek model scored higher than a dearer one). Providers differ on whether batch and caching combine, and some pages do not say.
**Stuck on:** Some quality scores were not on the leaderboard page, so four models stayed marked "provisional".
**Tomorrow:** Add the caching, batch, routing and Meterline levers and combine them without double-counting.

## Day 3 — 2026-12-18
**Hours worked:** 5
**Shipped today:** The remaining levers (`caching.ts`, `batch.ts`, `routing.ts`, `meterline.ts`) and `lib/optimize.ts`, which applies them in a fixed order. Input validation with Zod and the manual form. The AI intake: a Gemini call that fills the form, with strict checking of its answer, guesses marked, and rate limits.
**Learned:** A first routing version claimed savings on a workload that asked for frontier quality, so routing is now skipped there. Free-tier model names change (one Gemini model was retired for new users).
**Stuck on:** The form lost focus after one typed character (an input component was re-created on every keystroke).
**Tomorrow:** Set up the database for reports and leads.

## Day 4 — 2026-12-19
**Hours worked:** 5
**Shipped today:** Created the Supabase project and the `reports` and `leads` tables with Row Level Security on and no public policies.
**Learned:** Why the secret key must never have a `NEXT_PUBLIC_` prefix, and what Row Level Security does.
**Stuck on:** Nothing blocked me this day.
**Tomorrow:** Connect the server to the database and build the results page, lead capture and sharing.

## Day 5 — 2026-12-20
**Hours worked:** 6+
**Shipped today:** The full results page, lead capture with honeypot and limits, the confirmation email through Resend, the shareable report page with a generated preview image, shared rate limits in Upstash, Git and GitHub, the Vercel deployment, a Lighthouse run, a full visual redesign (named PocketPal, Nunito font), and the first versions of `PROMPTS.md` and `ARCHITECTURE.md`. Git was first used on this day, so work from days 1 to 4 appears in the history as commits made on day 5.
**Learned:** Lighthouse scored the home page 100 in all four categories and the shared report page 99/100/100/60 (its SEO score is lower on purpose, because the page is set to noindex). A pasted terminal command in an environment variable leaked a database password into a screenshot, so the credentials were reset.
**Stuck on:** The push was refused because commits carried a private email address (fixed with GitHub's no-reply address). A silent daily email limit made the page say the email failed.
**Tomorrow:** Meet the rest of the brief: tests, CI, the founder files, the retro and the README.

## Day 6 — 2026-12-21
**Hours worked:** 6+
**Shipped today:** Finalised the model tiers and pricing sources, wrote the automated tests (24) and the CI workflow, added server-side logging of AI errors, and wrote `TESTS.md`, `GTM.md`, `UNIT_ECONOMICS.md`, `LANDING_COPY.md`, `METRICS.md`, `RETRO.md` and the README decisions section. Fixed a lint error on the shared report page and checked that the CI run on GitHub passed.
**Learned:** The brief required more files than I had been working from, and they carry a lot of the marks, so I re-read all of it before finishing.
**Stuck on:** My extracted files landed in the wrong folder, one level above the project, and I had to move them with a terminal command.
**Tomorrow:** Submit.

## How Days 1 to 4 were spent

I am self-taught, so the first days were spent working out whether I could complete this assignment at my skill level at all. I took advice from experienced people on how to approach it, and I researched how to finish it with no financial cost (free tiers only) and which AI assistant could guide me through it. I worked about 5 hours a day on this, and the entries above show what was built in the same days: the setup, the price and tier research, the cost engine and the first database.

## Note on git history

Git was set up on Day 5 (2026-12-20). Work from Days 1 to 4 was done on my computer before that and appears in the history as commits made on Days 5 and 6, so the commit history covers 2 distinct days, not 5. I did not alter any commit dates.

## Assumptions made (no questions were asked during the week)

- **Meterline:** a fictional reseller of discounted LLM capacity. I assumed its 20% discount is flat and applies to whatever cost is left after the other levers.
- **Caching:** 90% of the repeated prompt is read from cache, and prompts with under 1,024 repeated tokens are not cached.
- **Routing:** 60% of requests are easy enough for a cheaper model, and never when frontier quality was asked for.
- **Batch and caching:** combined only where the provider's page says they stack; otherwise the better of the two is used.
- **Tiers:** cut points of 60, 40 and 20 on the Artificial Analysis score are my own choice, and the minimum tier per task type is a policy assumption.
- **Spend cap:** the AI key is on a free tier with no billing account, which I treated as the hard $5 a day limit.
- **Email:** with no domain, the email service can only deliver to the account owner's address. I left it that way and documented it.
- **Bonus items:** not attempted.