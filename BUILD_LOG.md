# Build log

## Day 1 — 15 Dec 2026
- Hours worked: 3
- Shipped today: Full MVP — workload form with persistence, plain-English intake with
  rule-parser fallback, deterministic cost engine with 5 sequential levers, results with
  lever chart and top-3 comparison, lead capture to Vercel Blob, shareable result URLs
  with dynamic OG images, presets, CSV import/export, 15 tests, CI, all required docs.
- Learned: Lever savings must apply sequentially to remaining cost or they double-count;
  a test now locks that in.
- Stuck on: No LLM API key on this deployment yet, so intake runs the labelled offline
  parser until a key is added; customer conversations still to do (not invented).
- Tomorrow: Add Gemini key, do 3 customer conversations, record demo video, polish UI.

## Day 2 — 16 Dec 2026
- Hours worked: 1
- Shipped today: Verified Gemini English intake end-to-end in code (server-side
  GEMINI_API_KEY, structured JSON validated/clamped, labelled offline fallback,
  rate limit + $5/day cap); live deployment still needs the key added in Vercel.
- Learned: Fallback must be labelled honestly, never presented as LLM output.
- Stuck on: GEMINI_API_KEY not yet set on Vercel production.
- Also: README now lists honest status (Gemini key + Blob link pending on Vercel,
  summary-card images instead of real screenshots, demo video + customer talks pending).
- Tomorrow: Add key, link Blob, real screenshots, customer conversations + demo video.

## Day 3 — 17 Dec 2026
- Hours worked: 0
- Shipped today: Nothing yet.
- Learned: —
- Stuck on: —
- Tomorrow: Fill CUSTOMER_CONVERSATIONS.md, final checks.

## Day 4 — 18 Dec 2026
- Hours worked: 0
- Shipped today: Nothing yet.
- Learned: —
- Stuck on: —
- Tomorrow: Buffer for fixes from reviewer-style testing.

## Day 5 — 19 Dec 2026
- Hours worked: 0
- Shipped today: Nothing yet.
- Learned: —
- Stuck on: —
- Tomorrow: Final polish and submission prep.

## Day 6 — 20 Dec 2026
- Hours worked: 0
- Shipped today: Nothing yet.
- Learned: —
- Stuck on: —
- Tomorrow: Submit before 21 Dec 11:59 PM IST deadline.
