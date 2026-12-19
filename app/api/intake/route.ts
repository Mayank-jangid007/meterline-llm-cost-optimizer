// POST /api/intake: plain-English description in, structured JSON out.
// Gemini runs server-side when the key is set. No key, or anything goes
// wrong, and the rule parser answers instead. Guards: input length cap,
// per-IP rate limit, hard daily spend cap so nobody can run up a bill.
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

  const rawKey = process.env.GEMINI_API_KEY?.trim();
  // A placeholder isn't a key. Treat it as unconfigured, not as a
  // budget problem, or the UI blames the wrong thing.
  const key = rawKey && rawKey !== "REPLACE_WITH_REAL_GEMINI_API_KEY" ? rawKey : undefined;
  const today = new Date().toISOString().slice(0, 10);
  if (daySpend.day !== today) daySpend = { day: today, usd: 0 };
  const capReached = daySpend.usd >= CAP;

  if (key && !capReached) {
    // Gemini returns transient 503s under load. One retry after a short
    // pause turns most of those into a real LLM answer instead of the
    // offline parser; the daily cap still bounds total spend.
    for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const model = process.env.GEMINI_MODEL ?? "gemini-3.8-flash";
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
        { method: "POST", headers: { "content-type": "application/json", "x-goog-api-key": key },
          body: JSON.stringify({ contents: [{ parts: [{ text: `${INTAKE_PROMPT}\n\nDescription: ${text}` }] }],
            // Thinking tokens count against the output budget on current
            // Flash models; 800 was small enough to truncate the JSON.
            generationConfig: { responseMimeType: "application/json", maxOutputTokens: 4096 } }),
          signal: AbortSignal.timeout(20000) });
      if (res.ok) {
        const data = await res.json();
        const parts = data?.candidates?.[0]?.content?.parts ?? [];
        const raw = parts.map((p: { text?: string }) => p.text ?? "").join("");
        const workloads = validateWorkloads(extractJson(raw));
        daySpend.usd += 0.002; // conservative per-call estimate against the cap
        if (workloads.length) return NextResponse.json({ workloads, source: "llm" });
        console.error("intake: Gemini returned no usable workloads");
      } else {
        // Log the status only. Never the key, never the request body.
        console.error(`intake: Gemini HTTP ${res.status}`);
        if (res.status !== 429 && res.status < 500) break;
      }
    } catch (err) {
      console.error("intake: Gemini call failed", err instanceof Error ? err.name : "unknown");
      // A timeout already burned the full wait; retrying it just doubles
      // the user's wait for the same slow upstream. HTTP 429/5xx above
      // still retry once, those come back fast.
      break;
    }
    if (attempt === 0) await new Promise((r) => setTimeout(r, 1500));
    }
    // Key present and cap not reached, but the call failed: say that,
    // do not claim the daily budget was reached.
    return NextResponse.json({ workloads: ruleParse(text), source: "rules",
      note: "AI intake is unavailable right now, used the offline parser." });
  }
  return NextResponse.json({ workloads: ruleParse(text), source: "rules",
    note: capReached
      ? "Daily AI budget reached, used the offline parser."
      : "Offline parser (no LLM key configured on this deployment)." });
}
