import { IBM_Plex_Mono, Open_Sans } from "next/font/google";

// Self-hosted at build time by next/font; `display: swap` avoids invisible text.
export const sans = Open_Sans({
  subsets: ["latin"],
  variable: "--font-open-sans",
  display: "swap",
});
export const mono = IBM_Plex_Mono({
  subsets: ["latin"],
  variable: "--font-plex-mono",
  display: "swap",
  weight: ["400", "500"],
});

export const fontVariables = `${sans.variable} ${mono.variable}`;
