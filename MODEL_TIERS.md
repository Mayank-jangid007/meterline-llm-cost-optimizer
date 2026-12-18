# Model quality tiers

Quality here is a simple 1-5 scale. Deliberately simple. A recommendation
should fit in one sentence, something like "cheapest model that still meets
your quality bar", and a tier does that in a way a benchmark table never
will. A model only gets recommended if its tier is at least what you asked
for. Your quality choice maps straight onto this: frontier is 5, high 4,
standard 3, basic 2.

| Tier | Meaning | Models |
|---|---|---|
| 5 Frontier | Best reasoning and coding available | GPT-6 Astra, Claude Opus 5.5, Gemini 4 Argon |
| 4 High | Strong production default | GPT-6.1 Terra, Claude Sonnet 5.5, Gemini 3.8 Flash, Mistral Large 4, Mistral Medium 3.5, DeepSeek V4 Pro |
| 3 Standard | Fine for chat, RAG, classification at volume | GPT-6 Luna, Claude Haiku 5.5, Gemini 3.5 Flash-Lite, Mistral Small 4, DeepSeek V4.1 Flash, Llama 4 Maverick, GPT-OSS 120B |
| 2 Basic | Simple, well-specified tasks | Llama 4 Scout |

## Minimum sensible tier by task type

This is the per-task judgment behind the recommendations. "Minimum" is the
floor I would defend for that task; the user can always set the bar higher,
and the engine only recommends models at or above the bar they set.

| Task type | Minimum tier | Why | Source |
|---|---|---|---|
| Chat / support | 3 (4 if quality matters) | Human-preference rankings separate frontier chat models from small ones, but standard models handle routine support well, with routing sending easy questions down | LMArena leaderboard, https://lmarena.ai (checked 2026-12-17) |
| Classification / extraction | 2-3 | Well-specified, short-output tasks are where small models are positioned by every provider; batch pricing usually matters more than tier | Provider model pages in PRICING_SOURCES.md (checked 2026-12-15) |
| Summarisation | 3 | Needs faithful compression of long input; standard tier is the floor, high tier for legal/medical text | Provider model pages in PRICING_SOURCES.md (checked 2026-12-15) |
| Code generation | 4-5 | Coding benchmarks show a wide gap between frontier and small models on real repo tasks; small models fall apart on multi-file edits | SWE-bench, https://www.swebench.com (checked 2026-12-17) |
| RAG / Q&A | 3 | Retrieval does the hard work; the model mostly reads retrieved context and answers, so standard tier is usually enough | Provider model pages in PRICING_SOURCES.md (checked 2026-12-15) |
| Agentic / multi-step | 5 | Errors compound across steps and each step re-sends the transcript, so this is where frontier reasoning earns its price | LMArena leaderboard, https://lmarena.ai (checked 2026-12-17) |

## Where this came from, and where judgment was used

Tier placement follows each provider's own flagship/mid/small positioning
(provider model and pricing pages, see PRICING_SOURCES.md, checked
2026-12-15), cross-checked against public leaderboards for chat preference
(LMArena) and coding (SWE-bench), checked 2026-12-17. The per-task minimums
above are my judgment from those sources, not benchmark claims: no public
benchmark ranks these exact 18 models on all six task types, so I have said
which parts are sourced and which are judgment instead of dressing the whole
table up as measured. The UI says "meets your quality bar", never "same
quality", and the retro calls this heuristic the main modelling risk,
because it is. Real user evals would replace it; that is what the customer
conversations are for.

## Per-provider placement sources

Each provider's flagship / mid / small placement follows that provider's own
model line-up and pricing page (checked 2026-12-15, full price table in
PRICING_SOURCES.md):

- OpenAI (GPT-6 Astra / GPT-6.1 Terra / GPT-6 Luna): https://openai.com/api/pricing/
- Anthropic (Claude Opus 5.5 / Sonnet 5.5 / Haiku 5.5): https://docs.claude.com/en/docs/about-claude/pricing
- Google Gemini (Gemini 4 Argon / 3.8 Flash / 3.5 Flash-Lite): https://ai.google.dev/gemini-api/docs/pricing
- Mistral (Large 4 / Medium 3.5 / Small 4): https://mistral.ai/pricing
- DeepSeek (V4 Pro / V4.1 Flash / V4.1 Flash off-peak): https://api-docs.deepseek.com/quick_start/pricing
- Open-weight on Groq (Llama 4 Maverick / GPT-OSS 120B / Llama 4 Scout): https://groq.com/pricing

Cross-provider tier equality (for example, treating GPT-6.1 Terra and Claude
Sonnet 5.5 as the same tier) is judgment, cross-checked against LMArena for
chat preference and SWE-bench for coding, both checked 2026-12-17. No public
benchmark ranks all 18 models on all six task types, so that part is stated
as judgment rather than dressed up as measurement.
