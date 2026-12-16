# Meterline: cut your LLM bill

Meterline checks what you're overpaying for AI API calls. Describe your workload in
plain English (or just fill the form) and it prices the same work across 18 models,
then shows what routing, caching, batching or a cheaper model would actually save.
Every number comes with the math behind it.

I built this for the Credex Web Development Intern assignment. Meterline is the
fictional company from the brief.

**Live:** https://meterline-llm-cost-optimizer.vercel.app
**Demo video:** not recorded yet, adding it before I submit.

![Home](docs/screenshot-1.png)
![Savings report](docs/screenshot-2.png)
![Honest verdict](docs/screenshot-3.png)
*These are summary cards made from a real report, not device screenshots. Real ones
go in before the final submission.*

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

The savings math is plain deterministic code, no LLM anywhere near it. Routing,
downgrading, prompt caching, batch pricing and Meterline's flat 20% capacity
discount get applied one after another to whatever cost is left, so the same dollar
can't be "saved" twice. There's a test that locks that in. Each line explains itself
in one sentence and shows the top 3 models for that workload.

If the saving is over $1,000 a month, you get the Meterline offer. Under $50, it
tells you your setup is already fine and offers price-drop alerts instead. I'd
rather lose a fake lead than invent savings.

Email capture stores to Vercel Blob, with an optional report email through Resend
and rate limits per IP. Share links carry only the savings summary in the URL
itself. Your email and company name aren't in there, by construction, and the OG
image is generated per link.

## Quick start

```bash
npm install
cp .env.example .env.local   # optional, the app runs with none of these set
npm run dev
npm test                     # 15 tests
```

Env vars: `GEMINI_API_KEY` for the real LLM intake, `BLOB_READ_WRITE_TOKEN` for
lead storage, `RESEND_API_KEY` + `LEAD_FROM_EMAIL` for the report email, and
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

## Where things actually stand (16 Dec 2026)

- Gemini key is now set on Vercel production. I'm verifying the live intake end to
  end; until that check passes, treat the labelled offline parser as the fallback
  you might still see.
- Blob storage is linked and a test lead landed in it, so email capture really
  stores now.
- The images above are still summary cards. Real screenshots are pending.
- Demo video and the 3 customer conversations are still to do. Not invented, just
  not done yet.

## Docs

ARCHITECTURE, BUILD_LOG, DEVLOG, RETRO, TESTS, PRICING_SOURCES, MODEL_TIERS,
PROMPTS, GTM, UNIT_ECONOMICS, CUSTOMER_CONVERSATIONS, LANDING_COPY, METRICS
