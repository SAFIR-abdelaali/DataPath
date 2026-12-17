"use client";
import { defineScene, num, flag, pick, curve, round } from "../kit";

const CASES: Record<
  string,
  { train: (t: number) => number; val: (t: number) => number; cause: string; action: string }
> = {
  A: {
    train: (t) => 0.15 + 1.8 * Math.exp(-t / 18),
    val: (t) => 0.3 + 1.7 * Math.exp(-t / 18) + Math.max(0, t - 35) * 0.012,
    cause: "overfitting",
    action: "stop earlier, add data or regularize",
  },
  B: {
    train: (t) => 1.25 + 0.7 * Math.exp(-t / 10),
    val: (t) => 1.32 + 0.7 * Math.exp(-t / 10),
    cause: "underfitting",
    action: "increase capacity, train longer or reduce regularization",
  },
  C: {
    train: (t) => 1.1 + 0.55 * Math.sin(t / 1.7) + t * 0.006,
    val: (t) => 1.25 + 0.6 * Math.sin(t / 1.7 + 0.4) + t * 0.006,
    cause: "learning rate too high",
    action: "lower the rate or add warmup and clipping",
  },
  D: {
    train: (t) => 0.4 + 1.5 * Math.exp(-t / 15),
    val: (t) => 0.2 + 0.9 * Math.exp(-t / 15),
    cause: "validation easier than training, or leakage",
    action: "check the split, duplicates and training-only noise",
  },
  E: {
    train: () => 2.3,
    val: () => 2.31,
    cause: "nothing is learning",
    action: "check labels, data loading and gradients",
  },
};

export default defineScene({
  controls: [
    pick("case", "Case", Object.keys(CASES)),
    flag("diagnose", "Show the diagnosis"),
    num("t", "Training progress (epoch)", 5, 80, 80, 5),
  ],
  view: ({ n, on, s }) => {
    const c = CASES[s("case")]!;
    const t = n("t");
    const open = on("diagnose");
    return {
      panels: [
        {
          kind: "lines",
          x: "epoch",
          y: "loss",
          yMin: 0,
          yMax: 2.6,
          series: [
            { name: "training", pts: curve(c.train, 0, t), tone: "a" },
            { name: "validation", pts: curve(c.val, 0, t), tone: "b", dashed: true },
          ],
        },
      ],
      stats: [
        ["Training loss", round(c.train(t), 2)],
        ["Validation loss", round(c.val(t), 2)],
        ["Gap", round(c.val(t) - c.train(t), 2)],
      ],
      note: open
        ? `Case ${s("case")}: ${c.cause}. First action: ${c.action}.`
        : "Look at the level, the gap and the shape of both curves before opening the diagnosis.",
    };
  },
});
