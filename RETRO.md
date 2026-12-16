# Retro

## 1. What did you build and why this shape?

Meterline is a free, no-login LLM cost optimizer. Describe a workload in plain
English or fill the form, and it prices that workload across 18 models from 6
providers, then shows what routing, a model downgrade, prompt caching, batch
pricing and committed capacity would each save. The shape comes from the brief's
fictional company, but the decisions inside it are mine, and the big one is that
the cost math is deterministic code with tests. Never an LLM guess. A savings
number a CFO can't audit is worthless, and honestly it's the kind of number I'd
distrust myself if a tool handed it to me.

The second decision is honesty as a feature. Under $50 a month of savings, the
product says your setup is already efficient and offers price-drop alerts instead
of pushing a sale. That felt like the right behaviour anyway, and I suspect it's
also the detail that makes people share the tool. Extras beyond the MVP, presets,
CSV import/export, share-on-X, only exist where they shorten the path from landing
to a number you can believe. Report computation runs in the browser, so results
update as you move sliders. That feedback loop is what makes it feel alive instead
of like a form you submit and wait on.

## 2. What was hardest?

Getting five savings levers to compose without double-counting. Naively, routing
saves X, caching saves Y, batching saves Z. But each lever shrinks the base the
next one acts on, so adding independent savings overstates the total. Which is
exactly the inflated claim this product exists to debunk, so getting it wrong
would have been embarrassing. The fix is a sequential pipeline: apply levers in
order to the remaining cost, define each saving as cost-before minus cost-after.
Then the lever savings sum to the total by construction, and a test asserts that
equality so it can't silently break later.

Pricing data was the other grind. Providers change prices and names constantly,
sources disagree with each other, and some rates come with conditions: peak vs
off-peak, prompt-length tiers, introductory pricing that doubles in January. I
picked conservative rates, wrote down every source with a check date, and surfaced
the conditions in the catalog instead of hiding them. That research is also a fair
example of how the work split: the assistant gathered candidate prices, and I
cross-checked the ones where sources disagreed before they went in.

## 3. How did you use AI tools? (disclosure)

Openly, and a lot. The brief allows it and I'd rather say so plainly. An AI
assistant (Muse) helped research current model pricing, scaffold the Next.js app,
write the cost engine, the intake parser, the tests and these documents, and
deploy to Vercel and GitHub. My part was direction and verification: choosing the
product shape, insisting the math be deterministic and tested, requiring the honest
under-$50 verdict, and reviewing outputs before accepting them. A few things I
didn't let it do. Invent customer conversations, that file honestly says they're
pending. Claim an LLM intake is live when no API key is configured, the UI labels
the offline parser as what it is. I can explain every file and function in this
repo, and I keep private explanation notes for interviews covering the engine
pipeline, intake validation and share-link encoding in my own words.

That split, AI for speed and me for judgement and verification, is how I'd work on
a real team too. Code review and tests are the safety net either way.

## 4. What would you do with another week?

Customer conversations first, no contest. Right now the quality-tier model is a
heuristic I haven't validated against real teams' evals, and that's the weakest
part of the product. Then I'd measure intake accuracy properly, Gemini against the
rule parser on realistic descriptions, and tune the prompt where it guesses wrong.
A live price-check job comes next, something that flags when a provider's
published price drifts from the catalog, because stale prices quietly kill
credibility in a tool like this.

After that, funnel analytics: report completion, share rate, lead rate by verdict,
so GTM decisions come from data instead of vibes. Accessibility and Lighthouse
passes on real devices. An embeddable widget so blogs can drop the calculator into
pricing articles. What I wouldn't add is accounts or a dashboard. No-login is the
wedge and I don't want to sand it off. Last thing: five unmoderated usability
sessions, watching people describe their workload out loud. Intake wording is
where first-time users either trust the tool or quietly leave.

## 5. Self-ratings (1-10)

- Product thinking: 8. The honest verdict and lever-by-lever transparency were
  deliberate choices I'd defend in a room.
- Frontend/UI: 7. Clean, fast, accessibility basics covered. Visual polish can go
  further and I know it.
- Backend/APIs: 8. Intake validation, rate limits, spend cap, Blob lead storage.
- Testing: 8. 15 tests including the no-double-counting invariant. No e2e yet.
- Writing/docs: 8. Every required file is here. Customer conversations honestly
  pending, which caps this score.
- Speed of shipping: 9. Full MVP, deployed and verified, on day one of six.

Overall it's a complete, working product with named gaps rather than a demo that
only looks finished. The pattern in those ratings is consistent enough: I'm
strongest where the work is logic, verification and shipping, and I know where the
holes are. Visual design depth. End-to-end testing. Real user evidence, which is
what the remaining days are for. I'd rather submit something whose limits I can
name precisely than something pretending to have none. In an interview the
follow-up questions always find the seams. Honest seams are defensible. Hidden
ones aren't.
