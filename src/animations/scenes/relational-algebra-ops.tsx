"use client";
import { defineScene, num, flag, pick } from "../kit";

const ORDERS: [number, number, number][] = [
  [1, 10, 40],
  [2, 11, 15],
  [3, 10, 70],
  [4, 12, 25],
];
const CUSTOMERS: [number, string][] = [
  [10, "Ada"],
  [11, "Bo"],
  [13, "Cy"],
];

export default defineScene({
  controls: [
    pick("op", "Operation", ["selection", "projection", "join", "difference"]),
    num("min", "Filter: amount at least", 0, 80, 20, 5),
    flag("step", "Show intermediate result", true),
  ],
  view: ({ n, on, s }) => {
    const op = s("op");
    const filtered = ORDERS.filter((o) => o[2] >= n("min"));
    const joined = filtered.flatMap((o) =>
      CUSTOMERS.filter((c) => c[0] === o[1]).map((c) => [o[0], c[1], o[2]]),
    );
    const withOrders = new Set(filtered.map((o) => o[1]));
    const result =
      op === "selection"
        ? { head: ["order", "customer id", "amount"], rows: filtered.map((r) => [...r]) }
        : op === "projection"
          ? { head: ["customer id"], rows: [...new Set(filtered.map((r) => r[1]))].map((id) => [id]) }
          : op === "join"
            ? { head: ["order", "name", "amount"], rows: joined }
            : {
                head: ["customer id without such an order"],
                rows: CUSTOMERS.filter((c) => !withOrders.has(c[0])).map((c) => [c[0]]),
              };
    return {
      panels: [
        {
          kind: "table",
          title: "orders",
          head: ["order", "customer id", "amount"],
          rows: ORDERS.map((r) => ({
            cells: [...r],
            tone: on("step") && r[2] < n("min") ? ("muted" as const) : undefined,
          })),
        },
        ...(op === "join" || op === "difference"
          ? [
              {
                kind: "table" as const,
                title: "customers",
                head: ["customer id", "name"],
                rows: CUSTOMERS.map((r) => ({ cells: [...r] })),
              },
            ]
          : []),
        {
          kind: "table",
          title: "result",
          head: result.head,
          rows: result.rows.length
            ? result.rows.map((r) => ({ cells: r, tone: "c" as const }))
            : [{ cells: result.head.map((_, i) => (i ? "" : "no rows")) }],
        },
      ],
      stats: [
        ["Rows in the result", result.rows.length],
        ["Rows passing the filter", filtered.length],
      ],
      note: {
        selection: "Selection keeps whole rows that satisfy a condition.",
        projection: "Projection keeps chosen columns, and a relation holds no duplicate rows.",
        join: "A join pairs rows with matching keys; rows without a partner drop out.",
        difference: "Difference keeps what is in one relation and not in the other.",
      }[op]!,
    };
  },
});
