# Prompts

## Plain-English intake (only LLM use in the product)
The exact prompt lives in `lib/intake.ts` (`INTAKE_PROMPT`) so code and docs cannot drift.
Summary: convert a workload description to a JSON array of workload objects with a fixed
schema and a closed list of model IDs; convert per-day to per-month; list guessed fields
in `inferred`; reply with JSON only.

Output schema (validated in `validateWorkloads` before anything is used):
`label, modelId (closed list), requestsPerMonth, avgInputTokens, avgOutputTokens,
taskType (enum), quality (enum), repeatedPrefixShare 0..1, batchableShare 0..1, inferred[]`.
Every number is clamped; unknown models/enums are replaced with safe defaults.

## Rationale
- Closed model list: the LLM can never invent a model the cost engine cannot price.
- `inferred` list: the UI marks guessed fields so the user checks them before trusting totals.
- JSON-only + schema validation: a malformed reply degrades to the offline rule parser,
  never to a broken form.

## Failed attempts
- Asking for prose + JSON made parsing fragile; switched to JSON-only with
  `responseMimeType: application/json`.
- Letting the model pick any model name produced unpriceable suggestions; closed list fixed it.
- A free no-key LLM endpoint was tested as a fallback and returned errors, so the fallback
  is a deterministic rule parser instead — labelled honestly in the UI.

## Cost bounds
Input capped at 2,000 chars, output at 800 tokens, 10 calls/min/IP, and a hard daily
spend cap (`LLM_DAILY_CAP_USD`, default $5) after which intake uses the rule parser.
The cost math itself never uses an LLM.
