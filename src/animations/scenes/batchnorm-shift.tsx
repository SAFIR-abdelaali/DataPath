"use client";
import { defineScene, num, pick, random, range, mean, round } from "../kit";

export default defineScene({
  controls: [
    num("shift", "Shift of incoming values", -4, 4, 2, 0.5),
    num("size", "Batch size", 2, 64, 16, 2),
    pick("mode", "Mode", ["training", "prediction"]),
    num("draw", "Which batch", 1, 10, 1),
  ],
  view: ({ n, s }) => {
    const next = random(n("draw") * 131 + n("size"));
    const normal = () => Math.sqrt(-2 * Math.log(next() || 1e-9)) * Math.cos(2 * Math.PI * next());
    const shift = n("shift");
    const batch = range(n("size")).map(() => shift + 2 * normal());
    const m = mean(batch);
    const sd = Math.sqrt(mean(batch.map((x) => (x - m) ** 2))) || 1;
    const training = s("mode") === "training";
    // stored statistics are the long-run averages
    const [useM, useS] = training ? [m, sd] : [shift, 2];
    const after = batch.map((x) => (x - useM) / useS);
    const bins = range(12).map((i) => -9 + i * 1.5);
    const count = (xs: number[], lo: number) => xs.filter((x) => x >= lo && x < lo + 1.5).length / xs.length;
    return {
      panels: [
        {
          kind: "lines",
          title: "Share of values per bin",
          x: "value",
          y: "share",
          series: [
            { name: "incoming", pts: bins.map((b) => [b + 0.75, count(batch, b)]), tone: "b", dashed: true },
            { name: "normalized", pts: bins.map((b) => [b + 0.75, count(after, b)]), tone: "a" },
          ],
        },
      ],
      stats: [
        ["Batch mean, std", `${round(m, 2)}, ${round(sd, 2)}`],
        ["Statistics used", `${round(useM, 2)}, ${round(useS, 2)}`],
        ["Output mean", round(mean(after), 2)],
      ],
      note: training
        ? n("size") < 8
          ? "A small batch gives noisy statistics: change the batch and watch the output move."
          : "Training uses this batch's own mean and standard deviation, so the output is centred."
        : "Prediction uses stored averages, so one example's output does not depend on its neighbours.",
    };
  },
});
