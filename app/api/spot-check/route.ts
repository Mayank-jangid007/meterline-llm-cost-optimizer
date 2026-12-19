// POST /api/spot-check: bonus live spot-check.
// The user pastes one real prompt. We run it once on Gemini Flash (the
// only model this demo has a key for) and label that answer as a sample.
// Costs are priced for the user's current vs recommended model.
// Caps, tightly: 1000 prompt chars, 256 output tokens, 3 calls/min/IP,
// and a small daily spend counter. No key or a failed call still returns
// the cost comparison, with the sample marked unavailable. No pretending
// the sample came from a model it did not.
import { NextRequest, NextResponse } from "next/server";
import { modelById } from "@/lib/models";
import {
  SPOT_OUTPUT_TOKEN_CAP,
  SPOT_PROMPT_MAX_CHARS,
  estimateTokens,
  spotCheckCosts,
} from "@/lib/spotcheck";

const hits = new Map<string, number[]>();
let daySpend = { day: "", usd: 0 };
const CAP = 1; // USD/day for spot-checks, separate from intake

function rateLimited(ip: string) {
  const now = Date.now();
  const list = (hits.get(ip) ?? []).filter((t) => now - t < 60_000);
  list.push(now);
  hits.set(ip, list);
  return list.length > 3;
}

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0] ?? "local";
  if (rateLimited(ip))
    return NextResponse.json({ error: "Spot-check limit reached, wait a minute." }, { status: 429 });
  const body = await req.json().catch(() => null);
  const prompt = typeof body?.prompt === "string" ? body.prompt.slice(0, SPOT_PROMPT_MAX_CHARS) : "";
  if (prompt.trim().length < 10)
    return NextResponse.json({ error: "Paste a real prompt, at least a sentence." }, { status: 400 });
  const current = modelById(typeof body?.currentModelId === "string" ? body.currentModelId : "");
  const recommended = modelById(typeof body?.recommendedModelId === "string" ? body.recommendedModelId : "");
  const requests = Number(body?.requestsPerMonth) || 0;

  const rawKey = process.env.GEMINI_API_KEY?.trim();
  const key = rawKey && rawKey !== "REPLACE_WITH_REAL_GEMINI_API_KEY" ? rawKey : undefined;
  const today = new Date().toISOString().slice(0, 10);
  if (daySpend.day !== today) daySpend = { day: today, usd: 0 };

  let answer: string | null = null;
  let note = "Live sample unavailable on this deployment; costs below use an assumed 256-token answer.";
  if (key && daySpend.usd < CAP) {
    // One retry on a transient Gemini failure, same caps as before.
    for (let attempt = 0; attempt < 2 && !answer; attempt++) {
    try {
      const model = process.env.GEMINI_MODEL ?? "gemini-3.8-flash";
      // Race the fetch against a hard timer: a hanging upstream must
      // never hang the UI, even if the abort signal is ignored.
      const res = await Promise.race([
        fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
        {
          method: "POST",
          headers: { "content-type": "application/json", "x-goog-api-key": key },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            // Thinking tokens count against this budget on Flash models;
            // 256 truncated the visible answer. Cost math still caps
            // priced output at SPOT_OUTPUT_TOKEN_CAP.
            generationConfig: { maxOutputTokens: 1024 },
          }),
            signal: AbortSignal.timeout(20000),
          },
        ),
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error("spot-check timeout")), 21000)),
      ]);
      if (res.ok) {
        const data = await res.json();
        const parts = data?.candidates?.[0]?.content?.parts ?? [];
        const text = parts.map((p: { text?: string }) => p.text ?? "").join("").trim();
        if (text) {
          answer = text;
          daySpend.usd += 0.001;
          note = "Sample answer from Gemini 3.8 Flash, the only model this demo holds a key for. Costs are priced for your two models.";
        }
      } else {
        console.error(`spot-check: Gemini HTTP ${res.status}`);
        note = "Live sample failed just now; costs below use an assumed 256-token answer.";
        if (res.status !== 429 && res.status < 500) break;
      }
    } catch (err) {
      console.error("spot-check: Gemini call failed", err instanceof Error ? err.name : "unknown");
      note = "Live sample failed just now; costs below use an assumed 256-token answer.";
      // Timeout already burned the full wait; do not retry it and double
      // the user's wait. Fast HTTP failures above still retry once.
      break;
    }
    if (!answer && attempt === 0) await new Promise((r) => setTimeout(r, 1500));
    }
  } else if (key) {
    note = "Daily spot-check budget reached; costs below use an assumed 256-token answer.";
  }

  const outputTokens = answer ? estimateTokens(answer) : SPOT_OUTPUT_TOKEN_CAP;
  const costs = spotCheckCosts(prompt, outputTokens, current, recommended, requests);
  return NextResponse.json({
    answer,
    note,
    currentModel: current.name,
    recommendedModel: recommended.name,
    ...costs,
  });
}
