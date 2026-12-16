# Unit economics

Meterline sells committed LLM capacity at a flat 20% off provider list price. That
only works if we buy capacity cheaper than we sell it, so the assumption baked
into everything below: we negotiate 30% off list at volume, pass 20% to the
customer, keep a 10-point spread on the optimised bill. It's an assumption, not a
signed deal, and the numbers move a lot if it's wrong. More on that in a second.

Take a median target customer spending $8,000 a month today. Routing, caching and
a model downgrade get them to about $4,000. Our cut is 10% of that $4,000 list
value, so roughly $400 a month in gross margin per customer before support. Someone
saving $4,000 a month doesn't churn over price, so say they stay 24 months. That's
around $9,600 of lifetime gross margin per customer.

Acquisition is the free tool, and it's nearly free to run. The math happens in the
visitor's browser, hosting is static, and the only metered call is intake parsing
at about $0.002 with a hard $5 daily cap. Even 10,000 reports a day costs roughly
$20 plus a bit of bandwidth. If 2% of reports show over $1,000 in savings and 10%
of those convert, 10,000 reports produce 20 customers. CAC from tool costs is
effectively under $5 a head; founder time is the real expense. Against $9,600 of
lifetime margin, conversion could be ten times worse and this still works.

The risks are the honest part. First, that 30% wholesale discount. If providers
only give 22%, margin per customer drops to about $80 a month and the business
needs far more volume to matter. Second, the report teaches people the trick.
Nothing stops a customer from reading it and doing routing and caching themselves.
That's exactly why the offer is committed capacity and operations, not advice. We
sell the discount and the plumbing, which a report can't copy. Third, price wars.
If list prices halve, the same workload produces half the margin, so volume has to
grow just to stand still.

Break-even is modest, which helps. At $400 a month per customer, 25 customers
cover tooling and hosting for a lean two-person operation. Salaries need closer to
150. Reachable, but only if the share loop works, which is why distribution, not
features, is the metric that matters.
