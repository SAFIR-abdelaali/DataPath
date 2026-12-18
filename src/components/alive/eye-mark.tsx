"use client";
import { useEffect, useRef } from "react";
import { drawEye } from "./eye-frame";
import { useMotionOn } from "./motion-toggle";

const SIZE = 28;

/** The header logo: the small eye, blinking and looking around while animations are on. */
export function EyeMark() {
  const ref = useRef<HTMLCanvasElement>(null);
  const on = useMotionOn();

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const scale = window.devicePixelRatio || 1;
    canvas.width = SIZE * scale;
    canvas.height = SIZE * scale;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    let frame = 0;
    const paint = (t: number) => {
      const accent = getComputedStyle(canvas).getPropertyValue("--accent").trim() || "#2dd4bf";
      drawEye(ctx, SIZE, t, { accent });
    };
    if (!on) {
      paint(1);
      return;
    }
    const start = performance.now();
    const loop = (now: number) => {
      paint((now - start) / 1000 + 1);
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [on]);

  return <canvas ref={ref} aria-hidden style={{ width: SIZE, height: SIZE }} className="shrink-0" />;
}
