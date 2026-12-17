# Customer conversations

Not done yet. Saying that plainly because the brief asks for 3 real 10-15 minute
conversations and treats invented interviews as instant rejection, so this file
stays empty until I've actually had them.

Who I'm planning to talk to before submitting: an indie hacker paying for a
chatbot API, a developer at a small SaaS running a RAG feature, and someone with
nightly batch LLM jobs. For each one I'll write down their role, company stage and
rough monthly spend, a few direct quotes, one thing that surprised me, and one
change it caused in the product. Template's ready. The conversations aren't.

## Public research notes (17 Dec 2026) — not customer conversations

While the conversations are still pending, I read public write-ups about why
LLM bills come in higher than the pricing page suggests. This is desk research,
not user evidence: nobody below talked to me, there are no quotes from
customers here, and it does not count towards the 3 conversations. I'm writing
it down because it changed the product, and I want the source of that change to
be clear.

What kept coming up:

1. **Chat history is re-sent every turn.** The APIs are stateless, so turn
   twenty carries the previous nineteen exchanges with it. Input tokens grow
   faster than the conversation does, which is why a chatbot estimate made from
   "average message size" undershoots.
2. **The system prompt is billed on every call.** It feels like configuration,
   but it is input tokens multiplied by request volume. The usual fix people
   point to is prompt caching, since that prefix is identical every time.
3. **Failed and retried calls still cost money.** A response that fails schema
   validation, a client timeout after generation, or a result that gets thrown
   away was still generated and billed. Retries re-send the whole prompt, so
   one bad request can cost two or three times.
4. **Output is the expensive side, and agents multiply calls.** Reasoning
   tokens are billed as output even when they are never shown, and an agent
   loop turns one user action into several model calls, each carrying the
   transcript so far. Meterline does not model agent loops or reasoning tokens
   yet; that is a known gap, not something I want to fake numbers for.

Sources I read:
- https://llmcostlab.com/articles/hidden-llm-api-costs/
- https://buildmono.com/news/llm-bill-shock
- https://blog.avis.net/hidden-costs-ai-production/

What this changed in the product: each workload line now asks for system
prompt tokens, resent history tokens and a retry rate, the report prices those
three separately, and there are history-trimming and retry-reduction levers
with their assumptions stated (70% history cut, retry rate halved). The
assumptions are mine, from this reading — a real user could tell me if they
are anywhere near their numbers, which is exactly what the conversations are
for.

What this research cannot tell me, and the conversations still need to:
whether anyone would trust a calculator like this with their real numbers, what
their actual monthly spend and retry rate look like, and whether the saving
would make them switch anything or just nod and close the tab.

## Template ready to fill (still 0/3 real conversations)

For each real conversation I will record, in 150-300 words: name or
initials, role, company stage, approximate monthly LLM spend, 3+ direct
quotes, the most surprising thing they said, and what it changed in
Meterline. The three people I am trying to reach: an indie hacker paying
for a chatbot API, a developer at a small SaaS running a RAG feature, and
someone running nightly batch LLM jobs. Outreach is a short message asking
for 10-15 minutes about their LLM bill, with the live tool as the hook.
Until those calls happen, this section stays a template. The public
research above is desk research with sources, and it does not count.
