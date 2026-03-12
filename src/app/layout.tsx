import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "Law Search | KHG",
  description: "Search laws, track updates, compare campaign stances across jurisdictions.",
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (<html lang="en"><body><div className="grain" />{children}</body></html>);
}
