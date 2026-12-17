"use client";
import { defineScene, num, flag, range, round } from "../kit";

// illustrative law: loss falls as a power of both size N and data D, with compute C = N·D
const loss = (logN: number, logD: number) => 1.5 + 18 * 10 ** (-0.34 * logN) + 22 * 10 ** (-0.3 * logD);

export default defineScene({
  controls: [
    num("c", "Compute budget (log10)", 16, 22, 19, 0.5, (v) => `10^${v}`),
    num("size", "Model size (log10 parameters)", 6, 11, 8, 0.5, (v) => `10^${v}`),
    flag("opt", "Show the compute-optimal line", true),
  ],
  view: ({ n, on }) => {
    const [c, size] = [n("c"), n("size")];
    const sizes = [7, 8.5, 10];
    const xs = range(25).map((i) => 16 + i * 0.25);
    const bestSize = (budget: number) =>
      range(101)
        .map((i) => 6 + i * 0.05)
        .reduce((b, s) => (loss(s, budget - s) < loss(b, budget - b) ? s : b), 6);
    const best = bestSize(c);
    const here = loss(size, c - size);
    const tones = ["b", "d", "e"] as const;
    return {
      panels: [
        {
          kind: "lines",
          title: "Illustrative loss against compute (log scale)",
          x: "log10 compute",
          y: "loss",
          yMin: 1.5,
          yMax: 6,
          marker: { x: c, label: "budget" },
          series: [
            ...sizes.map((s, i) => ({
              name: `10^${s} parameters`,
              pts: xs.map((x) => [x, loss(s, x - s)] as [number, number]),
              tone: tones[i]!,
            })),
            ...(on("opt")
              ? [
                  {
                    name: "best size at each budget",
                    pts: xs.map((x) => [x, loss(bestSize(x), x - bestSize(x))] as [number, number]),
                    tone: "c" as const,
                    dashed: true,
                  },
                ]
              : []),
          ],
        },
      ],
      stats: [
        ["Training data used", `10^${round(c - size, 1)} tokens`],
        ["Loss at your choice", round(here, 3)],
        ["Best size for this budget", `10^${round(best, 1)}`],
      ],
      note:
        size > best + 0.4
          ? "This model is too large for the budget: it is starved of data."
          : size < best - 0.4
            ? "This model is too small for the budget: extra data helps less than a larger model would."
            : "Size and data are balanced, which is where a fixed budget gives the lowest loss.",
    };
  },
});
