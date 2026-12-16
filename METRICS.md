# Metrics

**North Star:** monthly savings identified in reports over $1,000/mo where the
person also left an email. Basically qualified pipeline value per week. I like it
because it only moves when traffic, report quality and actual intent move together,
and it's the number sales would work from.

**Input metrics I watch:**
1. Reports completed per day, split by plain-English intake vs manual form.
2. How often a report turns into a share link. That's the distribution loop's pulse.
3. Email capture rate, split by verdict. Over-$1,000 leads and price-drop signups
   are very different animals and shouldn't be averaged together.

**Instrumentation:** event counts only, nothing creepy. report_completed,
intake_used, share_copied, lead_submitted with a verdict bucket. Never the workload
contents. Server logs already record lead storage; I'd add a small analytics
counter before launch and look at it weekly.

**Pivot number:** after 5,000 completed reports, if fewer than 1% show over
$1,000/mo savings with an email attached, the wedge is wrong. Either the audience
spends too little or the savings story isn't landing. At that point I'd sell the
optimizer as an internal FinOps tool to bigger teams instead of running it as a
public free product.

Guardrails matter too: how often intake falls back to the rule parser, daily LLM
spend against the cap, and what share of verdicts come back "already efficient".
If that last one keeps climbing, we're attracting hobbyists instead of teams with
real bills, and distribution needs to shift upmarket.
