"use client";
import { defineScene, num, pick } from "../kit";

const SEG: Record<string, string[]> = {
  platform: ["Android", "iOS", "web"],
  region: ["north", "south", "west"],
  "customer type": ["new", "returning", "business"],
};
const SCENARIOS = [
  { factor: 0, dim: "platform", seg: 0 },
  { factor: 1, dim: "region", seg: 1 },
  { factor: 2, dim: "customer type", seg: 0 },
];
const FACTORS = ["visitors", "conversion", "order value"];

export default defineScene({
  controls: [
    num("depth", "Levels expanded", 0, 2, 0),
    pick("dim", "Segment dimension", Object.keys(SEG)),
    num("scen", "Scenario", 1, 3, 1),
  ],
  view: ({ n, s }) => {
    const sc = SCENARIOS[n("scen") - 1]!;
    const depth = n("depth");
    const change = FACTORS.map((_, i) => (i === sc.factor ? -12 : i === (sc.factor + 1) % 3 ? 0.5 : -0.3));
    const total = (change.reduce((a, c) => a * (1 + c / 100), 1) - 1) * 100;
    const right = s("dim") === sc.dim;
    const seg = SEG[s("dim")]!.map((name, i) => ({
      name,
      change: right ? (i === sc.seg ? -31 : -1) : -12 + (i - 1) * 0.8,
    }));
    return {
      panels: [
        {
          kind: "flow",
          nodes: [
            { id: "rev", label: "revenue", sub: `${total.toFixed(1)}%`, x: 1, y: 0, tone: "bad" },
            ...(depth >= 1
              ? FACTORS.map((f, i) => ({
                  id: f,
                  label: f,
                  sub: `${change[i]!.toFixed(1)}%`,
                  x: i,
                  y: 1,
                  tone: i === sc.factor ? ("bad" as const) : ("a" as const),
                }))
              : []),
          ],
          edges: depth >= 1 ? FACTORS.map((f) => ({ from: "rev", to: f })) : [],
        },
        ...(depth >= 2
          ? [
              {
                kind: "bars" as const,
                title: `Change in ${FACTORS[sc.factor]} by ${s("dim")} (%)`,
                max: 35,
                items: seg.map((g) => ({
                  label: g.name,
                  value: g.change,
                  text: `${g.change.toFixed(1)}%`,
                  tone: g.change < -20 ? ("bad" as const) : ("a" as const),
                })),
              },
            ]
          : []),
      ],
      stats: [
        ["Headline change", `${total.toFixed(1)}%`],
        ["Factor found", depth >= 1 ? FACTORS[sc.factor]! : "expand to see"],
        ["Cause localized", depth >= 2 && right ? SEG[sc.dim]![sc.seg]! : "not yet"],
      ],
      note:
        depth === 0
          ? "A top metric fell. Expand it into the factors that multiply to give it."
          : depth === 1
            ? "One factor explains most of the fall. Expand again to segment it."
            : right
              ? "One segment carries the drop: now ask what changed for it."
              : "Every segment fell about equally along this dimension: try another.",
    };
  },
});
