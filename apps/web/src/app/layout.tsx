import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { SiteHeader } from "@/components/site-header";
import "./globals.css";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist-sans" });
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono" });

export const metadata: Metadata = {
  title: { default: "THE LAW — Jurisdiction-aware legal information", template: "%s | THE LAW" },
  description: "Search a location, understand every layer of applicable law, and follow verified legal changes.",
  applicationName: "THE LAW",
  metadataBase: new URL(process.env.APP_BASE_URL ?? "http://localhost:3000"),
  openGraph: { title: "THE LAW", description: "Legal information by place, topic, applicability, and time.", type: "website" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${geist.variable} ${geistMono.variable}`}>
      <body>
        <SiteHeader />
        {children}
        <footer className="siteFooter">
          <div><strong>THE LAW</strong><p>Legal information, not legal advice.</p></div>
          <p>Every public claim must remain traceable to official evidence.</p>
        </footer>
      </body>
    </html>
  );
}
