// Pure computations behind the encoding, clustering and dimensionality-reduction scenes.
// Unit-tested in tests/unit/animation-ml.test.ts.
import { normal, rng } from "./data";

export type P2 = { x: number; y: number };
const dist2 = (a: P2, b: P2) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2;
export const distance = (a: P2, b: P2) => Math.sqrt(dist2(a, b));

// ---------- k-means ----------
export function kmeansStart(points: P2[], k: number, spread: boolean, seed: number): P2[] {
  const r = rng(seed);
  const pick = () => points[Math.floor(r() * points.length)]!;
  const centers = [pick()];
  while (centers.length < k) {
    if (!spread) {
      const next = pick();
      if (!centers.includes(next)) centers.push(next);
      continue;
    }
    // k-means++: probability proportional to squared distance from the nearest chosen center
    const weights = points.map((p) => Math.min(...centers.map((c) => dist2(p, c))));
    let u = r() * weights.reduce((s, w) => s + w, 0);
    let i = 0;
    while (i < points.length - 1 && u > weights[i]!) u -= weights[i++]!;
    centers.push(points[i]!);
  }
  return centers.map((c) => ({ ...c }));
}

export const assign = (points: P2[], centers: P2[]) =>
  points.map((p) => centers.reduce((best, c, j) => (dist2(p, c) < dist2(p, centers[best]!) ? j : best), 0));

export const recenter = (points: P2[], labels: number[], centers: P2[]) =>
  centers.map((c, j) => {
    const mine = points.filter((_, i) => labels[i] === j);
    return mine.length
      ? {
          x: mine.reduce((s, p) => s + p.x, 0) / mine.length,
          y: mine.reduce((s, p) => s + p.y, 0) / mine.length,
        }
      : c;
  });

export const inertia = (points: P2[], labels: number[], centers: P2[]) =>
  points.reduce((s, p, i) => s + dist2(p, centers[labels[i]!]!), 0);

// ---------- DBSCAN ----------
export type PointKind = "core" | "border" | "noise";
export function dbscan(points: P2[], eps: number, minSamples: number) {
  const near = points.map((p) => points.flatMap((q, j) => (distance(p, q) <= eps + 1e-12 ? [j] : [])));
  const core = near.map((n) => n.length >= minSamples);
  const labels = points.map(() => -1);
  let clusters = 0;
  for (let i = 0; i < points.length; i++) {
    if (!core[i] || labels[i] !== -1) continue;
    labels[i] = clusters;
    const queue = [i];
    while (queue.length) {
      for (const j of near[queue.pop()!]!) {
        if (labels[j] !== -1) continue;
        labels[j] = clusters;
        if (core[j]) queue.push(j);
      }
    }
    clusters++;
  }
  const kind: PointKind[] = points.map((_, i) => (core[i] ? "core" : labels[i] === -1 ? "noise" : "border"));
  return { labels, kind, clusters, near };
}

// ---------- agglomerative clustering ----------
export type Linkage = "single" | "complete" | "average";
export interface Merge {
  a: number;
  b: number;
  height: number;
  /** id of the new cluster: points are 0..n−1, merges n, n+1, … */
  id: number;
}
export function agglomerate(points: P2[], linkage: Linkage): Merge[] {
  let active = points.map((_, i) => ({ id: i, members: [i] }));
  const merges: Merge[] = [];
  const gap = (a: number[], b: number[]) => {
    const all = a.flatMap((i) => b.map((j) => distance(points[i]!, points[j]!)));
    if (linkage === "single") return Math.min(...all);
    if (linkage === "complete") return Math.max(...all);
    return all.reduce((s, d) => s + d, 0) / all.length;
  };
  while (active.length > 1) {
    let best = { i: 0, j: 1, d: Infinity };
    for (let i = 0; i < active.length; i++)
      for (let j = i + 1; j < active.length; j++) {
        const d = gap(active[i]!.members, active[j]!.members);
        if (d < best.d) best = { i, j, d };
      }
    const a = active[best.i]!;
    const b = active[best.j]!;
    const id = points.length + merges.length;
    merges.push({ a: a.id, b: b.id, height: best.d, id });
    active = [...active.filter((c) => c !== a && c !== b), { id, members: [...a.members, ...b.members] }];
  }
  return merges;
}

/** Cluster label of every point after keeping only merges below the cut height. */
export function cutTree(n: number, merges: Merge[], height: number) {
  const parent = Array.from({ length: n + merges.length }, (_, i) => i);
  const root = (i: number): number => (parent[i] === i ? i : root(parent[i]!));
  for (const m of merges) {
    if (m.height > height) continue;
    parent[root(m.a)] = m.id;
    parent[root(m.b)] = m.id;
  }
  const ids: number[] = [];
  return Array.from({ length: n }, (_, i) => {
    const r = root(i);
    if (!ids.includes(r)) ids.push(r);
    return ids.indexOf(r);
  });
}

/** Left-to-right order of the leaves so that dendrogram branches do not cross. */
export function leafOrder(n: number, merges: Merge[]) {
  const walk = (id: number): number[] => {
    if (id < n) return [id];
    const m = merges[id - n]!;
    return [...walk(m.a), ...walk(m.b)];
  };
  return walk(n + merges.length - 1);
}

// ---------- principal components ----------
/** Eigen-decomposition of a small symmetric matrix by Jacobi rotations, largest first. */
export function eigenSymmetric(matrix: number[][]) {
  const n = matrix.length;
  const a = matrix.map((r) => [...r]);
  const v: number[][] = matrix.map((r, i) => r.map((_, j) => (i === j ? 1 : 0)));
  for (let sweep = 0; sweep < 60; sweep++) {
    let off = 0;
    for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) off += a[p]![q]! ** 2;
    if (off < 1e-18) break;
    for (let p = 0; p < n; p++)
      for (let q = p + 1; q < n; q++) {
        if (Math.abs(a[p]![q]!) < 1e-15) continue;
        const theta = (a[q]![q]! - a[p]![p]!) / (2 * a[p]![q]!);
        const t = Math.sign(theta || 1) / (Math.abs(theta) + Math.hypot(theta, 1));
        const c = 1 / Math.hypot(t, 1);
        const s = t * c;
        for (let k = 0; k < n; k++) {
          const akp = a[k]![p]!;
          const akq = a[k]![q]!;
          a[k]![p] = c * akp - s * akq;
          a[k]![q] = s * akp + c * akq;
        }
        for (let k = 0; k < n; k++) {
          const apk = a[p]![k]!;
          const aqk = a[q]![k]!;
          a[p]![k] = c * apk - s * aqk;
          a[q]![k] = s * apk + c * aqk;
          const vkp = v[k]![p]!;
          const vkq = v[k]![q]!;
          v[k]![p] = c * vkp - s * vkq;
          v[k]![q] = s * vkp + c * vkq;
        }
      }
  }
  return a
    .map((_, i) => ({ value: a[i]![i]!, vector: v.map((r) => r[i]!) }))
    .sort((x, y) => y.value - x.value);
}

export function pca(rows: number[][], standardize = false) {
  const n = rows.length;
  const p = rows[0]!.length;
  const mean = Array.from({ length: p }, (_, j) => rows.reduce((s, r) => s + r[j]!, 0) / n);
  const sd = Array.from({ length: p }, (_, j) =>
    standardize ? Math.sqrt(rows.reduce((s, r) => s + (r[j]! - mean[j]!) ** 2, 0) / (n - 1)) || 1 : 1,
  );
  const x = rows.map((r) => r.map((value, j) => (value - mean[j]!) / sd[j]!));
  const cov = Array.from({ length: p }, (_, i) =>
    Array.from({ length: p }, (_, j) => x.reduce((s, r) => s + r[i]! * r[j]!, 0) / (n - 1)),
  );
  const parts = eigenSymmetric(cov);
  const total = parts.reduce((s, e) => s + e.value, 0);
  return {
    x,
    components: parts.map((e) => e.vector),
    variance: parts.map((e) => e.value),
    ratio: parts.map((e) => e.value / total),
    scores: x.map((r) => parts.map((e) => r.reduce((s, value, j) => s + value * e.vector[j]!, 0))),
  };
}

// ---------- t-SNE on a few dozen points ----------
/** Three groups in ten dimensions: A and B close together, C far away and three times wider. */
export function threeGroups(perGroup = 30, seed = 3) {
  const r = rng(seed);
  const spec = [
    { center: 0, spread: 0.5 },
    { center: 3, spread: 0.5 },
    { center: 14, spread: 1.5 },
  ];
  return spec.flatMap((g, label) =>
    Array.from({ length: perGroup }, () => ({
      label,
      x: Array.from({ length: 10 }, (_, d) => (d === 0 ? g.center : 0) + g.spread * normal(r)),
    })),
  );
}

/** Exact t-SNE with momentum; adequate for about a hundred points. */
export function tsne(rows: number[][], perplexity: number, seed: number, iterations = 400) {
  const n = rows.length;
  const d2 = rows.map((a) => rows.map((b) => a.reduce((s, v, k) => s + (v - b[k]!) ** 2, 0)));
  // per point, search the kernel width whose entropy matches log(perplexity)
  const conditional = d2.map((row, i) => {
    let beta = 1;
    let lo = 0;
    let hi = Infinity;
    let p: number[] = [];
    for (let step = 0; step < 60; step++) {
      const min = Math.min(...row.filter((_, j) => j !== i));
      const w = row.map((d, j) => (j === i ? 0 : Math.exp(-(d - min) * beta)));
      const z = w.reduce((s, v) => s + v, 0);
      p = w.map((v) => v / z);
      const entropy = -p.reduce((s, v) => (v > 0 ? s + v * Math.log(v) : s), 0);
      if (Math.abs(entropy - Math.log(perplexity)) < 1e-4) break;
      if (entropy > Math.log(perplexity)) {
        lo = beta;
        beta = hi === Infinity ? beta * 2 : (beta + hi) / 2;
      } else {
        hi = beta;
        beta = (beta + lo) / 2;
      }
    }
    return p;
  });
  const P = conditional.map((row, i) =>
    row.map((v, j) => Math.max((v + conditional[j]![i]!) / (2 * n), 1e-12)),
  );
  const r = rng(seed);
  const y = Array.from({ length: n }, () => [0.01 * normal(r), 0.01 * normal(r)]);
  const velocity = y.map(() => [0, 0]);
  const rate = Math.max(n / 12, 10);
  for (let it = 0; it < iterations; it++) {
    const exaggeration = it < 100 ? 4 : 1;
    const momentum = it < 100 ? 0.5 : 0.8;
    const kernel = y.map((a, i) =>
      y.map((b, j) => (i === j ? 0 : 1 / (1 + (a[0]! - b[0]!) ** 2 + (a[1]! - b[1]!) ** 2))),
    );
    const z = kernel.reduce((s, row) => s + row.reduce((t, v) => t + v, 0), 0);
    const gradient = y.map((a, i) => {
      let gx = 0;
      let gy = 0;
      for (let j = 0; j < n; j++) {
        if (i === j) continue;
        const k = kernel[i]![j]!;
        const m = 4 * (exaggeration * P[i]![j]! - k / z) * k;
        gx += m * (a[0]! - y[j]![0]!);
        gy += m * (a[1]! - y[j]![1]!);
      }
      return [gx, gy];
    });
    for (let i = 0; i < n; i++)
      for (let d = 0; d < 2; d++) {
        velocity[i]![d] = momentum * velocity[i]![d]! - rate * gradient[i]![d]!;
        y[i]![d]! += velocity[i]![d]!;
      }
  }
  return y.map(([x, v]) => ({ x: x!, y: v! }));
}

/** Gap between the A–C and A–B group centers, and spread of C relative to A, in any space. */
export function groupShape(rows: number[][], labels: number[]) {
  const groups = [0, 1, 2].map((g) => rows.filter((_, i) => labels[i] === g));
  const centers = groups.map((g) => g[0]!.map((_, d) => g.reduce((s, r) => s + r[d]!, 0) / g.length));
  const between = (a: number[], b: number[]) => Math.sqrt(a.reduce((s, v, d) => s + (v - b[d]!) ** 2, 0));
  const spread = groups.map((g, i) => g.reduce((s, r) => s + between(r, centers[i]!), 0) / g.length);
  return {
    gapRatio: between(centers[0]!, centers[2]!) / between(centers[0]!, centers[1]!),
    spreadRatio: spread[2]! / spread[0]!,
  };
}

// ---------- categorical encodings ----------
export interface CityRow {
  city: string;
  bought: 0 | 1;
}
export const CITY_ROWS: CityRow[] = [
  { city: "Lyon", bought: 1 },
  { city: "Lyon", bought: 0 },
  { city: "Lyon", bought: 0 },
  { city: "Lyon", bought: 0 },
  { city: "Nice", bought: 1 },
  { city: "Nice", bought: 1 },
  { city: "Brest", bought: 1 },
  { city: "Metz", bought: 0 },
];
export const CITIES = ["Lyon", "Nice", "Brest", "Metz"];

/**
 * Smoothed target encoding. With crossFit, a row's own outcome is left out of both the
 * category statistics and the overall mean (leave-one-out, the simplest form of cross-fitting).
 */
export function targetEncode(rows: CityRow[], m: number, crossFit: boolean) {
  return rows.map((row, i) => {
    const used = crossFit ? rows.filter((_, j) => j !== i) : rows;
    const overall = used.reduce((s, r) => s + r.bought, 0) / used.length;
    const mine = used.filter((r) => r.city === row.city);
    if (!mine.length) return overall;
    const mean = mine.reduce((s, r) => s + r.bought, 0) / mine.length;
    const weight = mine.length / (mine.length + m);
    return weight * mean + (1 - weight) * overall;
  });
}

/** A small deterministic string hash, enough to show collisions. */
export const bucketOf = (text: string, buckets: number) =>
  [...text].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7) % buckets;
