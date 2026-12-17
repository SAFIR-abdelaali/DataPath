"use client";
import { defineScene, num, pick, range } from "../kit";

const clock = (m: number) =>
  `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;

export default defineScene({
  controls: [
    num("delay", "Upstream delay (minutes)", 0, 120, 30, 15),
    pick("link", "Linking method", ["fixed time offset", "data trigger"]),
    num("slots", "Free shared slots", 0, 2, 2),
  ],
  view: ({ n, s }) => {
    const ready = 120 + n("delay");
    const offset = s("link") === "fixed time offset";
    const planned = offset ? 150 : ready;
    const wait = n("slots") === 0 ? 45 : 0;
    const start = planned + wait;
    const stale = start < ready;
    const bar = (from: number, to: number) =>
      range(10).map((i) => {
        const t = 60 + i * 30;
        const inside = t + 30 > from && t < to;
        return { text: inside ? "■" : "·", tone: inside ? ("a" as const) : ("plain" as const) };
      });
    return {
      panels: [
        {
          kind: "cells",
          title: "Time line in half hour cells",
          rows: [
            { label: "time", cells: range(10).map((i) => ({ text: clock(60 + i * 30) })) },
            { label: "team A publishes", cells: bar(60, ready) },
            {
              label: "team B runs",
              cells: bar(start, start + 60).map((c) =>
                stale && c.text === "■" ? { ...c, tone: "bad" as const } : c,
              ),
            },
          ],
        },
      ],
      stats: [
        ["A's data ready", clock(ready)],
        ["B starts", clock(start)],
        ["B reads", stale ? "incomplete data" : "complete data"],
        ["B finishes", clock(start + 60)],
      ],
      note: stale
        ? "The offset fires regardless of readiness, so on a slow night B reads partial data and still reports success."
        : wait
          ? "No slot is free, so even a ready pipeline waits: capacity is part of the dependency."
          : offset
            ? "The offset works tonight only because A finished early enough, and idle time is wasted."
            : "B starts as soon as the data are published, however late that is.",
    };
  },
});
