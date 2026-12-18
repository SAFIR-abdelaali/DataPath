import type { Metadata } from "next";
import Link from "next/link";
import { Analytics } from "@vercel/analytics/next";
import { SiteHeader } from "@/components/layout/site-header";
import { siteUrl } from "@/lib/site";
import { Backdrop } from "@/components/alive/backdrop";
import { FaviconEye } from "@/components/alive/favicon-eye";
import { motionInitScript } from "@/components/alive/motion-init";
import { themeInitScript } from "@/components/layout/theme-toggle";
import { fontVariables } from "./fonts";
import { Toaster } from "sonner";
import { TooltipProvider } from "@/components/ui/primitives";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "DataPath: Data Scientist and Data Engineer interview prep", template: "%s · DataPath" },
  description:
    "Learn the concepts behind data science and data engineering, from zero to interview-ready: models, statistics, pipelines and systems, with interactive explanations.",
  openGraph: { type: "website", siteName: "DataPath" },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={fontVariables} suppressHydrationWarning>
      <head>
        {/* Applies the stored theme before first paint; data-theme is the only thing it touches. */}
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <script dangerouslySetInnerHTML={{ __html: motionInitScript }} />
      </head>
      <body>
        <Backdrop />
        <FaviconEye />
        <TooltipProvider>
          <SiteHeader />
          <main id="main">{children}</main>
          <footer className="border-line text-ink-muted mt-16 border-t px-4 py-8 text-center text-sm">
            DataPath · original explanations, cross-checked sources ·{" "}
            <Link href="/about">sources and licenses</Link> · <Link href="/privacy">privacy</Link>
          </footer>
        </TooltipProvider>
        <Toaster
          theme="system"
          position="bottom-right"
          toastOptions={{ className: "!bg-surface-2 !text-ink !border-line" }}
        />
        {/* the analytics script is served only by Vercel; elsewhere it would 404 */}
        {process.env.VERCEL && <Analytics />}
      </body>
    </html>
  );
}
