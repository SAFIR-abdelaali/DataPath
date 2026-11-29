// Pure simulations behind the systems and optimization scenes. Unit-tested in
// tests/unit/animation-sim.test.ts so that what an animation shows is what the concept says.
import { normal, rng } from "./data";

// ---------- pipeline: one bottleneck stage with a queue and a dead-letter side exit ----------
export interface PipelineState {
  time: number;
  queue: number;
  served: number;
  deadLettered: number;
}
export interface PipelineParams {
  arrivalRate: number; // records per second
  capacity: number; // transform capacity, records per second
  badShare: number; // share of records that fail validation
}
export const emptyPipeline: PipelineState = { time: 0, queue: 0, served: 0, deadLettered: 0 };

export function stepPipeline(s: PipelineState, p: PipelineParams, dt: number): PipelineState {
  const waiting = s.queue + p.arrivalRate * dt;
  const taken = Math.min(waiting, p.capacity * dt);
  const bad = taken * p.badShare;
  return {
    time: s.time + dt,
    queue: waiting - taken,
    served: s.served + taken - bad,
    deadLettered: s.deadLettered + bad,
  };
}
/** Records per second leaving the transform stage right now. */
export const throughput = (s: PipelineState, p: PipelineParams) =>
  s.queue > 1e-6 ? p.capacity : Math.min(p.arrivalRate, p.capacity);

// ---------- shuffle: hash partitioning with skew and map-side combine ----------
export const SHUFFLE_KEYS = ["A", "B", "C", "D", "E", "F", "G", "H"] as const;
export type ShuffleRecord = { key: string; from: number; to: number; count: number };

/** Deterministic key → partition assignment (stands in for hash(key) mod n). */
export const partitionOf = (key: string, partitions: number) => (key.charCodeAt(0) - 65) % partitions;

export function shuffle({
  inputs = 3,
  perInput = 20,
  partitions,
  hotShare,
  combine,
  seed = 5,
}: {
  inputs?: number;
  perInput?: number;
  partitions: number;
  hotShare: number;
  combine: boolean;
  seed?: number;
}) {
  const r = rng(seed);
  const raw: string[][] = Array.from({ length: inputs }, () => {
    const hot = Math.round(perInput * hotShare);
    const keys = Array.from({ length: perInput }, (_, i) =>
      i < hot ? "A" : SHUFFLE_KEYS[1 + Math.floor(r() * (SHUFFLE_KEYS.length - 1))]!,
    );
    return keys.sort(() => r() - 0.5);
  });
  const sent: ShuffleRecord[] = raw.flatMap((keys, from) => {
    if (!combine) return keys.map((key) => ({ key, from, to: partitionOf(key, partitions), count: 1 }));
    // map-side combine: one pre-aggregated record per distinct key per input partition
    const totals = new Map<string, number>();
    keys.forEach((k) => totals.set(k, (totals.get(k) ?? 0) + 1));
    return [...totals].map(([key, count]) => ({ key, from, to: partitionOf(key, partitions), count }));
  });
  const received = Array.from({ length: partitions }, (_, p) => sent.filter((s) => s.to === p).length);
  const mean = sent.length / partitions;
  return { inputs: raw, sent, received, skew: mean ? Math.max(...received) / mean : 0 };
}

// ---------- joins ----------
export type JoinType = "inner" | "left" | "right" | "full" | "semi" | "anti" | "cross";
export type Row = { key: number | null; label: string };
export type Joined = { l: number | null; r: number | null };

/** Row index pairs produced by a join. NULL keys never match. */
export function joinRows(left: Row[], right: Row[], type: JoinType): Joined[] {
  const matches = (i: number) =>
    right.flatMap((r, j) => (left[i]!.key !== null && r.key === left[i]!.key ? [j] : []));
  if (type === "cross") return left.flatMap((_, l) => right.map((_, r) => ({ l, r })));
  if (type === "semi") return left.flatMap((_, l) => (matches(l).length ? [{ l, r: null }] : []));
  if (type === "anti") return left.flatMap((_, l) => (matches(l).length ? [] : [{ l, r: null }]));
  const inner = left.flatMap((_, l) => matches(l).map((r) => ({ l, r }) as Joined));
  const unmatchedLeft = left.flatMap((_, l) => (matches(l).length ? [] : [{ l, r: null }]));
  const matchedRight = new Set(inner.map((m) => m.r));
  const unmatchedRight = right.flatMap((_, r) => (matchedRight.has(r) ? [] : [{ l: null, r }]));
  if (type === "inner") return inner;
  if (type === "left") return [...inner, ...unmatchedLeft];
  if (type === "right") return [...inner, ...unmatchedRight];
  return [...inner, ...unmatchedLeft, ...unmatchedRight];
}

// ---------- gradient descent ----------
export type SurfaceId = "bowl" | "ravine" | "valleys";
export const SURFACES: Record<
  SurfaceId,
  { f: (x: number, y: number) => number; grad: (x: number, y: number) => [number, number] }
> = {
  bowl: { f: (x, y) => x * x + y * y, grad: (x, y) => [2 * x, 2 * y] },
  ravine: { f: (x, y) => 0.1 * x * x + 2 * y * y, grad: (x, y) => [0.2 * x, 4 * y] },
  valleys: {
    f: (x, y) => (x * x - 1) ** 2 + 0.3 * x + y * y,
    grad: (x, y) => [4 * x * (x * x - 1) + 0.3, 2 * y],
  },
};

/** Full path of (momentum) gradient descent; stops early on convergence or divergence. */
export function descend(
  surface: SurfaceId,
  start: [number, number],
  lr: number,
  momentum: number,
  maxSteps = 80,
) {
  const { grad } = SURFACES[surface];
  const path: [number, number][] = [start];
  let [x, y] = start;
  let vx = 0;
  let vy = 0;
  let status: "running" | "converged" | "diverged" = "running";
  for (let i = 0; i < maxSteps; i++) {
    const [gx, gy] = grad(x, y);
    if (Math.hypot(gx, gy) < 1e-3 && Math.hypot(vx, vy) < 1e-3) {
      status = "converged";
      break;
    }
    vx = momentum * vx - lr * gx;
    vy = momentum * vy - lr * gy;
    x += vx;
    y += vy;
    if (!Number.isFinite(x + y) || Math.abs(x) > 8 || Math.abs(y) > 8) {
      status = "diverged";
      break;
    }
    path.push([x, y]);
  }
  return { path, status };
}

// ---------- bias and variance of polynomial regression ----------
export const trueCurve = (x: number) => 0.45 + 0.3 * Math.sin(2.4 * Math.PI * x + 0.3) + 0.15 * x;

/** Chebyshev features on [0,1] mapped to [-1,1]: numerically stable up to high degree. */
function features(x: number, degree: number) {
  const t = 2 * x - 1;
  const out = [1, t];
  for (let d = 2; d <= degree; d++) out.push(2 * t * out[d - 1]! - out[d - 2]!);
  return out.slice(0, degree + 1);
}

/** Least squares by Gaussian elimination on the normal equations (tiny ridge for stability). */
export function polyFit(xs: number[], ys: number[], degree: number) {
  const k = degree + 1;
  const A = Array.from({ length: k }, () => new Array<number>(k + 1).fill(0));
  xs.forEach((x, n) => {
    const f = features(x, degree);
    for (let i = 0; i < k; i++) {
      for (let j = 0; j < k; j++) A[i]![j]! += f[i]! * f[j]!;
      A[i]![k]! += f[i]! * ys[n]!;
    }
  });
  for (let i = 0; i < k; i++) A[i]![i]! += 1e-8;
  for (let c = 0; c < k; c++) {
    let p = c;
    for (let r = c + 1; r < k; r++) if (Math.abs(A[r]![c]!) > Math.abs(A[p]![c]!)) p = r;
    [A[c], A[p]] = [A[p]!, A[c]!];
    for (let r = 0; r < k; r++) {
      if (r === c) continue;
      const m = A[r]![c]! / A[c]![c]!;
      for (let j = c; j <= k; j++) A[r]![j]! -= m * A[c]![j]!;
    }
  }
  const w = A.map((row, i) => row[k]! / row[i]!);
  return (x: number) => features(x, degree).reduce((s, v, i) => s + v * w[i]!, 0);
}

/** One training sample: x is stratified (one point per slice) so fits never extrapolate far. */
export function sampleCurve(n: number, noise: number, seed: number) {
  const r = rng(seed);
  const xs = Array.from({ length: n }, (_, i) => (i + r()) / n);
  return { xs, ys: xs.map((x) => trueCurve(x) + noise * normal(r)) };
}

/** Monte-Carlo decomposition of expected squared error over many training samples. */
export function biasVariance(degree: number, noise: number, { samples = 60, n = 25, seed = 100 } = {}) {
  const grid = Array.from({ length: 41 }, (_, i) => 0.03 + (0.94 * i) / 40);
  const preds = Array.from({ length: samples }, (_, s) => {
    const { xs, ys } = sampleCurve(n, noise, seed + s);
    const f = polyFit(xs, ys, degree);
    return grid.map(f);
  });
  let bias2 = 0;
  let variance = 0;
  grid.forEach((x, i) => {
    const mean = preds.reduce((a, p) => a + p[i]!, 0) / samples;
    bias2 += (mean - trueCurve(x)) ** 2;
    variance += preds.reduce((a, p) => a + (p[i]! - mean) ** 2, 0) / samples;
  });
  bias2 /= grid.length;
  variance /= grid.length;
  return { bias2, variance, noise: noise * noise, total: bias2 + variance + noise * noise };
}
