"use client";
import { defineScene, num, flag, steps, round } from "../kit";

export default defineScene({
  controls: [
    num("x1", "First input", -2, 2, 1, 0.5),
    num("x2", "Second input", -2, 2, -0.5, 0.5),
    steps("layer", "Layer", ["inputs", "hidden units", "output"]),
    flag("linear", "Remove the activation"),
  ],
  view: ({ n, on }) => {
    const [x1, x2, at, linear] = [n("x1"), n("x2"), n("layer"), on("linear")];
    const act = (z: number) => (linear ? z : Math.max(0, z));
    const z1 = 1.0 * x1 - 1.0 * x2 - 0.5;
    const z2 = -0.5 * x1 + 1.5 * x2 + 0.25;
    const [h1, h2] = [act(z1), act(z2)];
    const y = 1.2 * h1 + 0.8 * h2 - 0.3;
    const show = (layer: number, v: number) => (at >= layer ? String(round(v, 2)) : "?");
    const name = linear ? "identity" : "ReLU";
    return {
      panels: [
        {
          kind: "flow",
          nodes: [
            { id: "x1", label: "input 1", sub: String(x1), x: 0, y: 0, tone: "a" },
            { id: "x2", label: "input 2", sub: String(x2), x: 0, y: 1, tone: "a" },
            {
              id: "h1",
              label: "hidden 1",
              sub: `${name} = ${show(1, h1)}`,
              x: 1,
              y: 0,
              tone: at >= 1 ? "b" : "muted",
            },
            {
              id: "h2",
              label: "hidden 2",
              sub: `${name} = ${show(1, h2)}`,
              x: 1,
              y: 1,
              tone: at >= 1 ? "b" : "muted",
            },
            { id: "y", label: "output", sub: show(2, y), x: 2, y: 0.5, tone: at >= 2 ? "c" : "muted" },
          ],
          edges: [
            { from: "x1", to: "h1", label: "1.0" },
            { from: "x2", to: "h1", label: "-1.0" },
            { from: "x1", to: "h2", label: "-0.5" },
            { from: "x2", to: "h2", label: "1.5" },
            { from: "h1", to: "y", label: "1.2" },
            { from: "h2", to: "y", label: "0.8" },
          ],
        },
        {
          kind: "table",
          head: ["unit", "weighted sum", "after activation"],
          rows: [
            {
              cells: ["hidden 1", show(1, z1), show(1, h1)],
              tone: at >= 1 && !linear && z1 < 0 ? "muted" : undefined,
            },
            {
              cells: ["hidden 2", show(1, z2), show(1, h2)],
              tone: at >= 1 && !linear && z2 < 0 ? "muted" : undefined,
            },
          ],
        },
      ],
      stats: [
        ["Output", show(2, y)],
        ["Equivalent single sum", linear ? "0.8·x1 + 0·x2 − 0.7" : "none"],
      ],
      note: linear
        ? "Without activations the output is 0.8·x1 + 0·x2 − 0.7: one weighted sum, however many layers."
        : "ReLU sets negative sums to zero, so different inputs use different units and the map bends.",
    };
  },
});
