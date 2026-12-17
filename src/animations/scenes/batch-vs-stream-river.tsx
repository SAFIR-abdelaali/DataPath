"use client";
import { defineScene, num, flag } from "../kit";

export default defineScene({
  controls: [
    num("every", "Batch interval (minutes)", 5, 120, 60, 5),
    num("rate", "Events per minute", 10, 1000, 100, 10),
    flag("late", "An event arrives 20 minutes late"),
  ],
  view: ({ n, on }) => {
    const [every, rate] = [n("every"), n("rate")];
    const batchWait = every / 2 + 2;
    const happened = 55;
    const arrived = on("late") ? 75 : 55;
    return {
      panels: [
        {
          kind: "bars",
          title: "Average delay until an event shows in results (minutes)",
          max: Math.max(batchWait, 62),
          items: [
            { label: "batch", value: batchWait, text: String(batchWait), tone: "a" },
            { label: "streaming", value: 0.1, text: "under 1", tone: "c" },
          ],
        },
        {
          kind: "table",
          title: "Which hour counts the event that happened at 00:55?",
          head: ["grouping", "hour counted", "correct"],
          rows: [
            { cells: ["by event time", "00:00–01:00", "yes"], tone: "good" as const },
            {
              cells: [
                "by processing time",
                arrived >= 60 ? "01:00–02:00" : "00:00–01:00",
                arrived >= 60 ? "no" : "yes",
              ],
              tone: arrived >= 60 ? ("bad" as const) : ("good" as const),
            },
          ],
        },
      ],
      stats: [
        ["Events per batch", (rate * every).toLocaleString("en-US")],
        [
          "Event happened, arrived",
          `00:${happened}, ${arrived >= 60 ? `01:${arrived - 60}` : `00:${arrived}`}`,
        ],
        [
          "Compute busy time, batch",
          `${Math.min(100, Math.round((((rate * every) / 20000 + 1) / every) * 100))}%`,
        ],
        ["Compute busy time, stream", "always running"],
      ],
      note: on("late")
        ? "The delayed event lands in the wrong hour when grouped by when it was processed; either style needs a rule for late data."
        : every > 30
          ? "Long intervals make results old but run compute only part of the time."
          : "Short intervals approach streaming freshness while keeping the batch model.",
    };
  },
});
