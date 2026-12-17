"use client";
import { defineScene, num, flag, range } from "../kit";

export default defineScene({
  controls: [
    num("blocks", "Blocks", 2, 20, 10),
    flag("skip", "Shortcut connections", true),
    num("strength", "Strength of each block", 0, 1, 0.3, 0.1, (v) => v.toFixed(1)),
  ],
  view: ({ n, on }) => {
    const [blocks, a, skip] = [n("blocks"), n("strength"), on("skip")];
    // local derivative of one block: with a shortcut the identity is added
    const factor = skip ? 1 + 0.1 * a : a;
    const grad = range(blocks).map((i) => factor ** (blocks - i));
    const first = grad[0]!;
    const show = (v: number) => (v !== 0 && v < 0.001 ? v.toExponential(1) : v.toFixed(3));
    return {
      panels: [
        {
          kind: "flow",
          nodes: [
            { id: "in", label: "input x", x: 0, y: 0, tone: "a" },
            {
              id: "f",
              label: "block F(x)",
              sub: `strength ${a.toFixed(1)}`,
              x: 1,
              y: 0,
              tone: a === 0 ? "muted" : "b",
            },
            { id: "out", label: "output", sub: skip ? "F(x) + x" : "F(x)", x: 2, y: 0, tone: "c" },
            ...(skip
              ? [{ id: "s", label: "shortcut", sub: "x unchanged", x: 1, y: 1, tone: "good" as const }]
              : []),
          ],
          edges: [
            { from: "in", to: "f" },
            { from: "f", to: "out" },
            ...(skip
              ? [
                  { from: "in", to: "s", tone: "good" as const },
                  { from: "s", to: "out", tone: "good" as const },
                ]
              : []),
          ],
        },
        {
          kind: "bars",
          title: "Gradient reaching each block (output = 1)",
          max: Math.max(1, ...grad),
          items: grad.map((g, i) => ({
            label: `block ${i + 1}`,
            value: g,
            text: show(g),
            tone: g < 0.05 ? "bad" : skip ? "good" : "a",
          })),
        },
      ],
      stats: [
        ["Factor per block", factor.toFixed(2)],
        ["Gradient at block 1", show(first)],
      ],
      note: skip
        ? a === 0
          ? "A block that has learned nothing leaves the signal and the gradient intact."
          : "The shortcut keeps a direct path, so the gradient survives however deep the stack is."
        : "Without shortcuts the factors multiply: weak blocks starve the early layers.",
    };
  },
});
