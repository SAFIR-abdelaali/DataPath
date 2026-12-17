"use client";
import { defineScene, num, flag, random, range, round, mean } from "../kit";

const next = random(7);
const jitter = () => (next() - 0.5) * 1.4;
const REAL = range(24).map((i) => {
  const centre = i < 12 ? [2.5, 7] : [7.5, 6.5];
  return [centre[0]! + jitter(), centre[1]! + jitter()] as [number, number];
});
const START = range(24).map(() => [5 + jitter(), 1.5 + jitter()] as [number, number]);

export default defineScene({
  controls: [
    num("round", "Training rounds", 0, 20, 0),
    num("d", "Discriminator steps per generator step", 1, 5, 1),
    flag("collapse", "Show mode collapse"),
  ],
  view: ({ n, on }) => {
    const [rounds, d] = [n("round"), n("d")];
    // a sharper discriminator gives a clearer signal at first, but too strong a one stalls the generator
    const speed = [0.1, 0.16, 0.18, 0.12, 0.06][d - 1]!;
    const t = 1 - (1 - speed) ** rounds;
    const fake = START.map((p, i) => {
      const target = on("collapse") ? REAL[i % 12]! : REAL[i]!;
      return [p[0] + (target[0] - p[0]) * t, p[1] + (target[1] - p[1]) * t] as [number, number];
    });
    const my = mean(fake.map((p) => p[1]));
    const boundary = (mean(REAL.map((p) => p[1])) + my) / 2;
    const fooled = 0.5 * t;
    const covered = on("collapse") ? (t > 0.6 ? 1 : 0) : t > 0.6 ? 2 : 0;
    return {
      panels: [
        {
          kind: "scatter",
          x: "feature 1",
          y: "feature 2",
          domain: [0, 10, 0, 10],
          dots: [
            ...REAL.map(([x, y]) => ({ x, y, tone: "a" as const })),
            ...fake.map(([x, y]) => ({ x, y, tone: "b" as const, shape: "cross" as const })),
          ],
          segments: [{ from: [0, boundary], to: [10, boundary], dashed: true }],
        },
      ],
      stats: [
        ["Fakes accepted as real", `${Math.round(fooled * 100)}%`],
        ["Real clusters covered", `${covered} of 2`],
        ["Boundary height", round(boundary, 1)],
      ],
      note:
        rounds === 0
          ? "Dots are real data, crosses are generated. The dashed line is the discriminator's boundary."
          : on("collapse")
            ? "The generator found one cluster that fools the discriminator and ignores the other: mode collapse."
            : d >= 4
              ? "A discriminator that runs far ahead gives the generator little useful signal, so progress is slow."
              : "The generator follows the discriminator's signal towards the real data.",
    };
  },
});
