"use client";
import { useEffect, useRef } from "react";
import { useMotionOn } from "@/components/alive/motion-toggle";

interface Star {
  x: number;
  y: number;
  /** 0 is far (small, slow), 1 is near. */
  depth: number;
  phase: number;
}

/**
 * The space behind the landing hero: stars drifting in depth and leaning with the pointer, shooting
 * stars, and two planets circling behind the eye. Decorative; it stops with the animation switch.
 */
export function Space() {
  const ref = useRef<HTMLCanvasElement>(null);
  const on = useMotionOn();

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    let w = 0;
    let h = 0;
    let stars: Star[] = [];
    let comets: { x: number; y: number; t: number }[] = [];
    let color = "";
    let other = "";
    let frame = 0;
    let tick = 0;
    const lean = { x: 0, y: 0, tx: 0, ty: 0 };

    const resize = () => {
      const scale = window.devicePixelRatio || 1;
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * scale;
      canvas.height = h * scale;
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      stars = Array.from({ length: Math.min(260, Math.round((w * h) / 4500)) }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        depth: Math.random(),
        phase: Math.random() * Math.PI * 2,
      }));
      if (!on) draw();
    };

    /** A planet on a tilted orbit around the point where the eye sits. */
    const orbit = (rx: number, ry: number, angle: number, size: number, fill: string) => {
      const cx = (w >= 1024 ? w * 0.68 : w * 0.5) + lean.x * 14;
      const cy = (w >= 1024 ? h * 0.42 : h * 0.72) + lean.y * 14;
      ctx.globalAlpha = 0.18;
      ctx.strokeStyle = fill;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, -0.3, 0, Math.PI * 2);
      ctx.stroke();
      const px = Math.cos(angle) * rx;
      const py = Math.sin(angle) * ry;
      const x = cx + px * Math.cos(-0.3) - py * Math.sin(-0.3);
      const y = cy + px * Math.sin(-0.3) + py * Math.cos(-0.3);
      ctx.fillStyle = fill;
      ctx.shadowColor = fill;
      ctx.shadowBlur = 18;
      ctx.globalAlpha = 0.9;
      ctx.beginPath();
      ctx.arc(x, y, size, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    };

    function draw() {
      if (tick % 30 === 0) {
        const style = getComputedStyle(document.documentElement);
        color = style.getPropertyValue("--accent");
        other = style.getPropertyValue("--track-de");
      }
      tick++;
      lean.x += (lean.tx - lean.x) * 0.04;
      lean.y += (lean.ty - lean.y) * 0.04;
      ctx!.clearRect(0, 0, w, h);
      ctx!.fillStyle = color;
      for (const s of stars) {
        s.x = (s.x + 0.05 + s.depth * 0.3) % w;
        ctx!.globalAlpha = (0.25 + s.depth * 0.6) * (0.65 + 0.35 * Math.sin(tick * 0.03 + s.phase));
        ctx!.beginPath();
        ctx!.arc(
          s.x + lean.x * s.depth * 26,
          s.y + lean.y * s.depth * 26,
          0.5 + s.depth * 1.5,
          0,
          Math.PI * 2,
        );
        ctx!.fill();
      }
      orbit(w * 0.27, h * 0.3, tick * 0.006, 7, color);
      orbit(w * 0.36, h * 0.42, 2.5 - tick * 0.0035, 4.5, other);
      if (on && tick % 140 === 20)
        comets.push({ x: Math.random() * w * 0.8, y: Math.random() * h * 0.4, t: 0 });
      comets = comets.filter((c) => c.t < 1);
      for (const c of comets) {
        c.t += 0.014;
        const x = c.x + c.t * 420;
        const y = c.y + c.t * 190;
        const trail = ctx!.createLinearGradient(x - 110, y - 50, x, y);
        trail.addColorStop(0, "transparent");
        trail.addColorStop(1, color);
        ctx!.globalAlpha = Math.sin(c.t * Math.PI);
        ctx!.strokeStyle = trail;
        ctx!.lineWidth = 2;
        ctx!.beginPath();
        ctx!.moveTo(x - 110, y - 50);
        ctx!.lineTo(x, y);
        ctx!.stroke();
        ctx!.lineWidth = 1;
      }
    }

    const loop = () => {
      draw();
      frame = requestAnimationFrame(loop);
    };
    const move = (e: PointerEvent) => {
      lean.tx = e.clientX / window.innerWidth - 0.5;
      lean.ty = e.clientY / window.innerHeight - 0.5;
    };

    resize();
    if (on) loop();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", move, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", move);
    };
  }, [on]);

  return <canvas ref={ref} aria-hidden className="pointer-events-none absolute inset-0 h-full w-full" />;
}
