// Pure simulations for the generalization scenes. Unit-tested in tests/unit/animation-ml.test.ts.
import { polyFit, sampleCurve } from "./sim";

const median = (v: number[]) => {
  const s = [...v].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m]! : (s[m - 1]! + s[m]!) / 2;
};

export function mse(f: (x: number) => number, xs: number[], ys: number[]) {
  return xs.reduce((s, x, i) => s + (f(x) - ys[i]!) ** 2, 0) / xs.length;
}

/** Training and held-out error of one polynomial fit per degree, on one training sample. */
export function errorsByDegree(n: number, noise: number, seed: number, maxDegree = 12) {
  const train = sampleCurve(n, noise, seed);
  const test = sampleCurve(200, noise, seed + 1000);
  return Array.from({ length: maxDegree }, (_, i) => {
    const f = polyFit(train.xs, train.ys, i + 1);
    return { degree: i + 1, train: mse(f, train.xs, train.ys), test: mse(f, test.xs, test.ys) };
  });
}

export const LEARNING_SIZES = [14, 18, 24, 32, 45, 65, 90, 130, 200] as const;

/** Median training and validation error over repeated samples, for growing training sizes. */
export function learningCurve(degree: number, noise: number, repeats = 40) {
  const val = sampleCurve(300, noise, 9000);
  return LEARNING_SIZES.map((n) => {
    const runs = Array.from({ length: repeats }, (_, r) => {
      const s = sampleCurve(n, noise, 500 + r * 7 + n);
      const f = polyFit(s.xs, s.ys, degree);
      return { train: mse(f, s.xs, s.ys), val: mse(f, val.xs, val.ys) };
    });
    return { n, train: median(runs.map((x) => x.train)), val: median(runs.map((x) => x.val)) };
  });
}
