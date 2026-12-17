"use client";
import { defineScene, num, flag } from "../kit";

export default defineScene({
  controls: [
    num("clusters", "Compute clusters", 1, 3, 2),
    num("size", "Size of the dashboard cluster (units)", 1, 8, 2),
    flag("suspend", "Suspend idle clusters"),
  ],
  view: ({ n, on }) => {
    const [count, size, suspend] = [n("clusters"), n("size"), on("suspend")];
    const all = [
      { name: "loading", units: 2, busy: 3 },
      { name: "dashboards", units: size, busy: 10 },
      { name: "data science", units: 4, busy: 2 },
    ].slice(0, count);
    const cost = all.reduce((a, c) => a + c.units * (suspend ? c.busy : 24), 0);
    return {
      panels: [
        {
          kind: "flow",
          nodes: [
            { id: "store", label: "shared storage", sub: "one copy of data", x: 1, y: 1, tone: "c" },
            ...all.map((c, i) => ({
              id: c.name,
              label: c.name,
              sub: `${c.units} units, busy ${c.busy} h`,
              x: i,
              y: 0,
              tone: "a" as const,
            })),
          ],
          edges: all.map((c) => ({ from: "store", to: c.name })),
        },
      ],
      stats: [
        ["Unit hours per day", cost],
        ["Copies of the data", 1],
        ["Loading competes with dashboards", count > 1 ? "no" : "no second cluster yet"],
      ],
      note:
        count === 1
          ? "With one cluster only loading runs here; add clusters to give each workload its own compute."
          : suspend
            ? "Idle clusters stop costing money while the data stay where they are."
            : "Clusters left running are billed for all 24 hours, busy or not.",
    };
  },
});
