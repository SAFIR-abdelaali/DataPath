"use client";
import { defineScene, num, pick } from "../kit";

export default defineScene({
  controls: [
    num("small", "Small table size (MB)", 5, 4000, 50, 5),
    num("ex", "Executors", 2, 200, 20, 2),
    pick("join", "Strategy", ["broadcast", "sort-merge"]),
  ],
  view: ({ n, s }) => {
    const [small, ex] = [n("small"), n("ex")];
    const large = 200_000;
    const broadcast = small * ex;
    const merge = large + small;
    const memory = 4000;
    const fits = small * 3 <= memory;
    const chosen = s("join") === "broadcast";
    return {
      panels: [
        {
          kind: "bars",
          title: "Data moved (MB), large table 200 GB",
          max: Math.max(broadcast, merge),
          items: [
            {
              label: "broadcast",
              value: broadcast,
              text: broadcast.toLocaleString("en-US"),
              tone: chosen ? "b" : "muted",
            },
            {
              label: "sort-merge",
              value: merge,
              text: merge.toLocaleString("en-US"),
              tone: chosen ? "muted" : "b",
            },
          ],
        },
      ],
      stats: [
        [
          "Memory per executor for this plan",
          chosen ? `about ${(small * 3).toLocaleString("en-US")} MB held` : "bounded, spills if needed",
        ],
        ["Feasible with 4,000 MB", chosen ? (fits ? "yes" : "no, out of memory") : "yes"],
        ["Cheaper network", broadcast < merge ? "broadcast" : "sort-merge"],
      ],
      note: chosen
        ? fits
          ? "Copying the small table everywhere avoids shuffling the large one."
          : "The table, expanded in memory, no longer fits on each executor, so broadcasting fails."
        : "Both inputs are shuffled by key and sorted, which works at any size at the price of moving everything.",
    };
  },
});
