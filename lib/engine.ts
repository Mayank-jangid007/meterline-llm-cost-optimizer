// The cost engine. Deterministic, and no LLM anywhere near the math.
// Levers apply one after another to whatever cost is left, so a dollar
// can't be saved twice. Each lever's saving is cost before minus cost after.
import { MODELS, modelById, type ModelInfo, type Tier } from "./models.ts";

export type TaskType = "chat" | "coding" | "rag" | "classification" | "summarization" | "agents" | "other";
export type Quality = "frontier" | "high" | "standard" | "basic";
export const QUALITY_TIER: Record<Quality, Tier> = { frontier: 5, high: 4, standard: 3, basic: 2 };

export interface Workload {
  id: string; label: string; modelId: string;
  requestsPerMonth: number; avgInputTokens: number; avgOutputTokens: number;
  taskType: TaskType; quality: Quality;
  repeatedPrefixShare: number; // 0..1 of input tokens that repeat (cacheable)
  batchableShare: number;      // 0..1 that can wait up to 24h (batch pricing)
  // Hidden costs. System prompt and resent chat history are part of
  // avgInputTokens, not on top of it. retryRate is extra paid calls per
  // request (0.15 = 15 retries per 100 requests), so it sits on top.
  systemPromptTokens?: number;
  historyTokens?: number;
  retryRate?: number;          // 0..1
  inferred?: string[];         // fields filled by intake, shown as "inferred"
}

export interface HiddenCosts {
  systemTokens: number; historyTokens: number; retryRate: number;
  systemMonthly: number;  // what resending the system prompt costs today
  historyMonthly: number; // what resending chat history costs today
  retryMonthly: number;   // what failed/retried calls cost today
}

export interface LeverResult { key: string; label: string; saving: number; detail: string }
export interface LineResult {
  workload: Workload; current: number; optimised: number; saving: number;
  recommended: ModelInfo; reason: string; levers: LeverResult[];
  hidden: HiddenCosts;
  top3: { model: ModelInfo; monthly: number }[];
}
export interface Report {
  lines: LineResult[]; current: number; optimised: number;
  monthlySaving: number; annualSaving: number; savingPct: number;
  levers: LeverResult[]; verdict: "meterline" | "honest-small" | "already-efficient";
}

// What one workload costs per month on one model. Nothing clever.
export function monthlyCost(w: Workload, m: ModelInfo, opts: { cacheShare?: number; batchShare?: number } = {}) {
  // Clamp negatives: a typo in the form must not produce negative costs.
  const req = Math.max(0, w.requestsPerMonth || 0);
  const inTok = (req * Math.max(0, w.avgInputTokens || 0)) / 1e6;
  const outTok = (req * Math.max(0, w.avgOutputTokens || 0)) / 1e6;
  const cache = Math.min(1, Math.max(0, opts.cacheShare ?? 0));
  const inputCost = inTok * ((1 - cache) * m.input + cache * m.cachedInput);
  const total = inputCost + outTok * m.output;
  // Retries are paid calls too: a 15% retry rate bills 115 calls per 100.
  const withRetries = total * (1 + clampRetry(w.retryRate));
  return withRetries * (1 - 0.5 * Math.min(1, Math.max(0, opts.batchShare ?? 0))); // batch = 50% off
}

const clampRetry = (r?: number) => Math.min(1, Math.max(0, r ?? 0));
// System + history live inside avgInputTokens. Clamp so a typo in the form
// can't claim more hidden tokens than the whole input.
export function hiddenTokens(w: Workload) {
  const avgIn = Math.max(0, w.avgInputTokens || 0);
  const system = Math.min(Math.max(0, w.systemPromptTokens ?? 0), avgIn);
  const history = Math.min(Math.max(0, w.historyTokens ?? 0), Math.max(0, avgIn - system));
  return { system, history };
}

export function hiddenCosts(w: Workload, m: ModelInfo): HiddenCosts {
  const { system, history } = hiddenTokens(w);
  const retryRate = clampRetry(w.retryRate);
  const perToken = (Math.max(0, w.requestsPerMonth || 0) / 1e6) * m.input * (1 + retryRate);
  const base = monthlyCost({ ...w, retryRate: 0 }, m);
  return {
    systemTokens: system, historyTokens: history, retryRate,
    systemMonthly: system * perToken,
    historyMonthly: history * perToken,
    retryMonthly: base * retryRate,
  };
}

// Cheapest model that still meets the quality bar for this token mix.
export function cheapestMeeting(w: Workload, minTier: Tier): ModelInfo {
  const ok = MODELS.filter((m) => m.tier >= minTier);
  return ok.sort((a, b) => monthlyCost(w, a) - monthlyCost(w, b))[0];
}

const ROUTING_EASY_SHARE: Record<Quality, number> = { frontier: 0.4, high: 0.5, standard: 0.3, basic: 0 };

export function analyseLine(w: Workload): LineResult {
  const currentModel = modelById(w.modelId);
  const needTier = QUALITY_TIER[w.quality];
  const hidden = hiddenCosts(w, currentModel);
  const easy = ROUTING_EASY_SHARE[w.quality];

  // Run the levers in order. `cost` only moves down, each drop is one lever.
  let cost = monthlyCost(w, currentModel);
  const current = cost;
  const levers: LeverResult[] = [];
  const step = (key: string, label: string, next: number, detail: string) => {
    const saving = Math.max(0, cost - next);
    levers.push({ key, label, saving, detail });
    cost = Math.min(cost, next);
  };

  // 1) History trimming. Chat history gets resent every turn, so it bills
  // again and again. Summarising old turns instead of resending them whole
  // is assumed to cut 70% of those tokens. Assumption stated in the UI.
  const wTrim: Workload = { ...w,
    avgInputTokens: Math.max(0, (w.avgInputTokens || 0) - 0.7 * hidden.historyTokens),
    historyTokens: hidden.historyTokens * 0.3 };
  step("history", "History trimming", monthlyCost(wTrim, currentModel),
    hidden.historyTokens > 0
      ? `You resend ~${hidden.historyTokens.toLocaleString()} history tokens on every request (${fmtUSD(hidden.historyMonthly)}/mo). Summarising old turns cuts about 70% of that.`
      : "No resent chat history entered, so nothing to trim here.");

  // 2) Retry reduction. Failed calls still bill. Better validation and a
  // retry cap are assumed to halve the retry rate, not remove it.
  const wEff: Workload = { ...wTrim, retryRate: hidden.retryRate / 2 };
  step("retry", "Retry reduction", monthlyCost(wEff, currentModel),
    hidden.retryRate > 0
      ? `${Math.round(hidden.retryRate * 100)} retries per 100 requests cost ${fmtUSD(hidden.retryMonthly)}/mo. Halving that with validation and a retry cap saves the rest.`
      : "No retry rate entered, so no retry waste counted.");

  const cacheShare = Math.min(1, Math.max(0, w.repeatedPrefixShare || 0));
  const batchShare = Math.min(1, Math.max(0, w.batchableShare || 0));
  const recommended = cheapestMeeting(wEff, needTier);
  const routedModel = cheapestMeeting(wEff, 2); // easy requests can go small

  // 3) Routing. Easy share goes to a small model. The split is stated in the UI.
  step("routing", "Model routing",
    (1 - easy) * monthlyCost(wEff, currentModel) + easy * monthlyCost(wEff, routedModel),
    `${Math.round(easy * 100)}% of requests look easy and route to ${routedModel.name}; the rest stay put.`);

  // 4) Downgrade what's left to the cheapest model that meets the quality bar.
  step("downgrade", "Model downgrade",
    (1 - easy) * monthlyCost(wEff, recommended) + easy * monthlyCost(wEff, routedModel),
    `${currentModel.name} → ${recommended.name} still meets your "${w.quality}" quality bar.`);

  // 5) Caching, but only on the repeated part of the prompt. This is where
  // the system prompt saving lands: it repeats on every single call.
  step("caching", "Prompt caching",
    (1 - easy) * monthlyCost(wEff, recommended, { cacheShare }) +
    easy * monthlyCost(wEff, routedModel, { cacheShare }),
    `${Math.round(cacheShare * 100)}% of your input repeats every call, so it bills at the cached rate.` +
    (hidden.systemTokens > 0
      ? ` Your ${hidden.systemTokens.toLocaleString()}-token system prompt alone costs ${fmtUSD(hidden.systemMonthly)}/mo at full price.`
      : ""));

  // 6) Batch pricing, 50% off the share that can wait up to 24 hours.
  step("batch", "Batch pricing",
    ((1 - easy) * monthlyCost(wEff, recommended, { cacheShare }) +
     easy * monthlyCost(wEff, routedModel, { cacheShare })) *
    (1 - 0.5 * batchShare),
    `${Math.round(batchShare * 100)}% of requests can wait up to 24h and qualify for 50% batch pricing.`);

  // 7) Meterline capacity discount. Flat 20% off list, stated openly in the report.
  step("meterline", "Meterline committed capacity", cost * 0.8,
    "Flat 20% off list price for committed monthly capacity through Meterline.");

  const top3 = MODELS.filter((m) => m.tier >= needTier)
    .map((model) => ({ model, monthly: monthlyCost(wEff, model) }))
    .sort((a, b) => a.monthly - b.monthly).slice(0, 3);

  const reason = recommended.id === currentModel.id
    ? `You are already on the cheapest model that meets your quality bar (${currentModel.name}); the savings here come from caching, batching and routing.`
    : `Switching ${currentModel.name} to ${recommended.name} keeps your "${w.quality}" quality bar and cuts this line's list cost before any other lever.`;

  return { workload: w, current, optimised: cost, saving: current - cost, recommended, reason, levers, hidden, top3 };
}

export function analyse(workloads: Workload[]): Report {
  const lines = workloads.map(analyseLine);
  const current = lines.reduce((s, l) => s + l.current, 0);
  const optimised = lines.reduce((s, l) => s + l.optimised, 0);
  const monthlySaving = current - optimised;
  const leverMap = new Map<string, LeverResult>();
  for (const l of lines) for (const lv of l.levers) {
    const prev = leverMap.get(lv.key);
    leverMap.set(lv.key, prev ? { ...prev, saving: prev.saving + lv.saving } : { ...lv });
  }
  return {
    lines, current, optimised, monthlySaving, annualSaving: monthlySaving * 12,
    savingPct: current > 0 ? (monthlySaving / current) * 100 : 0,
    levers: [...leverMap.values()],
    verdict: monthlySaving > 1000 ? "meterline" : monthlySaving < 50 ? "honest-small" : "already-efficient",
  };
}

export const fmtUSD = (n: number) =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: n < 100 ? 2 : 0 });
