"use client";
import { useEffect } from "react";

/**
 * Makes horizontally scrolling boxes keyboard reachable: while a box under `targetId` overflows,
 * it becomes a focusable region named by its `data-scroll-label` (KaTeX display math, which cannot
 * carry that attribute, is named "Equation"). Boxes that fit add no tab stops. One instance serves
 * a whole page, so server-rendered content needs no client component per box.
 */
export function FocusableOverflow({ targetId }: { targetId: string }) {
  useEffect(() => {
    const root = document.getElementById(targetId);
    if (!root) return;
    const boxes = root.querySelectorAll<HTMLElement>("[data-scroll-label], .katex-display");
    // a box resizes with the viewport or an opening <details>; its children resize when fonts load
    const owner = new Map<Element, HTMLElement>();
    const observer = new ResizeObserver((entries) => {
      for (const { target } of entries) {
        const box = owner.get(target);
        if (!box) continue;
        if (box.scrollWidth > box.clientWidth + 1) {
          box.setAttribute("role", "region");
          box.setAttribute("aria-label", box.dataset.scrollLabel ?? "Equation");
          box.setAttribute("tabindex", "0");
        } else {
          for (const name of ["role", "aria-label", "tabindex"]) box.removeAttribute(name);
        }
      }
    });
    for (const box of boxes) {
      for (const el of [box, ...box.children]) {
        owner.set(el, box);
        observer.observe(el);
      }
    }
    return () => observer.disconnect();
  }, [targetId]);
  return null;
}
