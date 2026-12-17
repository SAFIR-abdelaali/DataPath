"use client";
import { defineScene, num, flag, range } from "../kit";

export default defineScene({
  controls: [
    flag("catch", "Catchup"),
    num("days", "Days since the start date", 1, 40, 14),
    num("max", "Maximum active runs", 1, 8, 3),
    num("t", "Batches completed", 0, 10, 1),
  ],
  view: ({ n, on }) => {
    const [days, max, catchup] = [n("days"), n("max"), on("catch")];
    const created = catchup ? days : 1;
    const done = Math.min(created, n("t") * max);
    const running = Math.min(max, created - done);
    return {
      panels: [
        {
          kind: "cells",
          title: "One cell per daily interval, oldest first",
          rows: range(Math.ceil(days / 10)).map((r) => ({
            label: `days ${r * 10 + 1}–${Math.min(days, r * 10 + 10)}`,
            cells: range(Math.min(10, days - r * 10)).map((c) => {
              const i = r * 10 + c;
              const k = catchup ? i : i === days - 1 ? 0 : -1;
              if (k < 0) return { text: "–", tone: "muted" as const };
              return k < done
                ? { text: "✓", tone: "c" as const }
                : k < done + running
                  ? { text: "▶", tone: "b" as const }
                  : { text: "queued", tone: "a" as const };
            }),
          })),
        },
      ],
      stats: [
        ["Runs created", created],
        ["Running now", running],
        ["Batches needed", Math.ceil(created / max)],
      ],
      note: catchup
        ? "Every missed interval gets a run, executed no more than the limit at a time."
        : "Only the latest interval runs; earlier ones need a deliberate backfill.",
    };
  },
});
