"use client";
import { defineScene, num, random, range, round } from "../kit";

const R: (number | null)[][] = [
  [5, 4, null, 1, null],
  [4, null, 5, 1, 2],
  [1, 2, null, 5, 4],
  [null, 1, 2, 4, 5],
  [5, null, 4, null, 1],
];

function fit(k: number, steps: number, lambda: number) {
  const next = random(17);
  const U = range(5).map(() => range(k).map(() => 0.5 + next()));
  const V = range(5).map(() => range(k).map(() => 0.5 + next()));
  const predict = (u: number, i: number) => U[u]!.reduce((a, x, f) => a + x * V[i]![f]!, 0);
  for (let s = 0; s < steps; s++)
    R.forEach((row, u) =>
      row.forEach((r, i) => {
        if (r === null) return;
        const e = r - predict(u, i);
        range(k).forEach((f) => {
          const [a, b] = [U[u]![f]!, V[i]![f]!];
          U[u]![f] = a + 0.03 * (e * b - lambda * a);
          V[i]![f] = b + 0.03 * (e * a - lambda * b);
        });
      }),
    );
  return predict;
}

export default defineScene({
  controls: [
    num("k", "Factors", 1, 4, 2),
    num("steps", "Training passes", 0, 200, 60, 10),
    num("reg", "Regularization", 0, 1, 0.1, 0.1, (v) => v.toFixed(1)),
  ],
  view: ({ n }) => {
    const predict = fit(n("k"), n("steps"), n("reg"));
    const known = R.flatMap((row, u) =>
      row.flatMap((r, i) => (r === null ? [] : [(r - predict(u, i)) ** 2])),
    );
    const rmse = Math.sqrt(known.reduce((a, b) => a + b, 0) / known.length);
    return {
      panels: [
        {
          kind: "cells",
          title: "Known ratings are plain numbers; predictions for blanks are in brackets",
          rows: R.map((row, u) => ({
            label: `user ${u + 1}`,
            cells: row.map((r, i) => {
              const p = Math.max(0, Math.min(6, predict(u, i)));
              return r === null
                ? { text: `(${p.toFixed(1)})`, tone: "b" as const, level: p / 6 }
                : { text: `${r} → ${p.toFixed(1)}`, tone: "a" as const, level: r / 6 };
            }),
          })),
        },
      ],
      stats: [
        ["Error on known ratings", round(rmse, 3)],
        ["Parameters", 10 * n("k")],
        ["Known ratings", known.length],
      ],
      note:
        n("steps") === 0
          ? "Vectors start at random, so predictions are meaningless."
          : n("reg") > 0.6
            ? "Strong regularization shrinks the vectors and pulls every prediction down."
            : "Vectors that reproduce known ratings also fill the blanks; fewer factors force more sharing.",
    };
  },
});
