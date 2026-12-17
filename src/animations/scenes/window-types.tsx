"use client";
import { defineScene, num, pick, range } from "../kit";

const EVENTS = [1, 2, 3, 8, 9, 15, 16, 17, 24];

export default defineScene({
  controls: [
    pick("kind", "Window type", ["tumbling", "sliding", "session"]),
    num("size", "Size (minutes)", 4, 12, 6, 2),
    num("step", "Slide or session gap (minutes)", 1, 8, 3),
  ],
  view: ({ n, s }) => {
    const [kind, size, step] = [s("kind"), n("size"), n("step")];
    const windows: { from: number; to: number; events: number[] }[] = [];
    if (kind === "session") {
      for (const e of EVENTS) {
        const last = windows[windows.length - 1];
        if (last && e - last.events[last.events.length - 1]! <= step) {
          last.events.push(e);
          last.to = e + step;
        } else windows.push({ from: e, to: e + step, events: [e] });
      }
    } else {
      const slide = kind === "tumbling" ? size : step;
      for (let from = 0; from <= 24; from += slide) {
        const events = EVENTS.filter((e) => e >= from && e < from + size);
        if (events.length) windows.push({ from, to: from + size, events });
      }
    }
    const counted = windows.reduce((a, w) => a + w.events.length, 0);
    return {
      panels: [
        {
          kind: "cells",
          title: "Events on a time line",
          rows: [
            {
              label: "minute",
              cells: range(25).map((m) => ({
                text: EVENTS.includes(m) ? "●" : "·",
                tone: EVENTS.includes(m) ? ("b" as const) : ("muted" as const),
              })),
            },
          ],
        },
        {
          kind: "table",
          head: ["window", "from", "to", "events", "count"],
          rows: windows.map((w, i) => ({
            cells: [i + 1, w.from, w.to, w.events.join(", "), w.events.length],
          })),
        },
      ],
      stats: [
        ["Windows with events", windows.length],
        ["Event memberships", counted],
        ["Largest count", Math.max(...windows.map((w) => w.events.length))],
      ],
      note:
        kind === "tumbling"
          ? "Back-to-back windows count each event once; the slide control does not apply."
          : kind === "sliding"
            ? step < size
              ? "Overlapping windows count the same event several times."
              : "A slide at least as large as the window leaves no overlap, and can skip events."
            : "Sessions end after a quiet gap, so their length follows the activity; the size control does not apply.",
    };
  },
});
