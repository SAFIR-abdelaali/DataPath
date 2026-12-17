"use client";
import { defineScene, num, flag, range } from "../kit";

export default defineScene({
  controls: [
    num("lines", "Lines per order", 1, 5, 3),
    num("ships", "Shipments per order", 1, 4, 2),
    flag("agg", "Aggregate each child before joining"),
  ],
  view: ({ n, on }) => {
    const [lines, ships, agg] = [n("lines"), n("ships"), on("agg")];
    const rows = agg ? 1 : lines * ships;
    return {
      panels: [
        {
          kind: "table",
          title: "Order 7, amount 100, after the join",
          head: agg
            ? ["order", "order amount", "line count", "shipment count"]
            : ["order", "order amount", "line", "shipment"],
          rows: agg
            ? [{ cells: [7, 100, lines, ships], tone: "c" as const }]
            : range(lines).flatMap((l) =>
                range(ships).map((sh) => ({
                  cells: [7, 100, l + 1, sh + 1],
                  tone: l + sh > 0 ? ("bad" as const) : ("a" as const),
                })),
              ),
        },
      ],
      stats: [
        ["Rows", rows],
        ["SUM(order amount)", 100 * rows],
        ["Correct total", 100],
        ["Each line counted", agg ? "once" : `${ships} times`],
      ],
      note: agg
        ? "Each child is reduced to one row per order first, so nothing multiplies."
        : rows === 1
          ? "With one line and one shipment the join happens not to repeat anything."
          : "Every line pairs with every shipment, so the order amount is summed once per pair.",
    };
  },
});
