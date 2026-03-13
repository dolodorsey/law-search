import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "RULE RADAR — Legal Intelligence Platform",
  description: "Search, compare, and monitor laws across city, county, state, and federal levels.",
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (<html lang="en"><body><div className="grain" />{children}</body></html>);
}
