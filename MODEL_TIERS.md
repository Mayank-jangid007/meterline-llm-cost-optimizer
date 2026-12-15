# Model quality tiers

Tiers are a deliberately simple 1–5 scale so a recommendation can be explained in one
sentence: "cheapest model that still meets your quality bar". A model is only recommended
for a workload if its tier is at least the tier the user asked for.

| Tier | Meaning | Models |
|---|---|---|
| 5 Frontier | Best reasoning/coding available | GPT-6 Astra, Claude Opus 5.5, Gemini 4 Argon |
| 4 High | Strong production default | GPT-6.1 Terra, Claude Sonnet 5.5, Gemini 3.8 Flash, Mistral Large 4, Mistral Medium 3.5, DeepSeek V4 Pro |
| 3 Standard | Good for chat/RAG/classification at volume | GPT-6 Luna, Claude Haiku 5.5, Gemini 3.5 Flash-Lite, Mistral Small 4, DeepSeek V4.1 Flash, Llama 4 Maverick, GPT-OSS 120B |
| 2 Basic | Simple, well-specified tasks | Llama 4 Scout |

User quality choices map: frontier→5, high→4, standard→3, basic→2.

## Per task type
- **Coding / agents**: ask for frontier or high; small models fail on multi-file edits.
- **Chat / support**: high or standard; routing sends easy questions to tier 2–3.
- **RAG**: standard is usually enough because retrieval does the hard work.
- **Classification / summarization**: standard or basic; batch pricing matters more than tier.

## Sources
Provider model pages (see PRICING_SOURCES.md) describe each model's intended use;
tier placement follows the provider's own flagship/mid/small positioning, checked 15 Dec 2026.
This is a heuristic, not a benchmark claim — the UI says "meets your quality bar", never
"same quality", and the retro notes this as the main modelling risk.
