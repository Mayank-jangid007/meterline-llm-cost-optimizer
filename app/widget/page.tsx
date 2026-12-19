"use client";
// Mini calculator served inside the embeddable widget iframe.
// Same engine as the main report, three inputs, one honest number.
import { useMemo, useState } from "react";
import { MODELS, PROVIDERS } from "@/lib/models";
import { fmtUSD } from "@/lib/engine";
import { widgetEstimate } from "@/lib/widget";

export default function Widget() {
  const [modelId, setModelId] = useState("claude-sonnet-5-5");
  const [requests, setRequests] = useState(500000);
  const [inputTokens, setInputTokens] = useState(3000);
  const [outputTokens, setOutputTokens] = useState(600);
  const est = useMemo(
    () => widgetEstimate({ modelId, requestsPerMonth: requests, avgInputTokens: inputTokens, avgOutputTokens: outputTokens }),
    [modelId, requests, inputTokens, outputTokens],
  );
  return (
    <main style={{ maxWidth: 600, margin: "0 auto", padding: 20 }}>
      <div className="logo">Meter<span>line</span></div>
      <h2 style={{ margin: "14px 0 4px" }}>What is your LLM bill overpaying?</h2>
      <p className="muted small">Quick estimate. Full report with routing, caching and batching math is free, no login.</p>
      <label htmlFor="widget-model">Current model</label>
      <select id="widget-model" value={modelId} onChange={(e) => setModelId(e.target.value)}>
        {PROVIDERS.map((p) => (
          <optgroup key={p} label={p}>
            {MODELS.filter((m) => m.provider === p).map((m) => (
              <option key={m.id} value={m.id}>{m.name}</option>
            ))}
          </optgroup>
        ))}
      </select>
      <div className="grid g3">
        <div><label htmlFor="widget-requests">Requests / month</label>
          <input id="widget-requests" type="number" min={1} value={requests} onChange={(e) => setRequests(Number(e.target.value))} /></div>
        <div><label htmlFor="widget-input">Avg input tokens</label>
          <input id="widget-input" type="number" min={1} value={inputTokens} onChange={(e) => setInputTokens(Number(e.target.value))} /></div>
        <div><label htmlFor="widget-output">Avg output tokens</label>
          <input id="widget-output" type="number" min={1} value={outputTokens} onChange={(e) => setOutputTokens(Number(e.target.value))} /></div>
      </div>
      <div className="card" style={{ marginTop: 16 }}>
        <div className="muted small">Estimated saving</div>
        <div className="big green">{fmtUSD(est.monthlySaving)}/mo</div>
        <p className="muted small" style={{ marginTop: 6 }}>
          {fmtUSD(est.current)} → {fmtUSD(est.optimised)}/mo ({est.savingPct.toFixed(0)}% cut),
          recommended {est.recommendedName}. Estimate only; check your real numbers in the full report.
        </p>
        <p style={{ marginTop: 12 }}>
          <a href="/" target="_blank" rel="noreferrer">Run my full free report →</a>
        </p>
      </div>
    </main>
  );
}
