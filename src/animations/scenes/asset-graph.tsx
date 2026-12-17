"use client";
import { defineScene, flag, pick } from "../kit";

export default defineScene({
  controls: [
    flag("update", "raw orders are updated"),
    pick("rule", "Automation rule", ["none", "refresh eagerly", "refresh each morning"]),
    flag("morning", "It is morning"),
    flag("parts", "Partitioned by day"),
  ],
  view: ({ on, s }) => {
    const updated = on("update");
    const rule = s("rule");
    const refresh =
      updated && (rule === "refresh eagerly" || (rule === "refresh each morning" && on("morning")));
    const downstream = ["clean orders", "daily sales", "customer value"];
    const state = (id: string) =>
      id === "raw orders"
        ? updated
          ? "updated"
          : "fresh"
        : id === "raw customers"
          ? "fresh"
          : !updated
            ? "fresh"
            : refresh
              ? "refreshed"
              : "stale";
    const nodes = [
      { id: "raw orders", x: 0, y: 0 },
      { id: "raw customers", x: 0, y: 1 },
      { id: "clean orders", x: 1, y: 0 },
      { id: "daily sales", x: 2, y: 0 },
      { id: "customer value", x: 2, y: 1 },
    ];
    return {
      panels: [
        {
          kind: "flow",
          nodes: nodes.map((p) => ({
            ...p,
            label: p.id,
            sub: state(p.id) + (on("parts") && state(p.id) !== "fresh" ? " (today)" : ""),
            tone:
              state(p.id) === "stale"
                ? ("bad" as const)
                : state(p.id) === "fresh"
                  ? ("a" as const)
                  : ("c" as const),
          })),
          edges: [
            { from: "raw orders", to: "clean orders" },
            { from: "clean orders", to: "daily sales" },
            { from: "clean orders", to: "customer value" },
            { from: "raw customers", to: "customer value" },
          ],
        },
      ],
      stats: [
        ["Stale assets", updated && !refresh ? downstream.length : 0],
        ["Materializations requested", refresh ? downstream.length : 0],
        ["Data rebuilt", !refresh ? "none" : on("parts") ? "today's partitions" : "whole assets"],
      ],
      note: !updated
        ? "Every asset is consistent with its inputs."
        : refresh
          ? "The rule refreshes the downstream assets in dependency order."
          : rule === "none"
            ? "Downstream assets are now stale, and the graph shows exactly which."
            : "The assets wait, visibly stale, until the rule's time arrives.",
    };
  },
});
