// Share links carry the report summary in the URL itself (base64url JSON).
// No database needed, and there's no email/company data in there to leak.
export interface ShareData { c: number; o: number; s: number; p: number; lines: { label: string; model: string; saving: number }[] }
// s is the UNROUNDED monthly saving. Annual figures everywhere (report card
// and share page) are unrounded monthly x12, rounded only for display, so
// the two pages can never disagree by a rounding step.
export const annualFromMonthly = (monthlySaving: number) => monthlySaving * 12;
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
