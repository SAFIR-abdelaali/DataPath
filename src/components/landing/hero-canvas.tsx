"use client";
import { useEffect, useRef } from "react";
import { rng, normal } from "@/animations/lib/data";
import {
  H,
  MODEL,
  PLOT,
  SOURCES,
  TRANSFORM,
  W,
  deflect,
  inPlot,
  pathAt,
  toData,
  toPx,
  truth,
  weightedFit,
  type XY,
} from "./hero-model";

const MAX_POINTS = 80;
const OUTLIER_WEIGHT = 14;

type Particle = { source: XY; target: XY; data: XY; u: number; speed: number };

function palette() {
  const s = getComputedStyle(document.documentElement);
  const v = (n: string) => s.getPropertyValue(n).trim();
  return {
    de: v("--track-de"),
    ds: v("--track-ds"),
    accent: v("--accent"),
    surface: v("--surface-2"),
    axis: v("--line-axis"),
    muted: v("--ink-muted"),
    ink: v("--ink-primary"),
    font: getComputedStyle(document.body).fontFamily,
  };
}

/**
 * Live hero: particles travel the pipeline and land in a scatter plot whose least-squares line
 * updates continuously. Moving the cursor into the plot adds a heavy point that drags the line;
 * moving it over the pipeline pushes records aside. Pauses off-screen and in hidden tabs.
 */
export default function HeroCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const random = rng(7);
    let colors = palette();
    const sample = (): XY => {
      const x = 0.04 + random() * 0.92;
      return { x, y: Math.min(0.97, Math.max(0.03, truth(x) + normal(random) * 0.085)) };
    };
    const points: XY[] = Array.from({ length: 14 }, sample);
    const particles: Particle[] = [];
    let line = weightedFit(points);
    let cursor: XY | null = null;
    let spawnIn = 0;
    let frame = 0;
    let last = 0;
    let visible = true;
    let cssWidth = W;

    const resize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const { width } = canvas.getBoundingClientRect();
      cssWidth = width;
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(((width * H) / W) * dpr));
      ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
      draw();
    };

    const spawn = () => {
      const s = SOURCES[Math.floor(random() * SOURCES.length)]!;
      const data = sample();
      particles.push({ source: s, target: toPx(data), data, u: 0, speed: 0.22 + random() * 0.08 });
    };

    function step(dt: number) {
      spawnIn -= dt;
      if (spawnIn <= 0) {
        spawn();
        spawnIn = 0.16;
      }
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i]!;
        p.u += p.speed * dt;
        if (p.u >= 1) {
          points.push(p.data);
          if (points.length > MAX_POINTS) points.shift();
          particles.splice(i, 1);
        }
      }
      const outlier = cursor && inPlot(cursor) ? [{ ...toData(cursor), w: OUTLIER_WEIGHT }] : [];
      const target = weightedFit([...points, ...outlier]);
      const k = Math.min(1, dt * 6); // ease the displayed line toward the fit
      line = {
        slope: line.slope + (target.slope - line.slope) * k,
        intercept: line.intercept + (target.intercept - line.intercept) * k,
      };
    }

    function draw() {
      if (!ctx) return;
      ctx.clearRect(0, 0, W, H);
      // pipes
      ctx.strokeStyle = colors.de;
      ctx.globalAlpha = 0.35;
      ctx.lineWidth = 1.5;
      for (const s of SOURCES) {
        const mid = (s.x + TRANSFORM.x) / 2;
        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.bezierCurveTo(mid, s.y, mid, TRANSFORM.y, TRANSFORM.x, TRANSFORM.y);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(TRANSFORM.x, TRANSFORM.y);
      ctx.lineTo(PLOT.x0, MODEL.y);
      ctx.stroke();
      ctx.globalAlpha = 1;
      // axes
      ctx.strokeStyle = colors.axis;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(PLOT.x0, PLOT.y0);
      ctx.lineTo(PLOT.x0, PLOT.y1);
      ctx.lineTo(PLOT.x1, PLOT.y1);
      ctx.stroke();
      // landed points
      points.forEach((d, i) => {
        const p = toPx(d);
        ctx.globalAlpha = 0.35 + 0.65 * ((i + 1) / points.length);
        ctx.fillStyle = colors.ds;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 3.5, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;
      // fitted line, clipped to the plot
      ctx.save();
      ctx.beginPath();
      ctx.rect(PLOT.x0, PLOT.y0, PLOT.x1 - PLOT.x0, PLOT.y1 - PLOT.y0);
      ctx.clip();
      const a = toPx({ x: 0, y: line.intercept });
      const b = toPx({ x: 1, y: line.intercept + line.slope });
      ctx.strokeStyle = colors.accent;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
      ctx.restore();
      // travelling records: square-ish in the pipeline, round once modelled
      for (const p of particles) {
        const raw = pathAt(p.source, p.target, p.u);
        const at = p.u < 0.56 ? deflect(raw, cursor) : raw;
        ctx.fillStyle = p.u < 0.56 ? colors.de : colors.ds;
        ctx.beginPath();
        if (p.u < 0.34) ctx.rect(at.x - 3, at.y - 3, 6, 6);
        else ctx.arc(at.x, at.y, 3, 0, Math.PI * 2);
        ctx.fill();
      }
      // stage nodes
      // labels keep about 10 CSS pixels however narrow the canvas is
      const labelSize = Math.max(11, Math.min(20, (10 * W) / Math.max(1, cssWidth)));
      ctx.font = `${labelSize}px ${colors.font}`;
      ctx.textAlign = "center";
      for (const n of [...SOURCES, TRANSFORM, MODEL]) {
        ctx.fillStyle = colors.surface;
        ctx.strokeStyle = colors.de;
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.roundRect(n.x - 13, n.y - 13, 26, 26, 7);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = colors.muted;
        ctx.fillText(n.label, n.x, n.y + 18 + labelSize);
      }
      // the visitor's point
      if (cursor && inPlot(cursor)) {
        ctx.strokeStyle = colors.ink;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(cursor.x, cursor.y, 8, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = colors.ink;
        ctx.textAlign = cursor.x > (PLOT.x0 + PLOT.x1) / 2 ? "right" : "left";
        ctx.fillText("your outlier", cursor.x + (ctx.textAlign === "right" ? -12 : 12), cursor.y - 10);
      }
    }

    const loop = (now: number) => {
      const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016);
      last = now;
      step(dt);
      draw();
      frame = requestAnimationFrame(loop);
    };
    const play = () => {
      cancelAnimationFrame(frame);
      last = 0;
      if (visible && !document.hidden) frame = requestAnimationFrame(loop);
    };

    const io = new IntersectionObserver((entries) => {
      visible = entries.some((e) => e.isIntersecting);
      play();
    });
    io.observe(canvas);
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const recolor = () => {
      colors = palette();
      draw();
    };
    const mo = new MutationObserver(recolor);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    const scheme = window.matchMedia("(prefers-color-scheme: light)");
    scheme.addEventListener("change", recolor);

    const move = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      cursor = { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H };
    };
    const leave = () => (cursor = null);
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerdown", move);
    canvas.addEventListener("pointerleave", leave);
    document.addEventListener("visibilitychange", play);

    // a head start, so the first frame already shows records in flight
    for (let i = 0; i < 90; i++) step(0.05);
    resize();
    play();

    return () => {
      cancelAnimationFrame(frame);
      io.disconnect();
      ro.disconnect();
      mo.disconnect();
      scheme.removeEventListener("change", recolor);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerdown", move);
      canvas.removeEventListener("pointerleave", leave);
      document.removeEventListener("visibilitychange", play);
    };
  }, []);

  return (
    <canvas
      ref={ref}
      className="block h-full w-full cursor-crosshair touch-pan-y"
      role="img"
      aria-label="Animation: records flow from three sources through a pipeline into a scatter plot, where a fitted line updates as they arrive. Pointing inside the plot adds an outlier that pulls the line."
    />
  );
}
