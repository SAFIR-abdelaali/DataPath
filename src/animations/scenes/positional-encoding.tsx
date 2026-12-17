"use client";
import { defineScene, num, flag, range, round } from "../kit";

const encode = (pos: number, width: number) =>
  range(width).map((i) => {
    const angle = pos / 10000 ** ((2 * Math.floor(i / 2)) / width);
    return i % 2 === 0 ? Math.sin(angle) : Math.cos(angle);
  });

export default defineScene({
  controls: [
    num("pos", "Position", 0, 11, 3),
    num("width", "Model width", 4, 16, 8, 2),
    flag("sim", "Show similarity between positions"),
  ],
  view: ({ n, on }) => {
    const [pos, width] = [n("pos"), n("width")];
    const table = range(12).map((p) => encode(p, width));
    const cos = (a: number[], b: number[]) => a.reduce((s, v, i) => s + v * b[i]!, 0) / (width / 2);
    const sims = table.map((row) => cos(row, table[pos]!));
    return {
      panels: [
        {
          kind: "cells",
          title: "Value at each position (rows) and dimension (columns)",
          rows: table.map((row, p) => ({
            label: `position ${p}`,
            cells: row.map((v) => ({
              text: v.toFixed(1),
              tone: p === pos ? ("b" as const) : v >= 0 ? ("a" as const) : ("e" as const),
              level: Math.abs(v),
            })),
          })),
        },
        ...(on("sim")
          ? [
              {
                kind: "bars" as const,
                title: `Similarity to position ${pos}`,
                max: 1,
                items: sims.map((v, p) => ({
                  label: `position ${p}`,
                  value: v,
                  text: v.toFixed(2),
                  tone: p === pos ? ("b" as const) : ("a" as const),
                })),
              },
            ]
          : []),
      ],
      stats: [
        ["Similarity to next", round(sims[Math.min(11, pos + 1)]!, 3)],
        ["Similarity to farthest", round(sims[pos < 6 ? 11 : 0]!, 3)],
      ],
      note: on("sim")
        ? "Neighbouring positions have similar patterns, and similarity generally falls with distance."
        : "Early dimensions oscillate quickly and later ones slowly, so each position has its own pattern.",
    };
  },
});
