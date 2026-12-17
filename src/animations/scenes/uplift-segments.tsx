"use client";
import { defineScene, num, flag, pick, range } from "../kit";

// share of customers, response if not contacted, response if contacted
const TYPES = [
  { name: "persuadable", share: 0.2, off: 0.1, on: 0.6 },
  { name: "sure thing", share: 0.2, off: 0.8, on: 0.82 },
  { name: "lost cause", share: 0.45, off: 0.03, on: 0.04 },
  { name: "do not disturb", share: 0.15, off: 0.5, on: 0.2 },
];

function incremental(order: typeof TYPES, budget: number) {
  let left = budget;
  let gain = 0;
  for (const t of order) {
    const used = Math.min(left, t.share);
    gain += used * (t.on - t.off);
    left -= used;
  }
  return gain * 1000;
}

export default defineScene({
  controls: [
    num("budget", "Share of customers contacted", 0, 1, 0.4, 0.05, (v) => `${Math.round(v * 100)}%`),
    pick("rank", "Rank customers by", ["response", "uplift"]),
    flag("types", "Show the four types"),
  ],
  view: ({ n, on, s }) => {
    const byResponse = [...TYPES].sort((a, b) => b.on - a.on);
    const byUplift = [...TYPES].sort((a, b) => b.on - b.off - (a.on - a.off));
    const order = s("rank") === "uplift" ? byUplift : byResponse;
    const budget = n("budget");
    const curve = (o: typeof TYPES) =>
      range(21).map((i) => [i * 5, incremental(o, i / 20)] as [number, number]);
    return {
      panels: [
        {
          kind: "lines",
          title: "Extra responses per 1,000 customers",
          x: "share contacted (%)",
          y: "incremental responses",
          yMin: -10,
          marker: { x: Math.round(budget * 100), label: "budget" },
          series: [
            { name: "ranked by uplift", pts: curve(byUplift), tone: "c" },
            { name: "ranked by response", pts: curve(byResponse), tone: "b", dashed: true },
          ],
        },
        ...(on("types")
          ? [
              {
                kind: "table" as const,
                head: ["type (in contact order)", "share", "if not contacted", "if contacted", "uplift"],
                rows: order.map((t) => ({
                  cells: [
                    t.name,
                    `${t.share * 100}%`,
                    `${Math.round(t.off * 100)}%`,
                    `${Math.round(t.on * 100)}%`,
                    `${Math.round((t.on - t.off) * 100)} pts`,
                  ],
                  tone: t.on - t.off > 0.1 ? ("c" as const) : t.on < t.off ? ("bad" as const) : undefined,
                })),
              },
            ]
          : []),
      ],
      stats: [
        ["Extra responses", Math.round(incremental(order, budget))],
        [
          "With the other ranking",
          Math.round(incremental(order === byUplift ? byResponse : byUplift, budget)),
        ],
      ],
      note:
        s("rank") === "uplift"
          ? "Ranking by the change an action causes reaches the persuadable first and avoids those it annoys."
          : "Ranking by likelihood to respond spends the budget on people who would have bought anyway.",
    };
  },
});
