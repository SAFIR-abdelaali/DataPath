"use client";
import { defineScene, num, pick } from "../kit";

const NODES = [
  { id: "source", x: 0, y: 0 },
  { id: "events", x: 0, y: 1 },
  { id: "orders", x: 1, y: 0 },
  { id: "sessions", x: 1, y: 1 },
  { id: "revenue", x: 2, y: 0 },
  { id: "funnel", x: 2, y: 1 },
  { id: "finance board", x: 3, y: 0 },
  { id: "product board", x: 3, y: 1 },
];
const EDGES: [string, string][] = [
  ["source", "orders"],
  ["events", "sessions"],
  ["orders", "revenue"],
  ["orders", "funnel"],
  ["sessions", "funnel"],
  ["revenue", "finance board"],
  ["funnel", "product board"],
];

const reach = (start: string, down: boolean) => {
  const out = new Set<string>();
  const queue = [start];
  while (queue.length) {
    const at = queue.pop()!;
    for (const [a, b] of EDGES) {
      const next = down && a === at ? b : !down && b === at ? a : null;
      if (next && !out.has(next)) {
        out.add(next);
        queue.push(next);
      }
    }
  }
  return out;
};

export default defineScene({
  controls: [
    pick("node", "Faulty data set", ["orders", "sessions", "revenue", "funnel"]),
    pick("dir", "Trace", ["downstream", "upstream"]),
    num("hours", "Hours since the fault", 1, 24, 4),
  ],
  view: ({ n, s }) => {
    const down = s("dir") === "downstream";
    const found = reach(s("node"), down);
    const boards = [...reach(s("node"), true)].filter((f) => f.includes("board"));
    return {
      panels: [
        {
          kind: "flow",
          nodes: NODES.map((p) => ({
            ...p,
            label: p.id,
            sub: p.id === s("node") ? "flagged" : found.has(p.id) ? (down ? "affected" : "check") : "",
            tone:
              p.id === s("node")
                ? ("bad" as const)
                : found.has(p.id)
                  ? down
                    ? ("d" as const)
                    : ("b" as const)
                  : ("muted" as const),
          })),
          edges: EDGES.map(([from, to]) => ({ from, to })),
        },
      ],
      stats: [
        [down ? "Items affected" : "Candidates for the cause", found.size],
        ["Dashboards to warn", boards.length],
        ["Hours of possibly wrong decisions", n("hours")],
      ],
      note: down
        ? "Everything reachable downstream may be wrong: tell those owners first."
        : "Walk upstream and compare each step with its input to find where the data first go wrong.",
    };
  },
});
