"use client";
import { defineScene, num, pick, round } from "../kit";

export default defineScene({
  controls: [
    pick("mode", "Serving mode", ["batch", "online"]),
    num("rate", "Requests per second", 1, 2000, 100, 1),
    num("change", "Hours until the inputs change meaningfully", 1, 48, 12),
  ],
  view: ({ n, s }) => {
    const batch = s("mode") === "batch";
    const [rate, change] = [n("rate"), n("change")];
    // illustrative: batch scores 1 million entities daily; online keeps capacity for the peak
    const cost = batch ? 12 : Math.ceil(rate / 150) * 8;
    const staleness = batch ? 12 : 0;
    const stale = batch && change < 24;
    return {
      panels: [
        {
          kind: "flow",
          nodes: batch
            ? [
                { id: "d", label: "data", x: 0, y: 0, tone: "a" },
                { id: "m", label: "nightly scoring", x: 1, y: 0, tone: "b" },
                { id: "s", label: "score table", x: 2, y: 0, tone: stale ? "bad" : "a" },
                { id: "r", label: "lookup", sub: `${rate}/s`, x: 3, y: 0, tone: "c" },
              ]
            : [
                { id: "r", label: "request", sub: `${rate}/s`, x: 0, y: 0, tone: "c" },
                { id: "d", label: "fresh features", x: 1, y: 0, tone: "a" },
                {
                  id: "m",
                  label: "model service",
                  sub: `${Math.ceil(rate / 150)} replicas`,
                  x: 2,
                  y: 0,
                  tone: "b",
                },
                { id: "s", label: "response", x: 3, y: 0, tone: "a" },
              ],
          edges: batch
            ? [
                { from: "d", to: "m" },
                { from: "m", to: "s" },
                { from: "s", to: "r" },
              ]
            : [
                { from: "r", to: "d" },
                { from: "d", to: "m" },
                { from: "m", to: "s" },
              ],
        },
      ],
      stats: [
        ["Response time (illustrative)", batch ? "5 ms" : "60 ms"],
        ["Average age of a score", `${staleness} h`],
        ["Daily compute cost (units)", round(cost)],
      ],
      note: batch
        ? stale
          ? "Inputs change faster than scores are refreshed, so decisions rest on old information."
          : "Precomputed scores are cheap and fast to look up, and fresh enough for slowly changing inputs."
        : rate > 600
          ? "Online serving uses current inputs, and its cost and operations grow with traffic."
          : "Online serving scores on demand with current inputs, at the price of a service that must stay up.",
    };
  },
});
