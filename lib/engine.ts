// Deterministic cost engine. No LLM anywhere near the math.
// Levers apply SEQUENTIALLY to the remaining cost, so savings can never
// double-count: each lever's saving = cost before it - cost after it.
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
  inferred?: string[];         // fields filled by intake, shown as "inferred"
}

export interface LeverResult { key: string; label: string; saving: number; detail: string }
export interface LineResult {
  workload: Workload; current: number; optimised: number; saving: number;
  recommended: ModelInfo; reason: string; levers: LeverResult[];
  top3: { model: ModelInfo; monthly: number }[];
}
export interface Report {
  lines: LineResult[]; current: number; optimised: number;
  monthlySaving: number; annualSaving: number; savingPct: number;
  levers: LeverResult[]; verdict: "meterline" | "honest-small" | "already-efficient";
}

// Plain monthly cost of one workload on one model.
export function monthlyCost(w: Workload, m: ModelInfo, opts: { cacheShare?: number; batchShare?: number } = {}) {
  const inTok = (w.requestsPerMonth * w.avgInputTokens) / 1e6;
  const outTok = (w.requestsPerMonth * w.avgOutputTokens) / 1e6;
  const cache = opts.cacheShare ?? 0;
  const inputCost = inTok * ((1 - cache) * m.input + cache * m.cachedInput);
  const total = inputCost + outTok * m.output;
  return total * (1 - 0.5 * (opts.batchShare ?? 0)); // batch API = 50% off that share
}

// Cheapest model meeting the quality tier for this workload's token mix.
export function cheapestMeeting(w: Workload, minTier: Tier): ModelInfo {
  const ok = MODELS.filter((m) => m.tier >= minTier);
  return ok.sort((a, b) => monthlyCost(w, a) - monthlyCost(w, b))[0];
}

const ROUTING_EASY_SHARE: Record<Quality, number> = { frontier: 0.4, high: 0.5, standard: 0.3, basic: 0 };

export function analyseLine(w: Workload): LineResult {
  const currentModel = modelById(w.modelId);
  const needTier = QUALITY_TIER[w.quality];
  const recommended = cheapestMeeting(w, needTier);
  const routedModel = cheapestMeeting(w, 2); // easy requests go to a tier-2+ model
  const easy = ROUTING_EASY_SHARE[w.quality];

  // Sequential pipeline. `cost` only ever moves down; each delta is one lever.
  let cost = monthlyCost(w, currentModel);
  const current = cost;
  const levers: LeverResult[] = [];
  const step = (key: string, label: string, next: number, detail: string) => {
    const saving = Math.max(0, cost - next);
    levers.push({ key, label, saving, detail });
    cost = Math.min(cost, next);
  };

  // 1) Routing: easy share of requests to a small model (split stated openly).
  step("routing", "Model routing",
    (1 - easy) * monthlyCost(w, currentModel) + easy * monthlyCost(w, routedModel),
    `${Math.round(easy * 100)}% of requests look easy and route to ${routedModel.name}; the rest stay put.`);

  // 2) Downgrade: the non-routed share moves to the cheapest model that still
  //    meets the stated quality tier.
  step("downgrade", "Model downgrade",
    (1 - easy) * monthlyCost(w, recommended) + easy * monthlyCost(w, routedModel),
    `${currentModel.name} → ${recommended.name} still meets your "${w.quality}" quality bar.`);

  // 3) Prompt caching on the repeated-prefix share of input tokens.
  step("caching", "Prompt caching",
    (1 - easy) * monthlyCost(w, recommended, { cacheShare: w.repeatedPrefixShare }) +
    easy * monthlyCost(w, routedModel, { cacheShare: w.repeatedPrefixShare }),
    `${Math.round(w.repeatedPrefixShare * 100)}% of your input repeats every call, so it bills at the cached rate.`);

  // 4) Batch pricing (50% off) on the share that can wait up to 24 hours.
  step("batch", "Batch pricing",
    ((1 - easy) * monthlyCost(w, recommended, { cacheShare: w.repeatedPrefixShare }) +
     easy * monthlyCost(w, routedModel, { cacheShare: w.repeatedPrefixShare })) *
    (1 - 0.5 * w.batchableShare),
    `${Math.round(w.batchableShare * 100)}% of requests can wait up to 24h and qualify for 50% batch pricing.`);

  // 5) Meterline committed-capacity discount: flat 20% off list, stated openly.
  step("meterline", "Meterline committed capacity", cost * 0.8,
    "Flat 20% off list price for committed monthly capacity through Meterline.");

  const top3 = MODELS.filter((m) => m.tier >= needTier)
    .map((model) => ({ model, monthly: monthlyCost(w, model) }))
    .sort((a, b) => a.monthly - b.monthly).slice(0, 3);

  const reason = recommended.id === currentModel.id
    ? `You are already on the cheapest model that meets your quality bar (${currentModel.name}); the savings here come from caching, batching and routing.`
    : `Switching ${currentModel.name} to ${recommended.name} keeps your "${w.quality}" quality bar and cuts this line's list cost before any other lever.`;

  return { workload: w, current, optimised: cost, saving: current - cost, recommended, reason, levers, top3 };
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
