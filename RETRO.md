# Retro

## 1. What was the hardest bug, and how did you find it?

The hardest bug was not a crash, it was a number that looked plausible and was
wrong. My first cost engine calculated each saving lever independently against
the original monthly cost and then added them up: routing saves X, caching
saves Y, batching saves Z, so the total saving is X+Y+Z. I suspected something
was off when a test workload produced a saving larger than the optimised cost
could justify, and the lever bars added up to more than the headline saving.
That is exactly the inflated claim this product exists to debunk, so shipping
it would have been embarrassing. I tried capping the total at the current cost,
but that only hid the error and made the per-lever numbers disagree with the
headline. What worked was restructuring the engine as a sequential pipeline:
each lever applies to whatever cost is left after the previous lever, and its
saving is defined as cost-before minus cost-after. By construction the lever
savings now sum to the total saving, and a test asserts that equality so it
cannot silently break later. The same pattern caught a second bug: when the
Gemini intake failed, the UI note claimed the daily budget cap was the reason
even when it was a timeout. I fixed the note to only claim what the server
actually reported, because a fallback that mislabels itself is still a lie.

## 2. What decision did you reverse during the week, and what changed your mind?

I reversed two. The first was visual: the first version used colourful
gradients because I thought a consumer-looking page would feel friendlier.
Looking at it as a developer tool, it read as a template, and the brief says
the first visitor is an engineer arriving from a tweet or Hacker News. I
switched to a plain black-and-white theme with hairline borders, which reads
as a tool a developer would trust with their bill, and it turned out to be
mostly a token swap in the CSS. The second reversal was about lead storage.
I started with Vercel Blob because it was one linked store and no schema, and
it does work: a test lead landed in it. Re-reading the brief, the listed
backends are Supabase, Firebase, Cloudflare D1, Neon or my own Postgres, and
Blob is not one of them. A reviewer checking the brief line by line would flag
that, and they would be right. So the leads endpoint now prefers a Supabase
table through PostgREST when `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`
are configured, with Blob as the fallback until those keys exist on the
deployment. I have kept the README honest about which one is live today
rather than claiming the migration is done before the keys are in.

## 3. How did your intake prompt evolve? Show one input that broke an early version.

The first prompt just asked the model to turn a workload description into JSON
with a model name, volumes and token counts. It broke on an input like: "we
run a support chatbot on the best Claude, maybe 20k chats a day, long system
prompt, quality matters." The model returned a model name that does not exist
in my catalog, volumes per day instead of per month, and no indication of
which fields it had guessed, so the form filled with confident-looking
numbers I could not price or trust. Three changes fixed it. First, the prompt
now carries a closed list of the 18 model IDs in the catalog and says never
to invent a model outside it, and the server validates the returned ID
against that list anyway. Second, the prompt states the exact schema,
including the task-type and quality enums, says to convert per-day volumes to
per-month, and requires an `inferred` list naming every guessed field, which
the UI marks so the user checks them before trusting the total. Third, the
reply must be JSON only, requested with a JSON response type, and anything
malformed falls back to a labelled rule-based parser. The full current prompt
is in PROMPTS.md, copied verbatim from the code.

## 4. How did you use AI coding tools? What did you not trust them with?

Openly, and a lot; the brief allows it and I would rather say so plainly. An
AI assistant (Muse) helped research current model pricing, scaffold the
Next.js app, write the cost engine, the intake parser, the tests and these
documents, and deploy to Vercel and GitHub. My part was direction and
verification: choosing the product shape, insisting the math be deterministic
and tested, requiring the honest under-$50 verdict, and reviewing outputs
before accepting them. What I did not trust it with: the savings math itself,
which is plain deterministic code with tests and no LLM anywhere near it;
pricing numbers, which I cross-checked against provider pages; and user
evidence. When I was tempted to fill CUSTOMER_CONVERSATIONS.md from internet
research, the assistant refused to write researched material up as real
conversations, and that refusal was correct. One time it was plainly wrong:
it told me the app used Tailwind CSS. It does not; checking package.json
showed plain CSS with no framework, and the claim was corrected the same day.
That is the working split I would keep on a real team too: AI for speed, me
for judgement, with tests and source checks as the safety net either way.

## 5. Self-ratings (1-10)

- **Discipline: 7.** The MVP shipped and deployed on day one and commits land
  on separate days, but customer conversations and the demo video are still
  open close to the deadline.
- **Code quality: 8.** Typed, deterministic engine with 24 tests including the
  no-double-counting invariant, though rate limits and spend caps are
  in-memory per serverless instance rather than shared.
- **Design sense: 7.** The black-and-white theme is clean and fast on phones,
  but the README still shows summary cards instead of real screenshots, which
  is a polish gap I have named rather than hidden.
- **Problem-solving: 8.** The sequential lever pipeline, the closed model
  list and the labelled offline fallback all came from finding where the
  naive version misled, then fixing the structure instead of the symptom.
- **Product thinking: 8.** The honest "your setup is already fine" verdict,
  hidden-cost pricing and shareable report are deliberate choices I can
  defend; the unvalidated quality-tier heuristic is the weakest part, and
  real user conversations are what would test it.
