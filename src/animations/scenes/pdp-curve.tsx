"use client";
import { defineScene, num, flag, pick, range, mean, round } from "../kit";

const GROUPS = range(12).map((i) => ({ z: i < 6 ? 1 : -1, base: 40 + (i % 6) * 3 }));

export default defineScene({
  controls: [
    pick("feature", "Feature", ["price", "tenure"]),
    flag("ice", "Individual curves", true),
    num("inter", "Strength of interaction", 0, 4, 2, 0.5, (v) => v.toFixed(1)),
  ],
  view: ({ n, on, s }) => {
    const price = s("feature") === "price";
    const k = n("inter");
    // for price the sign of the effect depends on a hidden segment; tenure acts alike for all
    const f = (x: number, g: (typeof GROUPS)[number]) =>
      g.base + (price ? g.z * k * 2 * (x - 5) : 1.5 * x + k * 0.2 * x);
    const xs = range(11);
    const average = xs.map((x) => [x, mean(GROUPS.map((g) => f(x, g)))] as [number, number]);
    const spread = mean(GROUPS.map((g) => Math.abs(f(10, g) - f(0, g))));
    return {
      panels: [
        {
          kind: "lines",
          x: s("feature"),
          y: "prediction",
          yMin: 0,
          yMax: 100,
          series: [
            { name: "average (partial dependence)", pts: average, tone: "b" },
            ...(on("ice")
              ? [0, 2, 4, 7, 9, 11].map((i) => ({
                  name: `person ${i + 1}`,
                  pts: xs.map((x) => [x, f(x, GROUPS[i]!)] as [number, number]),
                  tone: i < 6 ? ("a" as const) : ("muted" as const),
                  dashed: true,
                }))
              : []),
          ],
        },
      ],
      stats: [
        ["Change in the average", round(average[10]![1] - average[0]![1], 1)],
        ["Typical individual change", round(spread, 1)],
      ],
      note:
        price && k > 0
          ? "Some individuals rise and others fall; the average is flat and hides both."
          : "Individuals move in the same direction, so the average describes them well.",
    };
  },
});
