// Pure computations behind the evaluation, validation and calibration scenes.
// Unit-tested in tests/unit/animation-ml.test.ts.
import { rng, normal } from "./data";

// ---------- two Gaussian score distributions: negatives N(0,1), positives N(d,1) ----------
export const normalPdf = (x: number) => Math.exp(-0.5 * x * x) / Math.sqrt(2 * Math.PI);
/** Standard normal CDF (Abramowitz and Stegun 7.1.26, error below 1e-7). */
export function normalCdf(x: number) {
  const z = Math.abs(x) / Math.SQRT2;
  const t = 1 / (1 + 0.3275911 * z);
  const erf =
    1 -
    t *
      (0.254829592 + t * (-0.284496736 + t * (1.421413741 + t * (-1.453152027 + t * 1.061405429)))) *
      Math.exp(-z * z);
  return x >= 0 ? (1 + erf) / 2 : (1 - erf) / 2;
}

export const ratesAt = (threshold: number, d: number) => ({
  tpr: 1 - normalCdf(threshold - d),
  fpr: 1 - normalCdf(threshold),
});

export const precisionAt = (tpr: number, fpr: number, prevalence: number) => {
  const flagged = tpr * prevalence + fpr * (1 - prevalence);
  return flagged > 0 ? (tpr * prevalence) / flagged : 1;
};

/** Probability of the positive class at a score, under the two-Gaussian model. */
export function probabilityAt(score: number, d: number, prevalence: number) {
  const logit = Math.log(prevalence / (1 - prevalence)) + d * score - (d * d) / 2;
  return 1 / (1 + Math.exp(-logit));
}
/** The score whose probability is p; the inverse of probabilityAt. */
export const scoreFor = (p: number, d: number, prevalence: number) =>
  (Math.log(p / (1 - p)) - Math.log(prevalence / (1 - prevalence)) + (d * d) / 2) / d;

export const rocAuc = (d: number) => normalCdf(d / Math.SQRT2);

/** Area under the precision-recall curve, summed over a fine grid of thresholds. */
export function averagePrecision(d: number, prevalence: number) {
  let ap = 0;
  let recall = 0;
  for (let t = d + 6; t >= -6; t -= 0.005) {
    const { tpr, fpr } = ratesAt(t, d);
    ap += (tpr - recall) * precisionAt(tpr, fpr, prevalence);
    recall = tpr;
  }
  return ap;
}

export function confusion(threshold: number, d: number, prevalence: number, total = 10000) {
  const positives = Math.round(total * prevalence);
  const { tpr, fpr } = ratesAt(threshold, d);
  const tp = Math.round(positives * tpr);
  const fp = Math.round((total - positives) * fpr);
  return { tp, fp, fn: positives - tp, tn: total - positives - fp };
}

// ---------- regression metrics ----------
export function regressionMetrics(actual: number[], predicted: number[]) {
  const n = actual.length;
  const errors = actual.map((y, i) => y - predicted[i]!);
  const sum = (v: number[]) => v.reduce((s, x) => s + x, 0);
  const mean = sum(actual) / n;
  const sse = sum(errors.map((e) => e * e));
  return {
    mae: sum(errors.map(Math.abs)) / n,
    rmse: Math.sqrt(sse / n),
    mape: (100 * sum(errors.map((e, i) => Math.abs(e / actual[i]!)))) / n,
    r2: 1 - sse / sum(actual.map((y) => (y - mean) ** 2)),
    meanError: sum(errors) / n,
  };
}

// ---------- cross-validation fold assignment ----------
export type Scheme = "plain" | "stratified" | "grouped";
export interface CvRow {
  group: string;
  positive: boolean;
}
/** 24 rows in 8 groups of 3, stored with most positives at the end. */
export const CV_ROWS: CvRow[] = Array.from({ length: 24 }, (_, i) => ({
  group: "ABCDEFGH"[Math.floor(i / 3)]!,
  positive: [5, 13, 18, 19, 21, 22, 23, 20].includes(i),
}));

/** The validation fold of every row. */
export function assignFolds(rows: CvRow[], k: number, scheme: Scheme) {
  if (scheme === "plain") return rows.map((_, i) => Math.floor((i * k) / rows.length));
  if (scheme === "grouped") {
    const groups = [...new Set(rows.map((r) => r.group))];
    return rows.map((r) => groups.indexOf(r.group) % k);
  }
  let pos = 0;
  let neg = 0;
  // deal each class round-robin, starting negatives from the other end to balance fold sizes
  return rows.map((r) => (r.positive ? pos++ % k : k - 1 - (neg++ % k)));
}

export function foldSummary(rows: CvRow[], folds: number[], fold: number) {
  const valid = rows.filter((_, i) => folds[i] === fold);
  const train = new Set(rows.filter((_, i) => folds[i] !== fold).map((r) => r.group));
  return {
    size: valid.length,
    positives: valid.filter((r) => r.positive).length,
    leakedGroups: [...new Set(valid.map((r) => r.group))].filter((g) => train.has(g)).length,
  };
}

export interface TimeSplit {
  trainStart: number;
  trainEnd: number; // exclusive
  validStart: number;
  validEnd: number; // exclusive
}
export function timeSplits(
  periods: number,
  initial: number,
  horizon: number,
  gap: number,
  sliding: boolean,
): TimeSplit[] {
  const out: TimeSplit[] = [];
  for (let end = initial; end + gap + horizon <= periods; end += horizon)
    out.push({
      trainStart: sliding ? end - initial : 0,
      trainEnd: end,
      validStart: end + gap,
      validEnd: end + gap + horizon,
    });
  return out;
}

// ---------- calibration ----------
export type Distortion = "calibrated" | "over" | "under" | "rebalanced";
export type Correction = "none" | "sigmoid" | "isotonic";
const clip = (p: number) => Math.min(1 - 1e-6, Math.max(1e-6, p));
const logit = (p: number) => Math.log(clip(p) / (1 - clip(p)));
const expit = (z: number) => 1 / (1 + Math.exp(-z));

export const distort: Record<Distortion, (p: number) => number> = {
  calibrated: (p) => p,
  over: (p) => expit(2.2 * logit(p)),
  under: (p) => expit(0.45 * logit(p)),
  rebalanced: (p) => expit(logit(p) + 2.2),
};

export interface Scored {
  score: number;
  y: 0 | 1;
}
export function scoredSample(n: number, kind: Distortion, seed: number): Scored[] {
  const r = rng(seed);
  return Array.from({ length: n }, () => {
    const p = expit(-0.8 + 1.7 * normal(r));
    return { score: distort[kind](p), y: (r() < p ? 1 : 0) as 0 | 1 };
  });
}

/** Platt scaling: logistic regression on the logit of the score, by damped Newton steps. */
export function fitSigmoid(data: Scored[]) {
  const xs = data.map((d) => logit(d.score));
  const loss = (a: number, b: number) =>
    data.reduce((s, d, i) => s - Math.log(clip(d.y ? expit(a * xs[i]! + b) : 1 - expit(a * xs[i]! + b))), 0);
  let a = 1;
  let b = 0;
  let current = loss(a, b);
  for (let iter = 0; iter < 60; iter++) {
    let ga = 0,
      gb = 0,
      haa = 1e-6,
      hab = 0,
      hbb = 1e-6;
    data.forEach((d, i) => {
      const x = xs[i]!;
      const p = expit(a * x + b);
      const w = p * (1 - p);
      ga += (p - d.y) * x;
      gb += p - d.y;
      haa += w * x * x;
      hab += w * x;
      hbb += w;
    });
    const det = haa * hbb - hab * hab;
    const da = (hbb * ga - hab * gb) / det;
    const db = (haa * gb - hab * ga) / det;
    // halve the step until the loss falls, so a poor start cannot overshoot
    let size = 1;
    let next = loss(a - da, b - db);
    while (next > current && size > 1e-4) {
      size /= 2;
      next = loss(a - size * da, b - size * db);
    }
    if (next > current) break;
    a -= size * da;
    b -= size * db;
    if (current - next < 1e-9) break;
    current = next;
  }
  return (score: number) => expit(a * logit(score) + b);
}

/** Isotonic regression by pooling adjacent violators; a step function of the score. */
export function fitIsotonic(data: Scored[]) {
  const sorted = [...data].sort((x, y) => x.score - y.score);
  const blocks: { sum: number; n: number; upper: number }[] = [];
  for (const d of sorted) {
    blocks.push({ sum: d.y, n: 1, upper: d.score });
    while (blocks.length > 1) {
      const last = blocks[blocks.length - 1]!;
      const prev = blocks[blocks.length - 2]!;
      if (prev.sum / prev.n < last.sum / last.n) break;
      blocks.splice(blocks.length - 2, 2, {
        sum: prev.sum + last.sum,
        n: prev.n + last.n,
        upper: last.upper,
      });
    }
  }
  return (score: number) => {
    const b = blocks.find((x) => score <= x.upper) ?? blocks[blocks.length - 1]!;
    return b.sum / b.n;
  };
}

export function calibrationReport(data: Scored[], bins = 10) {
  const table = Array.from({ length: bins }, () => ({ n: 0, pred: 0, obs: 0 }));
  for (const d of data) {
    const b = table[Math.min(bins - 1, Math.floor(d.score * bins))]!;
    b.n++;
    b.pred += d.score;
    b.obs += d.y;
  }
  const filled = table.filter((b) => b.n).map((b) => ({ n: b.n, pred: b.pred / b.n, obs: b.obs / b.n }));
  const ece = filled.reduce((s, b) => s + (b.n / data.length) * Math.abs(b.obs - b.pred), 0);
  const brier = data.reduce((s, d) => s + (d.score - d.y) ** 2, 0) / data.length;
  return { bins: filled, ece, brier, auc: empiricalAuc(data) };
}

/** Share of positive-negative pairs ranked correctly, ties counting half. */
export function empiricalAuc(data: Scored[]) {
  const sorted = [...data].sort((a, b) => a.score - b.score);
  let negatives = 0;
  let wins = 0;
  let positives = 0;
  for (let i = 0; i < sorted.length;) {
    let j = i;
    let p = 0;
    let n = 0;
    while (j < sorted.length && sorted[j]!.score === sorted[i]!.score) {
      if (sorted[j]!.y) p++;
      else n++;
      j++;
    }
    wins += p * (negatives + n / 2);
    positives += p;
    negatives += n;
    i = j;
  }
  return positives && negatives ? wins / (positives * negatives) : 0.5;
}
