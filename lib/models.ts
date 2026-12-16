// Model catalog. 6 providers, flagship / mid / smallest from each.
// Prices in USD per 1M tokens, checked 15 Dec 2026. Sources in PRICING_SOURCES.md.
export type Tier = 1 | 2 | 3 | 4 | 5; // quality tier, 5 is frontier
export interface ModelInfo {
  id: string; name: string; provider: string; slot: "flagship" | "mid" | "small";
  input: number; output: number; cachedInput: number; tier: Tier; note?: string;
}
export const MODELS: ModelInfo[] = [
  // OpenAI
  { id: "gpt-6-astra", name: "GPT-6 Astra", provider: "OpenAI", slot: "flagship", input: 5, output: 30, cachedInput: 0.5, tier: 5 },
  { id: "gpt-6-1-terra", name: "GPT-6.1 Terra", provider: "OpenAI", slot: "mid", input: 1, output: 5, cachedInput: 0.1, tier: 4 },
  { id: "gpt-6-luna", name: "GPT-6 Luna", provider: "OpenAI", slot: "small", input: 0.1, output: 0.5, cachedInput: 0.01, tier: 3 },
  // Anthropic
  { id: "claude-opus-5-5", name: "Claude Opus 5.5", provider: "Anthropic", slot: "flagship", input: 4, output: 20, cachedInput: 0.2, tier: 5 },
  { id: "claude-sonnet-5-5", name: "Claude Sonnet 5.5", provider: "Anthropic", slot: "mid", input: 2, output: 10, cachedInput: 0.1, tier: 4 },
  { id: "claude-haiku-5-5", name: "Claude Haiku 5.5", provider: "Anthropic", slot: "small", input: 0.1, output: 0.5, cachedInput: 0.01, tier: 3, note: "prompts up to 100K tokens" },
  // Google Gemini
  { id: "gemini-4-argon", name: "Gemini 4 Argon", provider: "Google Gemini", slot: "flagship", input: 4, output: 20, cachedInput: 0.2, tier: 5 },
  { id: "gemini-3-8-flash", name: "Gemini 3.8 Flash", provider: "Google Gemini", slot: "mid", input: 0.75, output: 3.75, cachedInput: 0.075, tier: 4, note: "intro price through 31 Dec 2026" },
  { id: "gemini-3-5-flash-lite", name: "Gemini 3.5 Flash-Lite", provider: "Google Gemini", slot: "small", input: 0.3, output: 2.5, cachedInput: 0.03, tier: 3 },
  // Mistral
  { id: "mistral-large-4", name: "Mistral Large 4", provider: "Mistral", slot: "flagship", input: 0.7, output: 2.1, cachedInput: 0.07, tier: 4 },
  { id: "mistral-medium-3-5", name: "Mistral Medium 3.5", provider: "Mistral", slot: "mid", input: 1.5, output: 7.5, cachedInput: 0.15, tier: 4 },
  { id: "mistral-small-4", name: "Mistral Small 4", provider: "Mistral", slot: "small", input: 0.15, output: 0.6, cachedInput: 0.015, tier: 3 },
  // DeepSeek. Peak rates on purpose, keeps estimates conservative.
  { id: "deepseek-v4-pro", name: "DeepSeek V4 Pro", provider: "DeepSeek", slot: "flagship", input: 1.32, output: 3.96, cachedInput: 0.044, tier: 4, note: "peak rate; off-peak is half" },
  { id: "deepseek-v4-1-flash", name: "DeepSeek V4.1 Flash", provider: "DeepSeek", slot: "mid", input: 0.3, output: 1.2, cachedInput: 0.006, tier: 3, note: "peak rate; off-peak is half" },
  { id: "deepseek-v4-1-flash-offpeak", name: "DeepSeek V4.1 Flash (off-peak)", provider: "DeepSeek", slot: "small", input: 0.15, output: 0.6, cachedInput: 0.003, tier: 3 },
  // Open-weight models, hosted on Groq
  { id: "llama-4-maverick-groq", name: "Llama 4 Maverick (Groq)", provider: "Open-weight · Groq", slot: "flagship", input: 0.1875, output: 0.6525, cachedInput: 0.0188, tier: 3 },
  { id: "gpt-oss-120b-groq", name: "GPT-OSS 120B (Groq)", provider: "Open-weight · Groq", slot: "mid", input: 0.15, output: 0.6, cachedInput: 0.015, tier: 3 },
  { id: "llama-4-scout-groq", name: "Llama 4 Scout (Groq)", provider: "Open-weight · Groq", slot: "small", input: 0.1, output: 0.3, cachedInput: 0.01, tier: 2 },
];
export const modelById = (id: string) => MODELS.find((m) => m.id === id) ?? MODELS[0];
export const PROVIDERS = [...new Set(MODELS.map((m) => m.provider))];
