"use client";
import { defineScene, num, flag, pick, random, range, mean, round } from "../kit";

const N = 60;
const next = random(31);
const CLOUD = range(N).map(() => [next() * 2 - 1, next() * 2 - 1] as [number, number]);
const SHAPES: Record<string, (i: number) => [number, number]> = {
  circle: (i) => [Math.cos((2 * Math.PI * i) / N), Math.sin((2 * Math.PI * i) / N)],
  cross: (i) =>
    i < N / 2
      ? [(i / (N / 2 - 1)) * 2 - 1, (i / (N / 2 - 1)) * 2 - 1]
      : [((i - N / 2) / (N / 2 - 1)) * 2 - 1, 1 - ((i - N / 2) / (N / 2 - 1)) * 2],
  "two lines": (i) => [i < N / 2 ? -1 : 1, ((i % (N / 2)) / (N / 2 - 1)) * 2 - 1],
};
// rescale so every picture has the same means, spreads and (zero) correlation
function standardize(pts: [number, number][]): [number, number][] {
  const z = (xs: number[]) => {
    const m = mean(xs);
    const sd = Math.sqrt(mean(xs.map((x) => (x - m) ** 2)));
    return xs.map((x) => (x - m) / sd);
  };
  const x = z(pts.map((p) => p[0]));
  const yRaw = z(pts.map((p) => p[1]));
  const r = mean(x.map((v, i) => v * yRaw[i]!));
  const y = z(yRaw.map((v, i) => v - r * x[i]!));
  return x.map((v, i) => [50 + 15 * v, 50 + 15 * y[i]!]);
}

export default defineScene({
  controls: [
    num("t", "Morph from cloud to shape", 0, 100, 0, 10, (v) => `${v}%`),
    pick("shape", "Target shape", Object.keys(SHAPES)),
    flag("stats", "Show statistics", true),
  ],
  view: ({ n, on, s }) => {
    const t = n("t") / 100;
    const target = range(N).map(SHAPES[s("shape")]!);
    const pts = standardize(
      CLOUD.map((p, i) => [p[0] * (1 - t) + target[i]![0] * t, p[1] * (1 - t) + target[i]![1] * t]),
    );
    const xs = pts.map((p) => p[0]);
    const ys = pts.map((p) => p[1]);
    const sd = (v: number[]) => Math.sqrt(mean(v.map((a) => (a - mean(v)) ** 2)));
    const corr = mean(xs.map((x, i) => (x - mean(xs)) * (ys[i]! - mean(ys)))) / (sd(xs) * sd(ys));
    return {
      panels: [
        {
          kind: "scatter",
          x: "x",
          y: "y",
          domain: [0, 100, 0, 100],
          dots: pts.map(([x, y]) => ({
            x: Math.min(100, Math.max(0, x)),
            y: Math.min(100, Math.max(0, y)),
            tone: "a",
          })),
        },
      ],
      stats: on("stats")
        ? [
            ["Means", `${round(mean(xs), 1)}, ${round(mean(ys), 1)}`],
            ["Standard deviations", `${round(sd(xs), 1)}, ${round(sd(ys), 1)}`],
            ["Correlation", Math.abs(corr) < 0.005 ? "0.00" : corr.toFixed(2)],
          ]
        : [["Summary", "hidden"]],
      note:
        t === 0
          ? "A shapeless cloud with its statistics."
          : t < 1
            ? "The points move, yet the statistics hold still."
            : `A ${s("shape")} with the same summary as the cloud: only a plot tells them apart.`,
    };
  },
});
