"use client";
import { defineScene, num, flag, pick } from "../kit";

const DIMS = ["date", "product", "customer", "store", "warehouse"];
const PROCESSES: [string, number[]][] = [
  ["orders", [1, 1, 1, 1, 0]],
  ["shipments", [1, 1, 1, 0, 1]],
  ["inventory", [1, 1, 0, 0, 1]],
  ["support tickets", [1, 0, 1, 0, 0]],
];

export default defineScene({
  controls: [
    num("shown", "Processes added", 1, 4, 2),
    flag("returns", "Orders also use the warehouse dimension"),
    pick("a", "Compare", ["orders", "shipments"]),
    pick("b", "with", ["inventory", "support tickets"]),
  ],
  view: ({ n, on, s }) => {
    const rows = PROCESSES.map(
      ([name, uses]) =>
        [name, uses.map((u, i) => (name === "orders" && i === 4 && on("returns") ? 1 : u))] as const,
    );
    const shown = rows.slice(0, n("shown"));
    const reuse = DIMS.map((_, i) => shown.reduce((a, [, u]) => a + u[i]!, 0));
    const find = (name: string) => rows.find((r) => r[0] === name)![1];
    const shared = DIMS.filter((_, i) => find(s("a"))[i] && find(s("b"))[i]);
    return {
      panels: [
        {
          kind: "table",
          head: ["process", ...DIMS],
          rows: [
            ...shown.map(([name, uses]) => ({
              cells: [name, ...uses.map((u) => (u ? "●" : ""))],
              tone: name === s("a") || name === s("b") ? ("b" as const) : undefined,
            })),
            { cells: ["processes sharing it", ...reuse], tone: "c" as const },
          ],
        },
      ],
      stats: [
        [`${s("a")} and ${s("b")} share`, shared.join(", ") || "nothing"],
        ["Conform first", DIMS[reuse.indexOf(Math.max(...reuse))]!],
        ["Shared by two or more", reuse.filter((r) => r > 1).length],
      ],
      note:
        shared.length > 1
          ? "The two processes can be compared along their shared dimensions, provided those are conformed."
          : "Few shared dimensions limit how these processes can be compared.",
    };
  },
});
