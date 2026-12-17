// Embeddable widget helpers. A blogger drops one script tag into a post;
// public/widget.js turns it into an iframe of /widget on this origin, so
// the mini calculator always runs the same engine as the main report.
import { analyse, type Workload } from "./engine.ts";

export function buildEmbedSnippet(origin: string): string {
  const clean = origin.replace(/\/+$/, "");
  return `<script src="${clean}/widget.js" data-meterline async></script>`;
}

export function widgetEstimate(input: {
  modelId: string;
  requestsPerMonth: number;
  avgInputTokens: number;
  avgOutputTokens: number;
}) {
  const clamp = (n: number, lo: number, hi: number) =>
    Math.min(hi, Math.max(lo, Number.isFinite(n) ? n : lo));
  const line: Workload = {
    id: "widget",
    label: "Widget estimate",
    modelId: input.modelId,
    requestsPerMonth: clamp(input.requestsPerMonth, 1, 100_000_000),
    avgInputTokens: clamp(input.avgInputTokens, 1, 1_000_000),
    avgOutputTokens: clamp(input.avgOutputTokens, 1, 100_000),
    taskType: "chat",
    quality: "high",
    repeatedPrefixShare: 0.5,
    batchableShare: 0,
    systemPromptTokens: 0,
    historyTokens: 0,
    retryRate: 0,
  };
  const report = analyse([line]);
  return {
    current: report.current,
    optimised: report.optimised,
    monthlySaving: report.monthlySaving,
    savingPct: report.savingPct,
    recommendedName: report.lines[0].recommended.name,
  };
}
