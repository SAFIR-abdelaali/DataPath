"use client";
import { defineScene, num, range, round } from "../kit";

const CANDIDATES = [0.8, -0.4, 0.6, 0.9, -0.7, 0.2];

export default defineScene({
  controls: [
    num("f", "Forget gate (share kept)", 0, 1, 0.9, 0.1, (v) => v.toFixed(1)),
    num("i", "Input gate (share written)", 0, 1, 0.5, 0.1, (v) => v.toFixed(1)),
    num("o", "Output gate (share shown)", 0, 1, 0.7, 0.1, (v) => v.toFixed(1)),
    num("t", "Time step", 1, 6, 1),
  ],
  view: ({ n }) => {
    const [f, i, o, t] = [n("f"), n("i"), n("o"), n("t")];
    const cells: number[] = [];
    range(6).forEach((k) => cells.push(f * (cells[k - 1] ?? 1) + i * CANDIDATES[k]!));
    const prev = t === 1 ? 1 : cells[t - 2]!;
    const cell = cells[t - 1]!;
    const shown = o * Math.tanh(cell);
    return {
      panels: [
        {
          kind: "flow",
          nodes: [
            { id: "old", label: "old memory", sub: String(round(prev, 3)), x: 0, y: 0, tone: "a" },
            { id: "cand", label: "candidate", sub: String(CANDIDATES[t - 1]), x: 0, y: 1, tone: "b" },
            { id: "keep", label: `forget × ${f.toFixed(1)}`, sub: String(round(f * prev, 3)), x: 1, y: 0 },
            {
              id: "write",
              label: `input × ${i.toFixed(1)}`,
              sub: String(round(i * CANDIDATES[t - 1]!, 3)),
              x: 1,
              y: 1,
            },
            { id: "new", label: "new memory", sub: String(round(cell, 3)), x: 2, y: 0.5, tone: "c" },
            {
              id: "out",
              label: `output × ${o.toFixed(1)}`,
              sub: String(round(shown, 3)),
              x: 3,
              y: 0.5,
              tone: "e",
            },
          ],
          edges: [
            { from: "old", to: "keep" },
            { from: "cand", to: "write" },
            { from: "keep", to: "new", label: "add" },
            { from: "write", to: "new" },
            { from: "new", to: "out", label: "tanh" },
          ],
        },
        {
          kind: "bars",
          title: "Memory over the steps",
          max: Math.max(1, ...cells.map(Math.abs)),
          items: cells.map((c, k) => ({
            label: `step ${k + 1}`,
            value: c,
            text: String(round(c, 2)),
            tone: k === t - 1 ? "c" : "muted",
          })),
        },
      ],
      stats: [
        ["Memory kept after 5 more steps", `${round(f ** 5 * 100, 0)}%`],
        ["Output", round(shown, 3)],
      ],
      note:
        f === 1 && i === 0
          ? "Keep everything and write nothing: the memory passes through unchanged."
          : f === 0
            ? "The forget gate is closed, so the past is erased at every step."
            : "Memory is changed by scaling the old value and adding a gated candidate.",
    };
  },
});
