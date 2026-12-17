"use client";
import { defineScene, flag, steps } from "../kit";

const STEPS = ["bronze", "silver", "gold", "rule fixed: rebuild"];
const RAW = [
  ["1", "north", "40"],
  ["2", "south", "15"],
  ["2", "south", "15"],
  ["3", "north", "25"],
];

export default defineScene({
  controls: [steps("at", "Layer", STEPS), flag("bad", "Inject a bad record")],
  view: ({ n, on }) => {
    const at = n("at");
    const raw = on("bad") ? [...RAW, ["4", "north", "-900"]] : RAW;
    // the first silver rule misses negative amounts; the fixed rule rejects them
    const fixed = at === 3;
    const silver = raw.filter(
      (r, i) => raw.findIndex((x) => x[0] === r[0]) === i && (!fixed || Number(r[2]) >= 0),
    );
    const gold = ["north", "south"].map((g) => [
      g,
      silver.filter((r) => r[1] === g).reduce((a, r) => a + Number(r[2]), 0),
    ]);
    return {
      panels: [
        {
          kind: "table",
          title: "bronze: as received",
          head: ["order", "region", "amount"],
          rows: raw.map((r) => ({
            cells: r,
            tone: Number(r[2]) < 0 ? ("bad" as const) : at === 0 ? ("d" as const) : undefined,
          })),
        },
        ...(at >= 1
          ? [
              {
                kind: "table" as const,
                title: `silver: deduplicated${fixed ? " and negative amounts rejected" : ""}`,
                head: ["order", "region", "amount"],
                rows: silver.map((r) => ({
                  cells: r,
                  tone: Number(r[2]) < 0 ? ("bad" as const) : ("a" as const),
                })),
              },
            ]
          : []),
        ...(at >= 2
          ? [
              {
                kind: "table" as const,
                title: "gold: revenue by region",
                head: ["region", "revenue"],
                rows: gold.map((r) => ({
                  cells: r,
                  tone: Number(r[1]) < 0 ? ("bad" as const) : ("c" as const),
                })),
              },
            ]
          : []),
      ],
      stats: [
        ["Bronze rows", raw.length],
        ["Silver rows", at >= 1 ? silver.length : "not built"],
        ["North revenue", at >= 2 ? Number(gold[0]![1]) : "not built"],
      ],
      note: fixed
        ? "After the rule fix, silver and gold are rebuilt from bronze, which was never altered."
        : on("bad") && at === 2
          ? "The bad record slipped through silver and wrecked the total. Step on to fix the rule."
          : "Each layer raises quality while the earlier one remains for rebuilding.",
    };
  },
});
