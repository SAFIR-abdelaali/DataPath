"use client";
import { defineScene, num, pick, range } from "../kit";

// placed, shipped, delivered day per order
const ORDERS: [number, number, number][] = [
  [1, 2, 4],
  [1, 4, 6],
  [3, 5, 7],
];
const STAGE = ["placed", "shipped", "delivered"];

export default defineScene({
  controls: [
    num("day", "Day", 1, 7, 4),
    pick("kind", "Table type", ["transaction", "periodic snapshot", "accumulating snapshot"]),
    num("orders", "Orders", 1, 3, 2),
  ],
  view: ({ n, s }) => {
    const [day, kind] = [n("day"), s("kind")];
    const orders = ORDERS.slice(0, n("orders"));
    const events = orders
      .flatMap((o, id) => o.flatMap((d, k) => (d <= day ? [[d, `O${id + 1}`, STAGE[k]!] as const] : [])))
      .sort((a, b) => a[0] - b[0]);
    const table =
      kind === "transaction"
        ? {
            head: ["day", "order", "event"],
            rows: events.map((e) => ({ cells: [...e], tone: e[0] === day ? ("b" as const) : undefined })),
          }
        : kind === "periodic snapshot"
          ? {
              head: ["day", "open orders", "delivered so far"],
              rows: range(day).map((i) => ({
                cells: [
                  i + 1,
                  orders.filter((o) => o[0] <= i + 1 && o[2] > i + 1).length,
                  orders.filter((o) => o[2] <= i + 1).length,
                ],
                tone: i + 1 === day ? ("b" as const) : undefined,
              })),
            }
          : {
              head: ["order", "placed", "shipped", "delivered", "days to deliver"],
              rows: orders.flatMap((o, id) =>
                o[0] <= day
                  ? [
                      {
                        cells: [
                          `O${id + 1}`,
                          o[0],
                          o[1] <= day ? o[1] : "…",
                          o[2] <= day ? o[2] : "…",
                          o[2] <= day ? o[2] - o[0] : "open",
                        ],
                        tone: o.includes(day) ? ("b" as const) : undefined,
                      },
                    ]
                  : [],
              ),
            };
    return {
      panels: [{ kind: "table", title: `${kind} on day ${day}`, ...table }],
      stats: [
        ["Rows", table.rows.length],
        ["Events so far", events.length],
        ["Rows updated in place", kind === "accumulating snapshot" ? "yes" : "no"],
      ],
      note: {
        transaction: "A row is added only when something happens, and is never changed.",
        "periodic snapshot": "A row is added every day, even when nothing happens.",
        "accumulating snapshot": "One row per order fills in as milestones arrive.",
      }[kind]!,
    };
  },
});
