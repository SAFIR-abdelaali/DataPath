// Small, readable ML implementations used by scenes. They favor clarity over speed:
// datasets in scenes have at most a few hundred points.
import { rng, type LPt, type Pt } from "./data";

// ---------- linear regression ----------
export function leastSquares(pts: Pt[]) {
  const n = pts.length;
  const mx = pts.reduce((s, p) => s + p.x, 0) / n;
  const my = pts.reduce((s, p) => s + p.y, 0) / n;
  let sxy = 0;
  let sxx = 0;
  for (const p of pts) {
    sxy += (p.x - mx) * (p.y - my);
    sxx += (p.x - mx) ** 2;
  }
  const slope = sxx === 0 ? 0 : sxy / sxx;
  return { slope, intercept: my - slope * mx };
}

export const sse = (pts: Pt[], slope: number, intercept: number) =>
  pts.reduce((s, p) => s + (p.y - (intercept + slope * p.x)) ** 2, 0);
export const sae = (pts: Pt[], slope: number, intercept: number) =>
  pts.reduce((s, p) => s + Math.abs(p.y - (intercept + slope * p.x)), 0);

/** Least absolute deviations via iteratively reweighted least squares (good enough for a demo). */
export function leastAbsolute(pts: Pt[], iters = 40) {
  let { slope, intercept } = leastSquares(pts);
  for (let k = 0; k < iters; k++) {
    let sw = 0,
      swx = 0,
      swy = 0,
      swxx = 0,
      swxy = 0;
    for (const p of pts) {
      const w = 1 / Math.max(1e-4, Math.abs(p.y - (intercept + slope * p.x)));
      sw += w;
      swx += w * p.x;
      swy += w * p.y;
      swxx += w * p.x * p.x;
      swxy += w * p.x * p.y;
    }
    const det = sw * swxx - swx * swx;
    if (Math.abs(det) < 1e-12) break;
    slope = (sw * swxy - swx * swy) / det;
    intercept = (swy - slope * swx) / sw;
  }
  return { slope, intercept };
}

// ---------- kNN ----------
export type Metric = "euclidean" | "manhattan";
const dist = (a: Pt, b: Pt, m: Metric) =>
  m === "euclidean" ? Math.hypot(a.x - b.x, a.y - b.y) : Math.abs(a.x - b.x) + Math.abs(a.y - b.y);

export function knnNeighbors(train: LPt[], q: Pt, k: number, metric: Metric = "euclidean") {
  return train
    .map((p, i) => ({ i, d: dist(p, q, metric) }))
    .sort((a, b) => a.d - b.d)
    .slice(0, k);
}

/** Probability of class 1 among the k nearest neighbors (optionally 1/d weighted). */
export function knnProba(train: LPt[], q: Pt, k: number, weighted = false, metric: Metric = "euclidean") {
  let w1 = 0;
  let w = 0;
  for (const { i, d } of knnNeighbors(train, q, k, metric)) {
    const wt = weighted ? 1 / Math.max(d, 1e-6) : 1;
    w += wt;
    if (train[i]!.label === 1) w1 += wt;
  }
  return w ? w1 / w : 0.5;
}

// ---------- logistic regression (2-D, batch gradient descent) ----------
export const sigmoid = (z: number) => 1 / (1 + Math.exp(-z));

export function fitLogistic(pts: LPt[], { iters = 400, lr = 2, l2 = 0.001 } = {}) {
  let w0 = 0,
    w1 = 0,
    w2 = 0;
  const n = pts.length;
  for (let k = 0; k < iters; k++) {
    let g0 = 0,
      g1 = 0,
      g2 = 0;
    for (const p of pts) {
      const e = sigmoid(w0 + w1 * (p.x - 0.5) + w2 * (p.y - 0.5)) - p.label;
      g0 += e;
      g1 += e * (p.x - 0.5);
      g2 += e * (p.y - 0.5);
    }
    w0 -= (lr * g0) / n;
    w1 -= lr * (g1 / n + l2 * w1);
    w2 -= lr * (g2 / n + l2 * w2);
  }
  return { predict: (q: Pt) => sigmoid(w0 + w1 * (q.x - 0.5) + w2 * (q.y - 0.5)), w0, w1, w2 };
}

// ---------- linear soft-margin SVM (Pegasos subgradient, labels ±1) ----------
/**
 * Minimizes (λ/2)||w||² + (1/n)Σ hinge(y·f(x)) with λ = 1/(C·n), using batch Pegasos
 * (step 1/(λt), projection onto the ball of radius 1/√λ). The bias is handled as an extra
 * constant feature, which is lightly regularized; fine for a teaching demo.
 */
export function fitLinearSvm(pts: LPt[], C: number, iters = 1500) {
  const n = pts.length;
  const lambda = 1 / (C * n);
  let w1 = 0,
    w2 = 0,
    b = 0;
  const B = 0.5; // bias feature value
  for (let t = 1; t <= iters; t++) {
    let g1 = 0,
      g2 = 0,
      gb = 0;
    for (const p of pts) {
      const y = p.label ? 1 : -1;
      const x1 = p.x - 0.5,
        x2 = p.y - 0.5;
      if (y * (w1 * x1 + w2 * x2 + b * B) < 1) {
        g1 += y * x1;
        g2 += y * x2;
        gb += y * B;
      }
    }
    const eta = 1 / (lambda * t);
    w1 = (1 - eta * lambda) * w1 + (eta / n) * g1;
    w2 = (1 - eta * lambda) * w2 + (eta / n) * g2;
    b = (1 - eta * lambda) * b + (eta / n) * gb;
    const norm = Math.hypot(w1, w2, b);
    const cap = 1 / Math.sqrt(lambda);
    if (norm > cap) {
      w1 *= cap / norm;
      w2 *= cap / norm;
      b *= cap / norm;
    }
  }
  b *= B;
  const f = (q: Pt) => w1 * (q.x - 0.5) + w2 * (q.y - 0.5) + b;
  const norm = Math.hypot(w1, w2) || 1e-9;
  const support = pts.filter((p) => (p.label ? 1 : -1) * f(p) <= 1 + 1e-6);
  return { f, w1, w2, b, marginWidth: 2 / norm, support };
}

// ---------- CART decision tree on 2-D labeled points ----------
export type Split = { feature: "x" | "y"; threshold: number };
export type TreeNode =
  | { kind: "leaf"; p1: number; n: number; depth: number }
  | { kind: "split"; split: Split; left: TreeNode; right: TreeNode; n: number; depth: number; gain: number };

export const gini = (n1: number, n: number) => (n === 0 ? 0 : 1 - (n1 / n) ** 2 - (1 - n1 / n) ** 2);
export const entropy = (n1: number, n: number) => {
  if (n === 0 || n1 === 0 || n1 === n) return 0;
  const p = n1 / n;
  return -(p * Math.log2(p) + (1 - p) * Math.log2(1 - p));
};
export type Criterion = "gini" | "entropy";

/** Impurity decrease for every candidate threshold on one feature (for the sweep animation). */
export function splitScan(pts: LPt[], feature: "x" | "y", criterion: Criterion = "gini") {
  const imp = criterion === "gini" ? gini : entropy;
  const sorted = [...pts].sort((a, b) => a[feature] - b[feature]);
  const n = sorted.length;
  const n1 = sorted.filter((p) => p.label).length;
  const parent = imp(n1, n);
  const out: { threshold: number; gain: number }[] = [];
  let l1 = 0;
  for (let i = 0; i < n - 1; i++) {
    l1 += sorted[i]!.label;
    const a = sorted[i]![feature];
    const b = sorted[i + 1]![feature];
    if (a === b) continue;
    const nl = i + 1;
    const nr = n - nl;
    const child = (nl / n) * imp(l1, nl) + (nr / n) * imp(n1 - l1, nr);
    out.push({ threshold: (a + b) / 2, gain: parent - child });
  }
  return out;
}

export function bestSplit(pts: LPt[], criterion: Criterion = "gini", features: ("x" | "y")[] = ["x", "y"]) {
  let best: (Split & { gain: number }) | null = null;
  for (const f of features)
    for (const s of splitScan(pts, f, criterion))
      if (!best || s.gain > best.gain) best = { feature: f, ...s };
  return best;
}

export function growTree(
  pts: LPt[],
  {
    maxDepth = 4,
    minLeaf = 1,
    criterion = "gini" as Criterion,
    featurePicker,
  }: {
    maxDepth?: number;
    minLeaf?: number;
    criterion?: Criterion;
    featurePicker?: () => ("x" | "y")[];
  } = {},
  depth = 0,
): TreeNode {
  const n = pts.length;
  const n1 = pts.filter((p) => p.label).length;
  const leaf: TreeNode = { kind: "leaf", p1: n ? n1 / n : 0.5, n, depth };
  if (depth >= maxDepth || n < 2 * minLeaf || n1 === 0 || n1 === n) return leaf;
  const s = bestSplit(pts, criterion, featurePicker ? featurePicker() : ["x", "y"]);
  if (!s || s.gain <= 1e-9) return leaf;
  const L = pts.filter((p) => p[s.feature] <= s.threshold);
  const R = pts.filter((p) => p[s.feature] > s.threshold);
  if (L.length < minLeaf || R.length < minLeaf) return leaf;
  const opts = { maxDepth, minLeaf, criterion, featurePicker };
  return {
    kind: "split",
    split: { feature: s.feature, threshold: s.threshold },
    gain: s.gain,
    n,
    depth,
    left: growTree(L, opts, depth + 1),
    right: growTree(R, opts, depth + 1),
  };
}

export function treeProba(t: TreeNode, q: Pt): number {
  return t.kind === "leaf" ? t.p1 : treeProba(q[t.split.feature] <= t.split.threshold ? t.left : t.right, q);
}

/** Leaf rectangles of a tree inside the unit square (for drawing partitions). */
export function treeRects(
  t: TreeNode,
  box = { x0: 0, x1: 1, y0: 0, y1: 1 },
): ({ p1: number } & typeof box)[] {
  if (t.kind === "leaf") return [{ ...box, p1: t.p1 }];
  const { feature, threshold } = t.split;
  const lb = feature === "x" ? { ...box, x1: threshold } : { ...box, y1: threshold };
  const rb = feature === "x" ? { ...box, x0: threshold } : { ...box, y0: threshold };
  return [...treeRects(t.left, lb), ...treeRects(t.right, rb)];
}

export function trainAccuracy(predict: (q: Pt) => number, pts: LPt[]) {
  return pts.filter((p) => (predict(p) >= 0.5 ? 1 : 0) === p.label).length / pts.length;
}

// ---------- bagging / random forest ----------
export function bootstrap<T>(pts: T[], seed: number) {
  const r = rng(seed);
  return Array.from({ length: pts.length }, () => pts[Math.floor(r() * pts.length)]!);
}

export function fitForest(pts: LPt[], nTrees: number, { maxFeatures = 1, seed = 1, maxDepth = 12 } = {}) {
  const trees: TreeNode[] = [];
  for (let b = 0; b < nTrees; b++) {
    const r = rng(seed * 1000 + b);
    const picker = () => (maxFeatures >= 2 ? ["x", "y"] : [r() < 0.5 ? "x" : "y"]) as ("x" | "y")[];
    trees.push(growTree(bootstrap(pts, seed * 7919 + b), { maxDepth, featurePicker: picker }));
  }
  return {
    trees,
    predict: (q: Pt) => trees.reduce((s, t) => s + treeProba(t, q), 0) / Math.max(1, trees.length),
  };
}

// ---------- 1-D gradient boosting with stumps (squared loss) ----------
export type Stump = { threshold: number; left: number; right: number };

export function fitStump(xs: number[], rs: number[]): Stump {
  const idx = xs.map((_, i) => i).sort((a, b) => xs[a]! - xs[b]!);
  const total = rs.reduce((s, v) => s + v, 0);
  let best: Stump & { sse: number } = {
    threshold: Infinity,
    left: total / rs.length,
    right: 0,
    sse: Infinity,
  };
  let sumL = 0;
  for (let k = 0; k < idx.length - 1; k++) {
    sumL += rs[idx[k]!]!;
    const a = xs[idx[k]!]!;
    const b = xs[idx[k + 1]!]!;
    if (a === b) continue;
    const nl = k + 1;
    const nr = idx.length - nl;
    const ml = sumL / nl;
    const mr = (total - sumL) / nr;
    let s = 0;
    idx.forEach((i, j) => (s += (rs[i]! - (j <= k ? ml : mr)) ** 2));
    if (s < best.sse) best = { threshold: (a + b) / 2, left: ml, right: mr, sse: s };
  }
  return { threshold: best.threshold, left: best.left, right: best.right };
}

export const stumpAt = (s: Stump, x: number) => (x <= s.threshold ? s.left : s.right);

export function boost(xs: number[], ys: number[], rounds: number, lr: number) {
  const f0 = ys.reduce((s, v) => s + v, 0) / ys.length;
  const preds = xs.map(() => f0);
  const stumps: Stump[] = [];
  const mse: number[] = [ys.reduce((s, y) => s + (y - f0) ** 2, 0) / ys.length];
  for (let m = 0; m < rounds; m++) {
    const res = ys.map((y, i) => y - preds[i]!);
    const s = fitStump(xs, res);
    stumps.push(s);
    xs.forEach((x, i) => (preds[i] = preds[i]! + lr * stumpAt(s, x)));
    mse.push(ys.reduce((acc, y, i) => acc + (y - preds[i]!) ** 2, 0) / ys.length);
  }
  const predict = (x: number, upTo = stumps.length) =>
    stumps.slice(0, upTo).reduce((acc, s) => acc + lr * stumpAt(s, x), f0);
  return { f0, stumps, predict, mse };
}
