"use client";
import { defineScene, num, flag, round } from "../kit";

const STEPS = ["visit", "view product", "add to cart", "checkout", "purchase"];

export default defineScene({
  controls: [
    num("r1", "View after visit", 10, 90, 60, 5, (v) => `${v}%`),
    num("r2", "Cart after view", 10, 90, 30, 5, (v) => `${v}%`),
    num("r3", "Checkout after cart", 10, 90, 50, 5, (v) => `${v}%`),
    num("r4", "Purchase after checkout", 10, 90, 70, 5, (v) => `${v}%`),
    num("visits", "Visitors", 1000, 20000, 10000, 1000, (v) => v.toLocaleString("en-US")),
    flag("abs", "Show absolute losses"),
  ],
  view: ({ n, on }) => {
    const rates = ["r1", "r2", "r3", "r4"].map((k) => n(k) / 100);
    const counts = rates.reduce((a, r) => [...a, a[a.length - 1]! * r], [n("visits")]);
    const losses = rates.map((_, i) => counts[i]! - counts[i + 1]!);
    const worst = losses.indexOf(Math.max(...losses));
    // five points added to each step in turn
    const gain = rates.map((r) => (counts[4]! * (r + 0.05)) / r - counts[4]!);
    const bestGain = gain.indexOf(Math.max(...gain));
    return {
      panels: [
        {
          kind: "bars",
          title: "Users reaching each step",
          max: counts[0]!,
          items: STEPS.map((label, i) => ({
            label:
              on("abs") && i > 0
                ? `${label} (−${Math.round(losses[i - 1]!).toLocaleString("en-US")})`
                : label,
            value: counts[i]!,
            text: Math.round(counts[i]!).toLocaleString("en-US"),
            tone: i === worst + 1 ? "b" : "a",
          })),
        },
      ],
      stats: [
        ["Overall conversion", `${round((counts[4]! / counts[0]!) * 100, 2)}%`],
        ["Largest loss", `before ${STEPS[worst + 1]}`],
        ["Best +5 point step", `${STEPS[bestGain + 1]} (+${Math.round(gain[bestGain]!)})`],
      ],
      note: "Step rates multiply: the same five points are worth most where the current rate is lowest, since the relative gain is largest.",
    };
  },
});
