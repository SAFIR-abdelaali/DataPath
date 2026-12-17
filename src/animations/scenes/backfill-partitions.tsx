"use client";
import { defineScene, num, flag, pick, range } from "../kit";

export default defineScene({
  controls: [
    num("par", "Parallel runs", 1, 8, 3),
    pick("days", "Date range", ["14", "30", "60"], "30"),
    flag("reserve", "Reserve capacity for today", true),
    num("t", "Batches finished", 0, 10, 2),
  ],
  view: ({ n, on, s }) => {
    const total = Number(s("days"));
    // 8 slots in all; one is kept for the daily run when reserved
    const slots = on("reserve") ? Math.min(n("par"), 7) : n("par");
    const done = Math.min(total, n("t") * slots);
    const running = Math.min(slots, total - done);
    const batches = Math.ceil(total / slots);
    const starved = !on("reserve") && n("par") === 8 && running === 8;
    return {
      panels: [
        {
          kind: "cells",
          title: "One cell per day to rebuild",
          rows: range(Math.ceil(total / 10)).map((r) => ({
            label: `days ${r * 10 + 1}–${Math.min(total, r * 10 + 10)}`,
            cells: range(Math.min(10, total - r * 10)).map((c) => {
              const i = r * 10 + c;
              return i < done
                ? { text: "✓", tone: "c" as const }
                : i < done + running
                  ? { text: "▶", tone: "b" as const }
                  : { text: "·", tone: "muted" as const };
            }),
          })),
        },
      ],
      stats: [
        ["Done", `${done} of ${total}`],
        ["Estimated total at 20 min a day", `${batches * 20} min`],
        ["Today's run", starved ? "waiting for a slot" : "can start on time"],
      ],
      note: starved
        ? "The backfill takes every slot, so today's scheduled run waits behind it."
        : done >= total
          ? "All days are rebuilt; validate totals before telling consumers."
          : "Bounded batches finish predictably and leave room for routine work.",
    };
  },
});
