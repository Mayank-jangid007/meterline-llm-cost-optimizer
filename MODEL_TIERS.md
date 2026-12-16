# Model quality tiers

Quality here is a simple 1-5 scale. Deliberately simple. A recommendation should
fit in one sentence, something like "cheapest model that still meets your quality
bar", and a tier does that in a way a benchmark table never will. A model only
gets recommended if its tier is at least what you asked for.

| Tier | Meaning | Models |
|---|---|---|
| 5 Frontier | Best reasoning and coding available | GPT-6 Astra, Claude Opus 5.5, Gemini 4 Argon |
| 4 High | Strong production default | GPT-6.1 Terra, Claude Sonnet 5.5, Gemini 3.8 Flash, Mistral Large 4, Mistral Medium 3.5, DeepSeek V4 Pro |
| 3 Standard | Fine for chat, RAG, classification at volume | GPT-6 Luna, Claude Haiku 5.5, Gemini 3.5 Flash-Lite, Mistral Small 4, DeepSeek V4.1 Flash, Llama 4 Maverick, GPT-OSS 120B |
| 2 Basic | Simple, well-specified tasks | Llama 4 Scout |

Your quality choice maps straight onto this: frontier is 5, high 4, standard 3,
basic 2.

## Rough guide by task

- Coding and agents: frontier or high. Small models fall apart on multi-file edits.
- Chat and support: high or standard, with routing sending the easy questions down
  to tier 2-3.
- RAG: standard is usually enough. Retrieval does the hard work, the model mostly
  reads and answers.
- Classification and summarization: standard or basic. Here batch pricing usually
  matters more than tier.

## Where this came from

Provider model pages (see PRICING_SOURCES.md) describe what each model is for, and
tier placement follows the provider's own flagship/mid/small positioning, checked
15 Dec 2026. It's a heuristic, not a benchmark claim. The UI says "meets your
quality bar", never "same quality", and the retro calls this out as the main
modelling risk. Because it is.
