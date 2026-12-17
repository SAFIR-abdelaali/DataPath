"use client";
import { defineScene, num, flag, range, round } from "../kit";

export default defineScene({
  controls: [
    num("len", "Sequence length", 3, 8, 5),
    flag("mask", "Apply the mask", true),
    num("at", "Current position", 1, 8, 3),
  ],
  view: ({ n, on }) => {
    const len = n("len");
    const at = Math.min(n("at"), len);
    const score = (i: number, j: number) => ((i * 3 + j * 5) % 7) / 3;
    const rows = range(len).map((i) => {
      const e = range(len).map((j) => (on("mask") && j > i ? 0 : Math.exp(score(i, j))));
      const total = e.reduce((a, b) => a + b, 0);
      return e.map((v) => v / total);
    });
    const future = rows[at - 1]!.slice(at).reduce((a, b) => a + b, 0);
    return {
      panels: [
        {
          kind: "cells",
          title: "Attention weights: row attends to column",
          rows: rows.map((row, i) => ({
            label: `token ${i + 1}`,
            cells: row.map((v, j) => ({
              text: on("mask") && j > i ? "×" : v.toFixed(2),
              tone: i === at - 1 ? ("b" as const) : i < at - 1 ? ("a" as const) : ("muted" as const),
              level: v,
            })),
          })),
        },
      ],
      stats: [
        ["Visible to current token", on("mask") ? at : len],
        ["Weight on later tokens", round(future, 3)],
        ["Hidden cells", on("mask") ? (len * (len - 1)) / 2 : 0],
      ],
      note: on("mask")
        ? "Each row is normalized over its own and earlier tokens, so generation can proceed row by row."
        : "Without the mask a token reads later tokens, which will not exist when text is generated.",
    };
  },
});
