"use client";
import { defineScene, num, range, round, clamp } from "../kit";

const OBS: [number, number][] = [
  [2, 1],
  [7, -0.6],
  [4.5, 0.2],
  [9, 0.9],
  [0.5, -0.8],
  [5.8, -0.9],
];

function solve(A: number[][], b: number[]) {
  const M = A.map((r, i) => [...r, b[i]!]);
  for (let c = 0; c < M.length; c++)
    for (let r = c + 1; r < M.length; r++) {
      const f = M[r]![c]! / M[c]![c]!;
      for (let k = c; k <= M.length; k++) M[r]![k] = M[r]![k]! - f * M[c]![k]!;
    }
  const x = Array<number>(M.length).fill(0);
  for (let r = M.length - 1; r >= 0; r--) {
    let s = M[r]![M.length]!;
    for (let k = r + 1; k < M.length; k++) s -= M[r]![k]! * x[k]!;
    x[r] = s / M[r]![r]!;
  }
  return x;
}

export default defineScene({
  controls: [
    num("n", "Observations", 0, 6, 2),
    num("len", "Length scale", 0.3, 4, 1.2, 0.1, (v) => v.toFixed(1)),
    num("noise", "Noise level", 0.05, 0.8, 0.1, 0.05, (v) => v.toFixed(2)),
  ],
  view: ({ n }) => {
    const data = OBS.slice(0, n("n"));
    const [len, noise] = [n("len"), n("noise")];
    const k = (a: number, b: number) => Math.exp(-((a - b) ** 2) / (2 * len * len));
    const K = data.map(([a], i) => data.map(([b], j) => k(a, b) + (i === j ? noise * noise : 0)));
    const alpha = data.length
      ? solve(
          K,
          data.map((d) => d[1]),
        )
      : [];
    const post = (x: number) => {
      const ks = data.map(([a]) => k(x, a));
      const mean = ks.reduce((s, v, i) => s + v * alpha[i]!, 0);
      const v = data.length ? solve(K, ks) : [];
      const variance = Math.max(0, 1 - ks.reduce((s, a, i) => s + a * v[i]!, 0));
      return { mean, sd: Math.sqrt(variance) };
    };
    const grid = range(61).map((i) => ({ x: i / 6, ...post(i / 6) }));
    const line = (f: (g: (typeof grid)[number]) => number) =>
      grid.map((g) => [round(g.x, 3), clamp(f(g), -3, 3)] as [number, number]);
    const widest = grid.reduce((a, b) => (b.sd > a.sd ? b : a));
    return {
      panels: [
        {
          kind: "lines",
          title: `Mean and 95% band after ${data.length} observations (observed x: ${data.map((d) => d[0]).join(", ") || "none"})`,
          x: "input",
          y: "function value",
          yMin: -3,
          yMax: 3,
          series: [
            { name: "posterior mean", pts: line((g) => g.mean), tone: "a" },
            { name: "upper band", pts: line((g) => g.mean + 1.96 * g.sd), tone: "muted", dashed: true },
            { name: "lower band", pts: line((g) => g.mean - 1.96 * g.sd), tone: "muted", dashed: true },
          ],
        },
      ],
      stats: [
        ["Average band half-width", round((1.96 * grid.reduce((a, g) => a + g.sd, 0)) / grid.length, 2)],
        ["Most uncertain at", round(widest.x, 1)],
      ],
      note:
        data.length === 0
          ? "With no data the prior spreads uncertainty equally everywhere."
          : len < 0.7
            ? "A short length scale lets the function wiggle: certainty fades quickly away from each point."
            : "Observations pinch the band nearby, and it widens again in the gaps.",
    };
  },
});
