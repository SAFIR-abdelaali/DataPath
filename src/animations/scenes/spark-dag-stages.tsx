"use client";
import { defineScene, num, flag } from "../kit";

const OPS = [
  { name: "read", wide: false },
  { name: "filter", wide: false },
  { name: "select", wide: false },
  { name: "groupBy", wide: true },
  { name: "map", wide: false },
  { name: "orderBy", wide: true },
];

export default defineScene({
  controls: [
    num("ops", "Operations added", 1, 6, 4),
    flag("action", "Run an action"),
    flag("cache", "Cache after groupBy (second action)"),
  ],
  view: ({ n, on }) => {
    const ops = OPS.slice(0, n("ops"));
    const run = on("action");
    let stage = 1;
    const rows = ops.map((o) => {
      if (o.wide) stage++;
      return { ...o, stage };
    });
    const cached = on("cache") && n("ops") >= 4;
    // a second action can start from cached data and skip earlier stages
    const skipped = cached ? rows.filter((r) => r.stage <= 2).length : 0;
    return {
      panels: [
        {
          kind: "table",
          head: ["operation", "dependency", "stage", "state"],
          rows: rows.map((r) => ({
            cells: [
              r.name,
              r.wide ? "wide (shuffle)" : "narrow",
              run ? r.stage : "·",
              !run ? "planned only" : cached && r.stage <= 2 ? "reused from cache next time" : "runs",
            ],
            tone: !run ? ("muted" as const) : r.wide ? ("b" as const) : ("a" as const),
          })),
        },
      ],
      stats: [
        ["Jobs launched", run ? 1 : 0],
        ["Stages", run ? stage : 0],
        ["Shuffles", run ? stage - 1 : 0],
        ["Operations a second action skips", run && cached ? skipped : 0],
      ],
      note: !run
        ? "Transformations only extend the plan; nothing executes until an action asks for a result."
        : cached
          ? "Cached results let a later action start after the shuffle instead of from the files."
          : "The action creates a job, cut into stages wherever data must be shuffled.",
    };
  },
});
