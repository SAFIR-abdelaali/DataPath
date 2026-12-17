"use client";
import { defineScene, num, flag, pick } from "../kit";

export default defineScene({
  controls: [
    pick("how", "Strategy", ["append", "merge on order id"]),
    num("look", "Lookback (days)", 0, 3, 0),
    flag("late", "A row dated day 2 arrives late"),
  ],
  view: ({ n, on, s }) => {
    const merge = s("how") !== "append";
    const look = n("look");
    const existing: [number, number, string][] = [
      [1, 2, "placed"],
      [2, 3, "placed"],
      [3, 4, "placed"],
    ];
    const source: [number, number, string][] = [
      [1, 2, "placed"],
      [2, 3, "paid"],
      [3, 4, "placed"],
      [4, 5, "placed"],
      ...(on("late") ? [[5, 2, "placed"] as [number, number, string]] : []),
    ];
    const from = 4 - look;
    const selected = source.filter((r) => r[1] > from || (look > 0 && r[1] >= from));
    const out = [...existing];
    for (const row of selected) {
      const i = out.findIndex((r) => r[0] === row[0]);
      if (merge && i >= 0) out[i] = row;
      else out.push(row);
    }
    const duplicates = out.length - new Set(out.map((r) => r[0])).size;
    const missing = source.filter((r) => !out.some((x) => x[0] === r[0])).length;
    const stale = source.filter((r) => !out.some((x) => x[0] === r[0] && x[2] === r[2])).length - missing;
    return {
      panels: [
        {
          kind: "table",
          title: "Source now",
          head: ["order", "day", "status", "selected"],
          rows: source.map((r) => ({
            cells: [...r, selected.includes(r) ? "yes" : "no"],
            tone: selected.includes(r) ? ("b" as const) : ("muted" as const),
          })),
        },
        {
          kind: "table",
          title: "Table after the run",
          head: ["order", "day", "status"],
          rows: out.map((r) => ({
            cells: [...r],
            tone: out.filter((x) => x[0] === r[0]).length > 1 ? ("bad" as const) : ("a" as const),
          })),
        },
      ],
      stats: [
        ["Duplicate rows", duplicates],
        ["Missing orders", missing],
        ["Outdated statuses", Math.max(0, stale)],
      ],
      note: duplicates
        ? "Append adds reread rows again, so a lookback needs a keyed strategy."
        : missing
          ? "The filter never selected a source row: widen the lookback or filter on arrival time."
          : stale > 0
            ? "A changed older row was not reread, so the table keeps its old status."
            : "The window covers the changes and the key prevents duplicates.",
    };
  },
});
