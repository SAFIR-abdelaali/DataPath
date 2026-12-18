"use client";
import { useEffect } from "react";
import { drawEye } from "./eye-frame";
import { useMotionOn } from "./motion-toggle";

const SIZE = 64;
const FRAME_MS = 100;

/**
 * Animates the browser-tab icon by redrawing the eye into the page's icon link about ten times a
 * second. Browsers that cannot animate an SVG icon still get a moving one this way. Tabs in the
 * background are throttled by the browser, so there it moves more slowly.
 */
export function FaviconEye() {
  const on = useMotionOn();

  useEffect(() => {
    if (!on) return;
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = SIZE;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    // always the bright teal, which reads on both light and dark tab bars
    const accent = "#2dd4bf";
    const start = performance.now();
    const id = window.setInterval(() => {
      drawEye(ctx, SIZE, (performance.now() - start) / 1000 + 1, { accent });
      const href = canvas.toDataURL("image/png");
      const links = Array.from(document.querySelectorAll<HTMLLinkElement>('link[rel~="icon"]'));
      if (!links.length) {
        const link = document.createElement("link");
        link.rel = "icon";
        document.head.appendChild(link);
        links.push(link);
      }
      links.forEach((link) => {
        link.type = "image/png";
        link.href = href;
      });
    }, FRAME_MS);
    return () => window.clearInterval(id);
  }, [on]);

  return null;
}
