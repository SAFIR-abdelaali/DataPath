// Pure computations behind the batch 4 scenes (inference and experimentation).
// Unit-tested in tests/unit/animation-inference.test.ts against the lessons' numbers.
import { normal, rng } from "./data";
import { normalCdf, normalPdf } from "./ml-eval";
import { incompleteBeta, lgamma, mean, quantile, tCdf, variance, wilsonInterval } from "./stats";

export const twoSidedP = (z: number) => 2 * (1 - normalCdf(Math.abs(z)));

// ---------- estimators and likelihood ----------
export function darts(bias: number, spread: number, n: number, seed: number, count = 60) {
  const r = rng(seed);
  const s = spread / Math.sqrt(n);
  const points = Array.from({ length: count }, () => ({ x: bias + s * normal(r), y: s * normal(r) }));
  const variancePart = 2 * s * s;
  return { points, bias2: bias * bias, variance: variancePart, mse: bias * bias + variancePart };
}

export const gaussLogLik = (data: number[], mu: number, sigma: number) =>
  data.reduce((sum, x) => sum + Math.log(normalPdf((x - mu) / sigma) / sigma), 0);

export function gaussMle(data: number[]) {
  const mu = mean(data);
  return { mu, sigma: Math.sqrt(variance(data, 0)) };
}

export function betaPdf(x: number, a: number, b: number) {
  if (x <= 0 || x >= 1) return 0;
  return Math.exp((a - 1) * Math.log(x) + (b - 1) * Math.log(1 - x) + lgamma(a + b) - lgamma(a) - lgamma(b));
}

export function betaQuantile(p: number, a: number, b: number) {
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2;
    if (incompleteBeta(mid, a, b) < p) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

// ---------- two-sample tests ----------
export function welch(a: number[], b: number[]) {
  const va = variance(a) / a.length;
  const vb = variance(b) / b.length;
  const t = (mean(b) - mean(a)) / Math.sqrt(va + vb);
  const df = (va + vb) ** 2 / (va ** 2 / (a.length - 1) + vb ** 2 / (b.length - 1));
  return { t, df, p: 2 * (1 - tCdf(Math.abs(t), df)) };
}

export function pairedT(before: number[], after: number[]) {
  const d = after.map((v, i) => v - before[i]!);
  const t = mean(d) / Math.sqrt(variance(d) / d.length);
  const df = d.length - 1;
  return { t, df, p: 2 * (1 - tCdf(Math.abs(t), df)) };
}

export function pairedSample(effect: number, between: number, within: number, seed: number, n = 12) {
  const r = rng(seed);
  const before = Array.from({ length: n }, () => 20 + between * normal(r));
  const after = before.map((v) => v + effect + within * normal(r));
  return { before, after };
}

// ---------- multiple testing ----------
export type Adjust = "none" | "bonferroni" | "holm" | "bh";

export function rejections(p: number[], method: Adjust, alpha = 0.05): boolean[] {
  const m = p.length;
  if (method === "none") return p.map((v) => v <= alpha);
  if (method === "bonferroni") return p.map((v) => v <= alpha / m);
  const order = p.map((_, i) => i).sort((i, j) => p[i]! - p[j]!);
  const out = p.map(() => false);
  if (method === "holm") {
    for (let k = 0; k < m; k++) {
      if (p[order[k]!]! > alpha / (m - k)) break;
      out[order[k]!] = true;
    }
    return out;
  }
  let last = -1;
  order.forEach((i, k) => {
    if (p[i]! <= ((k + 1) / m) * alpha) last = k;
  });
  for (let k = 0; k <= last; k++) out[order[k]!] = true;
  return out;
}

/** The first `real` tests have a true effect of `effect` standard errors. */
export function manyTests(m: number, real: number, effect: number, seed: number) {
  const r = rng(seed);
  return Array.from({ length: m }, (_, i) => {
    const isReal = i < real;
    return { isReal, p: twoSidedP((isReal ? effect : 0) + normal(r)) };
  });
}

// ---------- resampling ----------
export function bootstrapStats(values: number[], stat: (v: number[]) => number, count: number, seed: number) {
  const r = rng(seed);
  return Array.from({ length: count }, () =>
    stat(values.map(() => values[Math.floor(r() * values.length)]!)),
  );
}
export const percentileInterval = (stats: number[], level = 0.95): [number, number] => [
  quantile(stats, (1 - level) / 2),
  quantile(stats, 1 - (1 - level) / 2),
];

export function permutation(a: number[], b: number[], count: number, seed: number) {
  const r = rng(seed);
  const pool = [...a, ...b];
  const observed = mean(a) - mean(b);
  const diffs = Array.from({ length: count }, () => {
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      [pool[i], pool[j]] = [pool[j]!, pool[i]!];
    }
    return mean(pool.slice(0, a.length)) - mean(pool.slice(a.length));
  });
  const extreme = diffs.filter((d) => Math.abs(d) >= Math.abs(observed) - 1e-12).length;
  return { observed, diffs, p: (1 + extreme) / (1 + count) };
}

// ---------- regression ----------
export function slope(x: number[], y: number[]) {
  const mx = mean(x);
  const my = mean(y);
  const sxy = x.reduce((s, v, i) => s + (v - mx) * (y[i]! - my), 0);
  const sxx = x.reduce((s, v) => s + (v - mx) ** 2, 0);
  return { slope: sxy / sxx, intercept: my - (sxy / sxx) * mx };
}

/** Least-squares coefficients of y on x1 and x2 (with an intercept). */
export function twoSlopes(x1: number[], x2: number[], y: number[]) {
  const c = (v: number[]) => {
    const m = mean(v);
    return v.map((u) => u - m);
  };
  const a = c(x1);
  const b = c(x2);
  const z = c(y);
  const dot = (u: number[], v: number[]) => u.reduce((s, q, i) => s + q * v[i]!, 0);
  const aa = dot(a, a);
  const bb = dot(b, b);
  const ab = dot(a, b);
  const det = aa * bb - ab * ab;
  return [(bb * dot(a, z) - ab * dot(b, z)) / det, (aa * dot(b, z) - ab * dot(a, z)) / det] as const;
}

/** y = −x + gamma·h + noise, where x = link·h + noise. */
export function confoundedData(gamma: number, link: number, seed: number, n = 90) {
  const r = rng(seed);
  const h = Array.from({ length: n }, () => normal(r));
  const x = h.map((v) => link * v + 0.6 * normal(r));
  const y = x.map((v, i) => -v + gamma * h[i]! + 0.5 * normal(r));
  return { h, x, y };
}

export function coefficientCloud(corr: number, n: number, seed: number, count = 80) {
  const r = rng(seed);
  return Array.from({ length: count }, () => {
    const x1 = Array.from({ length: n }, () => normal(r));
    const x2 = x1.map((v) => corr * v + Math.sqrt(1 - corr * corr) * normal(r));
    const y = x1.map((v, i) => v + x2[i]! + normal(r));
    const [x, w] = twoSlopes(x1, x2, y);
    return { x, y: w };
  });
}

// ---------- paradoxes ----------
export const SIMPSON = { newMild: 0.9, newSevere: 0.5, oldMild: 700 / 820, oldSevere: 0.45 };
export const pooledRate = (mild: number, severe: number, severeShare: number) =>
  mild * (1 - severeShare) + severe * severeShare;

export function testRetest(rho: number, topShare: number, seed: number, n = 200) {
  const r = rng(seed);
  const points = Array.from({ length: n }, () => {
    const x = normal(r);
    return { x, y: rho * x + Math.sqrt(1 - rho * rho) * normal(r) };
  });
  const cut = quantile(
    points.map((p) => p.x),
    1 - topShare,
  );
  const top = points.filter((p) => p.x >= cut);
  return { points, cut, first: mean(top.map((p) => p.x)), second: mean(top.map((p) => p.y)) };
}

// ---------- hierarchical and MCMC ----------
export const poolEstimate = (ybar: number, n: number, sigma2: number, mu: number, tau2: number) =>
  ((n / sigma2) * ybar + mu / tau2) / (n / sigma2 + 1 / tau2);

export function groups(tau: number, size: number, seed: number, count = 12) {
  const r = rng(seed);
  const raw = Array.from({ length: count }, (_, i) => {
    const n = Math.max(2, Math.round(size * (0.2 + (1.8 * i) / (count - 1))));
    const truth = tau * normal(r);
    return { n, truth, ybar: truth + normal(r) / Math.sqrt(n) };
  });
  const mu = mean(raw.map((g) => g.ybar));
  return raw.map((g) => ({ ...g, complete: mu, partial: poolEstimate(g.ybar, g.n, 1, mu, tau * tau) }));
}

export const twoHumps = (x: number) => 0.65 * normalPdf((x + 1.5) / 0.7) + 0.35 * normalPdf(x - 2);

export function metropolis(step: number, count: number, seed: number, start: number) {
  const r = rng(seed);
  const chain = [start];
  let accepted = 0;
  let last = { proposal: start, ratio: 1, taken: true };
  for (let i = 0; i < count; i++) {
    const x = chain[chain.length - 1]!;
    const proposal = x + step * normal(r);
    const ratio = Math.min(1, twoHumps(proposal) / twoHumps(x));
    const taken = r() < ratio;
    if (taken) accepted++;
    chain.push(taken ? proposal : x);
    last = { proposal, ratio, taken };
  }
  return { chain, acceptance: count ? accepted / count : 0, last };
}

/** Effective sample size of an AR(1) chain with lag-one correlation rho. */
export const ar1Ess = (n: number, rho: number) => (n * (1 - rho)) / (1 + rho);

// ---------- experiments ----------
export function randomizedGroups(n: number, selfSelect: boolean, strength: number, seed: number) {
  const r = rng(seed);
  const users = Array.from({ length: n }, () => {
    const u = normal(r);
    const p = selfSelect ? 1 / (1 + Math.exp(-strength * u)) : 0.5;
    return { u, treated: r() < p, outcome: u + 0.5 * normal(r) };
  });
  const of = (t: boolean) => users.filter((x) => x.treated === t);
  const avg = (v: number[]) => (v.length ? mean(v) : 0);
  return {
    treated: of(true).map((x) => x.u),
    control: of(false).map((x) => x.u),
    effect: avg(of(true).map((x) => x.outcome)) - avg(of(false).map((x) => x.outcome)),
  };
}

export const zFor = (p: number) => {
  let lo = -9;
  let hi = 9;
  for (let i = 0; i < 70; i++) {
    const mid = (lo + hi) / 2;
    if (normalCdf(mid) < p) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
};

export const samplePerGroup = (base: number, delta: number, alpha = 0.05, power = 0.8) =>
  Math.ceil((2 * base * (1 - base) * (zFor(1 - alpha / 2) + zFor(power)) ** 2) / delta ** 2);

/** Cumulative z statistics at equally spaced looks, when nothing is going on (plus drift). */
export function zPath(looks: number, r: () => number, drift = 0) {
  let sum = 0;
  return Array.from({ length: looks }, (_, k) => {
    sum += normal(r) + drift / Math.sqrt(looks);
    return sum / Math.sqrt(k + 1);
  });
}

export function crossingRate(bounds: number[], sims: number, seed: number, drift = 0) {
  const r = rng(seed);
  let hits = 0;
  let looksUsed = 0;
  for (let s = 0; s < sims; s++) {
    const path = zPath(bounds.length, r, drift);
    const at = path.findIndex((z, k) => Math.abs(z) >= bounds[k]!);
    if (at >= 0) hits++;
    looksUsed += at >= 0 ? at + 1 : bounds.length;
  }
  return { rate: hits / sims, meanLooks: looksUsed / sims };
}

// Classic two-sided 5% constants for 1 to 8 equally spaced looks.
const POCOCK = [1.96, 2.178, 2.289, 2.361, 2.413, 2.453, 2.485, 2.512];
const OBF = [1.96, 1.977, 2.004, 2.024, 2.04, 2.053, 2.063, 2.072];
export function boundaries(kind: "pocock" | "obf", looks: number) {
  return Array.from({ length: looks }, (_, k) =>
    kind === "pocock" ? POCOCK[looks - 1]! : OBF[looks - 1]! * Math.sqrt(looks / (k + 1)),
  );
}

export const spent = (kind: "pocock" | "obf", t: number, alpha = 0.05) =>
  kind === "pocock"
    ? alpha * Math.log(1 + (Math.E - 1) * t)
    : 2 - 2 * normalCdf(zFor(1 - alpha / 2) / Math.sqrt(t));

/** Chi-square statistic for a planned 50/50 split (one degree of freedom). */
export const srmChi = (control: number, treatment: number) =>
  (control - treatment) ** 2 / (control + treatment);

/** Cumulative daily counts when a share of treatment users is lost before being logged. */
export function srmSeries(daily: number, loss: number, seed: number, days = 21) {
  const r = rng(seed);
  let control = 0;
  let treatment = 0;
  return Array.from({ length: days }, () => {
    const half = daily / 2;
    control += Math.round(half + Math.sqrt(half) * normal(r));
    treatment += Math.round(half * (1 - loss) + Math.sqrt(half * (1 - loss)) * normal(r));
    return { control, treatment, chi: srmChi(control, treatment) };
  });
}

export function cupedData(rho: number, effect: number, seed: number, n = 150) {
  const r = rng(seed);
  const users = Array.from({ length: n * 2 }, (_, i) => {
    const x = normal(r);
    const treated = i % 2 === 1;
    return { x, treated, y: rho * x + Math.sqrt(1 - rho * rho) * normal(r) + (treated ? effect : 0) };
  });
  const xs = users.map((u) => u.x);
  const theta = slope(
    xs,
    users.map((u) => u.y),
  ).slope;
  const mx = mean(xs);
  const adjusted = users.map((u) => ({ ...u, y: u.y - theta * (u.x - mx) }));
  const estimate = (list: typeof users) => {
    const a = list.filter((u) => u.treated).map((u) => u.y);
    const b = list.filter((u) => !u.treated).map((u) => u.y);
    return { diff: mean(a) - mean(b), se: Math.sqrt(variance(a) / a.length + variance(b) / b.length) };
  };
  return { users, adjusted, theta, raw: estimate(users), cuped: estimate(adjusted) };
}

/**
 * A shared supply of `capacity` orders and 100 customers. Treated customers demand (1 + boost)
 * times as much and, being more eager, are served first.
 */
export function market(boost: number, capacity: number, share: number) {
  const demandT = 100 * share * (1 + boost);
  const demandC = 100 * (1 - share);
  const servedT = Math.min(demandT, capacity);
  const servedC = Math.min(demandC, capacity - servedT);
  const perCustomerGap = servedT / (100 * share) - servedC / (100 * (1 - share));
  const launch = Math.min(capacity, 100 * (1 + boost)) - Math.min(capacity, 100);
  return { demandT, demandC, servedT, servedC, gap: perCustomerGap, launch: launch / 100 };
}

/** Hourly switchback: a true effect of 1, with the previous variant lingering for `carry` hours. */
export function switchback(period: number, carry: number, drop: boolean, seed: number, hours = 96) {
  const r = rng(seed);
  const blocks = Array.from({ length: Math.ceil(hours / period) }, () => (r() < 0.5 ? 1 : 0));
  const rows = Array.from({ length: hours }, (_, h) => {
    const block = Math.floor(h / period);
    const variant = blocks[block]!;
    const sinceSwitch = h % period;
    const previous = block > 0 ? blocks[block - 1]! : variant;
    const effective = sinceSwitch < carry ? previous : variant;
    return { variant, effective, dropped: drop && sinceSwitch < carry };
  });
  // expected estimate over random schedules: hours still showing the previous block add no
  // contrast (that block is a coin flip), so only the share of kept "own" hours counts
  const kept = Array.from({ length: period }, (_, s) => s).filter((s) => !(drop && s < carry));
  const own = kept.filter((s) => s >= carry).length;
  const expected = kept.length ? own / kept.length : Number.NaN;
  return { blocks, rows, expected };
}

// ---------- bandits ----------
function gamma(shape: number, r: () => number): number {
  if (shape < 1) return gamma(shape + 1, r) * Math.max(r(), 1e-12) ** (1 / shape);
  const d = shape - 1 / 3;
  const c = 1 / Math.sqrt(9 * d);
  for (;;) {
    const x = normal(r);
    const v = (1 + c * x) ** 3;
    if (v > 0 && Math.log(Math.max(r(), 1e-12)) < 0.5 * x * x + d - d * v + d * Math.log(v)) return d * v;
  }
}
export const betaSample = (a: number, b: number, r: () => number) => {
  const x = gamma(a, r);
  return x / (x + gamma(b, r));
};

export type Policy = "uniform" | "greedy" | "ucb" | "thompson";

export function runBandit(rates: number[], policy: Policy, rounds: number, seed: number, epsilon = 0.1) {
  const r = rng(seed);
  const wins = rates.map(() => 0);
  const pulls = rates.map(() => 0);
  const best = Math.max(...rates);
  let regret = 0;
  const curve: number[] = [];
  let draws: number[] = [];
  let played = -1;
  const argmax = (v: number[]) => v.reduce((b, x, i) => (x > v[b]! ? i : b), 0);
  for (let t = 1; t <= rounds; t++) {
    let arm: number;
    const average = pulls.map((n, i) => (n ? wins[i]! / n : 1));
    if (policy === "uniform") arm = (t - 1) % rates.length;
    else if (policy === "greedy") arm = r() < epsilon ? Math.floor(r() * rates.length) : argmax(average);
    else if (policy === "ucb")
      arm = argmax(pulls.map((n, i) => (n ? average[i]! + Math.sqrt((2 * Math.log(t)) / n) : 1e9)));
    else {
      draws = pulls.map((n, i) => betaSample(1 + wins[i]!, 1 + n - wins[i]!, r));
      arm = argmax(draws);
    }
    played = arm;
    pulls[arm]!++;
    if (r() < rates[arm]!) wins[arm]!++;
    regret += best - rates[arm]!;
    curve.push(regret);
  }
  return { wins, pulls, curve, draws, played };
}

export const ucbIndex = (average: number, n: number, t: number) => average + Math.sqrt((2 * Math.log(t)) / n);

// ---------- platform ----------
/** Which experiment (or none) a user falls into in each layer. */
export function layerAssignment(user: number, layers: number, experiments: number) {
  return Array.from({ length: layers }, (_, layer) => {
    // a small integer hash, mixed differently for every layer
    let h = (user + 1) * 2654435761 + (layer + 1) * 40503;
    h = Math.imul(h ^ (h >>> 15), 2246822519) >>> 0;
    h = (h ^ (h >>> 13)) >>> 0;
    const bucket = h % 100;
    const size = Math.floor(100 / (experiments + 1));
    const exp = Math.floor(bucket / size);
    return { layer, bucket, experiment: exp < experiments ? exp : null };
  });
}

/** Repeated samples from a fixed rate: a Wilson interval and a Beta credible interval for each. */
export function intervalCoverage(strength: number, n: number, rate: number, seed: number, count: number) {
  const r = rng(seed);
  return Array.from({ length: count }, () => {
    let wins = 0;
    for (let i = 0; i < n; i++) if (r() < rate) wins++;
    const a = 1 + strength / 2 + wins;
    const b = 1 + strength / 2 + n - wins;
    return {
      confidence: wilsonInterval(wins, n),
      credible: [betaQuantile(0.025, a, b), betaQuantile(0.975, a, b)] as [number, number],
    };
  });
}

/** Successes among trials numbered `from` to `from + count - 1`; each trial keeps its own draw. */
export function successes(rate: number, from: number, count: number) {
  const r = rng(7000);
  let wins = 0;
  for (let i = 0; i < from + count; i++) {
    const u = r();
    if (i >= from && u < rate) wins++;
  }
  return wins;
}

/** The constant boundary that keeps the chance of ever crossing, over all looks, at `alpha`. */
export function calibratedConstant(looks: number, alpha: number, sims: number, seed: number) {
  const r = rng(seed);
  const maxima = Array.from({ length: sims }, () => Math.max(...zPath(looks, r).map(Math.abs)));
  return quantile(maxima, 1 - alpha);
}

/** Share of null experiments that have crossed their boundary by each look. */
export function cumulativeCrossing(bounds: number[], sims: number, seed: number) {
  const r = rng(seed);
  const first = bounds.map(() => 0);
  for (let s = 0; s < sims; s++) {
    const at = zPath(bounds.length, r).findIndex((z, k) => Math.abs(z) >= bounds[k]!);
    if (at >= 0) first[at]!++;
  }
  let sum = 0;
  return first.map((c) => (sum += c) / sims);
}

export type Verdict = "pass" | "fail" | "inconclusive";

/**
 * A metric's change in percent with a 95% interval, judged against a limit. `sd` is the
 * per-user standard deviation of the percent change; `n` is the number of users per group.
 */
export function judge(change: number, sd: number, n: number, limit: number, higherIsBetter: boolean) {
  const half = 1.96 * sd * Math.sqrt(2 / n);
  const lo = change - half;
  const hi = change + half;
  const good = higherIsBetter ? lo > limit : hi < limit;
  const bad = higherIsBetter ? hi < limit : lo > limit;
  const verdict: Verdict = good ? "pass" : bad ? "fail" : "inconclusive";
  return { lo, hi, verdict };
}

export const powerOf = (effect: number, n: number, alpha: number) => {
  const shift = effect / Math.sqrt(2 / n);
  const z = zFor(1 - alpha / 2);
  return 1 - normalCdf(z - shift) + normalCdf(-z - shift);
};

/** Cumulative regret averaged over a few independent runs. */
export function meanRegret(
  rates: number[],
  policy: Policy,
  rounds: number,
  seed: number,
  epsilon: number,
  runs = 10,
) {
  const total = Array.from({ length: rounds }, () => 0);
  for (let k = 0; k < runs; k++) {
    runBandit(rates, policy, rounds, seed * 100 + k, epsilon).curve.forEach((v, t) => (total[t]! += v));
  }
  return total.map((v) => v / runs);
}
