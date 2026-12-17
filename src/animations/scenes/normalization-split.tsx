"use client";
import { defineScene, flag, steps } from "../kit";

const FORMS = ["one wide table", "first normal form", "second normal form", "third normal form"];

export default defineScene({
  controls: [
    steps("form", "Normal form", FORMS),
    flag("update", "Ada moves to Rome"),
    flag("deps", "Show dependencies"),
  ],
  view: ({ n, on }) => {
    const at = n("form");
    const city = on("update") ? "Rome" : "Oslo";
    const zone = on("update") ? "south" : "north";
    const tone = on("update") ? ("b" as const) : undefined;
    const wide = {
      kind: "table" as const,
      title: at === 0 ? "orders (items listed in one cell)" : "order_lines",
      head: ["order", "item(s)", "customer", "city", "zone"],
      rows: (at === 0
        ? [
            ["1", "pen, ink"],
            ["2", "pen"],
          ]
        : [
            ["1", "pen"],
            ["1", "ink"],
            ["2", "pen"],
          ]
      ).map(([o, i]) => ({ cells: [o!, i!, "Ada", city, zone], tone })),
    };
    const lines = {
      kind: "table" as const,
      title: "order_lines (order, item)",
      head: ["order", "item"],
      rows: [
        ["1", "pen"],
        ["1", "ink"],
        ["2", "pen"],
      ].map((c) => ({ cells: c })),
    };
    const orders2 = {
      kind: "table" as const,
      title: "orders",
      head: ["order", "customer", "city", "zone"],
      rows: [["1"], ["2"]].map(([o]) => ({ cells: [o!, "Ada", city, zone], tone })),
    };
    const panels =
      at < 2
        ? [wide]
        : at === 2
          ? [lines, orders2]
          : [
              lines,
              {
                kind: "table" as const,
                title: "orders",
                head: ["order", "customer"],
                rows: [
                  ["1", "Ada"],
                  ["2", "Ada"],
                ].map((c) => ({ cells: c })),
              },
              {
                kind: "table" as const,
                title: "customers",
                head: ["customer", "city"],
                rows: [{ cells: ["Ada", city], tone }],
              },
              {
                kind: "table" as const,
                title: "cities",
                head: ["city", "zone"],
                rows: [{ cells: ["Oslo", "north"] }, { cells: ["Rome", "south"] }],
              },
            ];
    const changed = [2, 3, 2, 1][at]!;
    return {
      panels: [
        ...panels,
        ...(on("deps")
          ? [
              {
                kind: "table" as const,
                title: "Functional dependencies",
                head: ["determines", "problem it causes in a wide table"],
                rows: [
                  { cells: ["order → customer", "depends on part of the key (order, item)"] },
                  { cells: ["customer → city", "depends on a non-key column"] },
                  { cells: ["city → zone", "depends on a non-key column"] },
                ],
              },
            ]
          : []),
      ],
      stats: [
        ["Form", FORMS[at]!],
        ["Rows to change for the move", on("update") ? changed : "not moved"],
        ["Copies of Ada's city", changed],
      ],
      note: [
        "A list inside a cell cannot be searched or constrained item by item.",
        "One item per row, but customer facts repeat on every line.",
        "Facts about the whole order moved out; customer facts still repeat per order.",
        "Each fact is stored once, so an update changes one row.",
      ][at]!,
    };
  },
});
