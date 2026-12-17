"use client";
import { defineScene, flag, pick, mean, round } from "../kit";

const X = [10, 8, 13, 9, 11, 14, 6, 4, 12, 7, 5];
const SETS: Record<string, { x: number[]; y: number[]; verdict: string }> = {
  I: {
    x: X,
    y: [8.04, 6.95, 7.58, 8.81, 8.33, 9.96, 7.24, 4.26, 10.84, 4.82, 5.68],
    verdict: "A straight line is a reasonable description.",
  },
  II: {
    x: X,
    y: [9.14, 8.14, 8.74, 8.77, 9.26, 8.1, 6.13, 3.1, 9.13, 7.26, 4.74],
    verdict: "The relationship is a curve, so a line misdescribes it.",
  },
  III: {
    x: X,
    y: [7.46, 6.77, 12.74, 7.11, 7.81, 8.84, 6.08, 5.39, 8.15, 6.42, 5.73],
    verdict: "One outlier tilts an otherwise exact line.",
  },
  IV: {
    x: [8, 8, 8, 8, 8, 8, 8, 19, 8, 8, 8],
    y: [6.58, 5.76, 7.71, 8.84, 8.47, 7.04, 5.25, 12.5, 5.56, 7.91, 6.89],
    verdict: "A single point creates the whole slope.",
  },
};

export default defineScene({
  controls: [
    pick("set", "Dataset", Object.keys(SETS)),
    flag("line", "Show fitted line", true),
    flag("stats", "Show summary statistics", true),
  ],
  view: ({ on, s }) => {
    const d = SETS[s("set")]!;
    const mx = mean(d.x);
    const my = mean(d.y);
    const sxy = d.x.reduce((a, x, i) => a + (x - mx) * (d.y[i]! - my), 0);
    const sxx = d.x.reduce((a, x) => a + (x - mx) ** 2, 0);
    const syy = d.y.reduce((a, y) => a + (y - my) ** 2, 0);
    const slope = sxy / sxx;
    const at = (x: number): [number, number] => [x, my + slope * (x - mx)];
    return {
      panels: [
        {
          kind: "scatter",
          title: `Dataset ${s("set")}`,
          x: "x",
          y: "y",
          domain: [2, 20, 2, 14],
          dots: d.x.map((x, i) => ({ x, y: d.y[i]!, tone: "a" })),
          segments: on("line") ? [{ from: at(3), to: at(19), tone: "b" }] : [],
        },
      ],
      stats: on("stats")
        ? [
            ["Mean of x, y", `${round(mx, 2)}, ${round(my, 2)}`],
            ["Correlation", round(sxy / Math.sqrt(sxx * syy), 3)],
            ["Fitted line", `y = ${round(my - slope * mx, 2)} + ${round(slope, 3)}x`],
          ]
        : [["Summary", "hidden"]],
      note: `${d.verdict} The summary numbers are the same in all four sets.`,
    };
  },
});
