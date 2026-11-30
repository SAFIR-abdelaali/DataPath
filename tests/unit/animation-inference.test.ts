// Batch 4 scenes: the worked numbers quoted in the inference and experimentation lessons.
import { describe, expect, it } from "vitest";
import {
  ar1Ess,
  betaQuantile,
  boundaries,
  calibratedConstant,
  coefficientCloud,
  crossingRate,
  cumulativeCrossing,
  cupedData,
  gaussLogLik,
  gaussMle,
  intervalCoverage,
  judge,
  layerAssignment,
  market,
  meanRegret,
  metropolis,
  pairedT,
  permutation,
  poolEstimate,
  pooledRate,
  powerOf,
  rejections,
  runBandit,
  samplePerGroup,
  SIMPSON,
  spent,
  srmChi,
  srmSeries,
  switchback,
  testRetest,
  twoSlopes,
  ucbIndex,
  welch,
} from "@/animations/lib/inference";
import { mean, sd } from "@/animations/lib/stats";

/** A sample with an exact mean and standard deviation. */
function exact(n: number, m: number, s: number) {
  const raw = Array.from({ length: n }, (_, i) => i);
  const rm = mean(raw);
  const rs = sd(raw);
  return raw.map((v) => m + (s * (v - rm)) / rs);
}

describe("estimation and likelihood", () => {
  it("variance estimators: larger divisors lower the squared error", () => {
    const mse = (divisor: number, n = 8) => (2 * (n - 1)) / divisor ** 2 + ((n - 1) / divisor - 1) ** 2;
    expect(mse(7)).toBeCloseTo(0.286, 3);
    expect(mse(8)).toBeCloseTo(0.234, 3);
    expect(mse(9)).toBeCloseTo(0.222, 3);
  });
  it("seven heads in ten tosses", () => {
    const logLik = (p: number) => 7 * Math.log(p) + 3 * Math.log(1 - p);
    expect(logLik(0.7)).toBeCloseTo(-6.109, 3);
    expect(logLik(0.5)).toBeCloseTo(-6.931, 3);
    expect((2 + 7 - 1) / (2 + 2 + 10 - 2)).toBeCloseTo(0.667, 3);
  });
  it("the normal maximum likelihood estimate beats its neighbours", () => {
    const data = [1, 2, 4, 7];
    const { mu, sigma } = gaussMle(data);
    const best = gaussLogLik(data, mu, sigma);
    for (const [dm, ds] of [
      [0.1, 0],
      [-0.1, 0],
      [0, 0.1],
      [0, -0.1],
    ] as const)
      expect(gaussLogLik(data, mu + dm, sigma + ds)).toBeLessThan(best);
  });
});

describe("tests and multiple testing", () => {
  it("Welch differs from Student when spreads and sizes differ", () => {
    const small = exact(10, 20, 4);
    const large = exact(40, 17, 10);
    const w = welch(large, small);
    expect(w.t).toBeCloseTo(1.48, 2);
    expect(w.df).toBeCloseTo(37.8, 1);
    const pooled = (9 * 16 + 39 * 100) / 48;
    expect(3 / Math.sqrt(pooled * (1 / 10 + 1 / 40))).toBeCloseTo(0.92, 2);
  });
  it("pairing removes variation between users", () => {
    const before = [12, 15, 11, 18, 14];
    const after = [14, 16, 14, 19, 16];
    expect(pairedT(before, after).t).toBeCloseTo(4.8, 1);
    expect(welch(before, after).t).toBeCloseTo(1.18, 2);
  });
  it("the two-proportion example", () => {
    const pooled = 450 / 8000;
    expect(0.0125 / Math.sqrt(pooled * (1 - pooled) * (2 / 4000))).toBeCloseTo(2.43, 2);
  });
  it("Bonferroni, Holm and BH reject 1, 1 and 3 of ten", () => {
    const p = [0.001, 0.008, 0.012, 0.041, 0.049, 0.2, 0.35, 0.52, 0.7, 0.91];
    const count = (m: "none" | "bonferroni" | "holm" | "bh") => rejections(p, m).filter(Boolean).length;
    expect([count("none"), count("bonferroni"), count("holm"), count("bh")]).toEqual([5, 1, 1, 3]);
  });
});

describe("resampling and regression", () => {
  it("the permutation example approaches p = 0.2", () => {
    const r = permutation([8, 9], [5, 6, 7], 20000, 3);
    expect(r.observed).toBeCloseTo(2.5, 10);
    expect(r.p).toBeGreaterThan(0.18);
    expect(r.p).toBeLessThan(0.22);
  });
  it("two-predictor least squares recovers an exact plane", () => {
    const x1 = [0, 1, 2, 3, 4];
    const x2 = [1, 0, 2, 5, 3];
    const y = x1.map((v, i) => 4 - 2 * v + 5 * x2[i]!);
    const [a, b] = twoSlopes(x1, x2, y);
    expect(a).toBeCloseTo(-2, 8);
    expect(b).toBeCloseTo(5, 8);
  });
  it("variance inflation factors, and wider coefficients under correlation", () => {
    expect(1 / (1 - 0.9 ** 2)).toBeCloseTo(5.26, 2);
    expect(1 / (1 - 0.99 ** 2)).toBeCloseTo(50.3, 1);
    const spread = (c: number) => sd(coefficientCloud(c, 40, 3).map((v) => v.x));
    expect(spread(0.99)).toBeGreaterThan(4 * spread(0));
  });
});

describe("paradoxes and Bayesian methods", () => {
  it("Simpson's reversal, and its removal at an equal mix", () => {
    expect(pooledRate(SIMPSON.newMild, SIMPSON.newSevere, 0.9)).toBeCloseTo(0.54, 3);
    expect(pooledRate(SIMPSON.oldMild, SIMPSON.oldSevere, 200 / 1020)).toBeCloseTo(0.775, 3);
    expect(pooledRate(SIMPSON.newMild, SIMPSON.newSevere, 0.5)).toBeCloseTo(0.7, 3);
    expect(pooledRate(SIMPSON.oldMild, SIMPSON.oldSevere, 0.5)).toBeCloseTo(0.652, 3);
  });
  it("regression to the mean scales with the correlation", () => {
    const d = testRetest(0.5, 0.1, 4, 5000);
    expect(d.second / d.first).toBeCloseTo(0.5, 1);
  });
  it("the screening example", () => {
    expect(99 / (99 + 4995)).toBeCloseTo(0.019, 3);
  });
  it("beta posteriors and their quantiles", () => {
    expect(13 / 52).toBe(0.25);
    expect(32 / 150).toBeCloseTo(0.213, 3);
    expect(betaQuantile(0.5, 1, 1)).toBeCloseTo(0.5, 6);
    expect(betaQuantile(0.025, 13, 39)).toBeLessThan(0.25);
    expect(betaQuantile(0.975, 13, 39)).toBeGreaterThan(0.25);
  });
  it("a strong prior far from the truth lowers credible coverage", () => {
    const share = (strength: number) => {
      const runs = intervalCoverage(strength, 20, 0.15, 2, 300);
      return runs.filter((r) => r.credible[0] <= 0.15 && 0.15 <= r.credible[1]).length / 300;
    };
    expect(share(0)).toBeGreaterThan(0.9);
    expect(share(100)).toBeLessThan(0.2);
  });
  it("partial pooling shrinks the small store most", () => {
    expect(poolEstimate(0.3, 20, 0.09, 0.1, 0.03 ** 2)).toBeCloseTo(0.133, 3);
    expect(poolEstimate(0.15, 2000, 0.09, 0.1, 0.03 ** 2)).toBeCloseTo(0.148, 3);
  });
  it("autocorrelation costs effective samples", () => {
    expect(Math.round(ar1Ess(4000, 0.9))).toBe(211);
  });
  it("huge Metropolis steps are mostly rejected, tiny ones mostly accepted", () => {
    expect(metropolis(0.05, 2000, 1, 0).acceptance).toBeGreaterThan(0.9);
    expect(metropolis(12, 2000, 1, 0).acceptance).toBeLessThan(0.3);
  });
});

describe("experiments", () => {
  it("sample size for 5% baseline and half a point", () => {
    const n = samplePerGroup(0.05, 0.005);
    expect(n).toBeGreaterThan(29700);
    expect(n).toBeLessThan(29900);
    expect(samplePerGroup(0.05, 0.0025) / n).toBeCloseTo(4, 2);
  });
  it("power is the level at no effect and rises with the effect", () => {
    expect(powerOf(0, 300, 0.05)).toBeCloseTo(0.05, 3);
    expect(powerOf(0.4, 300, 0.05)).toBeGreaterThan(0.99);
  });
  it("sample ratio mismatch statistics", () => {
    expect(srmChi(5200, 4800)).toBe(16);
    expect(srmChi(5050, 4950)).toBe(1);
    expect(srmSeries(5000, 0.05, 1).at(-1)!.chi).toBeGreaterThan(12.12);
  });
  it("five unadjusted looks give about 14% false positives", () => {
    const { rate } = crossingRate(Array(5).fill(1.96), 100000, 1);
    expect(rate).toBeGreaterThan(0.135);
    expect(rate).toBeLessThan(0.148);
  });
  it("a constant boundary near 2.41 restores 5% over five looks", () => {
    expect(calibratedConstant(5, 0.05, 100000, 2)).toBeCloseTo(2.41, 1);
    for (const kind of ["pocock", "obf"] as const) {
      const { rate } = crossingRate(boundaries(kind, 5), 100000, 3);
      expect(rate).toBeGreaterThan(0.045);
      expect(rate).toBeLessThan(0.055);
    }
  });
  it("error spent is non-decreasing and ends at the false positive rate", () => {
    const curve = cumulativeCrossing(boundaries("obf", 5), 20000, 8);
    curve.slice(1).forEach((v, i) => expect(v).toBeGreaterThanOrEqual(curve[i]!));
    expect(curve.at(-1)).toBeCloseTo(crossingRate(boundaries("obf", 5), 20000, 8).rate, 10);
  });
  it("spending functions at half the information", () => {
    expect(spent("obf", 0.5)).toBeCloseTo(0.0056, 3);
    expect(spent("pocock", 0.5)).toBeCloseTo(0.031, 3);
    expect(spent("obf", 1)).toBeCloseTo(0.05, 4);
    expect(spent("pocock", 1)).toBeCloseTo(0.05, 4);
  });
  it("CUPED removes about the squared correlation of the variance", () => {
    expect(1 - 0.7 ** 2).toBeCloseTo(0.51, 10);
    expect(15 - 0.8 * (14 - 10)).toBeCloseTo(11.8, 10);
    const d = cupedData(0.7, 0.3, 2, 2000);
    expect((d.cuped.se / d.raw.se) ** 2).toBeCloseTo(0.51, 1);
  });
  it("delta-method and naive standard errors of a ratio", () => {
    const delta = 5 / 400 + (4 * 150) / 160000 - (2 * 2 * 20) / 8000;
    expect(Math.sqrt(delta / 1000)).toBeCloseTo(0.0025, 5);
    expect(Math.sqrt((0.1 * 0.9) / 20000)).toBeCloseTo(0.0021, 4);
  });
  it("a guardrail passes, fails or stays unclear", () => {
    expect(judge(2, 150, 100000, 0, true).verdict).toBe("pass");
    expect(judge(-4, 100, 100000, -1, true).verdict).toBe("fail");
    expect(judge(-0.5, 100, 100000, -1, true).verdict).toBe("inconclusive");
    expect(judge(8, 60, 100000, 3, false).verdict).toBe("fail");
  });
  it("shared supply: a test gap that a full launch does not deliver", () => {
    const m = market(0.2, 100, 0.5);
    expect([m.servedT, m.servedC]).toEqual([60, 40]);
    expect(m.launch).toBe(0);
    expect(1 + (500 - 1) * 0.02).toBeCloseTo(10.98, 10);
  });
  it("dropping carryover hours removes the bias", () => {
    expect(switchback(6, 2, false, 1).expected).toBeCloseTo(4 / 6, 10);
    expect(switchback(6, 2, true, 1).expected).toBe(1);
    expect(switchback(2, 4, true, 1).expected).toBeNaN();
  });
  it("UCB indices and the regret of an equal split", () => {
    expect(ucbIndex(0.5, 10, 12)).toBeCloseTo(1.205, 3);
    expect(ucbIndex(0.4, 2, 12)).toBeCloseTo(1.976, 3);
    expect(runBandit([0.12, 0.1], "uniform", 10000, 1).curve.at(-1)).toBeCloseTo(100, 6);
  });
  it("adaptive policies lose less than an equal split", () => {
    const last = (policy: "uniform" | "ucb" | "thompson") =>
      meanRegret([0.5, 0.3], policy, 2000, 1, 0.1).at(-1)!;
    expect(last("thompson")).toBeLessThan(last("uniform") / 3);
    expect(last("ucb")).toBeLessThan(last("uniform") / 2);
  });
  it("layer assignment is deterministic and within range", () => {
    expect(layerAssignment(7, 4, 3)).toEqual(layerAssignment(7, 4, 3));
    for (const r of layerAssignment(7, 6, 5)) {
      expect(r.bucket).toBeGreaterThanOrEqual(0);
      expect(r.bucket).toBeLessThan(100);
    }
  });
});
