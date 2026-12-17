"use client";
import { defineScene, num, flag, range, steps } from "../kit";

const MODELS = ["linear", "forest", "boosted trees", "neighbours"];

export default defineScene({
  controls: [
    steps("fold", "Fold held out", ["fold 1", "fold 2", "fold 3", "all folds done"]),
    flag("infold", "Use in-fold predictions"),
    num("models", "Base models", 1, 4, 2),
  ],
  view: ({ n, on }) => {
    const at = n("fold");
    const k = n("models");
    const leak = on("infold");
    // illustrative scores: honest gain shrinks per added model; in-fold predictions look far better
    const honest = 0.8 + 0.05 * (1 - 0.5 ** k);
    const offline = leak ? Math.min(0.995, 0.9 + 0.025 * k) : honest;
    return {
      panels: [
        {
          kind: "cells",
          title: leak
            ? "Each model trains on all folds and predicts the same rows"
            : "Train on the other folds, predict the held-out one",
          rows: range(3).map((f) => ({
            label: `round ${f + 1}`,
            cells: range(3).map((g) => ({
              text: leak ? "train + predict" : g === f ? "predict" : "train",
              tone:
                f <= at || at === 3
                  ? leak
                    ? ("bad" as const)
                    : g === f
                      ? ("b" as const)
                      : ("a" as const)
                  : ("muted" as const),
            })),
          })),
        },
        {
          kind: "flow",
          nodes: [
            ...range(k).map((i) => ({
              id: `m${i}`,
              label: MODELS[i]!,
              sub: "predictions",
              x: 0,
              y: i,
              tone: "a" as const,
            })),
            {
              id: "meta",
              label: "combiner",
              sub: "uses predictions",
              x: 1.5,
              y: (k - 1) / 2,
              tone: "c" as const,
            },
          ],
          edges: range(k).map((i) => ({
            from: `m${i}`,
            to: "meta",
            tone: leak ? ("bad" as const) : undefined,
          })),
        },
      ],
      stats: [
        ["Offline score", offline.toFixed(3)],
        ["Score on new data", (leak ? honest - 0.03 : honest).toFixed(3)],
        ["Rows with features so far", leak ? "all (leaked)" : `${Math.min(3, at + 1)} of 3 folds`],
      ],
      note: leak
        ? "The combiner sees predictions made on rows the models memorized, so it trusts them too much."
        : "Every feature for the combiner comes from a model that never saw that row.",
    };
  },
});
