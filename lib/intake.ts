// Plain-English intake. Validates whatever the LLM returns, and holds the
// rule-based fallback for when there's no key or the call fails. The UI
// always says which path filled the form.
import { MODELS } from "./models.ts";
import type { Workload, TaskType, Quality } from "./engine.ts";

const TASKS: TaskType[] = ["chat", "coding", "rag", "classification", "summarization", "agents", "other"];
const QUALITIES: Quality[] = ["frontier", "high", "standard", "basic"];
const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

// Turn anything (LLM JSON, form state) into safe Workload objects.
// Clamp first, trust later. Actually, never trust.
export function validateWorkloads(raw: unknown): Workload[] {
  if (!Array.isArray(raw)) return [];
  const out: Workload[] = [];
  for (const [i, r] of raw.slice(0, 10).entries()) {
    if (!r || typeof r !== "object") continue;
    const o = r as Record<string, unknown>;
    const num = (v: unknown, d: number) => (typeof v === "number" && isFinite(v) ? v : d);
    const modelId = MODELS.some((m) => m.id === o.modelId) ? String(o.modelId) : "claude-sonnet-5-5";
    out.push({
      id: `w${Date.now()}-${i}`,
      label: typeof o.label === "string" && o.label.trim() ? o.label.slice(0, 60) : `Workload ${i + 1}`,
      modelId,
      requestsPerMonth: clamp(Math.round(num(o.requestsPerMonth, 100000)), 1, 1e9),
      avgInputTokens: clamp(Math.round(num(o.avgInputTokens, 2000)), 1, 2e6),
      avgOutputTokens: clamp(Math.round(num(o.avgOutputTokens, 500)), 1, 2e6),
      taskType: TASKS.includes(o.taskType as TaskType) ? (o.taskType as TaskType) : "other",
      quality: QUALITIES.includes(o.quality as Quality) ? (o.quality as Quality) : "standard",
      repeatedPrefixShare: clamp(num(o.repeatedPrefixShare, 0.3), 0, 1),
      batchableShare: clamp(num(o.batchableShare, 0), 0, 1),
      inferred: Array.isArray(o.inferred) ? o.inferred.filter((x) => typeof x === "string").slice(0, 8) : [],
    });
  }
  return out;
}

// Pull the first JSON array/object out of LLM text. Code fences tolerated.
export function extractJson(text: string): unknown {
  const cleaned = text.replace(/```json|```/g, "").trim();
  const start = Math.min(...["[", "{"].map((c) => { const i = cleaned.indexOf(c); return i === -1 ? 1e9 : i; }));
  if (start === 1e9) return null;
  try { return JSON.parse(cleaned.slice(start)); } catch { return null; }
}

const MODEL_HINTS: [RegExp, string][] = [
  [/opus/i, "claude-opus-5-5"], [/sonnet/i, "claude-sonnet-5-5"], [/haiku/i, "claude-haiku-5-5"],
  [/gpt-?6.*astra|astra/i, "gpt-6-astra"], [/terra/i, "gpt-6-1-terra"], [/luna/i, "gpt-6-luna"],
  [/gpt/i, "gpt-6-1-terra"], [/argon/i, "gemini-4-argon"], [/flash-?lite/i, "gemini-3-5-flash-lite"],
  [/gemini|flash/i, "gemini-3-8-flash"], [/mistral large/i, "mistral-large-4"],
  [/mistral small/i, "mistral-small-4"], [/mistral/i, "mistral-medium-3-5"],
  [/deepseek.*pro/i, "deepseek-v4-pro"], [/deepseek/i, "deepseek-v4-1-flash"],
  [/llama.*maverick/i, "llama-4-maverick-groq"], [/llama|scout/i, "llama-4-scout-groq"],
];
const TASK_HINTS: [RegExp, TaskType][] = [
  [/support|chatbot|chat/i, "chat"], [/cod(e|ing)|copilot|dev/i, "coding"],
  [/rag|search|retriev|docs?/i, "rag"], [/classif|tag|moderation|triage/i, "classification"],
  [/summar/i, "summarization"], [/agent/i, "agents"],
];

function parseCount(s: string): number | null {
  const m = s.match(/([\d,.]+)\s*(k|m|million|thousand|lakh)?/i);
  if (!m) return null;
  let n = parseFloat(m[1].replace(/,/g, ""));
  const unit = (m[2] ?? "").toLowerCase();
  if (unit === "k" || unit === "thousand") n *= 1e3;
  if (unit === "m" || unit === "million") n *= 1e6;
  if (unit === "lakh") n *= 1e5;
  return n;
}

// Rule-based fallback. Good enough for typical descriptions, fully offline.
export function ruleParse(text: string): Workload[] {
  const inferred: string[] = [];
  const model = MODEL_HINTS.find(([re]) => re.test(text))?.[1] ?? "claude-sonnet-5-5";
  if (!MODEL_HINTS.some(([re]) => re.test(text))) inferred.push("modelId");
  const task = TASK_HINTS.find(([re]) => re.test(text))?.[1] ?? "other";
  const reqMatch = text.match(/([\d,.]+\s*(?:k|m|million|thousand|lakh)?)\s*(?:requests?|calls?|queries|chats?|messages?|tickets?)/i);
  let requests = reqMatch ? parseCount(reqMatch[1]) : null;
  const perDay = /per day|\/day|daily|a day/i.test(text);
  if (requests && perDay) requests *= 30;
  if (!requests) { requests = 200000; inferred.push("requestsPerMonth"); }
  const tokMatch = text.match(/([\d,.]+\s*(?:k)?)\s*(?:input\s*)?tokens?/i);
  const inputTokens = tokMatch ? (parseCount(tokMatch[1]) ?? 2000) : 2000;
  if (!tokMatch) inferred.push("avgInputTokens", "avgOutputTokens");
  const quality: Quality = /frontier|best quality|highest/i.test(text) ? "frontier"
    : /high quality|complex|reasoning/i.test(text) ? "high"
    : /simple|basic|cheap/i.test(text) ? "basic" : "standard";
  const batchable = /overnight|batch|can wait|24 ?h|not urgent|async/i.test(text) ? 0.6 : 0;
  const repeated = /system prompt|same prompt|repeated|template|few-?shot/i.test(text) ? 0.6 : 0.3;
  return validateWorkloads([{
    label: task === "other" ? "My workload" : `${task[0].toUpperCase()}${task.slice(1)} workload`,
    modelId: model, requestsPerMonth: requests, avgInputTokens: inputTokens,
    avgOutputTokens: Math.max(50, Math.round(inputTokens / 4)), taskType: task, quality,
    repeatedPrefixShare: repeated, batchableShare: batchable, inferred,
  }]);
}

export const INTAKE_PROMPT = `You convert a plain-English description of an AI workload into JSON.
Reply with ONLY a JSON array of workload objects, no prose, no code fences.
Each object: {"label":string,"modelId":one of ${JSON.stringify(MODELS.map((m) => m.id))},
"requestsPerMonth":number,"avgInputTokens":number,"avgOutputTokens":number,
"taskType":"chat"|"coding"|"rag"|"classification"|"summarization"|"agents"|"other",
"quality":"frontier"|"high"|"standard"|"basic","repeatedPrefixShare":0..1,
"batchableShare":0..1,"inferred":[names of fields you had to guess]}.
Convert per-day volumes to per-month (x30). If a field is not stated, estimate
sensibly and list it in "inferred". Never invent a model that is not in the list.`;
