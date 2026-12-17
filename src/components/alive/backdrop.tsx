"use client";
import { useEffect, useRef } from "react";
import { useMotionOn } from "./motion-toggle";

const LINK = 130;
const REACH = 190;

interface Dot {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
}

/**
 * A slow constellation of data points behind every page. Nearby points join up, points near the
 * pointer connect to it, and a click sends out a ripple. Purely decorative.
 */
export function Backdrop() {
  const ref = useRef<HTMLCanvasElement>(null);
  const on = useMotionOn();

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    let dots: Dot[] = [];
    let ripples: { x: number; y: number; t: number }[] = [];
    let pointer: { x: number; y: number } | null = null;
    let color = "";
    let frame = 0;
    let tick = 0;
    let w = 0;
    let h = 0;

    const resize = () => {
      const scale = window.devicePixelRatio || 1;
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * scale;
      canvas.height = h * scale;
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      const count = Math.min(80, Math.round((w * h) / 17000));
      dots = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
        r: 1 + Math.random() * 1.8,
      }));
      if (!on) draw();
    };

    const line = (ax: number, ay: number, bx: number, by: number, alpha: number) => {
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(bx, by);
      ctx.stroke();
    };

    function draw() {
      // re-read now and then, so a theme switch recolors the points
      if (tick++ % 30 === 0) color = getComputedStyle(document.documentElement).getPropertyValue("--accent");
      ctx!.clearRect(0, 0, w, h);
      ctx!.fillStyle = color;
      ctx!.strokeStyle = color;
      ctx!.lineWidth = 1;
      dots.forEach((d, i) => {
        d.x = (d.x + d.vx + w) % w;
        d.y = (d.y + d.vy + h) % h;
        ctx!.globalAlpha = 0.45;
        ctx!.beginPath();
        ctx!.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx!.fill();
        for (let j = i + 1; j < dots.length; j++) {
          const o = dots[j]!;
          const gap = Math.hypot(d.x - o.x, d.y - o.y);
          if (gap < LINK) line(d.x, d.y, o.x, o.y, 0.18 * (1 - gap / LINK));
        }
        if (!pointer) return;
        const near = Math.hypot(d.x - pointer.x, d.y - pointer.y);
        if (near < REACH) {
          line(d.x, d.y, pointer.x, pointer.y, 0.5 * (1 - near / REACH));
          d.x += (pointer.x - d.x) * 0.004;
          d.y += (pointer.y - d.y) * 0.004;
        }
      });
      ripples = ripples.filter((r) => r.t < 1);
      for (const r of ripples) {
        r.t += 0.02;
        ctx!.globalAlpha = 0.5 * (1 - r.t);
        ctx!.beginPath();
        ctx!.arc(r.x, r.y, 8 + r.t * 120, 0, Math.PI * 2);
        ctx!.stroke();
      }
    }

    const loop = () => {
      draw();
      frame = requestAnimationFrame(loop);
    };
    const move = (e: PointerEvent) => {
      pointer = { x: e.clientX, y: e.clientY };
      // the box under the pointer lights up where the pointer is (globals.css)
      const box = (e.target as Element).closest?.<HTMLElement>(".rounded-lg.border");
      if (!box) return;
      const rect = box.getBoundingClientRect();
      box.style.setProperty("--mx", `${e.clientX - rect.left}px`);
      box.style.setProperty("--my", `${e.clientY - rect.top}px`);
    };
    const leave = () => (pointer = null);
    const click = (e: PointerEvent) => {
      if (on) ripples.push({ x: e.clientX, y: e.clientY, t: 0 });
    };

    resize();
    if (on) loop();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", click, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", click);
      document.documentElement.removeEventListener("pointerleave", leave);
    };
  }, [on]);

  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 -z-[1] h-full w-full" />;
}
