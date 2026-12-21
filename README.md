# PocketPal

PocketPal is a free web app for engineers and founders who pay for LLM APIs. You describe how you use models (in plain English or a form), and it shows what you pay now, which cheaper models would do the same job, and which discounts you are missing. Big savings are routed to Meterline, a (fictional) seller of discounted AI capacity; small savings get an honest answer.

**Live site:** https://pocketpal-mu.vercel.app
**Demo video:** TODO (add the link here)

## Screenshots

TODO: add at least three screenshots to a `docs/screenshots/` folder and replace the lines below. Suggested: the home page, the results page, and the shared report page on a phone.

```
![Home page](docs/screenshots/home.png)
![Results page](docs/screenshots/results.png)
![Shared report on mobile](docs/screenshots/shared-mobile.png)
```

## How it works

1. **Describe your usage.** An LLM reads your text and fills in a form. You check and edit every value, and guessed values are marked. The manual form works without the AI.
2. **See the savings.** Plain TypeScript works out the cost with five levers applied in a fixed order so nothing is counted twice: cheaper model, prompt caching, batch pricing, routing, and Meterline's flat 20% discount.
3. **Share or save.** Each report gets a public link with no email or company in it. You can leave an email after seeing your results.

More detail: [ARCHITECTURE.md](ARCHITECTURE.md).

## Quick start

You need Node.js 22 and npm.

**Install and run locally**

```
npm install
npm run dev
```

Open http://localhost:3000.

**Tests and checks**

```
npm test
npm run lint
npx tsc --noEmit
```

**Environment variables**

Create `.env.local` in the project root. It is ignored by git. Never commit it.

| Name | Used for |
|---|---|
| `GEMINI_API_KEY` | Reading the plain-English description (Google AI Studio, free tier) |
| `SUPABASE_URL` | Database address |
| `SUPABASE_SECRET_KEY` | Server-only database key (no `NEXT_PUBLIC_` prefix) |
| `RESEND_API_KEY` | Confirmation email |
| `UPSTASH_REDIS_REST_URL` | Shared rate limits (an `https://` address) |
| `UPSTASH_REDIS_REST_TOKEN` | Shared rate limits |

Without Supabase and Resend, the calculator still works. Without Upstash, rate limits fall back to server memory.

**Database.** Create a Supabase project and run the SQL for the `reports` and `leads` tables (Row Level Security on, no public policies) in its SQL editor. The table design is described in ARCHITECTURE.md section 4.

**Deploy.** Push to GitHub, import the repository in Vercel, and add the six variables above in Vercel's Environment Variables. Do not set `SITE_URL`; the app uses the request's own address. Every push to `main` redeploys.

## Decisions

Five trade-offs and why.

1. **The AI reads; code calculates.** An LLM fills in the form, but every cost figure comes from deterministic TypeScript. This costs some convenience (the visitor must review the form) and buys trust: the numbers are reproducible and testable, and a wrong model answer cannot reach a result.
2. **The AI key stays on a free tier as the hard spend cap.** A paid key with a budget alert would allow more traffic, but alerts do not stop spending. A free-tier key cannot be charged, so the $5 a day limit holds by construction. The price is a low ceiling on AI calls, softened by the manual form and our own limits.
3. **Conservative assumptions where providers are silent.** Several pricing pages do not say whether batch and caching discounts combine. The engine assumes they do not unless the page says so. Savings are sometimes understated, which is safer than promising money that is not there.
4. **Plain CSS bars instead of a chart library.** The chart shows five numbers. A library would add JavaScript for little gain and hurt the mobile Lighthouse score, which the brief grades. The trade-off is no hover tooltips.
5. **Free services with a fallback, not a domain.** Rate limits use Upstash Redis with an in-memory fallback, so the site degrades instead of failing. Email uses Resend without a verified domain, so it can only deliver to the account owner. That is a known limit, documented, and fixed by adding a domain.

## Documentation

| File | What it covers |
|---|---|
| [ARCHITECTURE.md](ARCHITECTURE.md) | System diagram, data flow, stack choices, abuse limits, scaling |
| [PROMPTS.md](PROMPTS.md) | The AI prompt, settings and tests |
| [MODEL_TIERS.md](MODEL_TIERS.md) | Quality tiers and where judgment was used |
| [PRICING_SOURCES.md](PRICING_SOURCES.md) | Every price with its source and date |
| [TESTS.md](TESTS.md) | The 24 automated tests |
| [BUILD_LOG.md](BUILD_LOG.md) | Day-by-day log |
| [RETRO.md](RETRO.md) | Retrospective |
| [GTM.md](GTM.md), [UNIT_ECONOMICS.md](UNIT_ECONOMICS.md), [METRICS.md](METRICS.md) | Go-to-market, economics and metrics |
| [LANDING_COPY.md](LANDING_COPY.md) | Landing page copy and FAQ |
| [CUSTOMER_CONVERSATIONS.md](CUSTOMER_CONVERSATIONS.md) | Notes from customer conversations |

## Notes

Meterline is a fictional company created for this assignment. Prices and quality tiers were checked between 17 and 20 December 2026 and will drift.
