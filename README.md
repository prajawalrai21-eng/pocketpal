# PocketPal

PocketPal is a free web app that shows how much a team could save on its LLM API bill. The visitor describes how they use AI models, and PocketPal shows what they pay now, what they could pay, and why.

Live site: https://pocketpal-mu.vercel.app

## What it does

1. **Describe your usage.** Type it in plain English, or fill in the form. An AI reads the text and fills the form for you. You check and edit the values before anything is calculated, and guessed values are marked.
2. **See the savings.** Plain code (no AI) works out the cost using five levers, applied in a fixed order so nothing is counted twice: model downgrade, prompt caching, batch pricing, routing, and Meterline's flat 20% discount.
3. **Share or save.** Each report has a public link with no email or company in it. Visitors can leave an email after seeing results.

## Tech

- Next.js (App Router), TypeScript, Tailwind CSS
- Supabase (Postgres) for reports and leads
- Google Gemini (free tier) for reading the plain-English description only
- Resend for the confirmation email
- Upstash Redis for rate limits
- Vercel for hosting

## Documentation

| File | What it covers |
|---|---|
| [ARCHITECTURE.md](ARCHITECTURE.md) | How the pieces fit, why this stack, security, abuse limits, Lighthouse scores |
| [PROMPTS.md](PROMPTS.md) | The AI prompt, settings, and how it is protected from injected instructions |
| [MODEL_TIERS.md](MODEL_TIERS.md) | Quality tiers for each model, with sources |
| [PRICING_SOURCES.md](PRICING_SOURCES.md) | Where every price comes from |

## Run it locally

You need Node.js 20 or newer.

```
npm install
npm run dev
```

Then open http://localhost:3000.

Create a file named `.env.local` in the project root with these names (the values are your own keys; never commit this file):

```
GEMINI_API_KEY=
SUPABASE_URL=
SUPABASE_SECRET_KEY=
RESEND_API_KEY=
UPSTASH_REDIS_REST_URL=
UPSTASH_REDIS_REST_TOKEN=
```

Without Supabase and Resend the cost calculator still works. Without Upstash the rate limits fall back to memory.

## Notes

- Prices and tiers were checked on 17 to 20 December 2026 and will drift. See `PRICING_SOURCES.md` for the source of each price.
- The database is created with a short SQL script (tables `reports` and `leads`, with Row Level Security on). It was run in the Supabase SQL editor and is described in `ARCHITECTURE.md`.