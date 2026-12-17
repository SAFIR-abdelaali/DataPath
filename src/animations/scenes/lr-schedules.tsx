"use client";
import { defineScene, num, pick, range } from "../kit";

const TOTAL = 1000;

export default defineScene({
  controls: [
    pick("kind", "Schedule", ["constant", "step", "cosine", "one cycle"], "cosine"),
    num("warm", "Warmup steps", 0, 300, 100, 20),
    num("peak", "Peak learning rate", 0.1, 1, 0.5, 0.1, (v) => `${v.toFixed(1)}e-3`),
    num("at", "Read at step", 0, TOTAL, 600, 20),
  ],
  view: ({ n, s }) => {
    const [warm, peak, at, kind] = [n("warm"), n("peak"), n("at"), s("kind")];
    const rate = (t: number) => {
      if (kind === "one cycle") {
        const up = Math.max(warm, 100);
        return t <= up
          ? peak * (0.1 + (0.9 * t) / up)
          : peak * 0.5 * (1 + Math.cos((Math.PI * (t - up)) / (TOTAL - up)));
      }
      if (t < warm) return (peak * t) / warm;
      const p = (t - warm) / (TOTAL - warm);
      if (kind === "step") return peak * 0.3 ** Math.floor(p * 3 - 1e-9 < 0 ? 0 : p * 3 - 1e-9);
      if (kind === "cosine") return peak * 0.5 * (1 + Math.cos(Math.PI * p));
      return peak;
    };
    return {
      panels: [
        {
          kind: "lines",
          x: "training step",
          y: "learning rate (thousandths)",
          yMax: 1.05,
          marker: { x: at, label: `step ${at}` },
          series: [{ name: kind, pts: range(101).map((i) => [i * 10, rate(i * 10)]), tone: "a" }],
        },
      ],
      stats: [
        ["Rate at the step", `${rate(at).toFixed(3)}e-3`],
        ["Average rate", `${(range(101).reduce((a, i) => a + rate(i * 10), 0) / 101).toFixed(3)}e-3`],
      ],
      note:
        kind === "constant"
          ? "A constant rate never settles: late in training the steps are as large as early ones."
          : warm > 0
            ? "Warmup avoids large early steps while statistics are poor; decay lets the weights settle."
            : "Without warmup the first steps already use the full rate, which can destabilize training.",
    };
  },
});
