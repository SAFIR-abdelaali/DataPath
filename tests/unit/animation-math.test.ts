import { describe, expect, it } from "vitest";
import {
  CURVES,
  FIELDS,
  apply,
  bestRate,
  binnedBell,
  cosine,
  crossEntropyBits,
  det,
  directionalSlope,
  eigen2,
  entropyBits,
  klBits,
  multiply,
  normalize,
  project,
  quadraticDescent,
  rankOne,
  secantSlope,
  stabilityLimit,
  svd2,
  twoDraws,
  vennCells,
  type Mat2,
} from "@/animations/lib/math";

describe("vectors and matrices (fnd.math.linear-algebra-intuition)", () => {
  it("matches the projection, cosine and matrix examples", () => {
    expect(project([3, 4], [4, 3])[0]).toBeCloseTo(3.84);
    expect(project([3, 4], [4, 3])[1]).toBeCloseTo(2.88);
    expect(cosine([3, 4], [4, 3])).toBeCloseTo(0.96);
    expect(cosine([0, 0], [1, 0])).toBeNull();
    expect(apply([2, 1, 0, 1], [1, 2])).toEqual([4, 2]);
    expect(det([2, 1, 0, 1])).toBe(2);
    expect(det([2, 4, 1, 2])).toBe(0);
  });
  it("does not commute rotation and stretching", () => {
    const rotate: Mat2 = [0, -1, 1, 0];
    const stretch: Mat2 = [2, 0, 0, 1];
    expect(multiply(rotate, stretch)).toEqual([0, -1, 2, 0]);
    expect(multiply(stretch, rotate)).toEqual([0, -2, 1, 0]);
  });
});

describe("eigen and singular values (fnd.math.linear-algebra-ml)", () => {
  it("finds the symmetric example's pairs", () => {
    const pairs = eigen2([2, 1, 1, 2]);
    expect(pairs.map((p) => p.value)).toEqual([3, 1]);
    expect(Math.abs(pairs[0]!.vector[0] - pairs[0]!.vector[1])).toBeCloseTo(0);
    expect(eigen2([4, 2, 2, 3]).map((p) => Number(p.value.toFixed(2)))).toEqual([5.56, 1.44]);
  });
  it("handles rotations, shears and diagonal matrices", () => {
    expect(eigen2([0, -1, 1, 0])).toHaveLength(0);
    expect(eigen2([1, 1, 0, 1])).toHaveLength(1);
    expect(eigen2([2, 0, 0, 0.5])).toHaveLength(2);
    for (const m of [
      [2, 1, 0, 1],
      [0.5, 0.5, 0.5, 0.5],
    ] as Mat2[])
      for (const { value, vector } of eigen2(m)) {
        const image = apply(m, vector);
        expect(image[0]).toBeCloseTo(value * vector[0]);
        expect(image[1]).toBeCloseTo(value * vector[1]);
      }
  });
  it("matches the worked SVD and its rank-one approximation", () => {
    const m: Mat2 = [3, 0, 4, 5];
    const { s, u, v } = svd2(m);
    expect(s[0]).toBeCloseTo(Math.sqrt(45));
    expect(s[1]).toBeCloseTo(Math.sqrt(5));
    for (const i of [0, 1] as const) {
      const image = apply(m, v[i]);
      expect(image[0]).toBeCloseTo(s[i] * u[i][0]);
      expect(image[1]).toBeCloseTo(s[i] * u[i][1]);
    }
    const one = rankOne(m);
    [1.5, 1.5, 4.5, 4.5].forEach((x, i) => expect(one[i]).toBeCloseTo(x));
    const error = Math.hypot(...m.map((x, i) => x - one[i]!));
    expect(error).toBeCloseTo(s[1]);
  });
  it("keeps u orthonormal for a singular matrix", () => {
    const { s, u } = svd2([2, 4, 1, 2]);
    expect(s[1]).toBeCloseTo(0);
    expect(u[0][0] * u[1][0] + u[0][1] * u[1][1]).toBeCloseTo(0);
  });
});

describe("calculus (fnd.math.calculus-intuition)", () => {
  it("closes secant slopes on the derivative", () => {
    const { f, slope } = CURVES.square;
    expect(secantSlope(f, 3, 1)).toBeCloseTo(7);
    expect(secantSlope(f, 3, 0.1)).toBeCloseTo(6.1);
    expect(secantSlope(f, 3, 0.01)).toBeCloseTo(6.01);
    expect(slope(3)).toBe(6);
  });
  it("has no single slope at the corner", () => {
    expect(CURVES.abs.slope(0)).toBeNull();
    expect(secantSlope(CURVES.abs.f, 0, 0.1)).toBeCloseTo(1);
    expect(secantSlope(CURVES.abs.f, 0, -0.1)).toBeCloseTo(-1);
  });
  it("matches the gradient example", () => {
    const g = FIELDS.stretched.grad(1, 1);
    expect(g).toEqual([2, 6]);
    expect(directionalSlope(g, 0)).toBeCloseTo(2);
    expect(directionalSlope(g, Math.atan2(6, 2))).toBeCloseTo(Math.sqrt(40));
    expect(directionalSlope(g, Math.atan2(6, 2) + Math.PI / 2)).toBeCloseTo(0);
  });
});

describe("optimization (fnd.math.optimization)", () => {
  it("reproduces the step counts on the stretched bowl", () => {
    const steps = (rate: number) => quadraticDescent(10, rate).path.length - 1;
    expect(steps(0.02)).toBe(268);
    expect(steps(0.1)).toBe(52);
    expect(steps(bestRate(10))).toBe(28);
    expect(steps(0.19)).toBe(41);
    expect(quadraticDescent(10, 0.21).status).toBe("diverged");
    expect(stabilityLimit(10)).toBeCloseTo(0.2);
  });
});

describe("information theory (fnd.math.information-theory)", () => {
  it("matches entropy and divergence examples", () => {
    expect(entropyBits([0.5, 0.25, 0.125, 0.125])).toBeCloseTo(1.75);
    expect(entropyBits([0.9, 0.1])).toBeCloseTo(0.469, 3);
    expect(entropyBits([1, 0])).toBe(0);
    const p = [0.5, 0.5];
    const q = [0.9, 0.1];
    expect(klBits(p, q)).toBeCloseTo(0.737, 3);
    expect(klBits(q, p)).toBeCloseTo(0.531, 3);
    expect(crossEntropyBits(p, q)).toBeCloseTo(1.737, 3);
    expect(klBits([0.5, 0.5], [1, 0])).toBe(Infinity);
  });
  it("normalizes weights and keeps binned bells positive", () => {
    expect(normalize([0, 0])).toEqual([0.5, 0.5]);
    const bell = binnedBell(9, 0, 0.4);
    expect(bell.reduce((a, b) => a + b, 0)).toBeCloseTo(1);
    expect(Math.min(...bell)).toBeGreaterThan(0);
  });
});

describe("probability (fnd.stats.probability-basics)", () => {
  const event = (replace: boolean, reds: number[]) =>
    twoDraws(3, 2, replace)
      .filter((p) => reds.includes(Number(p.a === "R") + Number(p.b === "R")))
      .reduce((s, p) => s + p.p, 0);
  it("matches the bag example with and without replacement", () => {
    expect(event(false, [2])).toBeCloseTo(0.3);
    expect(event(false, [1])).toBeCloseTo(0.6);
    expect(event(false, [1, 2])).toBeCloseTo(0.9);
    expect(event(true, [2])).toBeCloseTo(0.36);
    expect(event(true, [1])).toBeCloseTo(0.48);
    expect(event(true, [1, 2])).toBeCloseTo(0.84);
  });
  it("never goes negative when only one ball of a colour exists", () => {
    const paths = twoDraws(1, 1, false);
    expect(paths.every((p) => p.p >= 0)).toBe(true);
    expect(paths.reduce((s, p) => s + p.p, 0)).toBeCloseTo(1);
  });
  it("counts Venn cells and clamps impossible overlaps", () => {
    const v = vennCells(40, 30, 12);
    expect(v.union).toBe(58);
    expect(v.independent).toBe(true);
    expect(v.aGivenB).toBeCloseTo(0.4);
    expect(vennCells(80, 70, 0).both).toBe(50);
    expect(vennCells(20, 30, 90).both).toBe(20);
    expect(vennCells(40, 0, 0).aGivenB).toBeNull();
  });
});
