# Meterline: cut your LLM bill

Meterline checks what you're overpaying for AI API calls. Describe your workload in
plain English (or just fill the form) and it prices the same work across 18 models,
then shows what history trimming, fewer retries, routing, caching, batching or a cheaper model would actually save.
Every number comes with the math behind it.

I built this for the Credex Web Development Intern assignment. Meterline is the
fictional company from the brief.

**Live:** https://meterline-llm-cost-optimizer.vercel.app
**Demo video:** not recorded yet, adding it before I submit.

![Home](docs/screenshot-1.png)
![Savings report](docs/screenshot-2.png)
![Shared report](docs/screenshot-3.png)
*Real screenshots of the live app, taken 18 Dec 2026 (Support chatbot preset).*

## What it does

Describe your workload in a sentence or two and Gemini fills the form for you,
server-side. Anything it guessed is marked "inferred" so you can fix it before
trusting the total. If no API key is configured, a simple rule parser answers
instead, and the page says so. No pretending.

The form itself takes multiple workload lines. 18 models, 6 providers, a flagship,
mid and small option from each. You set requests, token sizes, task type, how good
the answers need to be, and what share of your prompt repeats or can wait a day for
batch pricing. It remembers what you typed if you reload. There are presets and CSV
import too, mostly because typing token counts by hand gets old fast.

It also prices the hidden costs people miss: the system prompt resent on every
call, chat history resent every turn, and failed calls that still bill. Each line
shows what those three cost today. History trimming (summarise old turns, assumed
70% fewer history tokens) and retry reduction (assumed halved, not removed) are
levers of their own, with the assumptions stated in the report.

The savings math is plain deterministic code, no LLM anywhere near it. History
trimming, retry reduction, routing, downgrading, prompt caching, batch pricing
and Meterline's flat 20% capacity
discount get applied one after another to whatever cost is left, so the same dollar
can't be "saved" twice. There's a test that locks that in. Each line explains itself
in one sentence and shows the top 3 models for that workload.

If the saving is over $1,000 a month, you get the Meterline offer. Under $50, it
tells you your setup is already fine and offers price-drop alerts instead. I'd
rather lose a fake lead than invent savings.

Two bonus features from the brief are in as well. Live spot-check: paste one
real prompt and it prices that exact prompt on your current vs recommended
model, with a live sample answer run once on Gemini Flash (the only model
this demo holds a key for, labelled as such; capped at 1,000 characters, a
short answer, 3 checks a minute). Embeddable widget: one script tag drops a
mini-estimator into any blog post, running the same engine in an iframe.
Usage CSV import was already in.

Email capture stores to Supabase Postgres (a `leads` table, row level security
on, written server-side with the service role key). A test lead verified the
live path on 18 Dec. Report email goes through Resend from the verified
send.splitza.in domain (verified 19 Dec, test delivery confirmed).
and rate limits per IP. Share links carry only the savings summary in the URL
itself. Your email and company name aren't in there, by construction, and the OG
image is generated per link.

## Quick start

```bash
npm install
cp .env.example .env.local   # optional, the app runs with none of these set
npm run dev                  # http://localhost:3000
npm test                     # 27 tests
npm run build                # production build
```

Deploy: push to GitHub and import the repo on Vercel (framework preset
Next.js, no build settings to change), or run `npx vercel --prod`. Set the
env vars below in the Vercel project for Production. Pushes to `main`
auto-deploy once the project is connected.

Env vars: `GEMINI_API_KEY` (+ optional `GEMINI_MODEL`) for the real LLM intake, `SUPABASE_URL` +
`SUPABASE_SERVICE_ROLE_KEY` for lead storage in a Supabase `leads` table,
`RESEND_API_KEY` + `LEAD_FROM_EMAIL` for the report email, and
`LLM_DAILY_CAP_USD` (defaults to 5).

## Decisions I made, and what they cost

1. The math is deterministic and only the parsing uses an LLM. Auditable numbers
   beat clever guesses, even if parsing is the less exciting half.
2. Levers apply sequentially. Totals come out a bit conservative. Fine. I'd rather
   under-promise.
3. Quality is a 1-5 tier, not a benchmark score. Easier to explain, less precise.
   That trade felt right for a tool people check in two minutes.
4. Share data lives in the URL. No database to run, and personal data physically
   can't leak into a link. The downside is links get long.
5. Small savings get an honest "you're fine" instead of a sales push. It costs
   conversions. It also builds the price-drop list, which is worth more.
6. Plain CSS, no framework. Smaller bundle, faster on phones, fewer things to break.

## Where things actually stand (19 Dec 2026)

- Gemini intake verified live on production (17 Dec): a plain-English description
  parsed through the real LLM path. The labelled offline parser stays as fallback.
- Lead storage is Supabase Postgres, live and verified 18 Dec: a test lead
  posted to the production API came back stored in the Supabase `leads` table.
- Docs audited against the brief on 17 Dec: RETRO answers the brief's five
  questions, BUILD_LOG uses the brief's exact format, PROMPTS carries the full
  prompt, MODEL_TIERS has per-task sources.
- Real screenshots of the live app replaced the summary cards on 18 Dec.
- Intake and spot-check now retry once on a transient Gemini 429/5xx instead
  of dropping straight to the offline parser or a null sample answer.
- Completed three real customer conversations on 17 Dec 2026: two through DMs and one through an online call. Their     roles, company stages, approximate monthly LLM spend, feedback, and product learnings are documented in CUSTOMER_CONVERSATIONS.md. Names are represented by initials.
- Day 5 fix pass (19 Dec): share-page annual saving now matches the report
  card exactly (unrounded monthly x12 on both), negative inputs clamp to
  zero everywhere, Gemini timeout/retry tightened, tests 27/27. PageSpeed
  mobile after the label/contrast fixes: Performance 100, Accessibility
  100, Best Practices 100, SEO 100 (19 Dec 2026).
- Demo video is still pending and will be added before submission.
## Docs

ARCHITECTURE, BUILD_LOG, DEVLOG, RETRO, TESTS, PRICING_SOURCES, MODEL_TIERS,
PROMPTS, GTM, UNIT_ECONOMICS, CUSTOMER_CONVERSATIONS, LANDING_COPY, METRICS
