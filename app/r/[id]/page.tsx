// Public share page. Only the savings summary is in the link; the encoded
// payload has no email or company fields to leak.
import type { Metadata } from "next";
import { annualFromMonthly, decodeShare } from "@/lib/share";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const d = decodeShare(id);
  const title = d ? `Saving $${Math.round(d.s).toLocaleString()}/mo on LLM costs (${Math.round(d.p)}% cut) — Meterline` : "Meterline savings report";
  return { title, description: "Free LLM cost optimizer report.",
    openGraph: { title, description: "See how much routing, caching, batching and a cheaper model save.", type: "website" },
    twitter: { card: "summary_large_image", title } };
}

export default async function SharePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const d = decodeShare(id);
  if (!d) return <main className="wrap"><h1>Report not found</h1>
    <p className="sub">This link looks broken. <a href="/">Run your own free report →</a></p></main>;
  return (
    <main className="wrap">
      <nav><div className="logo">Meter<span>line</span></div><span className="pill">Shared report</span></nav>
      <h1>Saving <em>${Math.round(d.s).toLocaleString()}/mo</em> on LLM costs</h1>
      <p className="sub">From ${Math.round(d.c).toLocaleString()}/mo down to ${Math.round(d.o).toLocaleString()}/mo — a {Math.round(d.p)}% cut,
        ${Math.round(annualFromMonthly(d.s)).toLocaleString()} a year.</p>
      <div className="card">
        {d.lines.map((l, i) => <p key={i} style={{ margin: "8px 0" }}>
          <strong>{l.label}</strong> → switch to {l.model}, save <strong className="green">${Math.round(l.saving).toLocaleString()}/mo</strong></p>)}
      </div>
      <p><a href="/"><button>Check your own LLM bill — free, no login</button></a></p>
    </main>
  );
}
