"use client";
import { defineScene, num, pick, range, fmt } from "../kit";

// typical local slope of each activation for inputs near their usual range
const SLOPE: Record<string, number> = { sigmoid: 0.22, tanh: 0.7, ReLU: Math.SQRT1_2 };

export default defineScene({
  controls: [
    num("layers", "Layers", 2, 20, 8),
    pick("fn", "Activation", ["sigmoid", "tanh", "ReLU"]),
    num("scale", "Weight scale", 0.5, 3, 1.4, 0.1, (v) => v.toFixed(1)),
  ],
  view: ({ n, s }) => {
    const [layers, scale] = [n("layers"), n("scale")];
    const factor = scale * SLOPE[s("fn")]!;
    const size = range(layers).map((i) => factor ** (layers - 1 - i));
    const max = Math.max(...size, 1);
    const first = size[0]!;
    const verdict = factor < 0.9 ? "vanishes" : factor > 1.1 ? "explodes" : "stays level";
    return {
      panels: [
        {
          kind: "bars",
          title: "Gradient size reaching each layer (output layer = 1)",
          max,
          items: size.map((g, i) => ({
            label: i === 0 ? "layer 1 (input)" : `layer ${i + 1}`,
            value: g,
            text: g < 0.01 || g > 1000 ? g.toExponential(1) : fmt(Number(g.toFixed(3))),
            tone: verdict === "stays level" ? "good" : i === 0 ? "bad" : "a",
          })),
        },
      ],
      stats: [
        ["Factor per layer", factor.toFixed(2)],
        ["At the first layer", first < 0.001 || first > 1000 ? first.toExponential(1) : first.toFixed(3)],
        ["Signal", verdict],
      ],
      note:
        verdict === "stays level"
          ? "A factor near one keeps gradients usable at every depth, which good initialization aims for."
          : `Each layer multiplies the gradient by about ${factor.toFixed(2)}, so across ${layers} layers it ${verdict}.`,
    };
  },
});
