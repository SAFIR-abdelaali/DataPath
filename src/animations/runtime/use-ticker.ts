"use client";
import { useEffect, useRef, type RefObject } from "react";

/**
 * Calls `tick(dt)` on animation frames while `running` and the element is on screen.
 * dt is in seconds, capped so a background tab never produces a huge jump.
 */
export function useTicker(ref: RefObject<Element | null>, running: boolean, tick: (dt: number) => void) {
  const latest = useRef(tick);
  useEffect(() => {
    latest.current = tick;
  });
  useEffect(() => {
    if (!running) return;
    let frame = 0;
    let last = 0;
    let visible = true;
    const loop = (now: number) => {
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016;
      last = now;
      latest.current(dt);
      frame = requestAnimationFrame(loop);
    };
    const start = () => {
      cancelAnimationFrame(frame);
      last = 0;
      if (visible) frame = requestAnimationFrame(loop);
    };
    const el = ref.current;
    const io = el
      ? new IntersectionObserver((entries) => {
          visible = entries.some((e) => e.isIntersecting);
          start();
        })
      : null;
    if (el) io?.observe(el);
    else start();
    return () => {
      cancelAnimationFrame(frame);
      io?.disconnect();
    };
  }, [ref, running]);
}
