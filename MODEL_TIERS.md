# MODEL_TIERS.md

Models are grouped into quality tiers, and each task type has a minimum tier. The cost engine uses this to decide which cheaper models are a fair swap.

- **Status:** 20 December 2026. All 20 placements now have a score; none are provisional.
- **Evidence:** the Artificial Analysis (AA) Intelligence Index, an independent leaderboard that scores many models on one scale: https://artificialanalysis.ai/leaderboards/models . Most scores below were read from that page on 2026-12-17. Four models missing from it were looked up on their own AA model pages on 2026-12-20 (linked in the table).
- **Caveat:** the page did not show its index version or date, and the scores are for specific reasoning settings (Max, High, Low). AA's own v5 announcement ( https://artificialanalysis.ai/es/articles/artificial-analysis-intelligence-index-v5 ) says most open-weight models score under 10 on v5, which does not match every score below. The DeepSeek, Mistral and gpt-oss scores may come from a different index version. AA re-versions its index often, so the same model can show different scores on different AA pages. That is why a few rows give a range. Re-check the borderline rows before submission.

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
| Google | gemini-3.8-flash | 59 | T2 (upper edge) | [AA model page](https://artificialanalysis.ai/models/gemini-3-8-flash), high reasoning (medium 57, low 52), index v4.1.1. Some newer v5 pages show lower numbers because the scale changed |
| Mistral | Ministral 3 (3B) | 7 | T4 | [AA model page](https://artificialanalysis.ai/models/ministral-3-3b). Other AA pages show 5 or 6. Every reading is under 20 |
| Groq (open) | openai/gpt-oss-20b | 14 | T4 | [AA model page](https://artificialanalysis.ai/models/gpt-oss-20b-low), low reasoning. High reasoning is not scored on the current index. An old 2025 score of 48 is from a legacy index and is not comparable |
| Groq (open) | Qwen3.8-27B (preview) | 35 | T3 | [AA model page](https://artificialanalysis.ai/models/qwen3-8-27b-non-reasoning), non-reasoning mode. Reasoning modes score 44 to 52 (T2). We do not know which mode Groq runs, so we use the cautious T3. Preview model |

### Things worth knowing
- **Borderline:** deepseek-flash is T2 at 41, but AA pages show 38 to 41 depending on the index version, and the T2/T3 line is 40. It could be T3 on a stricter reading.
- Price and quality do not line up. DeepSeek Flash (41) scores higher than DeepSeek Pro (23) while costing less, and Mistral Large 4 scores 26 while Claude Sonnet 5.5 scores 55 at a higher price. The engine should compare tier and price separately, never assume the pricier model is better.
- DeepSeek has only two current models, so it has no true "mid-tier". Mention this in the report.
- Groq's Llama models have no public price, so they are excluded.

### Where we had to use judgment
- **Tier bands.** The cut points (60, 40 and 20) are our own choice. Artificial Analysis publishes scores, not tiers.
- **Scores differ between index versions.** The same model can show different numbers on different Artificial Analysis pages. We used the number on the model's own page and listed the range where it differed.
- **Reasoning setting.** Scores are for a specific reasoning setting (for example "high" or "low"). Where we did not know which setting a provider runs, we used the cautious reading: Qwen3.8-27B on Groq is T3 from its non-reasoning score, although its reasoning modes score in T2.
- **Borderline model.** `deepseek-flash` scores 38 to 41 across pages and the T2/T3 cut is 40. We placed it in T2 using the score on the current model page.
- **No true mid-tier for DeepSeek.** It has only two current models.
- **Minimum tier per task.** The table in section 3 is a policy assumption, not a benchmark result.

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
3. Add the AA page link for any new model, and note the reasoning setting the score is for.
