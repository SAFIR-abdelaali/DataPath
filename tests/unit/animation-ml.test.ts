import { describe, expect, it } from "vitest";
import { errorsByDegree, learningCurve } from "@/animations/lib/ml-fit";
import {
  absoluteLoss,
  bestConstant,
  coefficientPath,
  constrained,
  elasticNet,
  huberLoss,
  posterior,
  squaredLoss,
} from "@/animations/lib/ml-linear";

describe("generalization scenes", () => {
  it("lets training error only fall as the degree rises, while held-out error turns up", () => {
    const rows = errorsByDegree(18, 0.14, 4);
    for (let i = 1; i < rows.length; i++)
      expect(rows[i]!.train).toBeLessThanOrEqual(rows[i - 1]!.train + 1e-6);
    const best = rows.reduce((b, r) => (r.test < b.test ? r : b));
    expect(best.degree).toBeGreaterThan(1);
    expect(rows[rows.length - 1]!.test).toBeGreaterThan(best.test);
  });
  it("shows high bias as curves that meet high, and high variance as a closing gap", () => {
    const noise = 0.14;
    const simple = learningCurve(1, noise).at(-1)!;
    expect(simple.val).toBeGreaterThan(2 * noise * noise);
    expect(simple.val - simple.train).toBeLessThan(noise * noise * 0.5);
    const flexible = learningCurve(11, noise);
    const gap = (r: { train: number; val: number }) => r.val - r.train;
    expect(gap(flexible[0]!)).toBeGreaterThan(gap(flexible.at(-1)!) * 3);
  });
});

describe("linear-model scenes", () => {
  it("gives an exact zero at a corner of the L1 region but not on the L2 circle", () => {
    expect(constrained("l1", 1.1, [2.2, 0.9], 0.3)[1]).toBe(0);
    expect(constrained("l2", 1.1, [2.2, 0.9], 0.3).every((v) => v !== 0)).toBe(true);
    expect(constrained("l1", 3.1, [2.2, 0.9], 0.3)).toEqual([2.2, 0.9]);
  });
  it("starts the lasso path at zero and keeps ridge dense", () => {
    const lasso = coefficientPath(1);
    expect(lasso[0]!.beta.every((b) => b === 0)).toBe(true);
    expect(lasso.at(-1)!.beta.filter((b) => b !== 0).length).toBeGreaterThanOrEqual(4);
    expect(coefficientPath(0)[10]!.beta.every((b) => b !== 0)).toBe(true);
  });
  it("soft-thresholds a single standardized feature", () => {
    const x = [1, -1, 1, -1];
    const [beta] = elasticNet(
      [x],
      x.map((v) => 0.7 * v),
      0.2,
      1,
    );
    expect(beta).toBeCloseTo(0.5, 6);
  });
  it("reproduces the one-dimensional LDA boundary from the lesson", () => {
    const a = { mean: [2, 0] as [number, number], cov: [4, 0, 1] as [number, number, number], prior: 0.8 };
    const b = { ...a, mean: [6, 0] as [number, number], prior: 0.2 };
    expect(posterior(a, b, 5.386, 0)).toBeCloseTo(0.5, 3);
  });
  it("finds the mean, median and Huber constants from the worked example", () => {
    const data = [2, 3, 3, 4, 18];
    expect(bestConstant(data, squaredLoss)).toBeCloseTo(6, 2);
    expect(bestConstant(data, absoluteLoss)).toBeCloseTo(3, 2);
    expect(bestConstant(data, (r) => huberLoss(r, 1))).toBeCloseTo(3.33, 2);
  });
});
