"use client";
import { defineScene, num, flag, pick, curve, round } from "../kit";

const sig = (x: number) => 1 / (1 + Math.exp(-x));
const FNS: Record<string, { f: (x: number) => number; d: (x: number) => number }> = {
  sigmoid: { f: sig, d: (x) => sig(x) * (1 - sig(x)) },
  tanh: { f: Math.tanh, d: (x) => 1 - Math.tanh(x) ** 2 },
  ReLU: { f: (x) => Math.max(0, x), d: (x) => (x > 0 ? 1 : 0) },
  "leaky ReLU": { f: (x) => (x > 0 ? x : 0.1 * x), d: (x) => (x > 0 ? 1 : 0.1) },
  GELU: {
    f: (x) => 0.5 * x * (1 + Math.tanh(Math.sqrt(2 / Math.PI) * (x + 0.044715 * x ** 3))),
    d: (x) => {
      const g = (z: number) => 0.5 * z * (1 + Math.tanh(Math.sqrt(2 / Math.PI) * (z + 0.044715 * z ** 3)));
      return (g(x + 1e-4) - g(x - 1e-4)) / 2e-4;
    },
  },
};

export default defineScene({
  controls: [
    pick("fn", "Activation", Object.keys(FNS)),
    num("x", "Input value", -6, 6, 1, 0.25),
    flag("deriv", "Show the derivative", true),
  ],
  view: ({ n, on, s }) => {
    const { f, d } = FNS[s("fn")]!;
    const x = n("x");
    const slope = d(x);
    return {
      panels: [
        {
          kind: "lines",
          x: "input",
          y: "value",
          yMin: -2,
          yMax: 6,
          marker: { x, label: `x = ${x}` },
          series: [
            { name: s("fn"), pts: curve(f, -6, 6, 120), tone: "a" },
            ...(on("deriv")
              ? [{ name: "derivative", pts: curve(d, -6, 6, 120), tone: "b" as const, dashed: true }]
              : []),
          ],
        },
      ],
      stats: [
        ["Output", round(f(x), 4)],
        ["Gradient passed", round(slope, 4)],
        ["Region", Math.abs(slope) < 0.05 ? "flat (saturated or off)" : "responsive"],
      ],
      note:
        Math.abs(slope) < 0.05
          ? "Here almost no gradient passes, so a unit stuck in this region learns very slowly."
          : "Gradient passes here, scaled by the slope of the curve.",
    };
  },
});
