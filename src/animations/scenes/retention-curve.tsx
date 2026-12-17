"use client";
import { defineScene, num, flag, curve, round } from "../kit";

export default defineScene({
  controls: [
    num("drop", "Early drop speed", 1, 10, 4),
    num("plateau", "Long-term plateau", 0, 60, 20, 5, (v) => `${v}%`),
    flag("compare", "Compare with a second cohort"),
  ],
  view: ({ n, on }) => {
    const [speed, floor] = [n("drop"), n("plateau")];
    const f = (p: number) => (d: number) => p + (100 - p) * Math.exp((-d * speed) / 20);
    const other = Math.min(75, floor + 12);
    return {
      panels: [
        {
          kind: "lines",
          x: "days since joining",
          y: "still active (%)",
          yMin: 0,
          yMax: 100,
          series: [
            { name: "this cohort", pts: curve(f(floor), 0, 60), tone: "a" },
            ...(on("compare")
              ? [{ name: "better onboarding", pts: curve(f(other), 0, 60), tone: "c" as const, dashed: true }]
              : []),
          ],
        },
      ],
      stats: [
        ["Day 7", `${round(f(floor)(7))}%`],
        ["Day 30", `${round(f(floor)(30))}%`],
        ["Day 30 of the other cohort", on("compare") ? `${round(f(other)(30))}%` : "not shown"],
      ],
      note:
        floor === 0
          ? "Without a plateau the cohort drains to nothing: growth only replaces losses."
          : "The curve levels off at the share who found lasting value; raising that level compounds across cohorts.",
    };
  },
});
