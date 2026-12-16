# Pricing sources

Prices are USD per 1M tokens, input / output. I checked them on **15 Dec 2026**
against provider pricing pages, then cross-checked with independent trackers read
the same day, because providers and trackers don't always agree. Cached-input is
the provider's cache-read rate where they publish one, otherwise 10% of input.

| Provider | Model | Input | Output | Cached | Official source |
|---|---|---|---|---|---|
| OpenAI | GPT-6 Astra | 5.00 | 30.00 | 0.50 | https://openai.com/api/pricing/ |
| OpenAI | GPT-6.1 Terra | 1.00 | 5.00 | 0.10 | https://openai.com/api/pricing/ |
| OpenAI | GPT-6 Luna | 0.10 | 0.50 | 0.01 | https://openai.com/api/pricing/ |
| Anthropic | Claude Opus 5.5 | 4.00 | 20.00 | 0.20 | https://docs.claude.com/en/docs/about-claude/pricing |
| Anthropic | Claude Sonnet 5.5 | 2.00 | 10.00 | 0.10 | https://docs.claude.com/en/docs/about-claude/pricing |
| Anthropic | Claude Haiku 5.5 | 0.10 | 0.50 | 0.01 | https://docs.claude.com/en/docs/about-claude/pricing |
| Google | Gemini 4 Argon | 4.00 | 20.00 | 0.20 | https://ai.google.dev/gemini-api/docs/pricing |
| Google | Gemini 3.8 Flash | 0.75 | 3.75 | 0.075 | https://ai.google.dev/gemini-api/docs/pricing |
| Google | Gemini 3.5 Flash-Lite | 0.30 | 2.50 | 0.03 | https://ai.google.dev/gemini-api/docs/pricing |
| Mistral | Mistral Large 4 | 0.70 | 2.10 | 0.07 | https://mistral.ai/pricing |
| Mistral | Mistral Medium 3.5 | 1.50 | 7.50 | 0.15 | https://mistral.ai/pricing |
| Mistral | Mistral Small 4 | 0.15 | 0.60 | 0.015 | https://mistral.ai/pricing |
| DeepSeek | V4 Pro (peak) | 1.32 | 3.96 | 0.044 | https://api-docs.deepseek.com/quick_start/pricing |
| DeepSeek | V4.1 Flash (peak) | 0.30 | 1.20 | 0.006 | https://api-docs.deepseek.com/quick_start/pricing |
| DeepSeek | V4.1 Flash (off-peak) | 0.15 | 0.60 | 0.003 | https://api-docs.deepseek.com/quick_start/pricing |
| Groq (open-weight) | Llama 4 Maverick | 0.1875 | 0.6525 | 0.0188 | https://groq.com/pricing |
| Groq (open-weight) | GPT-OSS 120B | 0.15 | 0.60 | 0.015 | https://groq.com/pricing |
| Groq (open-weight) | Llama 4 Scout | 0.10 | 0.30 | 0.01 | https://groq.com/pricing |

Some notes so these numbers don't mislead anyone. Gemini 3.8 Flash is an
introductory price through 31 Dec 2026 and doubles on 1 Jan 2027, so reports run
in January will look different. DeepSeek uses peak rates, deliberately, to keep
estimates conservative; off-peak is half. The Claude Haiku 5.5 rate only applies
to prompts up to 100K tokens. Batch APIs are modelled at the standard 50%
discount. And Meterline's 20% committed-capacity discount is an assumption from
the brief, not a provider price.
