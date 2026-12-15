# Architecture

```mermaid
flowchart LR
  U[Visitor, no login] --> UI[Next.js page<br/>form + report]
  UI -->|describe workload| IN[/api/intake/]
  IN -->|key configured| LLM[Gemini, server-side]
  IN -->|no key / cap / failure| RP[Rule parser]
  UI --> ENG[lib/engine.ts<br/>deterministic cost math]
  UI -->|email capture| LD[/api/leads/]
  LD --> BLOB[(Vercel Blob<br/>private JSON)]
  LD -->|optional| RS[Resend email]
  UI --> SH[/r/id share page<br/>+ dynamic OG image/]
```

## Data flow
1. Visitor describes a workload or fills the form (state persists in localStorage).
2. Intake returns structured workloads; guessed fields are marked "inferred" and editable.
3. The cost engine prices current vs optimised spend in the browser — instant, no round trip.
4. Lead capture posts to `/api/leads`, stored as private JSON in Vercel Blob.
5. Share links encode only the savings summary in the URL; OG image is generated per link.

## Stack rationale
Next.js (App Router) + TypeScript + plain CSS: one deployable unit with API routes,
server-rendered share pages and `next/og` images, no CSS framework weight, which keeps
Lighthouse mobile performance high. No database server to run: Blob stores leads,
the URL stores shares.

## Bounding LLM cost and latency
LLM is used only for intake parsing. Input ≤2,000 chars, output ≤800 tokens, 15s timeout,
10 calls/min/IP, hard daily cap `LLM_DAILY_CAP_USD` (default $5 — a visitor cannot run up
more than that; after the cap the rule parser answers). Keys live only in server env vars.

## Scaling to 10,000 reports/day
Report computation is client-side and stateless, so page traffic scales on Vercel's CDN.
Intake is the only metered call: at ~$0.002/call, 10k calls ≈ $20/day, bounded by the cap
and per-IP limits; raise the cap and add a queue if volume justifies it. Leads are small
JSON blobs (10k/day is trivial); move to Postgres when lead querying, not storage, demands it.
Share/OG responses are cacheable per URL.
