# MODEL_TIERS.md

Models are grouped into quality tiers, and each task type has a minimum tier. The cost engine uses this to decide which cheaper models are a fair swap.

- **Status:** DRAFT, 17 December 2026. Re-check scores before submission.
- **Evidence:** the Artificial Analysis (AA) Intelligence Index, an independent leaderboard that scores many models on one scale: https://artificialanalysis.ai/leaderboards/models . Scores below were read from that page on 2026-12-17.
- **Caveat:** the page did not show its index version or date, and the scores are for specific reasoning settings (Max, High, Low). AA's own v5 announcement ( https://artificialanalysis.ai/es/articles/artificial-analysis-intelligence-index-v5 ) says most open-weight models score under 10 on v5, which does not match every score below. The DeepSeek, Mistral and gpt-oss scores may come from a different index version. Treat the open-weight rows as provisional and re-check them.

## 1. Tier definitions

Tiers are set by score bands, not by model names or prices. A model's price does not decide its tier.

| Tier | AA score | Meaning |
|---|---|---|
| T1 Frontier | 60 or more | Best available; for hard reasoning and agent work |
| T2 Strong | 40 to 59 | Very capable; fine for most production work |
| T3 Capable | 20 to 39 | Solid on well-defined tasks |
| T4 Light | under 20, or unscored small models | Cheapest; for simple, high-volume tasks |

## 2. Model placements

| Provider | Model | AA score | Tier | Evidence |
|---|---|---|---|---|
| Anthropic | Claude Fable 5.2 | 65 | T1 | AA leaderboard |
| OpenAI | gpt-6.3-astra | 64 | T1 | AA leaderboard |
| Anthropic | Claude Opus 5.5 | 59 | T2 (upper edge) | AA leaderboard |
| OpenAI | gpt-6.2-sol | 57 | T2 | AA leaderboard |
| Anthropic | Claude Sonnet 5.5 | 55 | T2 | AA leaderboard |
| OpenAI | gpt-6.1-terra | 51 | T2 | AA leaderboard |
| Google | gemini-4-argon | 51 | T2 | AA leaderboard ("Gemini 4 Argon High") |
| DeepSeek | deepseek-flash (V4.1 Flash) | 41 | T2 | AA leaderboard ("V4.1 Flash 1214 Max") |
| Anthropic | Claude Haiku 5.5 | 37 | T3 | AA leaderboard |
| OpenAI | gpt-6-luna | 28 | T3 | AA leaderboard |
| Mistral | Mistral Large 4 | 26 | T3 | AA leaderboard ("Large 4 High") |
| DeepSeek | deepseek-v4-pro | 23 | T3 | AA leaderboard ("V4 Pro 0813 Max") |
| Google | gemini-3.5-flash-lite | 12 | T4 | AA leaderboard |
| Mistral | Mistral Medium 3.5 | 5 | T4 | AA leaderboard (check version) |
| Mistral | Mistral Small 4 | 4 | T4 | AA leaderboard ("Small 4 Reasoning") |
| Groq (open) | openai/gpt-oss-120b | 4 | T4 | AA leaderboard (check version) |
| Google | gemini-3.8-flash | not shown | T2 (PROVISIONAL) | Not on the page we read. Replace with its AA score |
| Mistral | Ministral 3 (3B) | not shown | T4 (PROVISIONAL) | AA lists it among the lowest cost per task: https://artificialanalysis.ai/leaderboards/models |
| Groq (open) | openai/gpt-oss-20b | not shown | T4 (PROVISIONAL) | Replace with AA score: https://artificialanalysis.ai/providers/groq |
| Groq (open) | Qwen3.8-27B (preview) | not shown | T3 (PROVISIONAL) | Preview model, no score found |

### Things worth knowing
- Price and quality do not line up. DeepSeek Flash (41) scores higher than DeepSeek Pro (23) while costing less, and Mistral Large 4 scores 26 while Claude Sonnet 5.5 scores 55 at a higher price. The engine should compare tier and price separately, never assume the pricier model is better.
- DeepSeek has only two current models, so it has no true "mid-tier". Mention this in the report.
- Groq's Llama models have no public price, so they are excluded.

## 3. Minimum tier by task type and quality requirement

This table is OUR POLICY (an assumption), not a published benchmark. The reasoning: simple, well-defined jobs rarely need top models, while open-ended reasoning does.

| Task type | "Cheapest that works" | "Good enough is fine" | "Must stay frontier" |
|---|---|---|---|
| Classification / extraction | T4 | T3 | T1 |
| Summarisation | T3 | T3 | T1 |
| Chat | T3 | T2 | T1 |
| RAG / Q&A | T3 | T2 | T1 |
| Code generation | T2 | T2 | T1 |
| Agentic / multi-step | T2 | T2 | T1 |

A model qualifies for a workload line if its tier number is the minimum tier or better (T1 is better than T2, and so on).

## 4. How to refresh this file
1. Open https://artificialanalysis.ai/leaderboards/models and search each model.
2. Update the score, then re-apply the tier bands in section 1.
3. Replace every PROVISIONAL row and add the AA page link for that model.
