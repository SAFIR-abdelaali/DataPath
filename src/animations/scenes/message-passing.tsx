"use client";
import { defineScene, num, pick, range, round } from "../kit";

const EDGES: [number, number][] = [
  [0, 1],
  [1, 2],
  [1, 3],
  [3, 4],
  [4, 5],
  [2, 3],
];
const PLACE: [number, number][] = [
  [0, 0.5],
  [1, 0.5],
  [2, 0],
  [2, 1],
  [3, 1],
  [4, 0.5],
];
const START = [9, 0, 0, 0, 0, 0];
const NEIGHBOURS = range(6).map((i) => EDGES.flatMap(([a, b]) => (a === i ? [b] : b === i ? [a] : [])));

export default defineScene({
  controls: [
    num("rounds", "Rounds of message passing", 0, 12, 1),
    pick("agg", "Aggregation", ["mean", "sum", "attention"]),
  ],
  view: ({ n, s }) => {
    let values = START;
    for (let r = 0; r < n("rounds"); r++) {
      values = values.map((own, i) => {
        const group = [own, ...NEIGHBOURS[i]!.map((j) => values[j]!)];
        if (s("agg") === "sum") return group.reduce((a, b) => a + b, 0);
        if (s("agg") === "attention") {
          // weight messages more the closer they are to the node's own value
          const w = group.map((v) => Math.exp(-Math.abs(v - own) / 4));
          return group.reduce((a, v, k) => a + v * w[k]!, 0) / w.reduce((a, b) => a + b, 0);
        }
        return group.reduce((a, b) => a + b, 0) / group.length;
      });
    }
    const max = Math.max(...values.map(Math.abs), 1e-9);
    const spread = (Math.max(...values) - Math.min(...values)) / max;
    const reached = values.filter((v) => v > 1e-6).length;
    const show = (v: number) => (v >= 10000 ? v.toExponential(1) : String(round(v, 2)));
    return {
      panels: [
        {
          kind: "flow",
          title: "Node values (the first node starts with all the signal)",
          nodes: values.map((v, i) => ({
            id: `n${i}`,
            label: `node ${i + 1}`,
            sub: show(v),
            x: PLACE[i]![0],
            y: PLACE[i]![1] * 2,
            tone: v / max > 0.5 ? "b" : v > 1e-6 ? "a" : "muted",
          })),
          edges: EDGES.map(([a, b]) => ({ from: `n${a}`, to: `n${b}` })),
        },
      ],
      stats: [
        ["Nodes reached", `${reached} of 6`],
        ["Relative spread", round(spread, 3)],
      ],
      note:
        s("agg") === "sum"
          ? "Sums grow with every round and with node degree, so they are usually normalized."
          : spread < 0.15
            ? "After many rounds the nodes look almost alike: over-smoothing."
            : "Each round carries information exactly one hop further.",
    };
  },
});
