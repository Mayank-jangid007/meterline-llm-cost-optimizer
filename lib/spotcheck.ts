// Live spot-check math. The prompt itself is run once on Gemini Flash
// (the only model this demo holds a key for) and labelled as a sample.
// The costs are priced for the user's current and recommended models.
// Token counts here are estimates: roughly 4 characters per token for
// English text. The UI says so; this is a spot-check, not a tokenizer.
import type { ModelInfo } from "./models.ts";

export const SPOT_PROMPT_MAX_CHARS = 1000;
export const SPOT_OUTPUT_TOKEN_CAP = 256;

export function estimateTokens(text: string): number {
  return Math.max(1, Math.ceil(text.length / 4));
}

export interface SpotCosts {
  inputTokens: number;
  outputTokens: number;
  currentPer1000: number;
  recommendedPer1000: number;
  savingPer1000: number;
  savingPct: number;
  monthlySavingAtVolume: number;
}

export function spotCheckCosts(
  prompt: string,
  outputTokens: number,
  current: ModelInfo,
  recommended: ModelInfo,
  requestsPerMonth: number,
): SpotCosts {
  const inputTokens = estimateTokens(prompt.slice(0, SPOT_PROMPT_MAX_CHARS));
  const out = Math.min(SPOT_OUTPUT_TOKEN_CAP, Math.max(1, Math.round(outputTokens) || 1));
  const per1000 = (m: ModelInfo) =>
    (1000 * inputTokens * m.input + 1000 * out * m.output) / 1e6;
  const currentPer1000 = per1000(current);
  const recommendedPer1000 = per1000(recommended);
  const savingPer1000 = currentPer1000 - recommendedPer1000;
  const volume = Math.max(0, requestsPerMonth || 0);
  return {
    inputTokens,
    outputTokens: out,
    currentPer1000,
    recommendedPer1000,
    savingPer1000,
    savingPct: currentPer1000 > 0 ? (savingPer1000 / currentPer1000) * 100 : 0,
    monthlySavingAtVolume: (savingPer1000 / 1000) * volume,
  };
}
