"use client";
import { defineScene, num, flag, pick } from "../kit";

export default defineScene({
  controls: [
    num("allow", "Lateness allowance (minutes)", 0, 6, 1),
    flag("late", "A delayed event stamped 12:03 arrives last", true),
    pick("policy", "Late data policy", ["drop", "update result", "side output"]),
  ],
  view: ({ n, on, s }) => {
    const allow = n("allow");
    const arrivals = [1, 4, 6, 8, ...(on("late") ? [3] : [])];
    let seen = 0;
    let emitted: number | null = null;
    let count = 0;
    const rows = arrivals.map((t) => {
      const isFirst = t < 5;
      const late = isFirst && emitted !== null;
      if (isFirst && !late) count++;
      seen = Math.max(seen, t);
      const mark = Math.max(0, seen - allow);
      const emitsNow = emitted === null && mark >= 5;
      if (emitsNow) emitted = count;
      return { t, mark, late, emitsNow };
    });
    const lateOne = rows.some((r) => r.late);
    const final =
      emitted === null ? null : lateOne && s("policy") === "update result" ? emitted + 1 : emitted;
    return {
      panels: [
        {
          kind: "table",
          title: "Window 12:00–12:05; events in arrival order",
          head: ["event time", "watermark after it", "outcome"],
          rows: rows.map((r) => ({
            cells: [
              `12:0${r.t}`,
              `12:0${r.mark}`,
              r.late
                ? s("policy") === "drop"
                  ? "late: dropped"
                  : s("policy") === "update result"
                    ? "late: result updated"
                    : "late: sent to side output"
                : r.emitsNow
                  ? "closes the window"
                  : r.t < 5
                    ? "counted"
                    : "next window",
            ],
            tone: r.late ? ("bad" as const) : r.emitsNow ? ("b" as const) : undefined,
          })),
        },
      ],
      stats: [
        ["Count first emitted", emitted ?? "not yet"],
        ["Count now", final ?? "window still open"],
        ["Late events", rows.filter((r) => r.late).length],
      ],
      note:
        emitted === null
          ? "A large allowance keeps the window open: nothing is reported yet."
          : lateOne
            ? s("policy") === "update result"
              ? "The window's result is revised, so consumers must accept corrections."
              : s("policy") === "drop"
                ? "The event is lost to this result; count dropped events so the loss is visible."
                : "The main result stays final and the late event is kept for separate handling."
            : "The watermark waited long enough, so every event of the window was counted.",
    };
  },
});
