import { describe, expect, it } from "vitest";
import {
  DISTRIBUTIONS,
  binomialTest,
  boxStats,
  conditionalOf,
  histogram,
  intervalRain,
  mean,
  median,
  moments,
  niceMax,
  patternPoints,
  pearson,
  posterior,
  quantile,
  runningMean,
  sampleMeans,
  sampleSizeForPower,
  screening,
  sd,
  skewedSample,
  spearman,
  tCritical,
  variance,
  waldInterval,
  wilsonInterval,
  zCritical,
  zTest,
  meanInterval,
  type DistId,
} from "@/animations/lib/stats";
import { rng } from "@/animations/lib/data";

describe("descriptive statistics (fnd.stats.descriptive)", () => {
  const salaries = [38, 40, 41, 43, 45, 47, 52, 400];
  const box = [2, 4, 4, 5, 7, 8, 9, 10, 12, 30];
  it("matches the salary example", () => {
    expect(mean(salaries)).toBe(88.25);
    expect(median(salaries)).toBe(44);
    expect(median(salaries.slice(0, -1))).toBe(43);
  });
  it("matches both variance divisors", () => {
    const x = [2, 4, 4, 4, 5, 5, 7, 9];
    expect(variance(x, 0)).toBe(4);
    expect(variance(x)).toBeCloseTo(4.571, 3);
  });
  it("builds the box plot under both quartile rules", () => {
    const a = boxStats(box, "linear");
    expect([a.q1, a.median, a.q3, a.iqr]).toEqual([4.25, 7.5, 9.75, 5.5]);
    expect([a.lowerFence, a.upperFence, a.low, a.high]).toEqual([-4, 18, 2, 12]);
    expect(a.outliers).toEqual([30]);
    const b = boxStats(box, "nplus1");
    expect([b.q1, b.q3]).toEqual([4, 10.5]);
  });
  it("clamps quantiles to the data and pulls the mean with skew", () => {
    expect(quantile([1, 2, 3], 0.99, "nplus1")).toBe(3);
    const symmetric = skewedSample(200, 0, 4);
    const skewed = skewedSample(200, 1, 4);
    expect(Math.abs(mean(symmetric) - median(symmetric))).toBeLessThan(1);
    expect(mean(skewed) - median(skewed)).toBeGreaterThan(2);
  });
});

describe("distributions (fnd.stats.distributions, random-variables)", () => {
  const { binomial, poisson, exponential, geometric, normal } = DISTRIBUTIONS;
  it("reproduces the lesson probabilities", () => {
    expect(binomial.pdf(0, [20, 0.1])).toBeCloseTo(0.1216, 4);
    const upTo4 = [0, 1, 2, 3, 4].reduce((s, k) => s + binomial.pdf(k, [20, 0.1]), 0);
    expect(1 - upTo4).toBeCloseTo(0.043, 3);
    expect(binomial.pdf(0, [1000, 0.002])).toBeCloseTo(0.1351, 4);
    expect(poisson.pdf(0, [2])).toBeCloseTo(0.1353, 4);
    expect(geometric.mean([1 / 6])).toBeCloseTo(6);
    expect(geometric.variance([1 / 6])).toBeCloseTo(30);
    expect(normal.mean([1, 2])).toBe(1);
    expect(Math.exp(-0.5 * 2) / Math.exp(-0.5 * 0)).toBeCloseTo(exponential.pdf(2, [0.5]) / 0.5);
  });
  it("has total probability one and stated moments for every family", () => {
    for (const [id, d] of Object.entries(DISTRIBUTIONS) as [DistId, (typeof DISTRIBUTIONS)[DistId]][]) {
      const p = d.params.map((q) => q.value);
      let total = 0;
      if (d.discrete) for (let k = 0; k <= 200; k++) total += d.pdf(k, p);
      else {
        const [lo, hi] = id === "t" ? [-2000, 2000] : id === "beta" ? [0, 1] : [-40, 80];
        const steps = 400000;
        const w = (hi - lo) / steps;
        for (let i = 0; i < steps; i++) total += d.pdf(lo + (i + 0.5) * w, p) * w;
      }
      expect(total, id).toBeCloseTo(1, 3);
      const m = d.mean(p);
      const v = d.variance(p);
      if (m !== null && v !== null) {
        const r = rng(11);
        const xs = Array.from({ length: 40000 }, () => d.sample(p, r));
        expect(Math.abs(mean(xs) - m), `${id} mean`).toBeLessThan(4 * Math.sqrt(v / xs.length) + 0.01);
        expect(sd(xs) ** 2 / v, `${id} variance`).toBeGreaterThan(0.85);
        expect(sd(xs) ** 2 / v, `${id} variance`).toBeLessThan(1.15);
      }
    }
  });
  it("matches the lottery moments", () => {
    const m = moments([
      { x: 0, p: 0.88 },
      { x: 5, p: 0.1 },
      { x: 100, p: 0.02 },
    ]);
    expect(m.mean).toBeCloseTo(2.5);
    expect(m.variance).toBeCloseTo(196.25);
  });
  it("makes histogram densities integrate to the share inside, with round axes", () => {
    const bins = histogram([0.1, 0.2, 0.6, 5], 0, 1, 2);
    expect(bins.map((b) => b.count)).toEqual([2, 1]);
    expect(bins.reduce((s, b) => s + b.density * (b.x1 - b.x0), 0)).toBeCloseTo(0.75);
    expect(niceMax(0.37)).toBe(0.4);
    expect(niceMax(1.01)).toBe(2);
    expect(niceMax(0)).toBe(1);
  });
});

describe("sampling (fnd.stats.sampling-clt)", () => {
  it("shrinks the spread of sample means like sigma over root n", () => {
    const means = sampleMeans("skewed", 30, 4000, 3);
    expect(mean(means)).toBeCloseTo(1, 1);
    expect(sd(means)).toBeCloseTo(1 / Math.sqrt(30), 2);
  });
  it("does not shrink for the heavy-tailed population", () => {
    const spread = (n: number) => {
      const m = sampleMeans("heavy", n, 4000, 5);
      return quantile(m, 0.75) - quantile(m, 0.25);
    };
    expect(spread(100) / spread(1)).toBeGreaterThan(0.7);
  });
  it("runs an average toward the mean", () => {
    const run = runningMean("die", 20000, 8);
    expect(run.at(-1)).toBeCloseTo(3.5, 1);
  });
});

describe("association (fnd.stats.joint-multivariate)", () => {
  const x = [1, 2, 3, 4, 5];
  const y = x.map((v) => v ** 3);
  it("matches Pearson and Spearman for the cubic", () => {
    expect(pearson(x, y)).toBeCloseTo(0.943, 3);
    expect(spearman(x, y)).toBeCloseTo(1);
  });
  it("sees nothing in a symmetric U, and is fooled by one outlier less by rank", () => {
    expect(pearson([-1, 0, 1], [1, 0, 1])).toBeCloseTo(0);
    const cloud = patternPoints("outlier", 0.5, 2);
    const withPoint = [...cloud, { x: 0.95, y: 0.95 }];
    const xs = withPoint.map((p) => p.x);
    const ys = withPoint.map((p) => p.y);
    expect(pearson(xs, ys)).toBeGreaterThan(0.45);
    expect(Math.abs(spearman(xs, ys))).toBeLessThan(pearson(xs, ys) - 0.15);
  });
  it("conditions the bivariate normal", () => {
    const c = conditionalOf(1, 1, 2, 0.6);
    expect(c.mean).toBeCloseTo(1.2);
    expect(c.sd).toBeCloseTo(1.6);
  });
});

describe("Bayes (fnd.stats.conditional-bayes)", () => {
  it("matches the screening examples", () => {
    expect(posterior(0.02, 0.95, 0.1)).toBeCloseTo(0.162, 3);
    expect(posterior(0.01, 0.9, 0.05)).toBeCloseTo(0.1538, 4);
    const once = screening(0.02, 0.95, 0.9);
    expect([once.truePos, once.falsePos, once.falseNeg, once.trueNeg]).toEqual([19, 98, 1, 882]);
    expect(screening(0.02, 0.95, 0.9, 1000, 2).ppv).toBeCloseTo(0.648, 3);
  });
});

describe("tests and intervals", () => {
  it("matches the coin example (fnd.stats.hypothesis-testing)", () => {
    expect(binomialTest(60, 100).pValue).toBeCloseTo(0.0569, 4);
    expect(binomialTest(60, 100, 0.5, "greater").pValue).toBeCloseTo(0.0284, 4);
    expect(binomialTest(40, 100, 0.5, "less").pValue).toBeCloseTo(0.0284, 4);
    expect(binomialTest(50, 100).pValue).toBeCloseTo(1);
  });
  it("matches the power and sample size example", () => {
    expect(zTest(3, 10, 100, 0.05, false).power).toBeCloseTo(0.851, 3);
    expect(zTest(3, 10, 100, 0.05, true).power).toBeCloseTo(0.912, 3);
    expect(zTest(0, 10, 100, 0.05, false).power).toBeCloseTo(0.05, 4);
    expect(sampleSizeForPower(3, 10, 0.05, 0.8)).toBe(88);
    expect(sampleSizeForPower(3, 10, 0.05, 0.9)).toBe(117);
  });
  it("has the critical values in the lesson table (fnd.stats.confidence-intervals)", () => {
    expect(zCritical(0.95)).toBeCloseTo(1.96, 2);
    expect(zCritical(0.99)).toBeCloseTo(2.576, 3);
    expect(tCritical(4, 0.95)).toBeCloseTo(2.776, 3);
    expect(tCritical(9, 0.95)).toBeCloseTo(2.262, 3);
    expect(tCritical(29, 0.95)).toBeCloseTo(2.045, 3);
    expect(tCritical(99, 0.95)).toBeCloseTo(1.984, 3);
  });
  it("matches the mean and proportion intervals", () => {
    const [lo, hi] = meanInterval(52, 12, 64, tCritical(63, 0.95));
    expect(lo).toBeCloseTo(49, 1);
    expect(hi).toBeCloseTo(55, 1);
    const wald = waldInterval(8, 50);
    expect(wald[0]).toBeCloseTo(0.058, 3);
    expect(wald[1]).toBeCloseTo(0.262, 3);
    const wilson = wilsonInterval(8, 50);
    expect(wilson[0]).toBeCloseTo(0.083, 3);
    expect(wilson[1]).toBeCloseTo(0.285, 3);
    expect(waldInterval(0, 30)).toEqual([0, 0]);
    expect(wilsonInterval(0, 30)[1]).toBeCloseTo(0.114, 3);
    // the screening case
    expect(wilsonInterval(180, 200)[0]).toBeCloseTo(0.851, 3);
  });
  it("covers at about the stated rate, except Wald on a rare proportion", () => {
    const share = (method: Parameters<typeof intervalRain>[0], n: number, p: number) => {
      const rows = intervalRain(method, { n, level: 0.95, p, count: 4000, seed: 21 });
      return rows.filter((r) => r.covers).length / rows.length;
    };
    expect(share("z", 20, 0.5)).toBeCloseTo(0.95, 1);
    expect(share("t", 5, 0.5)).toBeGreaterThan(0.935);
    expect(share("wald", 20, 0.05)).toBeLessThan(0.8);
    expect(share("wilson", 20, 0.05)).toBeGreaterThan(0.9);
  });
});
