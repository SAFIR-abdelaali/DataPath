"use client";
import { defineScene, flag, pick, round } from "../kit";

const ROWS = [
  { region: "north", channel: "web", v: 40 },
  { region: "north", channel: "shop", v: 20 },
  { region: "south", channel: "web", v: 15 },
  { region: "south", channel: "web", v: 35 },
  { region: "north", channel: "web", v: 30 },
];

export default defineScene({
  controls: [
    pick("by", "Group by", ["region", "channel"]),
    pick("agg", "Aggregate", ["SUM", "COUNT(*)", "COUNT(value)", "AVG"]),
    flag("nil", "Include a row with a null value"),
  ],
  view: ({ on, s }) => {
    const rows: { region: string; channel: string; v: number | null }[] = [
      ...ROWS,
      ...(on("nil") ? [{ region: "south", channel: "shop", v: null }] : []),
    ];
    const by = s("by") as "region" | "channel";
    const keys = [...new Set(rows.map((r) => r[by]))];
    const agg = s("agg");
    const groups = keys.map((k) => {
      const inside = rows.filter((r) => r[by] === k);
      const known = inside.flatMap((r) => (r.v === null ? [] : [r.v]));
      const total = known.reduce((a, b) => a + b, 0);
      const out =
        agg === "SUM"
          ? total
          : agg === "COUNT(*)"
            ? inside.length
            : agg === "COUNT(value)"
              ? known.length
              : round(total / known.length, 2);
      return { k, inside, out };
    });
    return {
      panels: [
        {
          kind: "table",
          title: "Input rows, gathered by key",
          head: ["region", "channel", "value"],
          rows: groups.flatMap((g, i) =>
            g.inside.map((r) => ({
              cells: [r.region, r.channel, r.v ?? "NULL"],
              tone: (["a", "b", "c"] as const)[i],
            })),
          ),
        },
        {
          kind: "table",
          title: "One row per group",
          head: [by, agg],
          rows: groups.map((g, i) => ({ cells: [g.k, g.out], tone: (["a", "b", "c"] as const)[i] })),
        },
      ],
      stats: [
        ["Rows in", rows.length],
        ["Rows out", groups.length],
      ],
      note: on("nil")
        ? agg === "COUNT(*)"
          ? "COUNT(*) counts rows, including the one with a null value."
          : "This aggregate skips the null, which matters for counts and averages."
        : "Rows sharing the grouping key collapse into one row of aggregates.",
    };
  },
});
