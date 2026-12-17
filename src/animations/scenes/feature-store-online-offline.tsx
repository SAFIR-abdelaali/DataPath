"use client";
import { defineScene, num, flag } from "../kit";

const VALUES: [number, number][] = [
  [2, 1],
  [6, 3],
  [10, 4],
  [14, 9],
];

export default defineScene({
  controls: [
    num("t", "Day of the training example", 3, 15, 8),
    flag("pit", "Point-in-time join", true),
    flag("second", "Serving uses a second code path"),
  ],
  view: ({ n, on }) => {
    const t = n("t");
    const before = VALUES.filter((v) => v[0] <= t);
    const correct = before[before.length - 1]![1];
    const training = on("pit") ? correct : VALUES[VALUES.length - 1]![1];
    // the second implementation rounds differently
    const serving = on("second") ? correct + 1 : correct;
    return {
      panels: [
        {
          kind: "table",
          title: "Offline store: purchases in the last 7 days",
          head: ["computed on day", "value", "used by training"],
          rows: VALUES.map(([day, v]) => ({
            cells: [day, v, v === training ? "yes" : ""],
            tone:
              v === training
                ? day > t
                  ? ("bad" as const)
                  : ("b" as const)
                : day > t
                  ? ("muted" as const)
                  : undefined,
          })),
        },
        {
          kind: "table",
          title: `Same moment, day ${t}`,
          head: ["path", "value", "matches truth"],
          rows: [
            {
              cells: ["training", training, training === correct ? "yes" : "no: future value"],
              tone: training === correct ? ("good" as const) : ("bad" as const),
            },
            {
              cells: ["serving (online store)", serving, serving === correct ? "yes" : "no: different code"],
              tone: serving === correct ? ("good" as const) : ("bad" as const),
            },
          ],
        },
      ],
      stats: [
        ["Value known on that day", correct],
        ["Training and serving agree", training === serving ? "yes" : "no"],
      ],
      note:
        training !== correct
          ? "The join took a value computed after the example's day: the model learns from the future."
          : on("second")
            ? "Two implementations disagree, so the model sees different inputs live than in training."
            : on("pit")
              ? "One definition and a time-aware join give the same value in both places."
              : "Here the latest value happens to be right; move the example earlier to see leakage.",
    };
  },
});
