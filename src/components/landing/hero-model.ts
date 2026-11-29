// Pure parts of the landing hero: layout, particle paths and the weighted least-squares fit.
// Coordinates are in a fixed 640 × 420 logical space; the canvas scales them.
export const W = 640;
export const H = 420;

export const SOURCES = [
  { x: 54, y: 100, label: "events" },
  { x: 54, y: 210, label: "tables" },
  { x: 54, y: 320, label: "files" },
] as const;
export const TRANSFORM = { x: 178, y: 210, label: "transform" } as const;
export const MODEL = { x: 292, y: 210, label: "model" } as const;
/** Scatter plot box. Data coordinates are [0,1]² with y up. */
export const PLOT = { x0: 372, x1: 618, y0: 62, y1: 358 } as const;

export type XY = { x: number; y: number };

export const toPx = (p: XY): XY => ({
  x: PLOT.x0 + p.x * (PLOT.x1 - PLOT.x0),
  y: PLOT.y1 - p.y * (PLOT.y1 - PLOT.y0),
});
export const toData = (p: XY): XY => ({
  x: (p.x - PLOT.x0) / (PLOT.x1 - PLOT.x0),
  y: (PLOT.y1 - p.y) / (PLOT.y1 - PLOT.y0),
});
export const inPlot = (p: XY) => p.x >= PLOT.x0 && p.x <= PLOT.x1 && p.y >= PLOT.y0 && p.y <= PLOT.y1;

/** The relationship the stream is drawn from. */
export const truth = (x: number) => 0.18 + 0.62 * x;

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => t * t * (3 - 2 * t);
const horizontal = (a: XY, b: XY, t: number): XY => ({
  x: lerp(a.x, b.x, t),
  y: lerp(a.y, b.y, smooth(t)),
});

/** Position along source → transform → model → scatter point, for progress u in [0, 1]. */
export function pathAt(source: XY, target: XY, u: number): XY {
  if (u < 0.34) return horizontal(source, TRANSFORM, u / 0.34);
  if (u < 0.56) return horizontal(TRANSFORM, MODEL, (u - 0.34) / 0.22);
  return horizontal(MODEL, target, (u - 0.56) / 0.44);
}

/** Weighted least squares; returns a flat line through the mean when x has no spread. */
export function weightedFit(points: (XY & { w?: number })[]) {
  let sw = 0,
    sx = 0,
    sy = 0;
  for (const p of points) {
    const w = p.w ?? 1;
    sw += w;
    sx += w * p.x;
    sy += w * p.y;
  }
  if (!sw) return { slope: 0, intercept: 0.5 };
  const mx = sx / sw;
  const my = sy / sw;
  let sxy = 0,
    sxx = 0;
  for (const p of points) {
    const w = p.w ?? 1;
    sxy += w * (p.x - mx) * (p.y - my);
    sxx += w * (p.x - mx) ** 2;
  }
  const slope = sxx < 1e-9 ? 0 : sxy / sxx;
  return { slope, intercept: my - slope * mx };
}

/** Pushes a pipeline particle away from the cursor, fading out with distance. */
export function deflect(p: XY, cursor: XY | null, radius = 56, strength = 26): XY {
  if (!cursor) return p;
  const dx = p.x - cursor.x;
  const dy = p.y - cursor.y;
  const d = Math.hypot(dx, dy);
  if (d >= radius || d === 0) return p;
  const k = ((1 - d / radius) * strength) / d;
  return { x: p.x + dx * k, y: p.y + dy * k };
}
