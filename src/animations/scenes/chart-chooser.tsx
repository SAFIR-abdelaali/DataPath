"use client";
import { defineScene, num, pick } from "../kit";

export default defineScene({
  controls: [
    pick("q", "Question", ["compare", "trend", "distribution", "relationship"]),
    pick("vars", "Variables", ["one", "two", "three or more"], "two"),
    num("cats", "Number of categories", 2, 40, 6),
  ],
  view: ({ n, s }) => {
    const [q, vars, cats] = [s("q"), s("vars"), n("cats")];
    const many = cats > 12;
    const best: Record<string, string> = {
      compare:
        vars === "three or more"
          ? "small multiples of bars"
          : many
            ? "sorted horizontal bars, top items plus other"
            : "bar chart from zero",
      trend: vars === "three or more" || many ? "small multiples of lines" : "line chart over time",
      distribution:
        vars === "one"
          ? "histogram or density"
          : many
            ? "ridge or compact box plots"
            : "box or violin plots by group",
      relationship: vars === "three or more" ? "scatter matrix or colored scatter in panels" : "scatter plot",
    };
    const poor: Record<string, string> = {
      compare: "pie chart with many slices",
      trend: "unordered bars across time",
      distribution: "a single bar of the mean",
      relationship: "two unrelated bar charts",
    };
    const why: Record<string, string> = {
      compare: "Length from a common baseline is read most accurately.",
      trend: "A connected line shows order and rate of change.",
      distribution: "Shape, spread and outliers disappear if only an average is drawn.",
      relationship: "Position on two axes shows how values move together.",
    };
    return {
      panels: [
        {
          kind: "table",
          head: ["", "chart form"],
          rows: [
            { cells: ["recommended", best[q]!], tone: "c" as const },
            { cells: ["avoid", poor[q]!], tone: "bad" as const },
          ],
        },
      ],
      stats: [
        ["Question", q],
        ["Categories", many ? `${cats} (crowded)` : cats],
        ["Variables", vars],
      ],
      note: why[q]!,
    };
  },
});
