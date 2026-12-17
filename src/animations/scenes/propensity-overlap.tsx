"use client";
import { defineScene, num, flag, range, round } from "../kit";

const bins = range(10).map((i) => (i + 0.5) / 10);

export default defineScene({
  controls: [
    num("sel", "Strength of selection", 0, 6, 2),
    flag("weight", "Apply inverse propensity weighting"),
    num("trim", "Trim propensities outside", 0, 0.25, 0, 0.05, (v) =>
      v ? `[${v.toFixed(2)}, ${(1 - v).toFixed(2)}]` : "no trimming",
    ),
  ],
  view: ({ n, on }) => {
    const [sel, trim] = [n("sel"), n("trim")];
    // population over propensity bins; selection spreads propensities away from one half
    const sharpness = 8 / (1 + sel * sel * 0.6);
    const pop = bins.map(
      (p) => 100 * (p * (1 - p)) ** (sharpness / 2) + (sel > 3 ? 12 * Math.abs(p - 0.5) : 0.5),
    );
    const total = pop.reduce((a, b) => a + b, 0);
    const kept = bins.map((p) => p >= trim && p <= 1 - trim);
    const group = (treated: boolean) =>
      bins.map((p, i) => {
        if (!kept[i]) return 0;
        const count = (pop[i]! / total) * (treated ? p : 1 - p);
        return on("weight") ? count / (treated ? p : 1 - p) : count;
      });
    const [t, c] = [group(true), group(false)];
    const norm = (xs: number[]) => xs.map((x) => x / xs.reduce((a, b) => a + b, 0));
    const [tn, cn] = [norm(t), norm(c)];
    const overlap = tn.reduce((a, x, i) => a + Math.min(x, cn[i]!), 0);
    const maxWeight = Math.max(...bins.filter((_, i) => kept[i]).map((p) => Math.max(1 / p, 1 / (1 - p))));
    const dropped = pop.reduce((a, x, i) => a + (kept[i] ? 0 : x), 0) / total;
    return {
      panels: [
        {
          kind: "lines",
          title: "Distribution of propensity by group",
          x: "propensity of treatment",
          y: "share of group",
          series: [
            { name: "treated", pts: bins.map((p, i) => [p, tn[i]!]), tone: "b" },
            { name: "untreated", pts: bins.map((p, i) => [p, cn[i]!]), tone: "a", dashed: true },
          ],
        },
      ],
      stats: [
        ["Overlap of the two groups", `${round(overlap * 100)}%`],
        ["Largest weight", on("weight") ? round(maxWeight, 1) : "not weighting"],
        ["Population trimmed", `${round(dropped * 100)}%`],
      ],
      note: on("weight")
        ? "Weighting makes the groups resemble the same population; large weights on rare cases make it fragile."
        : sel >= 4
          ? "Strong selection leaves regions with almost only one group: nothing there to compare."
          : "Where both groups are present, treated and untreated units can be compared.",
    };
  },
});
