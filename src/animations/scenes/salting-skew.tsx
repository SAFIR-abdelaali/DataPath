"use client";
import { defineScene, num, flag, range, round } from "../kit";

export default defineScene({
  controls: [
    num("hot", "Hot key share", 0.1, 0.8, 0.5, 0.1, (v) => `${Math.round(v * 100)}%`),
    num("salt", "Salt values", 1, 8, 1),
    flag("aqe", "Adaptive skew splitting"),
  ],
  view: ({ n, on }) => {
    const [hot, salt, aqe] = [n("hot"), n("salt"), on("aqe")];
    const rows = 800;
    const tasks = 8;
    const hotRows = rows * hot;
    const pieces = Math.max(salt, aqe ? 4 : 1);
    const load = range(tasks).map((i) => (rows * (1 - hot)) / tasks + (i < pieces ? hotRows / pieces : 0));
    const replicated = (salt - 1) * 5;
    return {
      panels: [
        {
          kind: "bars",
          title: "Rows per task (millions)",
          max: rows,
          items: load.map((v, i) => ({
            label: `task ${i + 1}`,
            value: v,
            text: String(round(v)),
            tone: v > (2 * rows) / tasks ? "bad" : "a",
          })),
        },
      ],
      stats: [
        ["Largest task", `${round(Math.max(...load))}M rows`],
        ["Extra rows replicated on the other side", `${replicated}M`],
        ["Hot key split into", pieces],
      ],
      note:
        salt > 1
          ? "Salting spreads the heavy key and copies its matching rows once per salt value."
          : aqe
            ? "Adaptive execution splits the oversized partition at run time without changing the query."
            : "One task receives the whole hot key and finishes long after the rest.",
    };
  },
});
