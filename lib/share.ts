// Shareable results: the report summary is encoded in the URL itself
// (base64url JSON), so a shared link works with no database and contains
// no email/company data by construction.
export interface ShareData { c: number; o: number; s: number; p: number; lines: { label: string; model: string; saving: number }[] }
export function encodeShare(d: ShareData): string {
  const json = JSON.stringify(d);
  const b64 = typeof window === "undefined" ? Buffer.from(json).toString("base64") : btoa(unescape(encodeURIComponent(json)));
  return b64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
export function decodeShare(id: string): ShareData | null {
  try {
    const b64 = id.replace(/-/g, "+").replace(/_/g, "/");
    const json = Buffer.from(b64, "base64").toString("utf8");
    const d = JSON.parse(json);
    if (typeof d?.c !== "number" || typeof d?.o !== "number") return null;
    return d as ShareData;
  } catch { return null; }
}
