import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import Script from "next/script";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "./globals.css";

const themeInitScript = `(() => {
  try {
    const saved = localStorage.getItem('theme');
    const isDark = saved ? saved === 'dark' : true;
    document.documentElement.classList.toggle('dark', isDark);
  } catch {
    document.documentElement.classList.add('dark');
  }
})();`;

export const metadata: Metadata = {
  title: "Auditly Leads — one major website mistake, proven",
  description:
    "Auditly checks a prospect's website live, finds the biggest enquiry-killing issue, proves it with evidence, and drafts your outreach email. Built for freelance web designers and small agencies.",
  openGraph: {
    title: "Auditly Leads",
    description: "Find the one major mistake costing a prospect enquiries — with evidence.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Auditly Leads",
    description: "One major website mistake, proven with evidence, plus a ready outreach draft.",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f6f7fb" },
    { media: "(prefers-color-scheme: dark)", color: "#070a12" },
  ],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${GeistSans.variable} ${GeistMono.variable} min-h-screen antialiased`}
        suppressHydrationWarning
      >
        <Script id="theme-init" strategy="beforeInteractive">
          {themeInitScript}
        </Script>
        {children}
      </body>
    </html>
  );
}
