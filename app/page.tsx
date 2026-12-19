"use client";
// Home page: describe a workload or type it in, get the savings report.
// All the math happens here in the browser via lib/engine.ts.
import { useEffect, useMemo, useState } from "react";
import { MODELS, PROVIDERS, modelById } from "@/lib/models";
import { analyse, fmtUSD, type Workload } from "@/lib/engine";
import { encodeShare } from "@/lib/share";
import { buildEmbedSnippet } from "@/lib/widget";

const uid = () => `w${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
const blank = (): Workload => ({ id: uid(), label: "Support chatbot", modelId: "claude-sonnet-5-5",
  requestsPerMonth: 500000, avgInputTokens: 3000, avgOutputTokens: 600, taskType: "chat",
  quality: "high", repeatedPrefixShare: 0.6, batchableShare: 0.1,
  systemPromptTokens: 1200, historyTokens: 1200, retryRate: 0.08 });

const PRESETS: { name: string; lines: Partial<Workload>[] }[] = [
  { name: "Support chatbot", lines: [{ label: "Support chatbot", modelId: "claude-sonnet-5-5", requestsPerMonth: 500000, avgInputTokens: 3000, avgOutputTokens: 600, taskType: "chat", quality: "high", repeatedPrefixShare: 0.6, batchableShare: 0.1, systemPromptTokens: 1200, historyTokens: 1200, retryRate: 0.08 }] },
  { name: "Coding agent", lines: [{ label: "Coding agent", modelId: "claude-opus-5-5", requestsPerMonth: 120000, avgInputTokens: 25000, avgOutputTokens: 4000, taskType: "coding", quality: "frontier", repeatedPrefixShare: 0.7, batchableShare: 0.2, systemPromptTokens: 8000, historyTokens: 12000, retryRate: 0.15 }] },
  { name: "RAG + nightly jobs", lines: [
    { label: "Docs RAG search", modelId: "gpt-6-1-terra", requestsPerMonth: 800000, avgInputTokens: 6000, avgOutputTokens: 800, taskType: "rag", quality: "standard", repeatedPrefixShare: 0.4, batchableShare: 0, systemPromptTokens: 800, historyTokens: 500, retryRate: 0.05 },
    { label: "Nightly summarization", modelId: "gemini-3-8-flash", requestsPerMonth: 90000, avgInputTokens: 12000, avgOutputTokens: 1500, taskType: "summarization", quality: "standard", repeatedPrefixShare: 0.2, batchableShare: 0.9, systemPromptTokens: 300, historyTokens: 0, retryRate: 0.1 }] },
];

export default function Home() {
  const [lines, setLines] = useState<Workload[]>([blank()]);
  const [desc, setDesc] = useState("");
  const [intakeNote, setIntakeNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [email, setEmail] = useState(""); const [company, setCompany] = useState("");
  const [role, setRole] = useState(""); const [band, setBand] = useState("$1k–$10k/mo");
  const [leadMsg, setLeadMsg] = useState("");
  const [copied, setCopied] = useState(false);
  const [spotPrompt, setSpotPrompt] = useState("");
  const [spotBusy, setSpotBusy] = useState(false);
  const [spot, setSpot] = useState<null | {
    answer: string | null; note: string; currentModel: string; recommendedModel: string;
    inputTokens: number; outputTokens: number; currentPer1000: number;
    recommendedPer1000: number; savingPer1000: number; savingPct: number;
    monthlySavingAtVolume: number;
  }>(null);
  const [spotMsg, setSpotMsg] = useState("");
  const [embedCopied, setEmbedCopied] = useState(false);

  // Keep the form across reloads. Losing typed token counts is annoying.
  useEffect(() => { try { const s = localStorage.getItem("meterline-lines"); if (s) setLines(JSON.parse(s)); } catch {} }, []);
  useEffect(() => { try { localStorage.setItem("meterline-lines", JSON.stringify(lines)); } catch {} }, [lines]);

  const report = useMemo(() => analyse(lines), [lines]);
  // Encode unrounded figures; the share page rounds only for display and
  // derives its annual saving from the same unrounded monthly x12.
  const shareId = encodeShare({ c: report.current, o: report.optimised,
    s: report.monthlySaving, p: report.savingPct,
    lines: report.lines.map((l) => ({ label: l.workload.label, model: l.recommended.name, saving: l.saving })) });
  const shareUrl = typeof window !== "undefined" ? `${window.location.origin}/r/${shareId}` : `/r/${shareId}`;

  const set = (id: string, patch: Partial<Workload>) => {
    // Negative counts are typos, not workloads: clamp numeric fields at 0
    // here too (the engine clamps again, so costs can never go negative).
    for (const k of ["requestsPerMonth", "avgInputTokens", "avgOutputTokens",
      "systemPromptTokens", "historyTokens"] as const)
      if (typeof patch[k] === "number") patch[k] = Math.max(0, patch[k] as number);
    setLines((ls) => ls.map((l) => (l.id === id ? { ...l, ...patch } : l)));
  };

  async function runIntake() {
    setBusy(true); setIntakeNote("");
    try {
      const r = await fetch("/api/intake", { method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ text: desc }) });
      const d = await r.json();
      if (!r.ok) { setIntakeNote(d.error ?? "Something went wrong — use the manual form below."); return; }
      setLines(d.workloads);
      setIntakeNote(d.source === "llm"
        ? "Filled by AI from your description. Fields marked “inferred” are guesses — check them before trusting the numbers."
        : `Filled by the offline parser. ${d.note ?? ""} Fields marked “inferred” are guesses — check them.`);
    } catch { setIntakeNote("Intake failed — the manual form below still works."); }
    finally { setBusy(false); }
  }

  function importCsv(file: File) {
    file.text().then((t) => {
      const rows = t.trim().split("\n").slice(1).map((r) => r.split(",").map((c) => c.trim()));
      const imported = rows.filter((r) => r.length >= 4).map((r) => ({ ...blank(), id: uid(),
        label: r[0] || "Imported", modelId: MODELS.find((m) => m.name.toLowerCase() === (r[1] ?? "").toLowerCase())?.id ?? "claude-sonnet-5-5",
        requestsPerMonth: Math.max(0, Number(r[2])) || 100000,
        avgInputTokens: Math.max(0, Number(r[3])) || 2000,
        avgOutputTokens: Math.max(0, Number(r[4])) || 500 }));
      if (imported.length) setLines(imported);
    });
  }

  function exportCsv() {
    const rows = [["label", "current_model", "recommended", "current_usd", "optimised_usd", "saving_usd"],
      ...report.lines.map((l) => [l.workload.label, modelById(l.workload.modelId).name, l.recommended.name,
        l.current.toFixed(2), l.optimised.toFixed(2), l.saving.toFixed(2)])];
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([rows.map((r) => r.join(",")).join("\n")], { type: "text/csv" }));
    a.download = "meterline-report.csv"; a.click();
  }

  async function submitLead(kind: "report" | "price-drop") {
    setLeadMsg("Sending…");
    try {
      const r = await fetch("/api/leads", { method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, company, role, spendBand: band, kind, reportUrl: shareUrl,
          monthlySaving: Math.round(report.monthlySaving) }) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) { setLeadMsg(d.error ?? "Could not save. Try again."); return; }
      // Only claim "saved" when a real backend stored it, not the server log.
      const reallyStored = d.stored === "supabase" || d.stored === "blob";
      setLeadMsg(!reallyStored
        ? "Received, but storage is not configured on this deployment yet — please keep your share link."
        : kind === "price-drop" ? "Done — we will email you when prices drop."
        : "Done — your report link is saved" + (d.emailed ? " and emailed to you." : "."));
    } catch {
      setLeadMsg("Network error — nothing was sent. Check your connection and try again.");
    }
  }

  async function runSpotCheck() {
    const first = report.lines[0];
    setSpotBusy(true); setSpotMsg(""); setSpot(null);
    try {
      const r = await fetch("/api/spot-check", { method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ prompt: spotPrompt, currentModelId: first.workload.modelId,
          recommendedModelId: first.recommended.id, requestsPerMonth: first.workload.requestsPerMonth }) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) { setSpotMsg(d.error ?? "Spot-check failed. Try again in a minute."); return; }
      setSpot(d);
    } catch { setSpotMsg("Spot-check failed. The report above still works."); }
    finally { setSpotBusy(false); }
  }

  const embedSnippet = buildEmbedSnippet(
    typeof window !== "undefined" ? window.location.origin : "https://meterline-llm-cost-optimizer.vercel.app");
  const maxLever = Math.max(1, ...report.levers.map((l) => l.saving));

  return (
    <main className="wrap">
      <nav><div className="logo">Meter<span>line</span></div><span className="pill">Free · No login · Prices checked 15 Dec 2026</span></nav>
      <h1>Your LLM bill is too high. <em>See by how much.</em></h1>
      <p className="sub">Describe your workload in plain English, or enter it below. Meterline prices it across
        18 models from 6 providers and shows exactly what history trimming, fewer retries, routing, caching, batching and a cheaper model would save — with the math shown, no black box.</p>

      <section className="card" aria-label="Describe your workload">
        <h2 style={{ marginTop: 0 }}>1 · Describe it in plain English</h2>
        <label htmlFor="desc">Example: “We run a support chatbot on Claude Sonnet, about 500k chats a month, long system prompt every time, quality matters.”</label>
        <textarea id="desc" rows={3} value={desc} maxLength={2000} onChange={(e) => setDesc(e.target.value)}
          placeholder="We use … for … about … requests a month…" />
        <div className="row" style={{ marginTop: 12 }}>
          <button onClick={runIntake} disabled={busy || desc.trim().length < 10}>{busy ? "Reading…" : "Fill the form for me"}</button>
          <span className="muted small">or start from a preset:</span>
          {PRESETS.map((p) => <button key={p.name} className="ghost small"
            onClick={() => setLines(p.lines.map((l) => ({ ...blank(), ...l, id: uid() })))}>{p.name}</button>)}
        </div>
        {intakeNote && <p className="small" role="status" style={{ marginTop: 10 }}>{intakeNote}</p>}
      </section>

      <section aria-label="Workloads">
        <h2>2 · Your workloads <span className="muted small">(saved in your browser, editable)</span></h2>
        {lines.map((w) => (
          <div className="card" key={w.id}>
            <div className="row" style={{ justifyContent: "space-between" }}>
              <strong>{w.label}</strong>
              {lines.length > 1 && <button className="ghost small" onClick={() => setLines(lines.filter((l) => l.id !== w.id))}>Remove</button>}
            </div>
            <div className="grid g3">
              <div><label htmlFor={`${w.id}-label`}>Label</label><input id={`${w.id}-label`} value={w.label} onChange={(e) => set(w.id, { label: e.target.value })} /></div>
              <div><label htmlFor={`${w.id}-model`}>Current model{w.inferred?.includes("modelId") && <span className="tag inferred">inferred</span>}</label>
                <select id={`${w.id}-model`} value={w.modelId} onChange={(e) => set(w.id, { modelId: e.target.value })}>
                  {PROVIDERS.map((p) => <optgroup key={p} label={p}>
                    {MODELS.filter((m) => m.provider === p).map((m) =>
                      <option key={m.id} value={m.id}>{m.name} — ${m.input}/${m.output} per 1M</option>)}
                  </optgroup>)}
                </select></div>
              <div><label htmlFor={`${w.id}-task`}>Task type</label>
                <select id={`${w.id}-task`} value={w.taskType} onChange={(e) => set(w.id, { taskType: e.target.value as Workload["taskType"] })}>
                  {["chat", "coding", "rag", "classification", "summarization", "agents", "other"].map((t) => <option key={t}>{t}</option>)}
                </select></div>
              <div><label htmlFor={`${w.id}-requests`}>Requests / month{w.inferred?.includes("requestsPerMonth") && <span className="tag inferred">inferred</span>}</label>
                <input id={`${w.id}-requests`} type="number" min={1} value={w.requestsPerMonth} onChange={(e) => set(w.id, { requestsPerMonth: Number(e.target.value) })} /></div>
              <div><label htmlFor={`${w.id}-input-tokens`}>Avg input tokens{w.inferred?.includes("avgInputTokens") && <span className="tag inferred">inferred</span>}</label>
                <input id={`${w.id}-input-tokens`} type="number" min={1} value={w.avgInputTokens} onChange={(e) => set(w.id, { avgInputTokens: Number(e.target.value) })} /></div>
              <div><label htmlFor={`${w.id}-output-tokens`}>Avg output tokens{w.inferred?.includes("avgOutputTokens") && <span className="tag inferred">inferred</span>}</label>
                <input id={`${w.id}-output-tokens`} type="number" min={1} value={w.avgOutputTokens} onChange={(e) => set(w.id, { avgOutputTokens: Number(e.target.value) })} /></div>
              <div><label htmlFor={`${w.id}-quality`}>Quality needed</label>
                <select id={`${w.id}-quality`} value={w.quality} onChange={(e) => set(w.id, { quality: e.target.value as Workload["quality"] })}>
                  <option value="frontier">Frontier — best available</option>
                  <option value="high">High</option><option value="standard">Standard</option>
                  <option value="basic">Basic — simple tasks</option>
                </select></div>
              <div><label htmlFor={`${w.id}-repeated`}>Repeated prompt share: {Math.round(w.repeatedPrefixShare * 100)}%</label>
                <input id={`${w.id}-repeated`} type="range" min={0} max={100} value={w.repeatedPrefixShare * 100}
                  onChange={(e) => set(w.id, { repeatedPrefixShare: Number(e.target.value) / 100 })} /></div>
              <div><label htmlFor={`${w.id}-batch`}>Can wait 24h (batch): {Math.round(w.batchableShare * 100)}%</label>
                <input id={`${w.id}-batch`} type="range" min={0} max={100} value={w.batchableShare * 100}
                  onChange={(e) => set(w.id, { batchableShare: Number(e.target.value) / 100 })} /></div>
              <div><label htmlFor={`${w.id}-system`}>System prompt tokens / request</label>
                <input id={`${w.id}-system`} type="number" min={0} value={w.systemPromptTokens ?? 0}
                  onChange={(e) => set(w.id, { systemPromptTokens: Number(e.target.value) })} /></div>
              <div><label htmlFor={`${w.id}-history`}>History tokens resent / request</label>
                <input id={`${w.id}-history`} type="number" min={0} value={w.historyTokens ?? 0}
                  onChange={(e) => set(w.id, { historyTokens: Number(e.target.value) })} /></div>
              <div><label htmlFor={`${w.id}-retry`}>Retry rate: {Math.round((w.retryRate ?? 0) * 100)} per 100 requests</label>
                <input id={`${w.id}-retry`} type="range" min={0} max={50} value={(w.retryRate ?? 0) * 100}
                  onChange={(e) => set(w.id, { retryRate: Number(e.target.value) / 100 })} /></div>
            </div>
            <p className="muted small" style={{ marginTop: 8 }}>Hidden costs: system prompt and history tokens are part of
              your avg input tokens, resent on every request. Retries are extra paid calls on top.</p>
          </div>
        ))}
        <div className="row">
          <button className="ghost" onClick={() => setLines([...lines, blank()])}>+ Add workload</button>
          <label className="ghost small" style={{ border: "1px solid var(--line)", borderRadius: 10, padding: "8px 14px", cursor: "pointer", margin: 0 }}>
            Import usage CSV
            <input type="file" accept=".csv" hidden onChange={(e) => e.target.files?.[0] && importCsv(e.target.files[0])} />
          </label>
          <span className="muted small">CSV columns: label, model name, requests/month, input tokens, output tokens</span>
        </div>
      </section>

      <section aria-label="Results">
        <h2>3 · Your savings report</h2>
        <div className="grid g3">
          <div className="card"><div className="muted small">Current monthly spend</div>
            <div className="big strike">{fmtUSD(report.current)}</div></div>
          <div className="card"><div className="muted small">Optimised monthly spend</div>
            <div className="big green">{fmtUSD(report.optimised)}</div></div>
          <div className="card"><div className="muted small">You save</div>
            <div className="big green">{fmtUSD(report.monthlySaving)}/mo</div>
            <div className="muted">{fmtUSD(report.annualSaving)} a year · {report.savingPct.toFixed(0)}% cut</div></div>
        </div>

        <div className="card">
          <strong>Where the saving comes from</strong>
          <p className="muted small">Levers apply one after another to the remaining cost, so nothing is counted twice.</p>
          {report.levers.map((l) => (
            <div key={l.key} style={{ margin: "12px 0" }}>
              <div className="row" style={{ justifyContent: "space-between" }}>
                <span>{l.label}</span><strong className="green">−{fmtUSD(l.saving)}/mo</strong></div>
              <div className="bar" role="img" aria-label={`${l.label} saves ${fmtUSD(l.saving)} per month`}>
                <i style={{ width: `${Math.max(1, (l.saving / maxLever) * 100)}%` }} /></div>
            </div>
          ))}
        </div>

        {report.lines.map((l) => (
          <div className="card" key={l.workload.id}>
            <div className="row" style={{ justifyContent: "space-between" }}>
              <strong>{l.workload.label}</strong>
              <span>{fmtUSD(l.current)} → <strong className="green">{fmtUSD(l.optimised)}/mo</strong></span></div>
            <p style={{ margin: "8px 0" }}>{l.reason}</p>
            {(l.hidden.systemMonthly > 0 || l.hidden.historyMonthly > 0 || l.hidden.retryMonthly > 0) && (
              <table><thead><tr><th>Hidden costs in this line today</th><th>Cost/mo</th></tr></thead>
                <tbody>
                  <tr><td>System prompt resent every request ({l.hidden.systemTokens.toLocaleString()} tokens)</td>
                    <td>{fmtUSD(l.hidden.systemMonthly)}</td></tr>
                  <tr><td>Chat history resent every turn ({l.hidden.historyTokens.toLocaleString()} tokens)</td>
                    <td>{fmtUSD(l.hidden.historyMonthly)}</td></tr>
                  <tr><td>Failed / retried calls ({Math.round(l.hidden.retryRate * 100)} per 100 requests)</td>
                    <td>{fmtUSD(l.hidden.retryMonthly)}</td></tr>
                </tbody></table>)}
            <table><thead><tr><th>Cheapest models meeting your quality bar</th><th>List cost/mo</th></tr></thead>
              <tbody>{l.top3.map((t) => <tr key={t.model.id}>
                <td>{t.model.name} <span className="muted">({t.model.provider})</span>{t.model.id === l.recommended.id && <span className="tag">recommended</span>}</td>
                <td>{fmtUSD(t.monthly)}</td></tr>)}</tbody></table>
            <details style={{ marginTop: 10 }}><summary>Lever-by-lever math</summary>
              {l.levers.map((lv) => <p key={lv.key} className="small" style={{ margin: "6px 0" }}>
                <strong>{lv.label}: −{fmtUSD(lv.saving)}</strong> — {lv.detail}</p>)}
            </details>
          </div>
        ))}

        {report.verdict === "meterline" && (
          <div className="card cta"><strong className="big green">Save {fmtUSD(report.monthlySaving)} every month with Meterline</strong>
            <p>That is over $1,000/mo on the table. Meterline committed capacity takes a flat 20% off list,
              and we handle routing, caching and batching for you. Leave your email and we will send this report
              plus a migration plan.</p></div>)}
        {report.verdict === "honest-small" && (
          <div className="card"><strong>Honest answer: your setup is already efficient.</strong>
            <p className="muted">The total saving we can find is under $50/mo, so switching anything for cost alone
              is probably not worth your time. Want a heads-up when model prices drop instead?</p></div>)}
        {report.verdict === "already-efficient" && (
          <div className="card"><strong>Worth doing, no platform needed.</strong>
            <p className="muted">The savings above come from model choice, caching and batching you can set up yourself.
              Save the report below and work through the lever list.</p></div>)}

        <div className="card">
          <strong>{report.verdict === "honest-small" ? "Get price-drop alerts" : "Email me this report"}</strong>
          <div className="grid g2">
            <div><label htmlFor="lead-email">Email *</label><input id="lead-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@company.com" /></div>
            <div><label htmlFor="lead-company">Company (optional)</label><input id="lead-company" value={company} onChange={(e) => setCompany(e.target.value)} /></div>
            <div><label htmlFor="lead-role">Role (optional)</label><input id="lead-role" value={role} onChange={(e) => setRole(e.target.value)} /></div>
            <div><label htmlFor="lead-band">Monthly AI spend</label>
              <select id="lead-band" value={band} onChange={(e) => setBand(e.target.value)}>
                {["Under $1k/mo", "$1k–$10k/mo", "$10k–$50k/mo", "Over $50k/mo"].map((b) => <option key={b}>{b}</option>)}
              </select></div>
          </div>
          <div className="row" style={{ marginTop: 14 }}>
            <button onClick={() => submitLead(report.verdict === "honest-small" ? "price-drop" : "report")}>
              {report.verdict === "honest-small" ? "Alert me on price drops" : "Send my report"}</button>
            <button className="ghost" onClick={() => { navigator.clipboard?.writeText(shareUrl); setCopied(true); }}>
              {copied ? "Share link copied ✓" : "Copy shareable result link"}</button>
            <button className="ghost" onClick={exportCsv}>Download CSV</button>
            <a className="small" target="_blank" rel="noreferrer"
              href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(`I could cut my LLM bill by ${fmtUSD(report.monthlySaving)}/mo (${report.savingPct.toFixed(0)}%). Checked free on Meterline:`)}&url=${encodeURIComponent(shareUrl)}`}>
              Share on X</a>
          </div>
          {leadMsg && <p className="small" role="status" style={{ marginTop: 10 }}>{leadMsg}</p>}
          <p className="muted small" style={{ marginTop: 8 }}>Share links contain only the savings summary — never your email or company.</p>
        </div>
      </section>

      <section aria-label="Live spot-check">
        <h2>4 · Live spot-check <span className="tag">bonus</span></h2>
        <div className="card">
          <p className="muted small" style={{ marginBottom: 10 }}>
            Paste one real prompt from your product. We run it once for a live sample answer and price
            that exact prompt on your current model vs the recommended one. Capped tightly:
            1,000 characters, short answer, a few checks per minute.
          </p>
          <label htmlFor="spot">Your real prompt</label>
          <textarea id="spot" rows={3} maxLength={1000} value={spotPrompt}
            onChange={(e) => setSpotPrompt(e.target.value)}
            placeholder="e.g. Summarise this support ticket and suggest a reply…" />
          <div className="row" style={{ marginTop: 12 }}>
            <button onClick={runSpotCheck} disabled={spotBusy || spotPrompt.trim().length < 10}>
              {spotBusy ? "Running…" : "Spot-check this prompt"}</button>
            <span className="muted small">
              {modelById(report.lines[0].workload.modelId).name} vs {report.lines[0].recommended.name}
            </span>
          </div>
          {spotMsg && <p className="small" role="status" style={{ marginTop: 10 }}>{spotMsg}</p>}
          {spot && (
            <div style={{ marginTop: 16 }}>
              <div className="grid g3">
                <div className="card"><div className="muted small">{spot.currentModel} (current)</div>
                  <div className="big">{fmtUSD(spot.currentPer1000)}</div>
                  <div className="muted small">per 1,000 calls like this</div></div>
                <div className="card"><div className="muted small">{spot.recommendedModel} (recommended)</div>
                  <div className="big green">{fmtUSD(spot.recommendedPer1000)}</div>
                  <div className="muted small">per 1,000 calls like this</div></div>
                <div className="card"><div className="muted small">Saving on this prompt</div>
                  <div className="big green">{fmtUSD(spot.savingPer1000)}</div>
                  <div className="muted small">per 1,000 calls · {spot.savingPct.toFixed(0)}% cheaper ·
                    about {fmtUSD(spot.monthlySavingAtVolume)}/mo at your volume</div></div>
              </div>
              <p className="muted small">
                Estimated {spot.inputTokens} input + {spot.outputTokens} output tokens
                (roughly 4 characters per token, so treat this as a spot-check, not a tokenizer).
              </p>
              {spot.answer && (
                <div className="card" style={{ marginTop: 12 }}>
                  <strong>Live sample answer</strong>
                  <p style={{ marginTop: 8, whiteSpace: "pre-wrap" }}>{spot.answer}</p>
                </div>)}
              <p className="muted small" style={{ marginTop: 10 }}>{spot.note}</p>
            </div>)}
        </div>
      </section>

      <section aria-label="Embeddable widget">
        <h2>5 · Embed the estimator <span className="tag">bonus</span></h2>
        <div className="card">
          <p className="muted small" style={{ marginBottom: 10 }}>
            Writing about LLM costs? Drop this one script tag into a post and readers get a live
            mini-estimator, running the same engine as this report.
          </p>
          <pre className="small" style={{ overflowX: "auto", border: "1px solid var(--line)",
            borderRadius: 8, padding: 12, background: "#000" }}>{embedSnippet}</pre>
          <div className="row" style={{ marginTop: 12 }}>
            <button className="ghost" onClick={() => { navigator.clipboard?.writeText(embedSnippet); setEmbedCopied(true); }}>
              {embedCopied ? "Embed code copied ✓" : "Copy embed code"}</button>
            <a className="small" href="/widget" target="_blank" rel="noreferrer">Preview the widget →</a>
          </div>
        </div>
      </section>

      <footer>
        Meterline is a fictional company built for a take-home assignment. Prices are public list prices checked
        15 Dec 2026 (see PRICING_SOURCES.md in the repo); estimates, not quotes. The 20% committed-capacity
        discount is an assumption stated in the open, exactly as the brief asked.
      </footer>
    </main>
  );
}
