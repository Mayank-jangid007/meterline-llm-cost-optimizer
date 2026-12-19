
# Build log

## Day 1 — 2026-12-15
**Hours worked:** 3
**Shipped today:** The whole MVP, more or less. Workload form that survives
reloads, plain-English intake with a rule-parser fallback, cost engine with
levers applied in sequence, results page with the lever chart and top-3
comparison, lead capture, shareable URLs with OG images, presets, CSV in and
out, 15 tests, CI, and all the required docs.
**Learned:** Lever savings have to apply to whatever cost is left, one after
another. Add them up independently and you double-count. There is a test for
this now.
**Stuck on:** No LLM key on the deployment yet, so intake runs the labelled
offline parser. Customer conversations also still to do, and I am not
inventing those.
**Tomorrow:** Add the Gemini key, talk to 3 real users, record the demo, polish.

## Day 2 — 2026-12-16
**Hours worked:** 1
**Shipped today:** Checked the Gemini intake path end to end in code.
Server-side key, structured JSON validated and clamped, offline fallback
clearly labelled, rate limit plus the $5/day cap. Also linked Vercel Blob so
leads actually store, and put the real status in the README instead of the
optimistic version.
**Learned:** A fallback is fine. A fallback pretending to be the real thing
is not. Label it and move on.
**Stuck on:** Verifying live Gemini intake after the key went into
production. Real screenshots still pending too.
**Tomorrow:** Screenshots, customer conversations, demo video.

## Day 3 — 2026-12-17
**Hours worked:** 2
**Shipped today:** UI redesign in a Vercel/Geist style — pure black
background, white text, hairline gray borders, white primary buttons, faint
grid, CSS only. Then a hidden-costs feature: system prompt, resent chat
history and retry waste priced per line, with history-trimming and
retry-reduction levers (assumptions stated: 70% history cut, retry rate
halved). Two bonus features: live spot-check (paste a real prompt, priced on
current vs recommended model, live sample answer from Gemini Flash labelled
honestly, tightly capped, with a hard timeout so a slow upstream cannot hang
the UI) and an embeddable widget (one script tag, mini-estimator iframe,
same engine). Tests now 24/24. Then an audit against the brief PDF and fixes
from it: RETRO.md rewritten to the brief's five questions, this log put into
the brief's exact format, the full intake prompt copied into PROMPTS.md,
per-task tiers with sources in MODEL_TIERS.md, the exact FAQ questions in
LANDING_COPY.md, cache write/read notes in PRICING_SOURCES.md, an optional
Supabase lead-storage path (Blob stays live until keys are added), and small
fixes so the lead form cannot stick on "Sending" or claim a save that only
reached the server log. The hidden-costs feature came from public reading,
written up in CUSTOMER_CONVERSATIONS.md as labelled desk research — not as
customer feedback. Completed three real customer conversations on 17 December:
two through DMs and one through an online call. Documented their roles, company
stages, approximate monthly LLM spend, feedback, and product learnings in
CUSTOMER_CONVERSATIONS.md. Names are represented by initials.
**Learned:** A plain black-and-white theme reads more "developer tool" than
colourful gradients, and re-reading the brief line by line catches format
gaps (wrong retro questions, log format) that building fast does not.
**Stuck on:** Real screenshots and the demo video still pending.
**Tomorrow:** Real screenshots, demo video.

## Day 4 — 2026-12-18
**Hours worked:** 3
**Shipped today:** Reviewer-style audit of the live site against the brief
PDF, then fixes from it. The intake and spot-check endpoints now retry once
on a transient Gemini 429/5xx instead of dropping straight to the offline
parser or a null sample answer — Gemini was returning 503s under load and
the labelled fallback was doing more work than it should. MODEL_TIERS.md now
lists the per-provider placement source for all 18 models, not just the
per-task minimums. Lead storage moved to Supabase Postgres: created the
project and `leads` table (row level security on), added the keys to Vercel,
redeployed, and verified a test lead landing in the table from the live API.
Removed the Vercel Blob fallback from the code and docs. Tests still 24/24,
typecheck clean.
**Learned:** A fallback that fires too often stops being a safety net and
starts being the product. One bounded retry, still inside the daily spend
cap, is the difference.
**Stuck on:** Demo video still to record. Real screenshots of the live app
now replace the summary cards in the README.
**Tomorrow:** Day 5 commit, demo video, final live checks, submission prep.

## Day 5 — 2026-12-19
**Hours worked:** 1
**Shipped today:** Final fix pass before submission. The share page annual
saving no longer drifts from the report card: share links now encode the
unrounded monthly saving and both pages derive the yearly figure from
unrounded monthly x12, rounding only for display. Negative inputs are
clamped at zero in the form, the CSV import and the engine, so a typo can
never produce negative costs. Gemini calls got a 20 second timeout and now
retry only on fast HTTP 429/5xx failures, not after a timeout that already
burned the full wait. Tests went from 24 to 27, covering the rounding and
clamping fixes; typecheck and production build pass. Also a final audit
against the brief: all 13 required markdowns plus CI present, RETRO / GTM /
UNIT_ECONOMICS / METRICS inside their word limits, LANDING_COPY hero,
subheadline and FAQ questions as specified, screenshots rendering in the
README, no secrets or EXPLAIN file in the repo. PageSpeed Insights mobile
came back Performance 100, Accessibility 84, Best Practices 100, SEO 100, so
every form control got a proper associated label and the low-contrast table
headers and footer moved to the muted colour; the re-run came back
100 / 100 / 100 / 100. The unused BLOB_ environment
variables were deleted from the Vercel project. Later the same day
send.splitza.in was verified in Resend (DKIM/SPF/DMARC records in Vercel
DNS), LEAD_FROM_EMAIL now sends as reports@send.splitza.in, and a test
report was delivered to a second inbox, so the email no longer only
reaches my own address.
**Learned:** Rounding is a display concern. The moment a rounded number is
stored or shared, two pages start disagreeing about the same saving.
**Stuck on:** Demo video still to record. Gemini was
also slow today, so the labelled offline parser and the null-sample
spot-check path did real work during testing.
**Tomorrow:** Day 6 log, record the demo video, submit before the deadline.

## Day 6 — 2026-12-20
**Hours worked:** 0
**Shipped today:** Nothing yet.
**Learned:** -
**Stuck on:** -
**Tomorrow:** Submit before the 21 Dec, 11:59 PM IST deadline.
