"use client";
import { defineScene, num, flag, pick, range, round } from "../kit";

const WORDS = ["the", "animal", "was", "too", "tired"];
const HEADS = [
  [
    [2, 1, 0, 0, 0],
    [1, 2.2, 0.4, 0, 1.2],
    [0.2, 1.8, 1, 0.3, 0.8],
    [0, 0.2, 0.5, 1, 2.1],
    [0.2, 2.4, 0.6, 1.2, 1],
  ],
  [
    [1.5, 0, 0, 0, 0],
    [1.8, 1, 0, 0, 0],
    [0, 2, 1, 0, 0],
    [0, 0, 2, 1, 0],
    [0, 0, 0, 2.2, 1],
  ],
];

export default defineScene({
  controls: [
    pick("word", "Query word", WORDS, "tired"),
    num("temp", "Score temperature", 0.2, 3, 1, 0.2, (v) => v.toFixed(1)),
    flag("causal", "Causal mask"),
    flag("second", "Show the second head"),
  ],
  view: ({ n, on, s }) => {
    const scores = HEADS[on("second") ? 1 : 0]!;
    const temp = n("temp");
    const weights = scores.map((row, i) => {
      const e = row.map((v, j) => (on("causal") && j > i ? 0 : Math.exp(v / temp)));
      const total = e.reduce((a, b) => a + b, 0);
      return e.map((v) => v / total);
    });
    const q = WORDS.indexOf(s("word"));
    const row = weights[q]!;
    const best = row.indexOf(Math.max(...row));
    return {
      panels: [
        {
          kind: "cells",
          title: "Rows are queries, columns are the words attended to",
          rows: [
            { label: "", cells: WORDS.map((w) => ({ text: w })) },
            ...WORDS.map((w, i) => ({
              label: w,
              cells: weights[i]!.map((v, j) => ({
                text: on("causal") && j > i ? "×" : v.toFixed(2),
                tone: i === q ? ("b" as const) : ("a" as const),
                level: v,
              })),
            })),
          ],
        },
        {
          kind: "bars",
          title: `Where "${s("word")}" looks`,
          max: 1,
          items: range(5).map((j) => ({
            label: WORDS[j]!,
            value: row[j]!,
            text: row[j]!.toFixed(2),
            tone: j === best ? "b" : "a",
          })),
        },
      ],
      stats: [
        [
          "Row sum",
          round(
            row.reduce((a, b) => a + b, 0),
            2,
          ),
        ],
        ["Strongest", `${WORDS[best]} (${row[best]!.toFixed(2)})`],
        ["Head", on("second") ? "second" : "first"],
      ],
      note: on("causal")
        ? "Masked cells are removed before normalizing, so each row still sums to one over earlier words."
        : temp < 0.8
          ? "A low temperature sharpens the scores and concentrates the weight."
          : "Each query shares one unit of weight among the words according to its scores.",
    };
  },
});
