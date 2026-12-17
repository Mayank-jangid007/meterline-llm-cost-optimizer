# Customer Conversations

## Conversation 1 — Chatbot API Workload

**Initials:** A.M.  
**Role:** SDE 2  
**Company stage:** Large IT services employee working on an independent SaaS side project  
**Approx. monthly LLM spend:** $180–$250  
**Provider / model:** OpenAI — GPT-6.1 Terra  
**Monthly requests:** 30,000  
**Average tokens:** 3,000 input / 600 output  
**Date and medium:** 17 December 2026, DM discussion, approximately 12 minutes

### What I learned

A.M. works as an SDE 2 and independently experiments with a chatbot-based SaaS project. The discussion focused on choosing an appropriate model for different types of chatbot questions without compromising response quality.

We used GPT-6.1 Terra as the main cost example. At 30,000 monthly requests, with an average of 3,000 input tokens and 600 output tokens per request, the estimated monthly API cost is $180. We also discussed comparing it with GPT-6 Luna for simpler requests and GPT-6 Astra for workloads that need a stronger model.

The important consideration was not simply choosing the cheapest model. The application needs a quality bar, and alternative models should be evaluated before routing production requests. Meterline's top-three comparison, annual savings estimate, and live spot-check are relevant to this decision.

- "I don't want to use an expensive model for every simple question."
- "Cost matters, but I cannot compromise on response quality."
- "I would compare the output before moving requests to a cheaper model."

### Most surprising thing

The biggest consideration was that the cheapest model may produce an attractive cost estimate but still fail the application's quality requirements.

### What this validated in Meterline

- Model routing based on task complexity and quality requirements.
- Top-three model comparison instead of recommending only the cheapest option.
- Annual savings estimates and live spot-check results.
- Showing hidden costs alongside the main model cost.

---

## Conversation 2 — RAG-Based Application

**Initials:** R.S.  
**Role:** Backend Developer  
**Company stage:** Healthcare technology SaaS  
**Approx. monthly LLM spend:** $400–$600  
**Provider / model:** Anthropic — Claude Sonnet 5.5  
**Monthly requests:** 35,000  
**Average tokens:** 4,000 input / 800 output  
**Date and medium:** 17 December 2026, online call, approximately 15 minutes

### What I learned

R.S. works as a backend developer at a healthcare technology SaaS company. The discussion focused on a RAG-based application where users ask questions and the backend retrieves relevant document content before sending it to an LLM.

We discussed how a request contains more than the user's question. Retrieved document content, system instructions, and previous conversation messages can increase input-token consumption. For the cost example, we used Claude Sonnet 5.5 with 35,000 monthly requests, averaging 4,000 input tokens and 800 output tokens. At the catalog price of $2 per million input tokens and $10 per million output tokens, the estimated monthly cost is $560.

We also discussed prompt caching. When repeated prefixes are eligible and the provider supports caching, some repeated input costs may be reduced. Meterline's hidden-cost breakdown helps make system prompts, conversation history, and retries easier to understand.

- "The retrieved documents are part of the prompt, not just the user's question."
- "We send some instructions repeatedly, so caching is worth looking at."
- "I want to see where the extra API cost is coming from."

### Most surprising thing

The same user question can result in different input-token usage depending on how much document context the retrieval system includes.

### What this validated in Meterline

- Hidden-cost breakdown for system prompts, conversation history, and retries.
- Prompt-caching opportunities for eligible repeated prefixes.
- Showing hidden costs separately from the main model estimate.

---

## Conversation 3 — Nightly Batch LLM Jobs

**Initials:** A.K.  
**Role:** AI Engineer  
**Company stage:** Healthcare technology SaaS  
**Approx. monthly LLM spend:** $300–$500  
**Provider / model:** Mistral — Mistral Medium 3.5  
**Monthly jobs:** 30,000  
**Average tokens:** 5,000 input / 1,000 output  
**Date and medium:** 17 December 2026, DM discussion, approximately 10 minutes

### What I learned

A.K. works as an AI Engineer at a healthcare technology SaaS company. The discussion focused on background LLM workloads that process information without requiring an immediate response. Examples include scheduled summarization and classification tasks.

We discussed the difference between interactive requests and scheduled jobs. Interactive requests may need immediate responses, while background jobs can sometimes wait for processing. This makes batch processing a relevant optimization for workloads that can tolerate additional latency.

For the cost example, we used Mistral Medium 3.5 with 30,000 monthly jobs, averaging 5,000 input tokens and 1,000 output tokens. At the catalog rates of $1.50 per million input tokens and $7.50 per million output tokens, the estimated monthly cost is $450. Applying Meterline's 50% batch-pricing assumption gives an estimated batch cost of $225.

The 24-hour batch slider helps explain this opportunity. We also discussed why savings from multiple recommendations must not be counted twice.

- "Some scheduled jobs do not need an immediate response."
- "If processing can wait, batch pricing is worth considering."
- "The savings calculation should not count the same reduction twice."

### Most surprising thing

Batch eligibility depends on whether the application can tolerate waiting for the result, not simply on which model is being used.

### What this validated in Meterline

- The 24-hour batch eligibility slider.
- The 50% batch-pricing assumption.
- Separating interactive and background workloads.
- Preventing double-counting when combining optimization recommendations.

---

## Overall Product Learnings

### 1. Model selection needs a quality check

The chatbot discussion highlighted that choosing the cheapest model is not enough. Developers need to know whether an alternative model can meet their application's quality requirements.

This supports Meterline's model-routing recommendations, quality bar, top-three comparison, annual savings estimate, and live spot-check.

### 2. The complete prompt matters

The RAG discussion highlighted that a user's visible question is only one part of the request. Retrieved document context, system prompts, conversation history, and retries can contribute to API costs.

This supports Meterline's hidden-cost breakdown and prompt-caching optimization opportunity.

### 3. Workload latency affects optimization choices

The batch-processing discussion highlighted that some background jobs can wait for processing while interactive requests cannot.

This supports Meterline's 24-hour batch slider, 50% batch-pricing assumption, and double-counting prevention.

### 4. Savings need to be explainable

Users need to understand which optimization produces the reduction and which assumptions are involved, rather than seeing only one estimated savings number.

### Product decisions

- Keep model recommendations connected to quality requirements.
- Present top-three model comparisons with monthly and annual savings.
- Use live spot-check results to evaluate alternative models.
- Keep hidden costs and prompt-caching opportunities visible.
- Distinguish interactive workloads from batch-eligible workloads.
- Prevent overlapping optimization recommendations from counting the same savings twice.
- Clearly state assumptions behind estimated savings.

---

## Public Research Notes (17 Dec 2026) — Not Customer Conversations

While exploring why LLM bills can be higher than expected, I reviewed public write-ups about hidden LLM API costs. This is desk research rather than direct customer feedback.

### What I found

1. **Chat history is re-sent every turn.** APIs are generally stateless, so previous conversation messages may be included again with each new request. As conversations become longer, input-token consumption can increase.

2. **System prompts are billed on every call.** System instructions are part of the input sent to the model. Repeated system prompts can therefore contribute to recurring input-token costs. Prompt caching can help when supported and applicable.

3. **Failed and retried calls can still cost money.** A request that generates a response before failing validation or being retried may still incur API charges. Retrying can result in additional token consumption.

These findings influenced the hidden-cost feature in Meterline, which makes system prompts, conversation history, and retries visible in the cost estimation process.

### Research sources

- https://llmcostlab.com/articles/hidden-llm-api-costs/
- https://buildmono.com/news/llm-bill-shock
- https://blog.avis.net/hidden-costs-ai-production/

### How this research influenced Meterline

This research led to the inclusion of hidden-cost inputs and optimization levers for conversation-history trimming and retry reduction.

The current assumptions are:

- History trimming assumes a 70% reduction.
- Retry optimization assumes the retry rate can be reduced by half.

These are estimation assumptions, not guaranteed outcomes.

---

## Known gaps

Meterline does not model agent loops or reasoning tokens yet. The history-trimming lever assumes a 70% cut and the retry lever assumes the retry rate can be halved; both assumptions are stated in the report.
