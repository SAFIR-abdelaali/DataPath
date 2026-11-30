import { describe, expect, it } from "vitest";
import { errorsByDegree, learningCurve } from "@/animations/lib/ml-fit";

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
