// POST /api/leads: stores the lead in Vercel Blob.
// If no Blob token is configured, the lead only gets logged server-side
// and the response says so. No fake success. Resend report email is optional.
import { NextRequest, NextResponse } from "next/server";

const hits = new Map<string, number[]>();
function rateLimited(ip: string) {
  const now = Date.now();
  const list = (hits.get(ip) ?? []).filter((t) => now - t < 3600_000);
  list.push(now); hits.set(ip, list);
  return list.length > 5; // 5 leads / hour / IP
}

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0] ?? "local";
  if (rateLimited(ip)) return NextResponse.json({ error: "Too many submissions." }, { status: 429 });
  const b = await req.json().catch(() => null);
  const email = typeof b?.email === "string" ? b.email.trim().slice(0, 200) : "";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    return NextResponse.json({ error: "Enter a valid email." }, { status: 400 });
  const lead = {
    email,
    company: typeof b.company === "string" ? b.company.slice(0, 100) : "",
    role: typeof b.role === "string" ? b.role.slice(0, 100) : "",
    spendBand: typeof b.spendBand === "string" ? b.spendBand.slice(0, 40) : "",
    kind: b.kind === "price-drop" ? "price-drop" : "report",
    reportUrl: typeof b.reportUrl === "string" ? b.reportUrl.slice(0, 500) : "",
    monthlySaving: typeof b.monthlySaving === "number" ? b.monthlySaving : null,
    createdAt: new Date().toISOString(),
  };

  let stored = "log";
  if (process.env.BLOB_READ_WRITE_TOKEN) {
    try {
      const { put } = await import("@vercel/blob");
      await put(`leads/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.json`,
        JSON.stringify(lead), { access: "private", contentType: "application/json" });
      stored = "blob";
    } catch (e) { console.error("blob store failed", e); }
  }
  if (stored === "log") console.log("LEAD", JSON.stringify(lead));

  let emailed = false;
  if (process.env.RESEND_API_KEY) {
    try {
      const r = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { authorization: `Bearer ${process.env.RESEND_API_KEY}`, "content-type": "application/json" },
        body: JSON.stringify({ from: process.env.LEAD_FROM_EMAIL ?? "Meterline <onboarding@resend.dev>",
          to: email, subject: "Your Meterline savings report",
          html: `<p>Thanks for using Meterline.</p><p>Your report: <a href="${lead.reportUrl}">${lead.reportUrl}</a></p>` }),
      });
      emailed = r.ok;
    } catch { /* email is best-effort, lead is already saved */ }
  }
  return NextResponse.json({ ok: true, stored, emailed });
}
