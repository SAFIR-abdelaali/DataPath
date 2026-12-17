"use client";
import { defineScene, num, range, round } from "../kit";

export default defineScene({
  controls: [
    num("len", "Sequence length", 2, 12, 6),
    num("w", "Recurrent weight", 0.2, 1.8, 0.8, 0.1, (v) => v.toFixed(1)),
    num("at", "Step reached", 1, 12, 6),
  ],
  view: ({ n }) => {
    const [len, w] = [n("len"), n("w")];
    const at = Math.min(n("at"), len);
    const state: number[] = [];
    range(len).forEach((t) => state.push(Math.tanh(w * (state[t - 1] ?? 0) + (t === 0 ? 1 : 0.1))));
    // gradient of the last state with respect to earlier ones (linearised through tanh)
    const grad = range(len).map((t) =>
      range(len - 1 - t).reduce((g, i) => g * w * (1 - state[t + 1 + i]! ** 2), 1),
    );
    const show = (v: number) => (v < 0.001 ? v.toExponential(1) : v.toFixed(3));
    return {
      panels: [
        {
          kind: "table",
          title: "The same cell and weight at every step",
          head: ["step", "input", "state", "gradient from last step"],
          rows: range(len).map((t) => ({
            cells: [
              t + 1,
              t === 0 ? 1 : 0.1,
              t < at ? round(state[t]!, 3) : "·",
              at === len ? show(grad[t]!) : "after the last step",
            ],
            tone: t < at ? "a" : "muted",
          })),
        },
        {
          kind: "bars",
          title: "How much each step can still be learned from",
          max: Math.max(1, ...grad),
          items: grad.map((g, t) => ({
            label: `step ${t + 1}`,
            value: g,
            text: show(g),
            tone: g < 0.05 ? "bad" : "b",
          })),
        },
      ],
      stats: [
        ["State at the step", round(state[at - 1]!, 3)],
        ["Gradient to step 1", show(grad[0]!)],
      ],
      note:
        grad[0]! < 0.05
          ? "The product of many factors below one makes the first step almost invisible to learning."
          : "Here a usable gradient still reaches the first step.",
    };
  },
});
