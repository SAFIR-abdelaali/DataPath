"use client";
import { defineScene, num, flag } from "../kit";

export default defineScene({
  controls: [
    num("load", "Loads run", 1, 3, 1),
    flag("move", "The customer changes address"),
    flag("source", "Add a second source"),
  ],
  view: ({ n, on }) => {
    const load = n("load");
    const [move, source] = [on("move"), on("source")];
    const addresses = [
      ["C7", "load 1", "Lyon", "shop"],
      ...(move ? [["C7", `load ${Math.max(2, load)}`, "Paris", "shop"]] : []),
    ];
    const orders = [
      ["C7", "O1"],
      ["C7", "O2"],
      ["C7", "O3"],
    ].slice(0, load);
    return {
      panels: [
        {
          kind: "flow",
          nodes: [
            { id: "c", label: "hub customer", sub: "1 key", x: 0, y: 0, tone: "a" },
            { id: "l", label: "link", sub: `${orders.length} rows`, x: 1, y: 0, tone: "d" },
            { id: "o", label: "hub order", sub: `${orders.length} keys`, x: 2, y: 0, tone: "a" },
            { id: "sc", label: "sat address", sub: `${addresses.length} rows`, x: 0, y: 1, tone: "c" },
            { id: "so", label: "sat order status", sub: `${orders.length} rows`, x: 2, y: 1, tone: "c" },
            ...(source
              ? [{ id: "s2", label: "sat support", sub: "new table", x: 1, y: 1, tone: "b" as const }]
              : []),
          ],
          edges: [
            { from: "c", to: "l" },
            { from: "o", to: "l" },
            { from: "c", to: "sc" },
            { from: "o", to: "so" },
            ...(source ? [{ from: "c", to: "s2", tone: "b" as const }] : []),
          ],
        },
        {
          kind: "table",
          title: "Satellite: customer address (insert only)",
          head: ["customer", "loaded", "city", "record source"],
          rows: addresses.map((r, i) => ({ cells: r, tone: i ? ("b" as const) : undefined })),
        },
        {
          kind: "table",
          title: "Link: customer to order",
          head: ["customer", "order"],
          rows: orders.map((r) => ({ cells: r })),
        },
      ],
      stats: [
        ["Tables", source ? 6 : 5],
        ["Existing rows rewritten", 0],
        ["Address versions", addresses.length],
      ],
      note: source
        ? "A new source adds its own satellite beside the others; nothing existing is altered."
        : move
          ? "The change inserts a satellite row. The hub and the earlier row stay as they were."
          : "Keys live in hubs, relationships in links and descriptions in satellites.",
    };
  },
});
