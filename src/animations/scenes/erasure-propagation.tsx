"use client";
import { defineScene, num, flag } from "../kit";

const STORES = [
  { name: "application database", mapped: true, history: false },
  { name: "raw event files", mapped: true, history: true },
  { name: "warehouse tables", mapped: true, history: true },
  { name: "search index", mapped: true, history: false },
  { name: "analyst's export file", mapped: false, history: false },
];

export default defineScene({
  controls: [
    flag("request", "Submit the erasure request"),
    flag("lineage", "Lineage covers exports"),
    num("keep", "History retention (days)", 0, 30, 7),
    num("day", "Days since the request", 0, 45, 1),
  ],
  view: ({ n, on }) => {
    const [asked, full, keep, day] = [on("request"), on("lineage"), n("keep"), n("day")];
    const state = (st: (typeof STORES)[number]) => {
      if (!asked) return "holds the data";
      if (!st.mapped && !full) return "still holds the data (unknown copy)";
      if (st.history && day <= keep) return "deleted, old files remain";
      return "erased";
    };
    const remaining = STORES.filter((st) => state(st) !== "erased").length;
    return {
      panels: [
        {
          kind: "table",
          head: ["location", "status"],
          rows: STORES.map((st) => ({
            cells: [st.name, state(st)],
            tone:
              state(st) === "erased"
                ? ("good" as const)
                : state(st).includes("unknown")
                  ? ("bad" as const)
                  : state(st).includes("old")
                    ? ("d" as const)
                    : undefined,
          })),
        },
      ],
      stats: [
        ["Locations still holding data", remaining],
        ["History cleared after", `day ${keep + 1}`],
        ["Request complete", asked && remaining === 0 ? "yes" : "no"],
      ],
      note: !asked
        ? "One person's data sit in several places."
        : !full
          ? "A copy nobody recorded keeps the data however long you wait."
          : remaining
            ? "Deleted rows persist in older files until retention passes and cleanup runs."
            : "Every known location, including history, no longer holds the data.",
    };
  },
});
