"use client";
import { defineScene, num, steps, round } from "../kit";

export default defineScene({
  controls: [
    num("w", "Weight", -2, 2, 0.5, 0.25),
    num("x", "Input", -3, 3, 2, 0.5),
    num("t", "Target", -3, 3, 3, 0.5),
    steps("pass", "Pass", [
      "inputs",
      "forward: product",
      "forward: loss",
      "backward: loss",
      "backward: product",
      "backward: weight",
    ]),
  ],
  view: ({ n }) => {
    const [w, x, t, at] = [n("w"), n("x"), n("t"), n("pass")];
    const y = w * x;
    const loss = 0.5 * (y - t) ** 2;
    const dy = y - t;
    const dw = dy * x;
    const v = (from: number, value: number) => (at >= from ? String(round(value, 3)) : "?");
    return {
      panels: [
        {
          kind: "flow",
          nodes: [
            { id: "w", label: "weight w", sub: `grad ${v(5, dw)}`, x: 0, y: 0, tone: at >= 5 ? "b" : "a" },
            { id: "x", label: "input x", sub: `value ${x}`, x: 0, y: 1, tone: "a" },
            {
              id: "y",
              label: "multiply",
              sub: `y = ${v(1, y)}`,
              x: 1,
              y: 0.5,
              tone: at >= 4 ? "b" : at >= 1 ? "c" : "muted",
            },
            { id: "t", label: "target", sub: `value ${t}`, x: 1, y: 1.6, tone: "a" },
            {
              id: "l",
              label: "half squared error",
              sub: `L = ${v(2, loss)}`,
              x: 2,
              y: 0.5,
              tone: at >= 3 ? "b" : at >= 2 ? "c" : "muted",
            },
          ],
          edges: [
            { from: "w", to: "y", label: at >= 5 ? `× x = ${x}` : undefined },
            { from: "x", to: "y" },
            { from: "y", to: "l", label: at >= 4 ? `dL/dy = ${round(dy, 3)}` : undefined },
            { from: "t", to: "l" },
          ],
        },
        {
          kind: "table",
          title: "Gradients, from the output backwards",
          head: ["quantity", "rule", "value"],
          rows: [
            { cells: ["dL/dL", "start", v(3, 1)] },
            { cells: ["dL/dy", "y − t", v(4, dy)] },
            { cells: ["dL/dw", "dL/dy × x", v(5, dw)] },
          ],
        },
      ],
      stats: [
        ["Loss", v(2, loss)],
        ["Step with rate 0.1", at >= 5 ? `w becomes ${round(w - 0.1 * dw, 3)}` : "after the backward pass"],
      ],
      note:
        at < 3
          ? "Forward pass: values are computed from the inputs towards the loss."
          : "Backward pass: each operation multiplies the incoming gradient by its local derivative.",
    };
  },
});
