import { test } from "node:test";
import assert from "node:assert/strict";
import { extractJson, ruleParse, validateWorkloads } from "../lib/intake.ts";
import { encodeShare, decodeShare } from "../lib/share.ts";

test("LLM JSON with code fences is extracted", () => {
  const raw = "```json\n[{\"label\":\"Bot\",\"modelId\":\"claude-opus-5-5\",\"requestsPerMonth\":1000}]\n```";
  const ws = validateWorkloads(extractJson(raw));
  assert.equal(ws.length, 1); assert.equal(ws[0].modelId, "claude-opus-5-5");
});
test("invalid LLM fields are clamped/replaced, never trusted", () => {
  const ws = validateWorkloads([{ label: "X", modelId: "made-up-model", requestsPerMonth: -5,
    avgInputTokens: 1e12, quality: "ultra", repeatedPrefixShare: 7, batchableShare: -1 }]);
  assert.equal(ws[0].modelId, "claude-sonnet-5-5");
  assert.ok(ws[0].requestsPerMonth >= 1 && ws[0].avgInputTokens <= 2e6);
  assert.equal(ws[0].quality, "standard");
  assert.equal(ws[0].repeatedPrefixShare, 1); assert.equal(ws[0].batchableShare, 0);
});
test("garbage LLM output yields no workloads (fallback path)", () => {
  assert.deepEqual(validateWorkloads(extractJson("sorry, I cannot")), []);
  assert.deepEqual(validateWorkloads(null), []);
});
test("rule parser understands a typical description", () => {
  const [w] = ruleParse("We run a support chatbot on Claude Sonnet, about 500k chats a month, same system prompt every time");
  assert.equal(w.modelId, "claude-sonnet-5-5");
  assert.equal(w.requestsPerMonth, 500000);
  assert.equal(w.taskType, "chat");
  assert.ok(w.repeatedPrefixShare >= 0.6);
});
test("rule parser converts per-day volume and flags guesses", () => {
  const [w] = ruleParse("coding agent, 2000 requests per day");
  assert.equal(w.requestsPerMonth, 60000);
  assert.ok((w.inferred ?? []).includes("modelId"));
});
test("share link round-trips and carries no personal fields", () => {
  const id = encodeShare({ c: 6000, o: 1500, s: 4500, p: 75, lines: [{ label: "Bot", model: "X", saving: 4500 }] });
  const d = decodeShare(id);
  assert.equal(d?.s, 4500);
  assert.ok(!JSON.stringify(d).includes("email"));
  assert.equal(decodeShare("!!!not-base64!!!"), null);
});
test("share annual saving uses unrounded monthly, matching the report card", async () => {
  const { annualFromMonthly } = await import("../lib/share.ts");
  const monthly = 6038.42; // fractional: rounded-first would give 6038*12
  const d = decodeShare(encodeShare({ c: 6480.5, o: 442.08, s: monthly, p: 93.18, lines: [] }));
  assert.equal(d?.s, monthly);
  assert.equal(Math.round(annualFromMonthly(d!.s)), Math.round(monthly * 12));
  assert.notEqual(Math.round(annualFromMonthly(d!.s)), Math.round(monthly) * 12);
});
