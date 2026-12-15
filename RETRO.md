# Retro

## 1. What did you build and why this shape?
Meterline is a free, no-login LLM cost optimizer: describe a workload in plain English or
fill a form, and it prices that workload across 18 models from 6 providers, then shows what
routing, model downgrade, prompt caching, batch pricing and committed capacity would each
save, lever by lever. The shape follows the brief's fictional company, but the decisions
inside it are mine. The most important one is that the cost math is deterministic code with
tests, never an LLM guess, because a savings number a CFO cannot audit is worthless. The
second is honesty as a feature: under $50/mo of savings, the product says your setup is
already efficient and offers price-drop alerts instead of pushing a sale. That verdict is
both the right product behaviour and, I believe, the detail that makes people share the
tool. Extra features beyond the MVP — presets, CSV import/export, share-on-X — exist only
where they shorten the path from landing to a credible number.

I also kept the whole report computation in the browser so results update instantly as sliders move; that feedback loop is what makes the tool feel alive instead of like a form you submit and wait on.

## 2. What was hardest?
Making the five savings levers compose without double-counting. Naively, routing saves X,
caching saves Y and batching saves Z, but each lever shrinks the base the next one acts on,
so adding independent savings overstates the total — exactly the kind of inflated claim
this product exists to debunk. The fix is a sequential pipeline: apply levers in order to
the remaining cost, and define each lever's saving as cost-before minus cost-after. Then
the lever savings sum to the total by construction, and a test asserts that equality so it
can never silently break. The second hard part was pricing data: providers change prices
and names constantly, sources disagree, and some rates have conditions (peak vs off-peak,
prompt-length tiers, introductory pricing). I chose conservative rates, documented every
source with a check date, and surfaced conditions in the catalog instead of hiding them.

The pricing research is a good example of the division of labour: the assistant gathered candidate prices, and I cross-checked the ones that disagreed between sources before they entered the catalog.

## 3. How did you use AI tools? (disclosure)
Openly and heavily, as the brief allows. An AI assistant (Muse) helped research current
model pricing, scaffold the Next.js app, write the cost engine, intake parser, tests and
these documents, and deploy to Vercel and GitHub. My role was direction and verification:
choosing the product shape, insisting the math be deterministic and tested, requiring the
honest under-$50 verdict, and reviewing outputs before accepting them. Two things I did
not let AI do: invent customer conversations — that file honestly says they are pending —
and claim an LLM intake is live when no API key is configured on the deployment; the UI
labels the offline parser as such. I can explain every file and function in this repo, and
the private explanation notes I keep for interviews cover the engine pipeline, the intake
validation, and the share-link encoding in my own words.

That division — AI for speed, me for judgement and verification — is how I would work on a real team too, with code review and tests as the safety net either way.

## 4. What would you do with another week?
First, the three customer conversations, because right now the quality-tier model is a
heuristic I have not validated against real teams' evals. Second, connect a real LLM key
and measure intake accuracy against the rule parser on realistic descriptions, then tune
the prompt where it guesses wrong. Third, a live price-check job that flags when a
provider's published price drifts from the catalog, since stale prices quietly destroy
credibility. Fourth, proper analytics on the funnel (report completion, share rate, lead
rate by verdict) so GTM decisions come from data. Fifth, accessibility and Lighthouse
passes with real devices, and an embeddable widget so blogs can drop the calculator into
pricing articles. I would not add accounts or a dashboard; no-login is the wedge.

Finally, I would run five unmoderated usability sessions watching people describe their workload out loud, because intake wording is where first-time users will either trust the tool or leave.

## 5. Self-ratings (1–10)
- Product thinking: 8 — the honest verdict and lever transparency are deliberate, defensible choices.
- Frontend/UI: 7 — clean, fast, accessible basics; visual polish can go further.
- Backend/APIs: 8 — intake validation, rate limits, spend cap, Blob lead storage.
- Testing: 8 — 15 tests including the no-double-counting invariant; no e2e yet.
- Writing/docs: 8 — every required file present; customer conversations honestly pending.
- Speed of shipping: 9 — full MVP, deployed and verified, on day one of six.

Overall: a complete, honest, working product with clear next steps rather than a demo that only looks finished.
The pattern across these ratings is consistent: I am strongest where the work is logic,
verification and shipping, and I know the gaps — visual design depth, end-to-end testing,
and real user evidence — which is exactly what the remaining days of this assignment are
for. I would rather submit a product whose limits I can name precisely than one that
pretends to have none, because in an interview the follow-up questions always find the
seams, and honest seams are defensible while hidden ones are not.
