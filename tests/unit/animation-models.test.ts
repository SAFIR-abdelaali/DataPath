import { describe, expect, it } from "vitest";
import { blobs, linearData, rng, diagonal } from "@/animations/lib/data";
import {
  leastSquares,
  leastAbsolute,
  knnProba,
  fitLogistic,
  fitLinearSvm,
  splitScan,
  gini,
  entropy,
  growTree,
  treeProba,
  trainAccuracy,
  treeRects,
  fitForest,
  boost,
} from "@/animations/lib/models";

describe("data generators", () => {
  it("are deterministic for a seed", () => {
    expect(blobs(10, 3)).toEqual(blobs(10, 3));
    expect(rng(1)()).not.toEqual(rng(2)());
  });
});

describe("regression", () => {
  it("least squares matches the lesson's worked example", () => {
    const fit = leastSquares([
      { x: 1, y: 2 },
      { x: 2, y: 3 },
      { x: 3, y: 5 },
      { x: 4, y: 6 },
    ]);
    expect(fit.slope).toBeCloseTo(1.4);
    expect(fit.intercept).toBeCloseTo(0.5);
  });
  it("least absolute deviations resists a single outlier better than OLS", () => {
    const pts = linearData(40, 2, 0.6, 0.2, 0.02);
    pts.push({ x: 0.9, y: 5 });
    expect(Math.abs(leastAbsolute(pts).slope - 0.6)).toBeLessThan(Math.abs(leastSquares(pts).slope - 0.6));
  });
});

describe("classifiers", () => {
  const data = blobs(120, 5, 0.08);
  it("kNN, logistic and SVM separate well-separated blobs", () => {
    expect(trainAccuracy((q) => knnProba(data, q, 5), data)).toBeGreaterThan(0.9);
    expect(trainAccuracy(fitLogistic(data).predict, data)).toBeGreaterThan(0.9);
    const svm = fitLinearSvm(data, 1);
    expect(trainAccuracy((q) => (svm.f(q) > 0 ? 1 : 0), data)).toBeGreaterThan(0.9);
    expect(svm.marginWidth).toBeGreaterThan(0);
  });
  it("larger C narrows the SVM margin", () => {
    const d = diagonal(80, 9, 0.15);
    expect(fitLinearSvm(d, 100).marginWidth).toBeLessThan(fitLinearSvm(d, 0.05).marginWidth);
  });
});

describe("trees", () => {
  it("impurity functions match the decision-tree lesson", () => {
    expect(gini(8, 10)).toBeCloseTo(0.32);
    expect(entropy(8, 10)).toBeCloseTo(0.722, 3);
    expect(gini(0, 4)).toBe(0);
  });
  it("split scan finds a perfect threshold on separable data", () => {
    const pts = [0.1, 0.2, 0.3, 0.7, 0.8, 0.9].map((x, i) => ({
      x,
      y: 0.5,
      label: (i >= 3 ? 1 : 0) as 0 | 1,
    }));
    const best = splitScan(pts, "x").reduce((a, b) => (b.gain > a.gain ? b : a));
    expect(best.threshold).toBeCloseTo(0.5);
    expect(best.gain).toBeCloseTo(0.5);
  });
  it("deeper trees fit training data more closely and leaves tile the square", () => {
    const d = blobs(150, 11, 0.16);
    const shallow = growTree(d, { maxDepth: 1 });
    const deep = growTree(d, { maxDepth: 12 });
    expect(trainAccuracy((q) => treeProba(deep, q), d)).toBeGreaterThan(
      trainAccuracy((q) => treeProba(shallow, q), d),
    );
    const area = treeRects(deep).reduce((s, r) => s + (r.x1 - r.x0) * (r.y1 - r.y0), 0);
    expect(area).toBeCloseTo(1);
  });
  it("forest probabilities are averages in [0,1]", () => {
    const f = fitForest(blobs(80, 4), 15);
    const p = f.predict({ x: 0.5, y: 0.5 });
    expect(p).toBeGreaterThanOrEqual(0);
    expect(p).toBeLessThanOrEqual(1);
  });
});

describe("boosting", () => {
  it("reproduces the hand-worked two rounds from the lesson", () => {
    const b = boost([1, 2, 3, 4], [1, 2, 6, 7], 2, 0.5);
    expect(b.mse[0]).toBeCloseTo(6.5);
    expect(b.mse[1]).toBeCloseTo(1.8125);
    expect(b.mse[2]).toBeCloseTo(0.640625);
    expect(b.predict(1)).toBeCloseTo(2.125);
  });
});
