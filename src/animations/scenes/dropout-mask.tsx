"use client";
import { defineScene, num, pick, random, range, round } from "../kit";

const VALUES = [0.8, 0.3, 1.1, 0.6, 0.9, 0.4, 0.7, 1.0];

export default defineScene({
  controls: [
    num("p", "Drop probability", 0, 0.8, 0.5, 0.1, (v) => v.toFixed(1)),
    num("draw", "Training step (new mask)", 1, 20, 1),
    pick("mode", "Mode", ["training", "prediction"]),
  ],
  view: ({ n, s }) => {
    const p = n("p");
    const training = s("mode") === "training";
    const next = random(n("draw") * 977);
    const kept = range(VALUES.length).map(() => next() >= p);
    const out = VALUES.map((v, i) => (!training ? v : kept[i] ? v / (1 - p) : 0));
    const active = training ? kept.filter(Boolean).length : VALUES.length;
    return {
      panels: [
        {
          kind: "table",
          head: ["unit", "activation", "state", "passed on"],
          rows: VALUES.map((v, i) => ({
            cells: [`unit ${i + 1}`, v, training && !kept[i] ? "dropped" : "active", round(out[i]!, 2)],
            tone: training && !kept[i] ? "muted" : "a",
          })),
        },
      ],
      stats: [
        ["Active units", `${active} of ${VALUES.length}`],
        [
          "Sum passed on",
          round(
            out.reduce((a, b) => a + b, 0),
            2,
          ),
        ],
        [
          "Sum without dropout",
          round(
            VALUES.reduce((a, b) => a + b, 0),
            2,
          ),
        ],
      ],
      note: training
        ? p === 0
          ? "With probability zero nothing is dropped."
          : `Kept units are scaled by 1/(1−p) = ${round(1 / (1 - p), 2)}, so the expected sum matches. Another step draws another mask.`
        : "At prediction every unit is used and nothing is rescaled.",
    };
  },
});
