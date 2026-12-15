# Unit economics

Meterline sells committed LLM capacity at a flat 20% off provider list price. The model
only works if we buy capacity at a deeper discount than we sell it, so assume we negotiate
30% off list at volume and pass 20% to the customer, keeping a 10-point spread on the
optimised bill. All figures below use that assumption and say so.

Take the median target customer: $8,000/mo current spend, optimised to $4,000/mo after
routing, caching and downgrades. Our revenue is the spread on what flows through us:
10% of the $4,000 list value, i.e. about $400/mo gross margin per customer before support.
A customer saving $4,000/mo churns rarely over price; assume 24-month average life, so
lifetime gross margin ≈ $9,600.

Acquisition is the free tool. Marginal cost per report is near zero: computation is
client-side, hosting is static, and the only metered call is intake parsing at roughly
$0.002 with a hard $5/day cap. Even at 10,000 reports/day the tool costs about $20/day
plus a few dollars of bandwidth. If 2% of reports show over $1,000/mo savings and 10% of
those convert, 10,000 reports yield 20 customers — CAC effectively under $5 each from
tool costs, with founder time as the real expense. Against $9,600 lifetime margin, that
is a healthy ratio even if conversion is ten times worse.

The risks are honest ones. First, the 30% wholesale discount is an assumption: if
providers only give 22%, margin per customer falls to about $80/mo and the business needs
far more volume. Second, customers can self-implement routing and caching after seeing
the report — the tool teaches the trick. That is why the offer is committed capacity and
operations, not advice: we sell the discount and the plumbing, which a report cannot copy.
Third, price wars compress the spread; if list prices halve, the same workload yields half
the margin, so volume must grow with the market.

Break-even is modest: at $400/mo margin, 25 customers cover a lean two-person operation's
tooling and hosting; salaries need roughly 150 customers. That is reachable only if the
share loop works, which is why distribution, not features, is the metric that matters.
