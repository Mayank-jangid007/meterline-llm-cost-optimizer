# Metrics

**North Star:** total monthly savings identified for reports over $1,000/mo that leave an
email — i.e. qualified pipeline value created per week. It combines traffic, report
quality and intent in one number, and it is the number sales actually works from.

**Input metrics:**
1. Reports completed per day (and % via plain-English intake vs manual form).
2. Share-link creation rate per report — the distribution loop's health.
3. Email capture rate split by verdict (over-$1,000 vs honest-small price-drop list).

**Instrumentation:** privacy-light event counts only — report_completed, intake_used,
share_copied, lead_submitted (with verdict bucket, never workload contents). Server logs
already record lead storage; add a simple analytics counter before launch and review
weekly. No workload data leaves the browser except what a lead form explicitly sends.

**Pivot number:** if, after 5,000 completed reports, fewer than 1% show over-$1,000/mo
savings with an email attached, the wedge is wrong — either the audience is too small
(spend too low) or the savings story is not credible — and we pivot to selling the
optimizer as an internal FinOps tool for larger teams instead of a public free product.

Guardrail metrics matter as much as growth ones: intake fallback rate (how often the rule
parser answers instead of the LLM), daily LLM spend against the cap, and the share of
honest-small verdicts. A rising honest-small share means we are attracting hobbyists, not
teams with real bills, and distribution should shift toward larger-spend communities.
