# Build log

## Day 1: 15 Dec 2026
- Hours worked: 3
- Shipped today: The whole MVP, more or less. Workload form that survives reloads,
  plain-English intake with a rule-parser fallback, cost engine with 5 levers
  applied in sequence, results page with the lever chart and top-3 comparison,
  lead capture, shareable URLs with OG images, presets, CSV in and out, 15 tests,
  CI, and all the required docs.
- Learned: Lever savings have to apply to whatever cost is left, one after another.
  Add them up independently and you double-count. There's a test for this now.
- Stuck on: No LLM key on the deployment yet, so intake runs the labelled offline
  parser. Customer conversations also still to do, and I'm not inventing those.
- Tomorrow: Add the Gemini key, talk to 3 real users, record the demo, polish.

## Day 2: 16 Dec 2026
- Hours worked: 1
- Shipped today: Checked the Gemini intake path end to end in code. Server-side
  key, structured JSON validated and clamped, offline fallback clearly labelled,
  rate limit plus the $5/day cap. Also linked Vercel Blob so leads actually store,
  and put the real status in the README instead of the optimistic version.
- Learned: A fallback is fine. A fallback pretending to be the real thing isn't.
  Label it and move on.
- Stuck on: Verifying live Gemini intake after the key went into production.
  Real screenshots still pending too.
- Tomorrow: Screenshots, customer conversations, demo video.

## Day 3: 17 Dec 2026
- Hours worked: 1
- Shipped today: UI redesign in a Vercel/Geist style — pure black background,
  white text, hairline gray borders, white primary buttons, faint grid.
  CSS only. Then a hidden-costs feature: system prompt, resent chat history
  and retry waste priced per line, with history-trimming and retry-reduction
  levers (assumptions stated: 70% history cut, retry rate halved). Tests 19/19.
  This came from reading what developers complain about publicly, not from the
  customer conversations, which are still not done and not invented. The
  reading behind it is written up in CUSTOMER_CONVERSATIONS.md under "Public
  research notes", labelled as desk research so it can't be mistaken for
  user evidence.
- Learned: A plain black-and-white theme reads more "developer tool" than
  the earlier colourful gradients, and it is mostly a token swap.
- Also shipped two bonus features: live spot-check (paste a real prompt,
  priced on current vs recommended model, live sample answer from Gemini
  Flash labelled honestly, tightly capped) and an embeddable widget
  (one script tag, mini-estimator iframe, same engine). Tests now 24/24.
- Stuck on: Customer conversations and real screenshots still pending.
- Tomorrow: Fill CUSTOMER_CONVERSATIONS.md, final checks.

## Day 4: 18 Dec 2026
- Hours worked: 0
- Shipped today: Nothing yet.
- Learned: -
- Stuck on: -
- Tomorrow: Buffer for fixes from reviewer-style testing.

## Day 5: 19 Dec 2026
- Hours worked: 0
- Shipped today: Nothing yet.
- Learned: -
- Stuck on: -
- Tomorrow: Final polish and submission prep.

## Day 6: 20 Dec 2026
- Hours worked: 0
- Shipped today: Nothing yet.
- Learned: -
- Stuck on: -
- Tomorrow: Submit before the 21 Dec, 11:59 PM IST deadline.
