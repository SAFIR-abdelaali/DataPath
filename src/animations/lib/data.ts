// Seeded data generators for scenes. Deterministic so scenes look the same on every visit
// and in tests; "resample" buttons just change the seed.

export type Pt = { x: number; y: number };
export type LPt = Pt & { label: 0 | 1 };

/** mulberry32: tiny, fast, good-enough PRNG. */
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Standard normal via Box-Muller. */
export function normal(r: () => number) {
  const u = Math.max(r(), 1e-12);
  const v = r();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

/** Two Gaussian blobs in [0,1]², labels 0/1. */
export function blobs(
  n: number,
  seed: number,
  spread = 0.11,
  c0: Pt = { x: 0.32, y: 0.36 },
  c1: Pt = { x: 0.68, y: 0.64 },
): LPt[] {
  const r = rng(seed);
  return Array.from({ length: n }, (_, i) => {
    const label = (i % 2) as 0 | 1;
    const c = label ? c1 : c0;
    return { x: clamp01(c.x + spread * normal(r)), y: clamp01(c.y + spread * normal(r)), label };
  });
}

/** Two interleaving half-moons in [0,1]². */
export function moons(n: number, seed: number, noise = 0.06): LPt[] {
  const r = rng(seed);
  return Array.from({ length: n }, (_, i) => {
    const label = (i % 2) as 0 | 1;
    const t = Math.PI * r();
    const x = label ? 1 - Math.cos(t) : Math.cos(t);
    const y = label ? 0.5 - Math.sin(t) : Math.sin(t);
    return {
      x: clamp01((x + 1) / 3 + noise * normal(r)),
      y: clamp01((y + 0.75) / 2 + noise * normal(r)),
      label,
    };
  });
}

/** Inner disk vs outer ring, centered in [0,1]². */
export function rings(n: number, seed: number, noise = 0.03): LPt[] {
  const r = rng(seed);
  return Array.from({ length: n }, (_, i) => {
    const label = (i % 2) as 0 | 1;
    const radius = label ? 0.36 + noise * normal(r) : 0.14 * Math.sqrt(r());
    const a = 2 * Math.PI * r();
    return { x: 0.5 + radius * Math.cos(a), y: 0.5 + radius * Math.sin(a), label };
  });
}

/** y = slope·x + intercept + noise, x uniform in [lo, hi]. */
export function linearData(
  n: number,
  seed: number,
  slope = 0.7,
  intercept = 0.15,
  noise = 0.08,
  lo = 0.05,
  hi = 0.95,
): Pt[] {
  const r = rng(seed);
  return Array.from({ length: n }, () => {
    const x = lo + (hi - lo) * r();
    return { x, y: intercept + slope * x + noise * normal(r) };
  });
}

/** Linearly separable-ish data along the diagonal y = x. */
export function diagonal(n: number, seed: number, noise = 0.08): LPt[] {
  const r = rng(seed);
  return Array.from({ length: n }, () => {
    const x = r();
    const y = r();
    const label = (y - x + noise * normal(r) > 0 ? 1 : 0) as 0 | 1;
    return { x, y, label };
  });
}

export const clamp01 = (v: number) => Math.min(0.99, Math.max(0.01, v));
