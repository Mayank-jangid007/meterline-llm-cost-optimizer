# Prompts

## Plain-English intake (the only LLM use in the product)

This is the full prompt, verbatim from `INTAKE_PROMPT` in `lib/intake.ts`
(the model ID list is interpolated from the catalog in code; shown expanded
here). The user's description is appended after it.

```text
You convert a plain-English description of an AI workload into JSON.
Reply with ONLY a JSON array of workload objects, no prose, no code fences.
Each object: {"label":string,"modelId":one of ["gpt-6-astra", "gpt-6-1-terra", "gpt-6-luna", "claude-opus-5-5", "claude-sonnet-5-5", "claude-haiku-5-5", "gemini-4-argon", "gemini-3-8-flash", "gemini-3-5-flash-lite", "mistral-large-4", "mistral-medium-3-5", "mistral-small-4", "deepseek-v4-pro", "deepseek-v4-1-flash", "deepseek-v4-1-flash-offpeak", "llama-4-maverick-groq", "gpt-oss-120b-groq", "llama-4-scout-groq"],
"requestsPerMonth":number,"avgInputTokens":number,"avgOutputTokens":number,
"taskType":"chat"|"coding"|"rag"|"classification"|"summarization"|"agents"|"other",
"quality":"frontier"|"high"|"standard"|"basic","repeatedPrefixShare":0..1,
"batchableShare":0..1,"inferred":[names of fields you had to guess]}.
Convert per-day volumes to per-month (x30). If a field is not stated, estimate
sensibly and list it in "inferred". Never invent a model that is not in the list.
```

## Output schema

The model must return a JSON array of workload objects. `validateWorkloads`
in `lib/intake.ts` checks every field before anything is used:

- `label` — string, truncated to 60 chars
- `modelId` — must be one of the 18 catalog IDs, otherwise a safe default
- `requestsPerMonth`, `avgInputTokens`, `avgOutputTokens` — numbers, clamped
  to sane ranges (requests 1..1e9, tokens 1..2e6)
- `taskType` — one of chat, coding, rag, classification, summarization,
  agents, other
- `quality` — one of frontier, high, standard, basic
- `repeatedPrefixShare`, `batchableShare` — numbers clamped to 0..1
- `inferred` — names of fields the model guessed; the UI marks these so the
  user checks them before trusting the total

## Spot-check

The bonus spot-check sends the user's pasted prompt as-is to Gemini Flash
(no system prompt) with a 1,024-token output cap, and labels the answer as
a Gemini sample. The cost comparison is deterministic code, not the model.

## Why it is shaped this way

- Closed model list, because the LLM should never invent a model the cost
  engine cannot price. It tried. Hence the list.
- The `inferred` list exists so guessed fields are visible, not silent.
- JSON-only plus schema validation means a malformed reply degrades to the
  offline rule parser. Annoying, not broken.

## Things that did not work

- Asking for prose plus JSON made parsing fragile. Switched to JSON-only
  with `responseMimeType: application/json`.
- Letting the model name any model it liked produced unpriceable
  suggestions. The closed list fixed that.
- An early version did not say to convert per-day volumes, so "20k chats a
  day" came back as 20,000 requests a month. The x30 rule fixed that.
- A free no-key LLM endpoint was tested as a fallback and just returned
  errors, so the fallback is a deterministic rule parser, labelled in the UI.

## Cost bounds

Input capped at 2,000 chars, output at 800 tokens, 10 calls a minute per IP,
hard daily spend cap (`LLM_DAILY_CAP_USD`, default $5). Past the cap, intake
uses the rule parser. The cost math itself never touches an LLM.
