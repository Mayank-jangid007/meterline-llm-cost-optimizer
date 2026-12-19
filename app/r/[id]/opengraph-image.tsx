// OG image for share links, drawn per link with the savings figure.
import { ImageResponse } from "next/og";
import { decodeShare } from "@/lib/share";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export default async function Og({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const d = decodeShare(id);
  return new ImageResponse(
    (<div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column",
        justifyContent: "center", padding: 70, background: "#07090f", color: "#eef2ff", fontFamily: "sans-serif" }}>
      <div style={{ fontSize: 34, fontWeight: 800, display: "flex" }}>Meter<span style={{ color: "#34d399" }}>line</span></div>
      <div style={{ fontSize: 84, fontWeight: 800, marginTop: 30, lineHeight: 1.05 }}>
        {d ? `Saving $${Math.round(d.s).toLocaleString()}/mo` : "Cut your LLM bill"}
      </div>
      <div style={{ fontSize: 36, color: "#9aa8c7", marginTop: 20 }}>
        {d ? `$${Math.round(d.c).toLocaleString()} → $${Math.round(d.o).toLocaleString()} per month · ${Math.round(d.p)}% cut` : "Free LLM cost optimizer · No login"}
      </div>
    </div>),
    size);
}
