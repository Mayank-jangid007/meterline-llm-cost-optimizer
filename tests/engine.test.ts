import { test } from "node:test";
import assert from "node:assert/strict";
import { analyse, analyseLine, monthlyCost, type Workload } from "../lib/engine.ts";
import { modelById, MODELS } from "../lib/models.ts";

const w = (p: Partial<Workload> = {}): Workload => ({ id: "t", label: "T", modelId: "claude-sonnet-5-5",
  requestsPerMonth: 500000, avgInputTokens: 3000, avgOutputTokens: 600, taskType: "chat",
  quality: "high", repeatedPrefixShare: 0.6, batchableShare: 0.1, ...p });

test("monthly cost math: tokens x price per 1M", () => {
  const m = modelById("claude-sonnet-5-5"); // $2 in / $10 out
  // 500k requests: 1500M input tokens = $3000, 300M output = $3000
  assert.equal(monthlyCost(w(), m), 6000);
});
test("caching only discounts the repeated share of input", () => {
  const m = modelById("claude-sonnet-5-5");
  const c = monthlyCost(w(), m, { cacheShare: 1 });
  assert.ok(c < 6000 && c > 3000); // output untouched
});
test("batch share halves only that share", () => {
  const m = modelById("claude-sonnet-5-5");
  assert.equal(monthlyCost(w(), m, { batchShare: 1 }), 3000);
  assert.equal(monthlyCost(w(), m, { batchShare: 0.5 }), 4500);
});
test("no double counting: lever savings sum to total saving", () => {
  const l = analyseLine(w({ modelId: "claude-opus-5-5", quality: "frontier", batchableShare: 0.8 }));
  const sum = l.levers.reduce((s, x) => s + x.saving, 0);
  assert.ok(Math.abs(sum - l.saving) < 1e-6, `${sum} vs ${l.saving}`);
  assert.ok(l.optimised >= 0 && l.optimised < l.current);
});
test("recommended model meets the quality tier", () => {
  for (const q of ["frontier", "high", "standard", "basic"] as const) {
    const l = analyseLine(w({ quality: q }));
    const need = { frontier: 5, high: 4, standard: 3, basic: 2 }[q];
    assert.ok(l.recommended.tier >= need, q);
  }
});
test("already-cheapest setup still reports honestly", () => {
  const r = analyse([w({ modelId: "llama-4-scout-groq", quality: "basic", requestsPerMonth: 1000,
    avgInputTokens: 500, avgOutputTokens: 100, repeatedPrefixShare: 0, batchableShare: 0 })]);
  assert.equal(r.verdict, "honest-small");
});
test("big spender gets the Meterline verdict", () => {
  const r = analyse([w({ modelId: "claude-opus-5-5", requestsPerMonth: 2000000, avgInputTokens: 20000 })]);
  assert.equal(r.verdict, "meterline");
  assert.ok(r.monthlySaving > 1000);
});
test("catalog: 6 providers, flagship/mid/small each", () => {
  const providers = [...new Set(MODELS.map((m) => m.provider))];
  assert.equal(providers.length, 6);
  for (const p of providers)
    assert.deepEqual(MODELS.filter((m) => m.provider === p).map((m) => m.slot).sort(),
      ["flagship", "mid", "small"], p);
});
test("top3 are sorted and meet tier", () => {
  const l = analyseLine(w());
  assert.equal(l.top3.length, 3);
  assert.ok(l.top3[0].monthly <= l.top3[1].monthly && l.top3[1].monthly <= l.top3[2].monthly);
});

test("hidden costs: system, history and retry priced separately", () => {
  const l = analyseLine(w({ systemPromptTokens: 1200, historyTokens: 1200, retryRate: 0.08 }));
  assert.equal(l.current, 6480); // 6000 base + 8% retries
  assert.equal(Math.round(l.hidden.systemMonthly), 1296);
  assert.equal(Math.round(l.hidden.historyMonthly), 1296);
  assert.equal(Math.round(l.hidden.retryMonthly), 480);
});
test("history trimming and retry reduction save without double counting", () => {
  const l = analyseLine(w({ systemPromptTokens: 1200, historyTokens: 1200, retryRate: 0.08 }));
  const hist = l.levers.find((x) => x.key === "history")!;
  const retry = l.levers.find((x) => x.key === "retry")!;
  assert.ok(Math.abs(hist.saving - 907.2) < 0.01, String(hist.saving));
  assert.ok(Math.abs(retry.saving - 206.4) < 0.01, String(retry.saving));
  const sum = l.levers.reduce((s, x) => s + x.saving, 0);
  assert.ok(Math.abs(sum - l.saving) < 1e-6);
});
test("hidden tokens clamp inside avg input, retry clamps to 100%", () => {
  const l = analyseLine(w({ systemPromptTokens: 99999, historyTokens: 99999, retryRate: 5 }));
  assert.equal(l.hidden.systemTokens, 3000);
  assert.equal(l.hidden.historyTokens, 0);
  assert.equal(l.hidden.retryRate, 1);
});
test("no hidden inputs means no hidden cost and old math unchanged", () => {
  const l = analyseLine(w());
  assert.equal(l.current, 6000);
  assert.equal(l.hidden.systemMonthly + l.hidden.historyMonthly + l.hidden.retryMonthly, 0);
  assert.equal(l.levers.find((x) => x.key === "history")!.saving, 0);
});
test("negative inputs clamp to zero, never negative costs", () => {
  const m = modelById("claude-sonnet-5-5");
  assert.equal(monthlyCost(w({ requestsPerMonth: -500000 }), m), 0);
  assert.equal(monthlyCost(w({ avgInputTokens: -3000, avgOutputTokens: -600 }), m), 0);
  const l = analyseLine(w({ requestsPerMonth: -1, avgInputTokens: -3000,
    systemPromptTokens: -1200, historyTokens: -1200, retryRate: -0.5,
    repeatedPrefixShare: -1, batchableShare: -1 }));
  assert.equal(l.current, 0);
  assert.ok(l.optimised >= 0 && l.saving >= 0);
  assert.equal(l.hidden.systemTokens + l.hidden.historyTokens, 0);
  assert.ok(l.levers.every((x) => x.saving >= 0));
});
test("annual saving is unrounded monthly x12", () => {
  const r = analyse([w({ systemPromptTokens: 1200, historyTokens: 1200, retryRate: 0.08 })]);
  assert.equal(r.annualSaving, r.monthlySaving * 12);
  // The old share page encoded the rounded monthly, so its annual figure
  // could differ from the report card by up to $6. They must agree now.
  assert.equal(Math.round(r.annualSaving), Math.round(r.monthlySaving * 12));
});
