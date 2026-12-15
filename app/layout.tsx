import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "Meterline — Cut your LLM bill",
  description: "Free, no-login LLM cost optimizer. See what routing, caching, batching and a cheaper model would save you every month.",
  openGraph: { title: "Meterline — Cut your LLM bill", description: "Free LLM cost optimizer. No login.", type: "website" },
  twitter: { card: "summary_large_image", title: "Meterline — Cut your LLM bill" },
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
