"use client";
import { defineScene, num, flag, pick } from "../kit";

export default defineScene({
  controls: [
    flag("extra", "Add a refunds mart"),
    pick("mat", "Materialization of int_orders", ["view", "table"]),
    num("threads", "Threads", 1, 3, 2),
  ],
  view: ({ n, on, s }) => {
    const models = [
      { id: "stg_orders", d: 20, after: [] as string[] },
      { id: "stg_payments", d: 30, after: [] },
      { id: "int_orders", d: s("mat") === "table" ? 60 : 1, after: ["stg_orders", "stg_payments"] },
      { id: "fct_sales", d: s("mat") === "table" ? 25 : 85, after: ["int_orders"] },
      ...(on("extra")
        ? [{ id: "fct_refunds", d: s("mat") === "table" ? 20 : 80, after: ["int_orders"] }]
        : []),
    ];
    // greedy list scheduling on the chosen number of threads
    const free = Array<number>(n("threads")).fill(0);
    const end: Record<string, number> = {};
    for (const m of models) {
      const ready = Math.max(0, ...m.after.map((a) => end[a]!));
      const t = free.indexOf(Math.min(...free));
      end[m.id] = Math.max(ready, free[t]!) + m.d;
      free[t] = end[m.id]!;
    }
    const place: Record<string, [number, number]> = {
      stg_orders: [0, 0],
      stg_payments: [0, 1],
      int_orders: [1, 0.5],
      fct_sales: [2, 0],
      fct_refunds: [2, 1],
    };
    return {
      panels: [
        {
          kind: "flow",
          nodes: models.map((m) => ({
            id: m.id,
            label: m.id,
            sub: `ends at ${end[m.id]} s`,
            x: place[m.id]![0],
            y: place[m.id]![1],
            tone: m.id === "int_orders" ? ("b" as const) : ("a" as const),
          })),
          edges: models.flatMap((m) => m.after.map((a) => ({ from: a, to: m.id }))),
        },
        {
          kind: "table",
          head: ["model", "depends on", "build seconds"],
          rows: models.map((m) => ({ cells: [m.id, m.after.join(", ") || "sources", m.d] })),
        },
      ],
      stats: [
        ["Build finishes", `${Math.max(...Object.values(end))} s`],
        ["Affected by changing int_orders", models.filter((m) => m.after.includes("int_orders")).length + 1],
        ["Models", models.length],
      ],
      note:
        s("mat") === "view"
          ? "As a view, the middle model builds instantly and each mart recomputes it."
          : "As a table, the shared work is done once and the marts read it.",
    };
  },
});
