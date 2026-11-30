// Pure computations behind the regularization, discriminant, loss and GLM scenes.
// Unit-tested in tests/unit/animation-ml.test.ts.
import { normal, rng } from "./data";

// ---------- penalty geometry in two coefficients ----------
export type Penalty = "l1" | "l2" | "elastic";
export type Vec = [number, number];

/** Radius of the penalty region's boundary in direction θ; on the axes it equals t for all three. */
export function boundaryRadius(penalty: Penalty, t: number, theta: number) {
  const a = Math.abs(Math.cos(theta)) + Math.abs(Math.sin(theta));
  if (penalty === "l2") return t;
  if (penalty === "l1") return t / a;
  // 0.5·|β|₁ + 0.5·‖β‖² ≤ 0.5·t + 0.5·t²
  return -0.5 * a + Math.sqrt(0.25 * a * a + t + t * t);
}

/** Squared-error surface of a two-feature regression, up to a constant. */
export const rss = (b: Vec, ols: Vec, rho: number) => {
  const d0 = b[0] - ols[0];
  const d1 = b[1] - ols[1];
  return d0 * d0 + 2 * rho * d0 * d1 + d1 * d1;
};

/** The allowed coefficients with the smallest squared error. */
export function constrained(penalty: Penalty, t: number, ols: Vec, rho: number): Vec {
  const theta = Math.atan2(ols[1], ols[0]);
  if (Math.hypot(...ols) <= boundaryRadius(penalty, t, theta) + 1e-12) return ols;
  let best: Vec = [0, 0];
  let value = Infinity;
  const steps = 7200;
  for (let i = 0; i < steps; i++) {
    const a = (2 * Math.PI * i) / steps;
    const r = boundaryRadius(penalty, t, a);
    const p: Vec = [r * Math.cos(a), r * Math.sin(a)];
    const v = rss(p, ols, rho);
    if (v < value) [value, best] = [v, p];
  }
  return [Math.abs(best[0]) < 1e-9 ? 0 : best[0], Math.abs(best[1]) < 1e-9 ? 0 : best[1]];
}

// ---------- coordinate descent and coefficient paths ----------
const soft = (z: number, g: number) => Math.sign(z) * Math.max(Math.abs(z) - g, 0);

/**
 * Minimizes (1/2n)‖y − Xβ‖² + α(ρ‖β‖₁ + (1−ρ)/2‖β‖²) for standardized columns.
 * ρ = 1 is the lasso, ρ = 0 ridge.
 */
export function elasticNet(
  columns: number[][],
  y: number[],
  alpha: number,
  l1Ratio: number,
  start?: number[],
) {
  const n = y.length;
  const beta = start ? [...start] : columns.map(() => 0);
  const residual = y.map((v, i) => v - columns.reduce((s, c, j) => s + c[i]! * beta[j]!, 0));
  for (let sweep = 0; sweep < 3000; sweep++) {
    let change = 0;
    columns.forEach((col, j) => {
      const old = beta[j]!;
      let z = 0;
      for (let i = 0; i < n; i++) z += col[i]! * (residual[i]! + col[i]! * old);
      const next = soft(z / n, alpha * l1Ratio) / (1 + alpha * (1 - l1Ratio));
      if (next !== old) {
        for (let i = 0; i < n; i++) residual[i]! -= col[i]! * (next - old);
        beta[j] = next;
        change = Math.max(change, Math.abs(next - old));
      }
    });
    if (change < 1e-7) break;
  }
  return beta;
}

const standardize = (v: number[]) => {
  const m = v.reduce((s, x) => s + x, 0) / v.length;
  const sd = Math.sqrt(v.reduce((s, x) => s + (x - m) ** 2, 0) / v.length) || 1;
  return v.map((x) => (x - m) / sd);
};

export const PATH_FEATURES = ["A (strong)", "A′ (near copy of A)", "B (negative)", "C (weak)", "D (noise)"];

/** Sixty rows: A and A′ nearly identical, B negative, C weak, D unrelated to the target. */
export function pathData(seed = 12) {
  const r = rng(seed);
  const n = 60;
  const a = Array.from({ length: n }, () => normal(r));
  const twin = a.map((v) => v + 0.22 * normal(r));
  const b = Array.from({ length: n }, () => normal(r));
  const c = Array.from({ length: n }, () => normal(r));
  const d = Array.from({ length: n }, () => normal(r));
  const raw = a.map((v, i) => 1.5 * v - 0.9 * b[i]! + 0.3 * c[i]! + 0.6 * normal(r));
  const mean = raw.reduce((s, v) => s + v, 0) / n;
  return { columns: [a, twin, b, c, d].map(standardize), y: raw.map((v) => v - mean) };
}

/** Coefficients on a log-spaced grid from the strongest penalty to the weakest. */
export function coefficientPath(l1Ratio: number, steps = 50) {
  const { columns, y } = pathData();
  const hi = l1Ratio === 0 ? 2 : 0.4; // log10 of the strongest penalty
  const lo = -3;
  let beta: number[] | undefined;
  return Array.from({ length: steps }, (_, i) => {
    const log = hi - ((hi - lo) * i) / (steps - 1);
    beta = elasticNet(columns, y, 10 ** log, l1Ratio, beta);
    return { log, beta };
  });
}

// ---------- discriminant analysis in two dimensions ----------
export type Cov = [number, number, number]; // xx, xy, yy
export interface GaussClass {
  mean: Vec;
  cov: Cov;
  prior: number;
}

/** Samples around `mean` with standard deviations (major, minor) rotated by `angle`. */
export function gaussian2d(n: number, mean: Vec, major: number, minor: number, angle: number, seed: number) {
  const r = rng(seed);
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  return Array.from({ length: n }, () => {
    const u = major * normal(r);
    const v = minor * normal(r);
    return { x: mean[0] + c * u - s * v, y: mean[1] + s * u + c * v };
  });
}

export function estimate(points: { x: number; y: number }[], prior: number): GaussClass {
  const n = points.length;
  const mx = points.reduce((s, p) => s + p.x, 0) / n;
  const my = points.reduce((s, p) => s + p.y, 0) / n;
  const sum = (f: (p: { x: number; y: number }) => number) => points.reduce((s, p) => s + f(p), 0) / (n - 1);
  return {
    mean: [mx, my],
    cov: [sum((p) => (p.x - mx) ** 2), sum((p) => (p.x - mx) * (p.y - my)), sum((p) => (p.y - my) ** 2)],
    prior,
  };
}

/** Both classes get the weighted average covariance: the LDA assumption. */
export function pooled(a: GaussClass, b: GaussClass): [GaussClass, GaussClass] {
  const cov = a.cov.map((v, i) => a.prior * v + b.prior * b.cov[i]!) as Cov;
  return [
    { ...a, cov },
    { ...b, cov },
  ];
}

export function discriminant(c: GaussClass, x: number, y: number) {
  const [xx, xy, yy] = c.cov;
  const det = Math.max(xx * yy - xy * xy, 1e-12);
  const dx = x - c.mean[0];
  const dy = y - c.mean[1];
  const mahalanobis = (yy * dx * dx - 2 * xy * dx * dy + xx * dy * dy) / det;
  return -0.5 * Math.log(det) - 0.5 * mahalanobis + Math.log(c.prior);
}

/** P(second class) at a point. */
export const posterior = (a: GaussClass, b: GaussClass, x: number, y: number) =>
  1 / (1 + Math.exp(discriminant(a, x, y) - discriminant(b, x, y)));

/** Axes and rotation of the k-standard-deviation ellipse of a covariance matrix. */
export function ellipse([xx, xy, yy]: Cov, k = 2) {
  const mid = (xx + yy) / 2;
  const spread = Math.hypot((xx - yy) / 2, xy);
  return {
    major: k * Math.sqrt(mid + spread),
    minor: k * Math.sqrt(Math.max(mid - spread, 0)),
    angle: 0.5 * Math.atan2(2 * xy, xx - yy),
  };
}

// ---------- losses ----------
export const squaredLoss = (r: number) => r * r;
export const absoluteLoss = (r: number) => Math.abs(r);
export const huberLoss = (r: number, delta: number) =>
  Math.abs(r) <= delta ? 0.5 * r * r : delta * (Math.abs(r) - 0.5 * delta);
export const pinballLoss = (r: number, tau: number) => Math.max(tau * r, (tau - 1) * r);
export const logLoss = (z: number) => Math.log1p(Math.exp(-z));
export const hingeLoss = (z: number) => Math.max(0, 1 - z);
export const focalLoss = (z: number, gamma: number) => {
  const p = 1 / (1 + Math.exp(-z));
  return (1 - p) ** gamma * logLoss(z);
};

/** The constant prediction with the smallest total loss, searched on a fine grid. */
export function bestConstant(data: number[], loss: (residual: number) => number, lo = 0, hi = 20) {
  let best = lo;
  let value = Infinity;
  for (let i = 0; i <= 2000; i++) {
    const c = lo + ((hi - lo) * i) / 2000;
    const v = data.reduce((s, y) => s + loss(y - c), 0);
    if (v < value - 1e-9) [value, best] = [v, c];
  }
  return best;
}

// ---------- GLM families ----------
export type Family = "gaussian" | "bernoulli" | "poisson" | "gamma";
export const inverseLink: Record<Family, (eta: number) => number> = {
  gaussian: (e) => e,
  bernoulli: (e) => 1 / (1 + Math.exp(-e)),
  poisson: Math.exp,
  gamma: Math.exp,
};
/** Standard deviation of the outcome at mean mu (Gaussian σ = 0.5, Gamma shape 4). */
export const outcomeSd: Record<Family, (mu: number) => number> = {
  gaussian: () => 0.5,
  bernoulli: (m) => Math.sqrt(m * (1 - m)),
  poisson: Math.sqrt,
  gamma: (m) => m / 2,
};

export function sampleOutcome(family: Family, mu: number, r: () => number) {
  if (family === "gaussian") return mu + 0.5 * normal(r);
  if (family === "bernoulli") return r() < mu ? 1 : 0;
  if (family === "gamma") {
    let s = 0;
    for (let i = 0; i < 4; i++) s -= Math.log(Math.max(r(), 1e-12));
    return (s * mu) / 4;
  }
  // Poisson by inversion; the scene keeps mu small
  let k = 0;
  let p = Math.exp(-mu);
  let cum = p;
  const u = r();
  while (u > cum && k < 200) {
    k++;
    p *= mu / k;
    cum += p;
  }
  return k;
}
