# PRICING_SOURCES.md

Every price in the cost engine, with the official page it comes from and the date it was checked. Prices are USD per 1M tokens, standard (real-time) processing, short context, unless noted.

- **Checked dates:** pages were read on 2026-12-17. The Anthropic page was opened again on 2026-12-20 and matched. Prices change often, so re-open a link before relying on a number.
- **Where a number is derived:** OpenAI cache-write prices and the batch discounts are listed on the pages as shown in the detail tables in section 1; where we derived a value (for example a write price as a multiple of the input price) the detail tables say so.
- **Where a page does not say:** whether batch and caching combine is stated per provider in section 2. When unstated, the engine assumes they do not.

## Price list (every number in `data/models.ts`)

### OpenAI
- gpt-6.3-astra: input $8 / output $40 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-17
- Prompt caching (gpt-6.3-astra): write $10 / read $0.4 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-17
- Batch (gpt-6.3-astra): 50% off input and output — https://developers.openai.com/api/docs/pricing — checked 2026-12-17
- gpt-6.2-sol: input $2 / output $10 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-17
- Prompt caching (gpt-6.2-sol): write $2.5 / read $0.1 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-17
- Batch (gpt-6.2-sol): 50% off input and output — https://developers.openai.com/api/docs/pricing — checked 2026-12-17
- gpt-6.1-terra: input $1 / output $5 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-17
- Prompt caching (gpt-6.1-terra): write $1.25 / read $0.05 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-17
- Batch (gpt-6.1-terra): 50% off input and output — https://developers.openai.com/api/docs/pricing — checked 2026-12-17
- gpt-6-luna: input $0.1 / output $0.5 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-17
- Prompt caching (gpt-6-luna): write $0.125 / read $0.01 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-17
- Batch (gpt-6-luna): 50% off input and output — https://developers.openai.com/api/docs/pricing — checked 2026-12-17

### Anthropic
- Claude Fable 5.2: input $8 / output $40 per 1M tokens — https://platform.claude.com/docs/about-claude/pricing — checked 2026-12-20
- Prompt caching (Claude Fable 5.2): write $10 / read $0.2 per 1M tokens — https://platform.claude.com/docs/about-claude/pricing — checked 2026-12-20
- Batch (Claude Fable 5.2): 50% off input and output — https://platform.claude.com/docs/about-claude/pricing — checked 2026-12-20
- Claude Opus 5.5: input $4 / output $20 per 1M tokens — https://platform.claude.com/docs/about-claude/pricing — checked 2026-12-20
- Prompt caching (Claude Opus 5.5): write $5 / read $0.2 per 1M tokens — https://platform.claude.com/docs/about-claude/pricing — checked 2026-12-20
- Batch (Claude Opus 5.5): 50% off input and output — https://platform.claude.com/docs/about-claude/pricing — checked 2026-12-20
- Claude Sonnet 5.5: input $2 / output $10 per 1M tokens — https://platform.claude.com/docs/about-claude/pricing — checked 2026-12-20
- Prompt caching (Claude Sonnet 5.5): write $2.5 / read $0.1 per 1M tokens — https://platform.claude.com/docs/about-claude/pricing — checked 2026-12-20
- Batch (Claude Sonnet 5.5): 50% off input and output — https://platform.claude.com/docs/about-claude/pricing — checked 2026-12-20
- Claude Haiku 5.5: input $0.1 / output $0.5 per 1M tokens — https://platform.claude.com/docs/about-claude/pricing — checked 2026-12-20
- Prompt caching (Claude Haiku 5.5): write $0.125 / read $0.01 per 1M tokens — https://platform.claude.com/docs/about-claude/pricing — checked 2026-12-20
- Batch (Claude Haiku 5.5): 50% off input and output — https://platform.claude.com/docs/about-claude/pricing — checked 2026-12-20

### Google
- gemini-4-argon: input $4 / output $20 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-17
- Prompt caching (gemini-4-argon): no separate write fee / read $0.2 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-17
- Batch (gemini-4-argon): 50% off input and output — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-17
- gemini-3.8-flash: input $0.75 / output $3.75 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-17
- Prompt caching (gemini-3.8-flash): no separate write fee / read $0.075 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-17
- Batch (gemini-3.8-flash): 50% off input and output — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-17
- gemini-3.5-flash-lite: input $0.3 / output $2.5 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-17
- Prompt caching (gemini-3.5-flash-lite): no separate write fee / read $0.03 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-17
- Batch (gemini-3.5-flash-lite): 50% off input and output — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-17

### Mistral
- Mistral Large 4: input $0.7 / output $2.1 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-17
- Prompt caching (Mistral Large 4): no separate write fee / read $0.07 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-17
- Batch (Mistral Large 4): 50% off input and output — https://docs.mistral.ai/inference/pricing — checked 2026-12-17
- Mistral Medium 3.5: input $1.5 / output $7.5 per 1M tokens — https://docs.mistral.ai/models/pricing — checked 2026-12-17
- Prompt caching (Mistral Medium 3.5): no separate write fee / read $0.15 per 1M tokens — https://docs.mistral.ai/models/pricing — checked 2026-12-17
- Batch (Mistral Medium 3.5): 50% off input and output — https://docs.mistral.ai/models/pricing — checked 2026-12-17
- Mistral Small 4: input $0.15 / output $0.6 per 1M tokens — https://docs.mistral.ai/models/pricing — checked 2026-12-17
- Prompt caching (Mistral Small 4): no separate write fee / read $0.015 per 1M tokens — https://docs.mistral.ai/models/pricing — checked 2026-12-17
- Batch (Mistral Small 4): 50% off input and output — https://docs.mistral.ai/models/pricing — checked 2026-12-17
- Ministral 3 (3B): input $0.1 / output $0.1 per 1M tokens — https://docs.mistral.ai/models/pricing — checked 2026-12-17
- Prompt caching (Ministral 3 (3B)): no separate write fee / read $0.01 per 1M tokens — https://docs.mistral.ai/models/pricing — checked 2026-12-17
- Batch (Ministral 3 (3B)): 50% off input and output — https://docs.mistral.ai/models/pricing — checked 2026-12-17

### DeepSeek
- deepseek-v4-pro: input $1.32 / output $3.96 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-17
- Prompt caching (deepseek-v4-pro): no separate write fee / read $0.044 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-17
- deepseek-flash (V4.1 Flash): input $0.3 / output $1.2 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-17
- Prompt caching (deepseek-flash (V4.1 Flash)): no separate write fee / read $0.006 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-17

### Groq (open-weight models)
- gpt-oss-120b: input $0.33 / output $0.71 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-17
- Prompt caching (gpt-oss-120b): no separate write fee / read $0.165 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-17
- Batch (gpt-oss-120b): 50% off input and output — https://console.groq.com/docs/models — checked 2026-12-17
- gpt-oss-20b: input $0.17 / output $0.36 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-17
- Prompt caching (gpt-oss-20b): no separate write fee / read $0.085 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-17
- Batch (gpt-oss-20b): 50% off input and output — https://console.groq.com/docs/models — checked 2026-12-17
- Qwen3.8-27B (preview): input $0.8 / output $4 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-17
- Prompt caching (Qwen3.8-27B (preview)): not offered — https://console.groq.com/docs/models — checked 2026-12-17
- Batch (Qwen3.8-27B (preview)): 50% off input and output — https://console.groq.com/docs/models — checked 2026-12-17

## 1. Prices by provider

### OpenAI
Source: https://developers.openai.com/api/docs/pricing (also https://openai.com/api/pricing/). Copy read 2026-12-16.

| Model | Input | Cached input (read) | Output |
|---|---|---|---|
| gpt-6.3-astra | 8.00 | 0.40 | 40.00 |
| gpt-6.2-sol | 2.00 | 0.10 | 10.00 |
| gpt-6.1-terra | 1.00 | 0.05 | 5.00 |
| gpt-6-luna | 0.10 | 0.01 | 0.50 |

- Batch: 50% of standard input and output (page example: gpt-6.3-astra batch is $4.00 in / $20.00 out).
- Cache writes are billed separately on these models. Astra 6.3: $10.00 (30 min) / $20.00 (12 h). Sol 6.2: $2.50 / $5.00. Luna 6: $0.125 / $0.25. Terra 6.1: $1.25 / $2.50. Derived by us: 30-min write = 1.25x input, 12-h write = 2.5x input.

### Anthropic
Source: https://platform.claude.com/docs/about-claude/pricing . Page read 2026-12-17.

| Model | Input | Output | 5-min cache write | 1-h cache write | Cache read | Batch in / out |
|---|---|---|---|---|---|---|
| Claude Fable 5.2 | 8.00 | 40.00 | 10.00 | 16.00 | 0.20 | 4.00 / 20.00 |
| Claude Opus 5.5 | 4.00 | 20.00 | 5.00 | 8.00 | 0.20 | 2.00 / 10.00 |
| Claude Sonnet 5.5 | 2.00 | 10.00 | 2.50 | 4.00 | 0.10 | 1.00 / 5.00 |
| Claude Haiku 5.5 (prompts up to 100K) | 0.10 | 0.50 | 0.125 | 0.20 | 0.01 | 0.05 / 0.25 |

- Haiku 5.5 prompts over 100K tokens cost more (in $0.50 / out $2.50); ignore for the MVP and note it as a simplification.
- The page says caching multipliers stack with the Batch API discount.

### Google (Gemini API)
Source: https://ai.google.dev/gemini-api/docs/pricing . Copy read was dated 2026-10-27, so it includes dated price changes. Re-check live.

| Model | Input | Cached input | Output | Batch in / out |
|---|---|---|---|---|
| gemini-4-argon (from 1 Dec 2026) | 4.00 | 0.20 (implicit only) | 20.00 | 2.00 / 10.00 |
| gemini-3.8-flash (to 31 Dec 2026) | 0.75 | 0.075 | 3.75 | 0.375 / 1.875 |
| gemini-3.8-flash (from 1 Jan 2027) | 1.50 | 0.15 | 7.50 | 0.75 / 3.75 |
| gemini-3.5-flash-lite | 0.30 | 0.03 | 2.50 | 0.15 / 1.25 |

- Batch is 50% of standard.
- Explicit caching also charges a storage fee per hour (Flash: $0.50/1M tokens/hour now, $1.00 from 1 Jan 2027; Flash-Lite: $1.00). The MVP ignores storage fees; say so in the report footnote.
- Gemini 3.8 Flash has a scheduled price rise on 1 January 2027. Use today's price and show a note.

### Mistral
Sources: https://docs.mistral.ai/inference/pricing and https://docs.mistral.ai/models/pricing . Copies read 2026-12-16 or undated.

| Model | Input | Cached input | Output |
|---|---|---|---|
| Mistral Large 4 | 0.70 | 0.07 | 2.10 |
| Mistral Medium 3.5 | 1.50 | 0.15 | 7.50 |
| Mistral Small 4 | 0.15 | 0.015 | 0.60 |
| Ministral 3 (3B) | 0.10 | 0.01 | 0.10 |

- Batch: 50% (Mistral's pricing page says "Save 50% on batch API requests": https://mistral.ai/fr/pricing ). The docs page has a batch column but shows no percentage.
- CONFLICT: the two Mistral docs pages disagree. `/models/pricing` lists Large 3 ($0.50 / $1.50) as the flagship, while `/inference/pricing` lists Large 4. We used Large 4 (newer). Cached prices for Medium 3.5, Small 4 and Ministral 3B come only from `/models/pricing` (the other page shows a dash). Verify before relying on them.

### DeepSeek
Source: https://api-docs.deepseek.com/quick_start/pricing . Copy read 2026-12-16.

| Model | Input, cache hit (peak / off-peak) | Input, cache miss (peak / off-peak) | Output (peak / off-peak) |
|---|---|---|---|
| deepseek-v4-pro | 0.044 / 0.022 | 1.32 / 0.66 | 3.96 / 1.98 |
| deepseek-flash (V4.1 Flash) | 0.006 / 0.003 | 0.30 / 0.15 | 1.20 / 0.60 |

- Peak hours: 01:00-04:00 and 06:00-10:00 UTC, Monday to Friday, excluding Chinese public holidays. Off-peak is half the peak price.
- No batch API is mentioned on the page, so batch savings = 0 for DeepSeek.
- Caching is automatic; there is no cache write fee.
- DECISION FOR THE ENGINE: use the peak price as the default (conservative) and say so, or let the user choose.

### Groq (hosted open-weight models)
Sources: https://console.groq.com/docs/models , https://console.groq.com/docs/batch , https://console.groq.com/docs/prompt-caching . Copies read 2026-12-16.

| Model | Input | Output |
|---|---|---|
| openai/gpt-oss-120b | 0.33 | 0.71 |
| openai/gpt-oss-20b | 0.17 | 0.36 |
| Qwen3.8-27B (PREVIEW model) | 0.80 | 4.00 |

- Batch: 50% off all tokens (24 h to 7 days window).
- Caching: 50% off cached input tokens on gpt-oss models only, no write fee.
- The batch discount does NOT stack with the caching discount (stated on both Groq docs pages). The engine must apply only one of them to the same tokens.
- Llama 3.1 8B and Llama 3.3 70B are listed as "Contact sales" with no public price, so they cannot be used in the engine.
- CONFLICT: several third-party sites still show gpt-oss-120b at $0.15 / $0.60. The official Groq page shows $0.33 / $0.71. We used the official page.

## 2. Discount rules the engine needs

| Provider | Cache read | Cache write fee | Batch | Caching + batch stack? |
|---|---|---|---|---|
| OpenAI | listed per model | 1.25x (30 min) or 2.5x (12 h), derived | 50% | Not stated on the pages we read. The engine assumes NO (conservative) |
| Anthropic | 0.1x, or 0.05x on Opus 5.5 / Sonnet 5.5 | 1.25x (5 min), 2x (1 h) | 50% | Yes (stated) |
| Google | listed per model | none on implicit; storage fee on explicit | 50% | Yes. The page lists a separate batch price for cached input |
| Mistral | listed per model | none stated | 50% | Not stated on the pages we read. The engine assumes NO (conservative) |
| DeepSeek | automatic, listed | none | none | n/a (no batch API) |
| Groq | 50% | none | 50% | No (stated on both Groq docs pages) |

How the engine uses the last column (`batchStacksWithCache` in `data/models.ts`): where the answer is Yes, batch pricing and caching are combined on the batchable share of requests. Where the answer is No or "not stated", the engine applies only the better of the two to that share, so savings are never overstated. If a provider later documents that the two combine, change the flag to `true` for that provider's models and update this table.

## 3. Official source list

1. https://developers.openai.com/api/docs/pricing
2. https://platform.claude.com/docs/about-claude/pricing
3. https://ai.google.dev/gemini-api/docs/pricing
4. https://docs.mistral.ai/inference/pricing
5. https://docs.mistral.ai/models/pricing
6. https://api-docs.deepseek.com/quick_start/pricing
7. https://console.groq.com/docs/models
8. https://console.groq.com/docs/batch
9. https://console.groq.com/docs/prompt-caching
10. https://mistral.ai/fr/pricing (Mistral batch discount only)
