// Bonus features: live spot-check math and the embeddable widget.
import { test } from "node:test";
import assert from "node:assert/strict";
import { modelById } from "../lib/models.ts";
import { estimateTokens, spotCheckCosts } from "../lib/spotcheck.ts";
import { buildEmbedSnippet, widgetEstimate } from "../lib/widget.ts";

test("spot-check token estimate is chars/4, at least 1", () => {
  assert.equal(estimateTokens(""), 1);
  assert.equal(estimateTokens("abcd"), 1);
  assert.equal(estimateTokens("a".repeat(401)), 101);
});

test("spot-check prices the same prompt cheaper on the recommended model", () => {
  const prompt = "Summarise this ticket and draft a reply. ".repeat(10);
  const c = spotCheckCosts(prompt, 256, modelById("claude-sonnet-5-5"), modelById("claude-haiku-5-5"), 500000);
  assert.ok(c.currentPer1000 > c.recommendedPer1000);
  assert.ok(Math.abs(c.savingPer1000 - (c.currentPer1000 - c.recommendedPer1000)) < 1e-9);
  assert.ok(Math.abs(c.monthlySavingAtVolume - (c.savingPer1000 / 1000) * 500000) < 1e-9);
  assert.ok(c.savingPct > 50);
});

test("spot-check caps prompt length and output tokens", () => {
  const c = spotCheckCosts("a".repeat(5000), 99999, modelById("gpt-6-astra"), modelById("gpt-6-luna"), 1000);
  assert.equal(c.inputTokens, 250); // 1000 chars max
  assert.equal(c.outputTokens, 256);
});

test("embed snippet is one script tag pointing at this origin", () => {
  const s = buildEmbedSnippet("https://meterline-llm-cost-optimizer.vercel.app/");
  assert.equal(s, '<script src="https://meterline-llm-cost-optimizer.vercel.app/widget.js" data-meterline async></script>');
});

test("widget estimate reuses the engine and clamps silly inputs", () => {
  const est = widgetEstimate({ modelId: "claude-sonnet-5-5", requestsPerMonth: 500000, avgInputTokens: 3000, avgOutputTokens: 600 });
  assert.ok(est.current > est.optimised);
  assert.ok(est.monthlySaving > 0);
  const clamped = widgetEstimate({ modelId: "claude-sonnet-5-5", requestsPerMonth: -5, avgInputTokens: 0, avgOutputTokens: 0 });
  assert.ok(Number.isFinite(clamped.current) && clamped.current >= 0);
});
