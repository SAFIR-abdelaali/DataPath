import type { Metadata } from "next";
import Link from "next/link";
import { Analytics } from "@vercel/analytics/next";
import { SiteHeader } from "@/components/layout/site-header";
import { siteUrl } from "@/lib/supabase/env";
import { themeInitScript } from "@/components/layout/theme-toggle";
import { fontVariables } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "DataPath: Data Scientist and Data Engineer interview prep", template: "%s · DataPath" },
  description:
    "Learn the concepts behind data science and data engineering, from zero to interview-ready: models, statistics, pipelines and systems, with interactive explanations.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={fontVariables} suppressHydrationWarning>
      <head>
        {/* Applies the stored theme before first paint; data-theme is the only thing it touches. */}
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body>
        <SiteHeader />
        <main id="main">{children}</main>
        <footer className="muted" style={{ padding: "2rem 1rem", textAlign: "center" }}>
          DataPath · original content · <Link href="/about">sources and licenses</Link>
        </footer>
        <Analytics />
      </body>
    </html>
  );
}
