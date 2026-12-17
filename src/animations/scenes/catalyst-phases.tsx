"use client";
import { defineScene, flag, pick, steps } from "../kit";

const PHASES = ["parsed", "analyzed", "optimized", "physical plan and code"];

export default defineScene({
  controls: [
    steps("at", "Phase", PHASES),
    flag("push", "Filter pushdown rule", true),
    pick("size", "Joined table size", ["small", "large"]),
  ],
  view: ({ n, on, s }) => {
    const at = n("at");
    const push = on("push") && at >= 2;
    const small = s("size") === "small";
    const name = (unresolved: string, resolved: string) => (at === 0 ? unresolved : resolved);
    const filter = name("filter country = 'FR'", "filter stores.country: string = 'FR'");
    const join =
      at < 3 ? "join on store id" : small ? "broadcast hash join" : "sort-merge join (shuffle both)";
    const mark = at >= 3 ? "* " : "";
    const lines = push
      ? [
          `${mark}project store, amount`,
          `${at >= 3 ? "  " : ""}${mark}${join}`,
          `    ${mark}scan sales (store, amount)`,
          `    ${mark}${filter}`,
          `      scan stores (store, country)`,
        ]
      : [
          `${mark}project store, amount`,
          `  ${mark}${filter}`,
          `    ${mark}${join}`,
          `      scan sales (all columns)`,
          `      scan stores (all columns)`,
        ];
    return {
      panels: [
        {
          kind: "table",
          title: "Query tree, root first",
          head: ["operator"],
          rows: lines.map((l) => ({
            cells: [l.trim()],
            tone:
              at >= 3 && l.includes("*") ? ("c" as const) : l.includes("filter") ? ("b" as const) : undefined,
          })),
        },
      ],
      stats: [
        ["Phase", PHASES[at]!],
        ["Rows entering the join", push ? "only French stores" : "all stores"],
        ["Join chosen", at >= 3 ? join : "not yet"],
      ],
      note: [
        "The parsed tree contains names that have not been checked.",
        "Analysis resolves names and types against the catalogue.",
        on("push")
          ? "Rules move the filter below the join and drop unused columns."
          : "With the rule off, the filter runs after the join on more rows.",
        "A physical join is chosen by size, and starred operators are fused into generated code.",
      ][at]!,
    };
  },
});
