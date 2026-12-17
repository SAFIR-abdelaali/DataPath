"use client";
import { defineScene, num, range } from "../kit";

export default defineScene({
  controls: [
    num("n", "Replication factor", 3, 7, 3),
    num("w", "Replicas acknowledging a write (W)", 1, 7, 2),
    num("r", "Replicas read (R)", 1, 7, 2),
  ],
  view: ({ n }) => {
    const rf = n("n");
    const w = Math.min(n("w"), rf);
    const r = Math.min(n("r"), rf);
    // worst case: the read contacts the replicas at the far end from the write
    const written = (i: number) => i < w;
    const read = (i: number) => i >= rf - r;
    const both = range(rf).filter((i) => written(i) && read(i)).length;
    return {
      panels: [
        {
          kind: "cells",
          title: "Worst case choice of replicas",
          rows: [
            {
              label: "value held",
              cells: range(rf).map((i) => ({
                text: written(i) ? "new" : "old",
                tone: written(i) ? ("c" as const) : ("muted" as const),
              })),
            },
            {
              label: "read contacts",
              cells: range(rf).map((i) => ({
                text: read(i) ? "read" : "·",
                tone: read(i) ? (written(i) ? ("good" as const) : ("b" as const)) : ("plain" as const),
              })),
            },
          ],
        },
      ],
      stats: [
        ["W + R", `${w + r} vs ${rf}`],
        ["Guaranteed overlap", Math.max(0, w + r - rf)],
        ["Writes survive failures", rf - w],
        ["Reads survive failures", rf - r],
      ],
      note: both
        ? "Even in the worst case the read reaches a replica with the new value."
        : "A read can miss every replica that took the write and return the old value.",
    };
  },
});
