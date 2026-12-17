"use client";
import { defineScene, num, flag, steps } from "../kit";

const STAGES = ["request", "retrieval", "prediction", "auction", "logging", "training"];
// bid per click and predicted click probability
const ADS: [string, number, number][] = [
  ["shoes", 1.2, 0.04],
  ["bank", 3.0, 0.011],
  ["game", 0.5, 0.09],
  ["travel", 2.0, 0.018],
];

export default defineScene({
  controls: [
    steps("stage", "Follow a request", STAGES),
    num("rate", "Requests per second (thousands)", 1, 100, 20),
    flag("broken", "Break the logging join"),
  ],
  view: ({ n, on }) => {
    const at = n("stage");
    const broken = on("broken");
    const ranked = ADS.map(([name, bid, p]) => ({ name, bid, p, value: bid * p })).sort(
      (a, b) => b.value - a.value,
    );
    return {
      panels: [
        {
          kind: "flow",
          nodes: STAGES.map((name, i) => ({
            id: name,
            label: name,
            sub: broken && i >= 4 ? "labels lost" : i === at ? "now" : "",
            x: i,
            y: 0,
            tone: broken && i >= 4 ? "bad" : i === at ? "b" : i < at ? "a" : "muted",
          })),
          edges: STAGES.slice(1).map((name, i) => ({ from: STAGES[i]!, to: name, dashed: broken && i >= 3 })),
        },
        {
          kind: "table",
          title: "Auction: value per impression = bid × predicted click rate",
          head: ["ad", "bid", "predicted click rate", "value", "rank"],
          rows: ranked.map((a, i) => ({
            cells: [
              a.name,
              a.bid.toFixed(2),
              at >= 2 ? `${(a.p * 100).toFixed(1)}%` : "·",
              at >= 3 ? a.value.toFixed(4) : "·",
              at >= 3 ? i + 1 : "·",
            ],
            tone: at >= 3 && i === 0 ? ("c" as const) : undefined,
          })),
        },
      ],
      stats: [
        ["Predictions per second", `${(n("rate") * 200).toLocaleString("en-US")}k`],
        ["Winner", at >= 3 ? ranked[0]!.name : "not decided"],
        [
          "New training labels",
          broken ? "none, all look unclicked" : at >= 4 ? "joined with clicks" : "pending",
        ],
      ],
      note: broken
        ? "Clicks no longer match their impressions, so the next model learns that nobody clicks. Monitor the join rate."
        : at === 3
          ? "The highest bid does not win by itself: expected value does, so calibrated probabilities matter."
          : "Retrieval narrows candidates, the model predicts clicks for 200 of them, and logs feed training.",
    };
  },
});
