"use client";
import { defineScene, flag, steps } from "../kit";

const ROWS: [string, number][] = [
  ["north", 40],
  ["south", 10],
  ["north", 25],
  ["south", 8],
  ["east", 90],
  ["east", 5],
];
const CLAUSES = [
  "FROM sales",
  "WHERE amount > 7",
  "GROUP BY region",
  "HAVING SUM(amount) > 20",
  "SELECT region, SUM(amount) AS total",
  "ORDER BY total DESC",
  "LIMIT 1",
];

export default defineScene({
  controls: [steps("at", "Clause", CLAUSES), flag("alias", "Show where the alias exists")],
  view: ({ n, on }) => {
    const at = n("at");
    const filtered = at >= 1 ? ROWS.filter((r) => r[1] > 7) : ROWS;
    let groups = ["north", "south", "east"].map((g) => ({
      g,
      values: filtered.filter((r) => r[0] === g).map((r) => r[1]),
    }));
    if (at >= 3) groups = groups.filter((x) => x.values.reduce((a, b) => a + b, 0) > 20);
    let out = groups.map((x) => [x.g, x.values.reduce((a, b) => a + b, 0)] as [string, number]);
    if (at >= 5) out = [...out].sort((a, b) => b[1] - a[1]);
    if (at >= 6) out = out.slice(0, 1);
    const table =
      at < 2
        ? { head: ["region", "amount"], rows: filtered.map((r) => ({ cells: [...r] })) }
        : at < 4
          ? {
              head: ["group", "amounts inside"],
              rows: groups.map((x) => ({ cells: [x.g, x.values.join(", ")] })),
            }
          : { head: ["region", "total"], rows: out.map((r) => ({ cells: [...r] })) };
    return {
      panels: [
        {
          kind: "table",
          title: "Clauses in the order they are understood",
          head: on("alias") ? ["clause", "can use the name total"] : ["clause"],
          rows: CLAUSES.map((c, i) => ({
            cells: on("alias") ? [c, i >= 5 ? "yes" : i === 4 ? "defines it" : "no, not yet defined"] : [c],
            tone: i === at ? ("b" as const) : i > at ? ("muted" as const) : undefined,
          })),
        },
        { kind: "table", title: "Rows after this clause", ...table },
      ],
      stats: [
        ["Clause", CLAUSES[at]!.split(" ")[0]!],
        ["Rows or groups now", table.rows.length],
      ],
      note: on("alias")
        ? "The alias is created by SELECT, so earlier steps such as WHERE cannot refer to it."
        : "Read a query from FROM downwards: filtering comes before grouping, and selecting after both.",
    };
  },
});
