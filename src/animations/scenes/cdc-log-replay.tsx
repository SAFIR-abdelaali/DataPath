"use client";
import { defineScene, flag, num } from "../kit";

type Event = { pos: number; op: "c" | "u" | "d"; key: number; value: string };
const LOG: Event[] = [
  { pos: 1, op: "c", key: 1, value: "new" },
  { pos: 2, op: "c", key: 2, value: "new" },
  { pos: 3, op: "u", key: 1, value: "paid" },
  { pos: 4, op: "u", key: 2, value: "paid" },
  { pos: 5, op: "d", key: 2, value: "" },
  { pos: 6, op: "u", key: 1, value: "shipped" },
];
const OP = { c: "create", u: "update", d: "delete" };

export default defineScene({
  controls: [
    num("at", "Events delivered", 0, 6, 3),
    flag("restart", "Restart the consumer (events 3 to 5 repeat)"),
    flag("check", "Check positions before applying", true),
  ],
  view: ({ n, on }) => {
    const at = n("at");
    // after a restart the consumer receives some earlier events again
    const repeats = on("restart") && at >= 3 ? LOG.slice(2, Math.min(at, 5)) : [];
    const replica = new Map<number, { value: string; pos: number; alive: boolean }>();
    let ignored = 0;
    for (const e of [...LOG.slice(0, at), ...repeats]) {
      const row = replica.get(e.key);
      if (on("check") && row && e.pos <= row.pos) {
        ignored++;
        continue;
      }
      replica.set(e.key, { value: e.value, pos: e.pos, alive: e.op !== "d" });
    }
    const source = new Map<number, string>();
    for (const e of LOG.slice(0, at)) {
      if (e.op === "d") source.delete(e.key);
      else source.set(e.key, e.value);
    }
    const live = [...replica.entries()].filter(([, r]) => r.alive);
    const matches = live.length === source.size && live.every(([k, r]) => source.get(k) === r.value);
    return {
      panels: [
        {
          kind: "table",
          title: "Change log",
          head: ["position", "operation", "key", "value"],
          rows: LOG.map((e) => ({
            cells: [e.pos, OP[e.op], e.key, e.value || "—"],
            tone: e.pos <= at ? ("a" as const) : ("muted" as const),
          })),
        },
        {
          kind: "table",
          title: "Replica",
          head: ["key", "status", "last position"],
          rows: live.length
            ? live.map(([k, r]) => ({
                cells: [k, r.value, r.pos],
                tone: source.get(k) === r.value ? ("c" as const) : ("bad" as const),
              }))
            : [{ cells: ["—", "empty", "—"] }],
        },
      ],
      stats: [
        ["Replica matches source", matches ? "yes" : "no"],
        ["Repeated events", repeats.length],
        ["Ignored as stale", ignored],
      ],
      note: !matches
        ? "Replayed older events overwrote newer state or revived a deleted row."
        : repeats.length
          ? on("check")
            ? "Events at or before the stored position are ignored, so redelivery is harmless."
            : "This replay happened to end in the right state; stop earlier or later to see it go wrong."
          : "Applying events in log order rebuilds the source, deletions included.",
    };
  },
});
