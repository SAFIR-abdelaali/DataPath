"use client";
import { defineScene, num, flag, pick, range, curve, round, fmt } from "../kit";

const TARGETS: Record<string, (x: number) => number> = {
  wave: (x) => Math.sin(2 * Math.PI * x),
  step: (x) => Math.tanh(14 * (x - 0.5)),
  bump: (x) => Math.exp(-60 * (x - 0.5) ** 2),
};

export default defineScene({
  controls: [
    num("units", "Hidden units", 1, 24, 4),
    pick("target", "Target", ["wave", "step", "bump"]),
    flag("parts", "Show each unit's contribution"),
  ],
  view: ({ n, on, s }) => {
    const units = n("units");
    const f = TARGETS[s("target")]!;
    // knots evenly spaced: each ReLU unit changes the slope at one knot
    const knots = range(units + 1).map((i) => i / units);
    const slopes = range(units).map((i) => (f(knots[i + 1]!) - f(knots[i]!)) * units);
    const changes = slopes.map((m, i) => m - (i ? slopes[i - 1]! : 0));
    const unit = (i: number, x: number) => changes[i]! * Math.max(0, x - knots[i]!);
    const fit = (x: number) => f(0) + changes.reduce((a, _, i) => a + unit(i, x), 0);
    const worst = Math.max(...range(201).map((i) => Math.abs(f(i / 200) - fit(i / 200))));
    const shown = on("parts") ? range(Math.min(units, 6)) : [];
    return {
      panels: [
        {
          kind: "lines",
          x: "input",
          y: "output",
          yMin: -1.6,
          yMax: 1.6,
          series: [
            { name: "target", pts: curve(f, 0, 1), tone: "muted", dashed: true },
            { name: `network with ${units} units`, pts: curve(fit, 0, 1, 96), tone: "a" },
            ...shown.map((i) => ({
              name: `unit ${i + 1}`,
              pts: curve((x) => unit(i, x), 0, 1, 40),
              tone: "d" as const,
            })),
          ],
        },
      ],
      stats: [
        ["Bends available", units],
        ["Largest error", fmt(round(worst, 3))],
      ],
      note: on("parts")
        ? `Each ReLU unit is a hinge starting at its own point${units > 6 ? "; the first six are drawn" : ""}. Their sum is the curve.`
        : "More units place more bends, so straight pieces follow the curve more closely.",
    };
  },
});
