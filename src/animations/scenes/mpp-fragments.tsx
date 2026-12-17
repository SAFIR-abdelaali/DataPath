"use client";
import { defineScene, num, pick, range, round } from "../kit";

export default defineScene({
  controls: [
    num("w", "Workers", 2, 8, 4),
    pick("join", "Join strategy", ["repartition", "broadcast"]),
    num("skew", "Share of rows with the hot key", 0, 0.8, 0.3, 0.1, (v) => `${Math.round(v * 100)}%`),
  ],
  view: ({ n, s }) => {
    const [w, skew] = [n("w"), n("skew")];
    const broadcast = s("join") === "broadcast";
    const big = 100;
    const small = 1;
    const moved = broadcast ? small * w : (big + small) * (1 - 1 / w);
    // repartitioning by key sends every hot row to one worker; broadcasting leaves the big side in place
    const load = range(w).map((i) =>
      broadcast ? big / w : (big * (1 - skew)) / w + (i === 0 ? big * skew : 0),
    );
    const slowest = Math.max(...load);
    return {
      panels: [
        {
          kind: "flow",
          nodes: [
            { id: "scan", label: "scan stage", sub: `${w} tasks`, x: 0, y: 0, tone: "a" },
            {
              id: "ex",
              label: broadcast ? "broadcast" : "repartition",
              sub: `${round(moved, 1)} GB moved`,
              x: 1,
              y: 0,
              tone: "b",
            },
            {
              id: "join",
              label: "join stage",
              sub: `slowest ${round(slowest, 1)} GB`,
              x: 2,
              y: 0,
              tone: slowest > (2 * big) / w ? "bad" : "a",
            },
            { id: "out", label: "gather", sub: "1 task", x: 3, y: 0, tone: "c" },
          ],
          edges: [
            { from: "scan", to: "ex" },
            { from: "ex", to: "join" },
            { from: "join", to: "out" },
          ],
        },
        {
          kind: "bars",
          title: "Data processed by each join task (GB)",
          max: big,
          items: load.map((v, i) => ({
            label: `worker ${i + 1}`,
            value: v,
            text: `${round(v, 1)}`,
            tone: v === slowest && slowest > (2 * big) / w ? "bad" : "a",
          })),
        },
      ],
      stats: [
        ["Data over the network", `${round(moved, 1)} GB`],
        ["Stage time (relative)", round(slowest, 1)],
        ["Perfect balance", round(big / w, 1)],
      ],
      note: broadcast
        ? "Copying the 1 GB table everywhere leaves the 100 GB side in place, so the hot key is not concentrated."
        : slowest > (2 * big) / w
          ? "Hashing sends all rows of the hot key to one task, which everyone then waits for."
          : "Rows are exchanged by key; adding workers helps while keys spread evenly.",
    };
  },
});
