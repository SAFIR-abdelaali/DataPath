"use client";
import { defineScene, num, flag, curve, round } from "../kit";

const N = 40;
export default defineScene({
  controls: [
    num("p", "Model size (parameters)", 2, 160, 20, 2),
    num("noise", "Label noise", 0, 1, 0.5, 0.1, (v) => v.toFixed(1)),
    flag("reg", "Regularization"),
  ],
  view: ({ n, on }) => {
    const [p, noise] = [n("p"), n("noise")];
    // schematic shapes: classical U below the interpolation point, a peak at it, then a second fall
    const damp = on("reg") ? 12 : 1.2;
    const test = (m: number) => {
      const classical = 0.25 + 0.9 * Math.exp(-m / 8);
      const peak =
        (0.15 + 1.4 * noise) / (1 + ((m - N) / (6 * Math.sqrt(damp))) ** 2) / Math.sqrt(damp / 1.2);
      const late = m > N ? -0.1 * (1 - Math.exp(-(m - N) / 50)) : 0;
      return classical + peak + late;
    };
    const train = (m: number) =>
      Math.max(
        0,
        (on("reg") ? 0.08 : 0) + 0.55 * (1 - m / N) ** 2 * (m < N ? 1 : 0) + (on("reg") ? 0.04 : 0),
      );
    return {
      panels: [
        {
          kind: "lines",
          title: "Schematic error curves with 40 training examples",
          x: "parameters",
          y: "error",
          yMin: 0,
          yMax: 2.2,
          marker: { x: p, label: `${p} parameters` },
          series: [
            { name: "test error", pts: curve(test, 2, 160, 79), tone: "b" },
            { name: "training error", pts: curve(train, 2, 160, 79), tone: "a", dashed: true },
          ],
        },
      ],
      stats: [
        ["Test error", round(test(p), 2)],
        ["Training error", round(train(p), 2)],
        ["Regime", p < N - 6 ? "under-parameterized" : p <= N + 6 ? "near exact fit" : "over-parameterized"],
      ],
      note: on("reg")
        ? "Regularization tames the peak near the point of exact fit."
        : Math.abs(p - N) <= 6
          ? "Where the model can only just fit every point, it bends wildly and test error peaks."
          : "Past exact fit many solutions fit the data, and the chosen smooth one can generalize better again.",
    };
  },
});
