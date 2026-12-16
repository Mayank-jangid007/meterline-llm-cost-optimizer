# Prompts

## Plain-English intake (the only LLM use in the product)

The exact prompt lives in `lib/intake.ts` as `INTAKE_PROMPT`, so the docs can't
drift away from the code. In short, it asks the model to turn a workload
description into a JSON array of workload objects: fixed schema, closed list of
model IDs, per-day numbers converted to per-month, guessed fields listed under
`inferred`, JSON only in the reply.

The schema, which `validateWorkloads` checks before anything gets used:
`label, modelId (closed list), requestsPerMonth, avgInputTokens, avgOutputTokens,
taskType (enum), quality (enum), repeatedPrefixShare 0..1, batchableShare 0..1,
inferred[]`. Numbers get clamped. Unknown models or enums fall back to safe
defaults instead of breaking the form.

## Why it's shaped this way

- Closed model list, because the LLM should never invent a model the cost engine
  can't price. It tried. Hence the list.
- The `inferred` list exists so the UI can mark guessed fields and you check them
  before trusting the total.
- JSON-only plus schema validation means a malformed reply degrades to the offline
  rule parser. Annoying, not broken.

## Things that didn't work

- Asking for prose plus JSON made parsing fragile. Switched to JSON-only with
  `responseMimeType: application/json`.
- Letting the model name any model it liked produced unpriceable suggestions. The
  closed list fixed that.
- A free no-key LLM endpoint got tested as a fallback and just returned errors, so
  the fallback is a deterministic rule parser instead, labelled as such in the UI.

## Cost bounds

Input capped at 2,000 chars, output at 800 tokens, 10 calls a minute per IP, hard
daily spend cap (`LLM_DAILY_CAP_USD`, default $5). Past the cap, intake uses the
rule parser. And the cost math itself never touches an LLM.
