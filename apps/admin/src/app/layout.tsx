import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { AdminNav } from "@/components/admin-nav";
import "./globals.css";
const geist = Geist({ subsets: ["latin"], variable: "--font-geist-sans" });
const mono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono" });
export const metadata: Metadata = { title: { default: "THE LAW Operations", template: "%s | THE LAW Operations" }, robots: { index: false, follow: false } };
export default function Layout({ children }: { children: React.ReactNode }) { return <html lang="en" className={`${geist.variable} ${mono.variable}`}><body><AdminNav /><main className="adminMain">{children}</main></body></html>; }
