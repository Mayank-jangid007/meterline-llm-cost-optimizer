# Architecture

```mermaid
flowchart LR
  U[Visitor, no login] --> UI[Next.js page<br/>form + report]
  UI -->|describe workload| IN[/api/intake/]
  IN -->|key configured| LLM[Gemini, server-side]
  IN -->|no key / cap / failure| RP[Rule parser]
  UI --> ENG[lib/engine.ts<br/>deterministic cost math]
  UI -->|email capture| LD[/api/leads/]
  LD --> SB[(Supabase Postgres<br/>leads table, when configured)]
  LD --> BLOB[(Vercel Blob<br/>fallback, live today)]
  LD -->|optional| RS[Resend email]
  UI --> SH[/r/id share page<br/>+ dynamic OG image/]
```

## How a visit flows

You describe a workload in words or fill the form. Either way the form state sits
in localStorage, so a reload doesn't wipe your work. Intake hands back structured
workloads and flags the fields it guessed. Then the engine prices current vs
optimised spend right in the browser. No round trip, so dragging a slider updates
the number instantly, which honestly is half of why the tool feels usable.

Leads post to `/api/leads`. When `SUPABASE_URL` and
`SUPABASE_SERVICE_ROLE_KEY` are set they land in a Supabase `leads` table
via PostgREST; until those keys are added on the deployment they land as
private JSON in Vercel Blob, which is what is live today. Share links
encode just the savings summary in the URL, and the OG image is drawn per link.

## Why this stack

Next.js with TypeScript and plain CSS. One deployable thing: pages, API routes,
server-rendered share pages, `next/og` images. No CSS framework, which keeps the
mobile bundle small and Lighthouse happy. There's no database server to babysit
either: Supabase (or the Blob fallback) holds the leads, the URL holds the
shares. Two fewer moving parts.

## Keeping the LLM cheap and bounded

The LLM only parses intake text. That's it. Input is capped at 2,000 characters,
output at 800 tokens, 15 second timeout, 10 calls a minute per IP, and a hard
daily cap (`LLM_DAILY_CAP_USD`, default $5). Hit the cap and the rule parser takes
over, so one visitor can't run up a bill. Keys live in server env vars only.

## If this had to handle 10,000 reports a day

Mostly it already could. Report math runs client-side and the pages are stateless,
so traffic rides Vercel's CDN. Intake is the only metered call, roughly $0.002 a
go, so 10k calls is about $20 a day before the cap cuts in. I'd raise the cap and
add a queue only if real volume showed up. Leads are tiny JSON files; 10k a day is
nothing. Postgres becomes worth it when someone needs to query leads, not store
them. Share and OG responses cache per URL.
