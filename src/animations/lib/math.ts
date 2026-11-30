// Pure computations behind the math-foundation scenes (linear algebra, calculus, optimization,
// information theory). Unit-tested in tests/unit/animation-math.test.ts against the lessons.

export type V2 = [number, number];
/** Row-major 2×2 matrix [[a, b], [c, d]]. */
export type Mat2 = [number, number, number, number];

// ---------- vectors and matrices ----------
export const dot2 = (u: V2, v: V2) => u[0] * v[0] + u[1] * v[1];
export const norm2 = (u: V2) => Math.hypot(u[0], u[1]);
export const apply = ([a, b, c, d]: Mat2, [x, y]: V2): V2 => [a * x + b * y, c * x + d * y];
export const det = ([a, b, c, d]: Mat2) => a * d - b * c;
export const multiply = ([a, b, c, d]: Mat2, [e, f, g, h]: Mat2): Mat2 => [
  a * e + b * g,
  a * f + b * h,
  c * e + d * g,
  c * f + d * h,
];
/** Cosine of the angle between u and v; null when either is the zero vector. */
export function cosine(u: V2, v: V2) {
  const n = norm2(u) * norm2(v);
  return n < 1e-12 ? null : Math.max(-1, Math.min(1, dot2(u, v) / n));
}
/** Projection of u onto the line through v; the zero vector when v is zero. */
export function project(u: V2, v: V2): V2 {
  const vv = dot2(v, v);
  if (vv < 1e-12) return [0, 0];
  const k = dot2(u, v) / vv;
  return [k * v[0], k * v[1]];
}
const unit = (v: V2): V2 => {
  const n = norm2(v) || 1;
  return [v[0] / n, v[1] / n];
};

/** Real eigenpairs of a 2×2 matrix. Empty for complex eigenvalues; one entry for a defective one. */
export function eigen2(m: Mat2): { value: number; vector: V2 }[] {
  const [a, b, c, d] = m;
  const half = (a + d) / 2;
  const disc = half * half - det(m);
  if (disc < -1e-9) return [];
  const root = Math.sqrt(Math.max(0, disc));
  const vectorFor = (l: number): V2 | null => {
    if (Math.abs(b) > 1e-9) return unit([b, l - a]);
    if (Math.abs(c) > 1e-9) return unit([l - d, c]);
    return null;
  };
  const values = root < 1e-7 ? [half] : [half + root, half - root];
  if (Math.abs(b) < 1e-9 && Math.abs(c) < 1e-9)
    // diagonal: the axes are eigen-directions (every direction when a = d)
    return [
      { value: a, vector: [1, 0] },
      { value: d, vector: [0, 1] },
    ];
  return values.flatMap((value) => {
    const vector = vectorFor(value);
    return vector ? [{ value, vector }] : [];
  });
}

/** Singular value decomposition A = U Σ Vᵀ with σ1 ≥ σ2 ≥ 0 and orthonormal u, v. */
export function svd2(m: Mat2) {
  const [a, b, c, d] = m;
  // AᵀA is symmetric: its leading eigenvector has angle θ
  const p = a * a + c * c;
  const q = a * b + c * d;
  const r = b * b + d * d;
  const theta = 0.5 * Math.atan2(2 * q, p - r);
  const v1: V2 = [Math.cos(theta), Math.sin(theta)];
  const v2: V2 = [-Math.sin(theta), Math.cos(theta)];
  const a1 = apply(m, v1);
  const a2 = apply(m, v2);
  const s1 = norm2(a1);
  const s2 = norm2(a2);
  const u1: V2 = s1 > 1e-9 ? unit(a1) : [1, 0];
  const u2: V2 = s2 > 1e-9 ? unit(a2) : [-u1[1], u1[0]];
  return { s: [s1, s2] as V2, u: [u1, u2] as [V2, V2], v: [v1, v2] as [V2, V2] };
}

/** σ1 u1 v1ᵀ: the closest rank-one matrix. */
export function rankOne(m: Mat2): Mat2 {
  const { s, u, v } = svd2(m);
  const [u1] = u;
  const [v1] = v;
  return [s[0] * u1[0] * v1[0], s[0] * u1[0] * v1[1], s[0] * u1[1] * v1[0], s[0] * u1[1] * v1[1]];
}

// ---------- calculus ----------
export type CurveId = "square" | "sine" | "cubic" | "abs";
export const CURVES: Record<CurveId, { f: (x: number) => number; slope: (x: number) => number | null }> = {
  square: { f: (x) => x * x, slope: (x) => 2 * x },
  sine: { f: (x) => 3 * Math.sin(x), slope: (x) => 3 * Math.cos(x) },
  cubic: { f: (x) => (x * x * x) / 3 - x, slope: (x) => x * x - 1 },
  abs: { f: Math.abs, slope: (x) => (Math.abs(x) < 1e-9 ? null : Math.sign(x)) },
};
export const secantSlope = (f: (x: number) => number, x: number, h: number) => (f(x + h) - f(x)) / h;

export type FieldId = "bowl" | "stretched" | "saddle";
export const FIELDS: Record<
  FieldId,
  { f: (x: number, y: number) => number; grad: (x: number, y: number) => V2 }
> = {
  bowl: { f: (x, y) => x * x + y * y, grad: (x, y) => [2 * x, 2 * y] },
  stretched: { f: (x, y) => x * x + 3 * y * y, grad: (x, y) => [2 * x, 6 * y] },
  saddle: { f: (x, y) => x * x - y * y, grad: (x, y) => [2 * x, -2 * y] },
};
/** Slope of f when moving in the unit direction at `angle` radians. */
export const directionalSlope = (grad: V2, angle: number) => dot2(grad, [Math.cos(angle), Math.sin(angle)]);

// ---------- optimization ----------
/**
 * Gradient descent on f(x, y) = ½(x² + κy²). Stops when the loss reaches `target`
 * or grows past `limit`.
 */
export function quadraticDescent(
  kappa: number,
  rate: number,
  { start = [10, 1] as V2, maxSteps = 400, target = 1e-3, limit = 1e6 } = {},
) {
  const loss = ([x, y]: V2) => 0.5 * (x * x + kappa * y * y);
  const path: V2[] = [start];
  const losses = [loss(start)];
  let status: "running" | "converged" | "diverged" = "running";
  let [x, y] = start;
  for (let i = 0; i < maxSteps; i++) {
    x -= rate * x;
    y -= rate * kappa * y;
    const l = loss([x, y]);
    path.push([x, y]);
    losses.push(l);
    if (l < target) {
      status = "converged";
      break;
    }
    if (!Number.isFinite(l) || l > limit) {
      status = "diverged";
      break;
    }
  }
  return { path, losses, status };
}
export const stabilityLimit = (kappa: number) => 2 / Math.max(1, kappa);
export const bestRate = (kappa: number) => 2 / (1 + kappa);

// ---------- information theory ----------
export function normalize(weights: number[]) {
  const total = weights.reduce((a, b) => a + b, 0);
  return total > 0 ? weights.map((w) => w / total) : weights.map(() => 1 / weights.length);
}
export const surprise = (p: number) => (p > 0 ? -Math.log2(p) : Infinity);
export const entropyBits = (p: number[]) => p.reduce((s, x) => (x > 0 ? s - x * Math.log2(x) : s), 0);
/** D(p‖q) in bits; Infinity when q rules out something p allows. */
export const klBits = (p: number[], q: number[]) =>
  p.reduce((s, x, i) => (x > 0 ? s + x * Math.log2(x / q[i]!) : s), 0);
export const crossEntropyBits = (p: number[], q: number[]) => entropyBits(p) + klBits(p, q);

/** A bell shape discretized over bins 0..n−1; never exactly zero, so KL stays finite. */
export const binnedBell = (n: number, center: number, width: number, floor = 1e-4) =>
  normalize(Array.from({ length: n }, (_, i) => Math.exp(-0.5 * ((i - center) / width) ** 2) + floor));

// ---------- probability ----------
export type Draw = "R" | "B";
/** The four paths of two draws from a bag, with their probabilities. */
export function twoDraws(red: number, blue: number, replace: boolean) {
  const total = red + blue;
  const first = (c: Draw) => (c === "R" ? red : blue) / total;
  const second = (a: Draw, b: Draw) => {
    if (replace) return first(b);
    const left = (b === "R" ? red : blue) - (a === b ? 1 : 0);
    return total > 1 ? Math.max(0, left) / (total - 1) : 0;
  };
  return (["R", "B"] as const).flatMap((a) =>
    (["R", "B"] as const).map((b) => ({ a, b, p1: first(a), p2: second(a, b), p: first(a) * second(a, b) })),
  );
}

/** Counts of 100 equally likely cells for two events. All inputs are whole percentages. */
export function vennCells(a: number, b: number, both: number) {
  const overlap = Math.min(Math.max(both, a + b - 100, 0), a, b);
  return {
    both: overlap,
    onlyA: a - overlap,
    onlyB: b - overlap,
    neither: 100 - a - b + overlap,
    union: a + b - overlap,
    aGivenB: b > 0 ? overlap / b : null,
    independent: Math.abs(overlap - (a * b) / 100) < 0.5,
  };
}
