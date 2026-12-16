# Meterline — Cut your LLM bill

Meterline is a free, no-login LLM cost optimizer for teams paying AI API bills: describe
your workload in plain English and see exactly what routing, caching, batching and a
cheaper model would save every month, with the math shown lever by lever.
Built for the Credex Web Development Intern assignment (fictional company: Meterline).

**Live:** https://meterline-llm-cost-optimizer.vercel.app
**Demo video:** to be added before submission (walkthrough script in the repo history)

![Home](docs/screenshot-1.png)
![Savings report](docs/screenshot-2.png)
![Honest verdict](docs/screenshot-3.png)
*Summary cards generated from the real report; device screenshots replace these before final submission.*

## What it does
- **Plain-English intake** — describe your workload; AI (Gemini, server-side) fills the
  form, guessed fields are marked "inferred" and editable. No key configured? A labelled
  offline rule parser answers instead, and the manual form always works.
- **Workload form** — multiple lines, 18 models from 6 providers (flagship/mid/small each),
  requests, tokens, task type, quality bar, repeated-prompt and batchable shares.
  State persists across reloads. Presets + CSV import included.
- **Deterministic cost engine** — routing, downgrade, prompt caching, batch pricing and
  Meterline's flat 20% committed-capacity discount, applied sequentially so savings never
  double-count (test-locked). Per-line reasons and top-3 model comparison.
- **Honest verdicts** — over $1,000/mo saving gets the Meterline offer; under $50/mo we say
  you are already efficient and offer price-drop alerts instead.
- **Lead capture** — email (+ optional company/role/spend band) stored in Vercel Blob,
  optional Resend report email, per-IP rate limits.
- **Shareable results** — public URL with only the savings summary (no email/company),
  dynamic Open Graph image, Twitter/X card tags, CSV export.

## Quick start
```bash
npm install
cp .env.example .env.local   # all optional; app runs with none of them
npm run dev
npm test                     # 15 tests
```
Env vars: `GEMINI_API_KEY` (true LLM intake), `BLOB_READ_WRITE_TOKEN` (lead storage),
`RESEND_API_KEY` + `LEAD_FROM_EMAIL` (report email), `LLM_DAILY_CAP_USD` (default 5).

## Decisions (trade-offs)
1. **Deterministic math, LLM only for parsing** — auditable numbers beat clever guesses.
2. **Sequential levers** — savings compose without double-counting; slightly conservative totals.
3. **Quality tiers 1–5** — explainable recommendations over fake-precision benchmark scores.
4. **Share data in the URL** — no database needed and personal data cannot leak into links.
5. **Honest small-savings verdict** — trust and price-drop list over forced conversion.
6. **Plain CSS, no framework** — small bundle, fast mobile Lighthouse, fewer moving parts.

## Honest status (16 Dec 2026)
- Gemini intake code is ready server-side; until `GEMINI_API_KEY` is added in Vercel,
  the live site uses the labelled offline rule parser (never presented as AI output).
- Lead capture code stores to Vercel Blob when `BLOB_READ_WRITE_TOKEN` is linked;
  until then leads are only logged server-side and the API response says `stored:"log"`.
- Images above are summary cards, not device screenshots yet.
- Demo video and 3 customer conversations are still to do before submission.

## Docs
ARCHITECTURE · BUILD_LOG · DEVLOG · RETRO · TESTS · PRICING_SOURCES · MODEL_TIERS ·
PROMPTS · GTM · UNIT_ECONOMICS · CUSTOMER_CONVERSATIONS · LANDING_COPY · METRICS
