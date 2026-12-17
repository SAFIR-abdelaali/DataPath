"use client";
import { defineScene, num, flag, range } from "../kit";

// updated-at time and the time at which the row became visible to readers
const ROWS = [
  { id: 1, at: 2, seen: 2 },
  { id: 2, at: 6, seen: 6 },
  { id: 3, at: 11, seen: 11 },
  { id: 4, at: 10, seen: 18 },
  { id: 5, at: 19, seen: 19 },
  { id: 6, at: 24, seen: 24 },
  { id: 7, at: 28, seen: 28 },
];

export default defineScene({
  controls: [
    num("run", "Runs completed", 1, 3, 1),
    num("back", "Lookback", 0, 8, 0),
    flag("late", "Send a very late record"),
  ],
  view: ({ n, on }) => {
    const [runs, back] = [n("run"), n("back")];
    const rows = on("late") ? [...ROWS, { id: 8, at: 3, seen: 25 }] : ROWS;
    const times = [15, 22, 30];
    const loaded = new Set<number>();
    let mark = 0;
    let read = 0;
    let repeats = 0;
    range(runs).forEach((r) => {
      const from = r === 0 ? 0 : mark - back;
      const batch = rows.filter((x) => x.seen <= times[r]! && x.at > from);
      read = batch.length;
      repeats = batch.filter((x) => loaded.has(x.id)).length;
      batch.forEach((x) => loaded.add(x.id));
      mark = Math.max(mark, ...batch.map((x) => x.at));
    });
    const now = times[runs - 1]!;
    const missed = rows.filter((x) => x.seen <= now && !loaded.has(x.id));
    return {
      panels: [
        {
          kind: "table",
          head: ["row", "updated at", "visible from", "status"],
          rows: rows.map((x) => ({
            cells: [
              x.id,
              x.at,
              x.seen,
              loaded.has(x.id) ? "loaded" : x.seen > now ? "not visible yet" : "missed",
            ],
            tone: loaded.has(x.id) ? ("a" as const) : x.seen > now ? ("muted" as const) : ("bad" as const),
          })),
        },
      ],
      stats: [
        ["High-water mark", mark],
        ["Rows read in last run", read],
        ["Rereads merged", repeats],
        ["Missed", missed.length],
      ],
      note: missed.length
        ? "A row became visible after the mark had passed its timestamp, outside the lookback: only reconciliation would find it."
        : back > 0 && repeats > 0
          ? "The lookback rereads recent rows, which a keyed merge absorbs, and catches the late commit."
          : "Each run reads rows newer than the mark, minus the lookback.",
    };
  },
});
