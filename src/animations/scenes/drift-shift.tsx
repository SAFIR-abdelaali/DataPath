"use client";
import { defineScene, num, flag, pick, random, range, round, clamp } from "../kit";

const next = random(37);
const RAW = range(120).map(() => ({ a: next(), b: next(), u: next() }));

export default defineScene({
  controls: [
    pick("kind", "Kind of shift", ["inputs", "class mix", "relationship"]),
    num("size", "Size of the change", 0, 1, 0.5, 0.1, (v) => v.toFixed(1)),
    flag("acc", "Show model accuracy", true),
  ],
  view: ({ n, on, s }) => {
    const [kind, size] = [s("kind"), n("size")];
    const pts = RAW.map((r) => {
      const positive = r.u < 0.5 + (kind === "class mix" ? 0.45 * size : 0);
      const x = clamp((positive ? 6 : 3) + (r.a - 0.5) * 4 + (kind === "inputs" ? 3 * size : 0), 0, 12);
      const y = r.b * 10;
      // true boundary: in the relationship shift it moves, elsewhere the label rule stays
      let label = positive;
      if (kind === "inputs") label = x - 3 * size * 0.3 > 4.5;
      if (kind === "relationship") label = x > 4.5 + 2.5 * size;
      return { x, y, label };
    });
    const correct = pts.filter((p) => p.x > 4.5 === p.label).length / pts.length;
    const positives = pts.filter((p) => p.label).length / pts.length;
    return {
      panels: [
        {
          kind: "scatter",
          title: "New data; the dashed line is the model's fixed boundary",
          x: "feature",
          y: "other feature",
          domain: [0, 12, 0, 10],
          dots: pts.map((p) => ({
            x: p.x,
            y: p.y,
            tone: p.label ? "b" : "a",
            shape: p.label ? "square" : "circle",
          })),
          segments: [{ from: [4.5, 0], to: [4.5, 10], dashed: true }],
        },
      ],
      stats: [
        ["Mean of the feature", round(pts.reduce((a, p) => a + p.x, 0) / pts.length, 2)],
        ["Share of positives", `${Math.round(positives * 100)}%`],
        ["Accuracy", on("acc") ? `${Math.round(correct * 100)}%` : "unknown until labels arrive"],
      ],
      note:
        size === 0
          ? "New data look like training data and the boundary still fits."
          : kind === "inputs"
            ? "Inputs moved, which monitoring can see without labels; the rule shifts a little in this new region."
            : kind === "class mix"
              ? "The share of classes changed, so thresholds and calibration need attention."
              : "The same inputs now mean something else: input monitoring sees nothing, only labels reveal it.",
    };
  },
});
