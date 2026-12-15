// POST /api/intake — plain-English workload description -> structured JSON.
// Uses Gemini server-side when GEMINI_API_KEY is set; otherwise (or on any
// failure) falls back to the deterministic rule parser. Abuse guards:
// max input length, per-IP rate limit, hard daily LLM spend cap.
import { NextRequest, NextResponse } from "next/server";
import { INTAKE_PROMPT, extractJson, ruleParse, validateWorkloads } from "@/lib/intake";

const hits = new Map<string, number[]>();
let daySpend = { day: "", usd: 0 };
const CAP = Number(process.env.LLM_DAILY_CAP_USD ?? 5);

function rateLimited(ip: string) {
  const now = Date.now();
  const list = (hits.get(ip) ?? []).filter((t) => now - t < 60_000);
  list.push(now); hits.set(ip, list);
  return list.length > 10; // 10 intake calls / minute / IP
}

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0] ?? "local";
  if (rateLimited(ip)) return NextResponse.json({ error: "Too many requests, slow down." }, { status: 429 });
  const body = await req.json().catch(() => null);
  const text = typeof body?.text === "string" ? body.text.slice(0, 2000) : "";
  if (text.trim().length < 10) return NextResponse.json({ error: "Describe your workload in a sentence or two." }, { status: 400 });

  const key = process.env.GEMINI_API_KEY;
  const today = new Date().toISOString().slice(0, 10);
  if (daySpend.day !== today) daySpend = { day: today, usd: 0 };

  if (key && daySpend.usd < CAP) {
    try {
      const model = process.env.GEMINI_MODEL ?? "gemini-3.8-flash";
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
        { method: "POST", headers: { "content-type": "application/json", "x-goog-api-key": key },
          body: JSON.stringify({ contents: [{ parts: [{ text: `${INTAKE_PROMPT}\n\nDescription: ${text}` }] }],
            generationConfig: { responseMimeType: "application/json", maxOutputTokens: 800 } }),
          signal: AbortSignal.timeout(15000) });
      if (res.ok) {
        const data = await res.json();
        const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
        const workloads = validateWorkloads(extractJson(raw));
        daySpend.usd += 0.002; // conservative per-call estimate against the cap
        if (workloads.length) return NextResponse.json({ workloads, source: "llm" });
      }
    } catch { /* fall through to rule parser */ }
  }
  // Cap reached or no key: manual/rule path still works, and we say so.
  return NextResponse.json({ workloads: ruleParse(text), source: "rules",
    note: key ? "Daily AI budget reached, used the offline parser." : "Offline parser (no LLM key configured on this deployment)." });
}
