// Pure computations behind the statistics scenes: distributions, summaries, simulation and
// inference. Unit-tested in tests/unit/animation-stats.test.ts against the lessons' numbers.
import { normal, rng } from "./data";
import { normalCdf, normalPdf } from "./ml-eval";

// ---------- special functions ----------
/** log Γ(x) for x > 0 (Lanczos approximation). */
export function lgamma(x: number): number {
  if (x < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * x)) - lgamma(1 - x);
  const g = [
    676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905,
    -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7,
  ];
  const z = x - 1;
  let a = 0.99999999999980993;
  g.forEach((c, i) => (a += c / (z + i + 1)));
  const t = z + 7.5;
  return 0.5 * Math.log(2 * Math.PI) + (z + 0.5) * Math.log(t) - t + Math.log(a);
}

/** Regularized incomplete beta I_x(a, b), by the standard continued fraction. */
export function incompleteBeta(x: number, a: number, b: number): number {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  if (x > (a + 1) / (a + b + 2)) return 1 - incompleteBeta(1 - x, b, a);
  const front = Math.exp(lgamma(a + b) - lgamma(a) - lgamma(b) + a * Math.log(x) + b * Math.log(1 - x));
  const tiny = 1e-30;
  let c = 1;
  let d = 1 / Math.max(tiny, 1 - ((a + b) * x) / (a + 1));
  let h = d;
  for (let m = 1; m <= 200; m++) {
    for (const num of [
      (m * (b - m) * x) / ((a + 2 * m - 1) * (a + 2 * m)),
      (-(a + m) * (a + b + m) * x) / ((a + 2 * m) * (a + 2 * m + 1)),
    ]) {
      d = 1 + num * d;
      d = 1 / (Math.abs(d) < tiny ? tiny : d);
      c = 1 + num / c;
      if (Math.abs(c) < tiny) c = tiny;
      h *= d * c;
    }
    if (Math.abs(d * c - 1) < 1e-12) break;
  }
  return (front * h) / a;
}

export const tCdf = (t: number, df: number) => {
  const tail = 0.5 * incompleteBeta(df / (df + t * t), df / 2, 0.5);
  return t >= 0 ? 1 - tail : tail;
};

/** Inverse of an increasing CDF by bisection. */
function invert(cdf: (x: number) => number, p: number, lo: number, hi: number) {
  for (let i = 0; i < 80; i++) {
    const mid = (lo + hi) / 2;
    if (cdf(mid) < p) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}
export const normalQuantile = (p: number) => invert(normalCdf, p, -9, 9);
/** Two-sided critical value for a confidence level such as 0.95. */
export const zCritical = (level: number) => normalQuantile(1 - (1 - level) / 2);
export const tCritical = (df: number, level: number) =>
  invert((t) => tCdf(t, df), 1 - (1 - level) / 2, 0, 700);

export const logChoose = (n: number, k: number) => lgamma(n + 1) - lgamma(k + 1) - lgamma(n - k + 1);
export function binomialPmf(k: number, n: number, p: number) {
  if (k < 0 || k > n || !Number.isInteger(k)) return 0;
  if (p <= 0) return k === 0 ? 1 : 0;
  if (p >= 1) return k === n ? 1 : 0;
  return Math.exp(logChoose(n, k) + k * Math.log(p) + (n - k) * Math.log(1 - p));
}

// ---------- the distribution zoo ----------
export type DistId =
  | "bernoulli"
  | "binomial"
  | "geometric"
  | "poisson"
  | "uniform"
  | "normal"
  | "exponential"
  | "gamma"
  | "beta"
  | "t"
  | "chisq";

export interface Param {
  label: string;
  min: number;
  max: number;
  step: number;
  value: number;
}
export interface Dist {
  label: string;
  discrete: boolean;
  params: Param[];
  /** Mass (discrete) or density (continuous). */
  pdf: (x: number, p: number[]) => number;
  mean: (p: number[]) => number | null;
  variance: (p: number[]) => number | null;
  /** A fixed plotting window, so parameter changes are seen as movement. */
  domain: [number, number];
  sample: (p: number[], r: () => number) => number;
}

const param = (label: string, min: number, max: number, step: number, value: number): Param => ({
  label,
  min,
  max,
  step,
  value,
});

/** Gamma(shape, 1) draws (Marsaglia and Tsang). */
function gammaDraw(shape: number, r: () => number): number {
  if (shape < 1) return gammaDraw(shape + 1, r) * Math.max(r(), 1e-12) ** (1 / shape);
  const d = shape - 1 / 3;
  const c = 1 / Math.sqrt(9 * d);
  for (;;) {
    const x = normal(r);
    const v = (1 + c * x) ** 3;
    if (v > 0 && Math.log(Math.max(r(), 1e-12)) < 0.5 * x * x + d - d * v + d * Math.log(v)) return d * v;
  }
}
const gammaPdf = (x: number, shape: number, scale: number) =>
  x <= 0 ? 0 : Math.exp((shape - 1) * Math.log(x) - x / scale - lgamma(shape) - shape * Math.log(scale));

export const DISTRIBUTIONS: Record<DistId, Dist> = {
  bernoulli: {
    label: "Bernoulli",
    discrete: true,
    params: [param("Success probability p", 0.05, 0.95, 0.05, 0.3)],
    pdf: (k, [p]) => (k === 1 ? p! : k === 0 ? 1 - p! : 0),
    mean: ([p]) => p!,
    variance: ([p]) => p! * (1 - p!),
    domain: [0, 1],
    sample: ([p], r) => (r() < p! ? 1 : 0),
  },
  binomial: {
    label: "Binomial",
    discrete: true,
    params: [param("Trials n", 1, 30, 1, 20), param("Success probability p", 0.05, 0.95, 0.05, 0.1)],
    pdf: (k, [n, p]) => binomialPmf(k, n!, p!),
    mean: ([n, p]) => n! * p!,
    variance: ([n, p]) => n! * p! * (1 - p!),
    domain: [0, 30],
    sample: ([n, p], r) =>
      Array.from({ length: n! }, () => (r() < p! ? 1 : 0)).reduce<number>((a, b) => a + b, 0),
  },
  geometric: {
    label: "Geometric",
    discrete: true,
    params: [param("Success probability p", 0.1, 0.9, 0.05, 0.25)],
    pdf: (k, [p]) => (k >= 1 ? (1 - p!) ** (k - 1) * p! : 0),
    mean: ([p]) => 1 / p!,
    variance: ([p]) => (1 - p!) / p! ** 2,
    domain: [0, 30],
    sample: ([p], r) => Math.max(1, Math.ceil(Math.log(1 - r()) / Math.log(1 - p!))),
  },
  poisson: {
    label: "Poisson",
    discrete: true,
    params: [param("Mean μ", 0.5, 15, 0.5, 3)],
    pdf: (k, [m]) => (k >= 0 ? Math.exp(k * Math.log(m!) - m! - lgamma(k + 1)) : 0),
    mean: ([m]) => m!,
    variance: ([m]) => m!,
    domain: [0, 30],
    sample: ([m], r) => {
      const limit = Math.exp(-m!);
      let k = 0;
      let product = r();
      while (product > limit) {
        k++;
        product *= r();
      }
      return k;
    },
  },
  uniform: {
    label: "Uniform",
    discrete: false,
    params: [param("Lower end a", 0, 5, 0.5, 2), param("Width", 1, 5, 0.5, 4)],
    pdf: (x, [a, w]) => (x >= a! && x <= a! + w! ? 1 / w! : 0),
    mean: ([a, w]) => a! + w! / 2,
    variance: ([, w]) => w! ** 2 / 12,
    domain: [0, 10],
    sample: ([a, w], r) => a! + w! * r(),
  },
  normal: {
    label: "Normal",
    discrete: false,
    params: [param("Mean μ", -3, 3, 0.5, 0), param("Standard deviation σ", 0.5, 3, 0.25, 1)],
    pdf: (x, [m, s]) => normalPdf((x - m!) / s!) / s!,
    mean: ([m]) => m!,
    variance: ([, s]) => s! ** 2,
    domain: [-8, 8],
    sample: ([m, s], r) => m! + s! * normal(r),
  },
  exponential: {
    label: "Exponential",
    discrete: false,
    params: [param("Rate λ", 0.25, 2, 0.25, 0.5)],
    pdf: (x, [l]) => (x >= 0 ? l! * Math.exp(-l! * x) : 0),
    mean: ([l]) => 1 / l!,
    variance: ([l]) => 1 / l! ** 2,
    domain: [0, 10],
    sample: ([l], r) => -Math.log(1 - r()) / l!,
  },
  gamma: {
    label: "Gamma",
    discrete: false,
    params: [param("Shape k", 1, 8, 0.5, 2), param("Scale", 0.5, 2, 0.25, 1)],
    pdf: (x, [k, s]) => gammaPdf(x, k!, s!),
    mean: ([k, s]) => k! * s!,
    variance: ([k, s]) => k! * s! ** 2,
    domain: [0, 20],
    sample: ([k, s], r) => gammaDraw(k!, r) * s!,
  },
  beta: {
    label: "Beta",
    discrete: false,
    params: [param("Shape a", 1, 10, 0.5, 2), param("Shape b", 1, 10, 0.5, 5)],
    pdf: (x, [a, b]) =>
      x <= 0 || x >= 1
        ? (x === 0 && a === 1) || (x === 1 && b === 1)
          ? Math.exp(lgamma(a! + b!) - lgamma(a!) - lgamma(b!))
          : 0
        : Math.exp(
            lgamma(a! + b!) - lgamma(a!) - lgamma(b!) + (a! - 1) * Math.log(x) + (b! - 1) * Math.log(1 - x),
          ),
    mean: ([a, b]) => a! / (a! + b!),
    variance: ([a, b]) => (a! * b!) / ((a! + b!) ** 2 * (a! + b! + 1)),
    domain: [0, 1],
    sample: ([a, b], r) => {
      const x = gammaDraw(a!, r);
      return x / (x + gammaDraw(b!, r));
    },
  },
  t: {
    label: "Student's t",
    discrete: false,
    params: [param("Degrees of freedom", 1, 30, 1, 3)],
    pdf: (x, [v]) =>
      Math.exp(
        lgamma((v! + 1) / 2) -
          lgamma(v! / 2) -
          0.5 * Math.log(v! * Math.PI) -
          ((v! + 1) / 2) * Math.log1p((x * x) / v!),
      ),
    mean: ([v]) => (v! > 1 ? 0 : null),
    variance: ([v]) => (v! > 2 ? v! / (v! - 2) : null),
    domain: [-8, 8],
    sample: ([v], r) => normal(r) / Math.sqrt((2 * gammaDraw(v! / 2, r)) / v!),
  },
  chisq: {
    label: "Chi-square",
    discrete: false,
    params: [param("Degrees of freedom", 2, 12, 1, 4)],
    pdf: (x, [k]) => gammaPdf(x, k! / 2, 2),
    mean: ([k]) => k!,
    variance: ([k]) => 2 * k!,
    domain: [0, 25],
    sample: ([k], r) => 2 * gammaDraw(k! / 2, r),
  },
};

/** Density histogram over [lo, hi]; shares are of all values, including those outside. */
export function histogram(values: number[], lo: number, hi: number, bins: number) {
  const width = (hi - lo) / bins;
  const counts = new Array<number>(bins).fill(0);
  for (const v of values) {
    if (v < lo || v > hi) continue;
    counts[Math.min(bins - 1, Math.floor((v - lo) / width))]!++;
  }
  return counts.map((count, i) => ({
    x0: lo + i * width,
    x1: lo + (i + 1) * width,
    count,
    density: values.length ? count / values.length / width : 0,
  }));
}

/** A round axis maximum at or above v that splits into `ticks` truthful steps. */
export function niceMax(v: number, ticks = 4) {
  if (!(v > 0)) return 1;
  const raw = v / ticks;
  const mag = 10 ** Math.floor(Math.log10(raw));
  // 2.5 steps need one more decimal, which axis labels only have room for on larger scales
  const multiples = mag < 0.01 ? [1, 2, 5, 10] : [1, 2, 2.5, 5, 10];
  const step = multiples.map((m) => m * mag).find((s) => s >= raw - 1e-12)!;
  return Number((step * ticks).toPrecision(12));
}

// ---------- summaries ----------
export const mean = (v: number[]) => v.reduce((a, b) => a + b, 0) / v.length;
export const variance = (v: number[], ddof = 1) => {
  const m = mean(v);
  return v.reduce((a, b) => a + (b - m) ** 2, 0) / (v.length - ddof);
};
export const sd = (v: number[], ddof = 1) => Math.sqrt(variance(v, ddof));

/** "linear": position (n−1)q from zero (NumPy default). "nplus1": position (n+1)q from one. */
export type QuantileRule = "linear" | "nplus1";
export function quantile(values: number[], q: number, rule: QuantileRule = "linear") {
  const s = [...values].sort((a, b) => a - b);
  const raw = rule === "linear" ? (s.length - 1) * q : (s.length + 1) * q - 1;
  const pos = Math.min(s.length - 1, Math.max(0, raw));
  const lo = Math.floor(pos);
  const hi = Math.min(s.length - 1, lo + 1);
  return s[lo]! + (pos - lo) * (s[hi]! - s[lo]!);
}
export const median = (v: number[]) => quantile(v, 0.5);

export function boxStats(values: number[], rule: QuantileRule = "linear") {
  const q1 = quantile(values, 0.25, rule);
  const q3 = quantile(values, 0.75, rule);
  const iqr = q3 - q1;
  const lowerFence = q1 - 1.5 * iqr;
  const upperFence = q3 + 1.5 * iqr;
  const inside = values.filter((v) => v >= lowerFence && v <= upperFence);
  return {
    q1,
    median: median(values),
    q3,
    iqr,
    lowerFence,
    upperFence,
    low: Math.min(...inside),
    high: Math.max(...inside),
    outliers: values.filter((v) => v < lowerFence || v > upperFence).sort((a, b) => a - b),
  };
}

/**
 * A sample whose shape slides from symmetric (skew 0) to exponential-tailed (skew 1).
 * The same seed keeps the same underlying draws, so moving the slider deforms one sample.
 */
export function skewedSample(n: number, skew: number, seed: number, center = 40, scale = 8) {
  const r = rng(seed);
  return Array.from({ length: n }, (_, i) => {
    // stratified uniforms keep the shape smooth at modest sample sizes
    const u = (i + r()) / n;
    const symmetric = normalQuantile(Math.min(0.999, Math.max(0.001, u)));
    const tailed = -Math.log(1 - Math.min(0.999, u)) - 1;
    return center + scale * ((1 - skew) * symmetric + skew * 1.6 * tailed);
  });
}

// ---------- expectation ----------
export function moments(points: { x: number; p: number }[]) {
  const total = points.reduce((s, q) => s + q.p, 0);
  const mu = points.reduce((s, q) => s + q.x * q.p, 0) / total;
  const v = points.reduce((s, q) => s + q.p * (q.x - mu) ** 2, 0) / total;
  return { mean: mu, variance: v, sd: Math.sqrt(v) };
}

// ---------- sampling ----------
export type PopulationId = "uniform" | "skewed" | "bimodal" | "heavy";
export const POPULATIONS: Record<
  PopulationId,
  {
    label: string;
    mean: number | null;
    sd: number | null;
    domain: [number, number];
    density: (x: number) => number;
    draw: (r: () => number) => number;
  }
> = {
  uniform: {
    label: "Uniform",
    mean: 2,
    sd: 4 / Math.sqrt(12),
    domain: [0, 4],
    density: (x) => (x >= 0 && x <= 4 ? 0.25 : 0),
    draw: (r) => 4 * r(),
  },
  skewed: {
    label: "Skewed",
    mean: 1,
    sd: 1,
    domain: [0, 4],
    density: (x) => (x >= 0 ? Math.exp(-x) : 0),
    draw: (r) => -Math.log(1 - r()),
  },
  bimodal: {
    label: "Two humps",
    mean: 2,
    sd: Math.sqrt(1 + 0.35 ** 2),
    domain: [0, 4],
    density: (x) => (normalPdf((x - 1) / 0.35) + normalPdf((x - 3) / 0.35)) / 0.7,
    draw: (r) => (r() < 0.5 ? 1 : 3) + 0.35 * normal(r),
  },
  heavy: {
    label: "Heavy tails",
    mean: null,
    sd: null,
    domain: [-8, 8],
    density: (x) => 1 / (Math.PI * (1 + x * x)),
    draw: (r) => Math.tan(Math.PI * (r() - 0.5)),
  },
};

export function sampleMeans(population: PopulationId, n: number, count: number, seed: number) {
  const r = rng(seed);
  const { draw } = POPULATIONS[population];
  return Array.from({ length: count }, () => {
    let s = 0;
    for (let i = 0; i < n; i++) s += draw(r);
    return s / n;
  });
}

export type SourceId = "coin" | "die" | "heavy";
export const SOURCES: Record<
  SourceId,
  { label: string; mean: number | null; sd: number | null; draw: (r: () => number) => number }
> = {
  coin: { label: "Coin (share of heads)", mean: 0.5, sd: 0.5, draw: (r) => (r() < 0.5 ? 1 : 0) },
  die: { label: "Die", mean: 3.5, sd: Math.sqrt(35 / 12), draw: (r) => 1 + Math.floor(6 * r()) },
  heavy: { label: "Heavy tails", mean: null, sd: null, draw: POPULATIONS.heavy.draw },
};
/** Running average after each of n draws. */
export function runningMean(source: SourceId, n: number, seed: number) {
  const r = rng(seed);
  let s = 0;
  return Array.from({ length: n }, (_, i) => (s += SOURCES[source].draw(r)) / (i + 1));
}

// ---------- association ----------
export function pearson(xs: number[], ys: number[]) {
  const mx = mean(xs);
  const my = mean(ys);
  let sxy = 0;
  let sxx = 0;
  let syy = 0;
  xs.forEach((x, i) => {
    sxy += (x - mx) * (ys[i]! - my);
    sxx += (x - mx) ** 2;
    syy += (ys[i]! - my) ** 2;
  });
  return sxx > 0 && syy > 0 ? sxy / Math.sqrt(sxx * syy) : 0;
}
/** Ranks starting at 1, ties sharing their average rank. */
export function ranks(v: number[]) {
  const order = v.map((x, i) => [x, i] as const).sort((a, b) => a[0] - b[0]);
  const out = new Array<number>(v.length);
  for (let i = 0; i < order.length;) {
    let j = i;
    while (j + 1 < order.length && order[j + 1]![0] === order[i]![0]) j++;
    for (let k = i; k <= j; k++) out[order[k]![1]] = (i + j) / 2 + 1;
    i = j + 1;
  }
  return out;
}
export const spearman = (xs: number[], ys: number[]) => pearson(ranks(xs), ranks(ys));

export type PatternId = "linear" | "ushape" | "curve" | "outlier";
/** Points in [0,1]²; `strength` 0..1 tightens the pattern around its shape. */
export function patternPoints(pattern: PatternId, strength: number, seed: number, n = 45) {
  const r = rng(seed);
  const noise = 1 - strength;
  const clamp = (v: number) => Math.min(0.97, Math.max(0.03, v));
  return Array.from({ length: n }, (_, i) => {
    const x = (i + r()) / n;
    const e = normal(r);
    if (pattern === "linear") return { x: clamp(x), y: clamp(0.15 + 0.7 * x + 0.28 * noise * e) };
    if (pattern === "ushape") return { x: clamp(x), y: clamp(0.12 + 3 * (x - 0.5) ** 2 + 0.2 * noise * e) };
    if (pattern === "curve") return { x: clamp(x), y: clamp(0.06 + 0.88 * x ** 6 + 0.15 * noise * e) };
    // a shapeless cloud in the lower left, so one far point can dominate
    return { x: clamp(0.25 + 0.09 * normal(r)), y: clamp(0.3 + (0.04 + 0.08 * noise) * e) };
  });
}

/** Density of a bivariate normal with zero means. */
export function bivariateDensity(x: number, y: number, sx: number, sy: number, rho: number) {
  const a = x / sx;
  const b = y / sy;
  const q = (a * a - 2 * rho * a * b + b * b) / (1 - rho * rho);
  return Math.exp(-q / 2) / (2 * Math.PI * sx * sy * Math.sqrt(1 - rho * rho));
}
export const conditionalOf = (x: number, sx: number, sy: number, rho: number) => ({
  mean: rho * (sy / sx) * x,
  sd: sy * Math.sqrt(1 - rho * rho),
});

// ---------- Bayes ----------
export function posterior(prior: number, pTrue: number, pFalse: number) {
  const hit = prior * pTrue;
  const all = hit + (1 - prior) * pFalse;
  return all > 0 ? hit / all : 0;
}
/** Whole-person counts for a population screened once (or twice, errors independent given status). */
export function screening(base: number, sensitivity: number, specificity: number, total = 1000, tests = 1) {
  const sick = Math.round(total * base);
  const healthy = total - sick;
  const truePos = Math.round(sick * sensitivity ** tests);
  const falsePos = Math.round(healthy * (1 - specificity) ** tests);
  const exact = posterior(base, sensitivity ** tests, (1 - specificity) ** tests);
  return {
    sick,
    healthy,
    truePos,
    falseNeg: sick - truePos,
    falsePos,
    trueNeg: healthy - falsePos,
    ppv: exact,
  };
}

// ---------- tests ----------
export type Alternative = "two-sided" | "greater" | "less";
/** Exact binomial test. Two-sided: all outcomes no more probable than the observed one. */
export function binomialTest(k: number, n: number, p = 0.5, alternative: Alternative = "two-sided") {
  const pk = binomialPmf(k, n, p);
  const extreme = (i: number) =>
    alternative === "greater"
      ? i >= k
      : alternative === "less"
        ? i <= k
        : binomialPmf(i, n, p) <= pk * (1 + 1e-7);
  let total = 0;
  const region: number[] = [];
  for (let i = 0; i <= n; i++)
    if (extreme(i)) {
      total += binomialPmf(i, n, p);
      region.push(i);
    }
  return { pValue: Math.min(1, total), region };
}

/** Error rates of a z test when the true effect is `effect` standard deviations per unit. */
export function zTest(effect: number, sd: number, n: number, alpha: number, oneSided: boolean) {
  const shift = (effect * Math.sqrt(n)) / sd; // true mean of the test statistic
  const critical = normalQuantile(1 - (oneSided ? alpha : alpha / 2));
  const upper = 1 - normalCdf(critical - shift);
  const lower = oneSided ? 0 : normalCdf(-critical - shift);
  const power = upper + lower;
  return { shift, critical, power, beta: 1 - power };
}
export const sampleSizeForPower = (
  effect: number,
  sd: number,
  alpha: number,
  power: number,
  oneSided = false,
) =>
  Math.ceil(
    ((normalQuantile(1 - (oneSided ? alpha : alpha / 2)) + normalQuantile(power)) * (sd / effect)) ** 2,
  );

// ---------- intervals ----------
export type Interval = [number, number];
export const meanInterval = (m: number, spread: number, n: number, critical: number): Interval => [
  m - (critical * spread) / Math.sqrt(n),
  m + (critical * spread) / Math.sqrt(n),
];
export function waldInterval(k: number, n: number, level = 0.95): Interval {
  const p = k / n;
  const half = zCritical(level) * Math.sqrt((p * (1 - p)) / n);
  return [p - half, p + half];
}
export function wilsonInterval(k: number, n: number, level = 0.95): Interval {
  const p = k / n;
  const z = zCritical(level);
  const den = 1 + (z * z) / n;
  const mid = (p + (z * z) / (2 * n)) / den;
  const half = (z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n))) / den;
  return [Math.max(0, mid - half), Math.min(1, mid + half)];
}

export type IntervalMethod = "z" | "t" | "wald" | "wilson";
export const TRUE_MEAN = 50;
export const TRUE_SD = 10;
/** Repeated samples and their intervals; `p` is the true proportion for proportion methods. */
export function intervalRain(
  method: IntervalMethod,
  { n, level, p, count, seed }: { n: number; level: number; p: number; count: number; seed: number },
) {
  const r = rng(seed);
  const proportion = method === "wald" || method === "wilson";
  const truth = proportion ? p : TRUE_MEAN;
  const z = zCritical(level);
  const t = tCritical(n - 1, level);
  return Array.from({ length: count }, () => {
    let estimate: number;
    let interval: Interval;
    if (proportion) {
      let k = 0;
      for (let i = 0; i < n; i++) if (r() < p) k++;
      estimate = k / n;
      interval = method === "wald" ? waldInterval(k, n, level) : wilsonInterval(k, n, level);
    } else {
      const xs = Array.from({ length: n }, () => TRUE_MEAN + TRUE_SD * normal(r));
      estimate = mean(xs);
      interval = meanInterval(estimate, method === "z" ? TRUE_SD : sd(xs), n, method === "z" ? z : t);
    }
    return { estimate, interval, covers: interval[0] <= truth + 1e-12 && truth - 1e-12 <= interval[1] };
  });
}
