"use client";
import { defineScene, num, flag, pick } from "../kit";

const USERS: Record<string, { about: string; v: [number, number] }> = {
  runner: { about: "buys running gear", v: [0.9, 0.2] },
  cook: { about: "browses kitchenware", v: [0.15, 0.95] },
  camper: { about: "saves outdoor trips", v: [0.7, 0.65] },
};
const ITEMS: [string, number, number][] = [
  ["running shoes", 0.97, 0.1],
  ["sports watch", 0.88, 0.3],
  ["tent", 0.72, 0.58],
  ["camp stove", 0.55, 0.78],
  ["chef knife", 0.1, 0.98],
  ["pan set", 0.22, 0.92],
  ["novel", 0.35, 0.3],
  ["desk lamp", 0.2, 0.4],
];

export default defineScene({
  controls: [
    pick("user", "User", Object.keys(USERS)),
    num("k", "Candidates retrieved", 1, 5, 3),
    flag("items", "Show item vectors", true),
  ],
  view: ({ n, on, s }) => {
    const user = USERS[s("user")]!;
    const ranked = ITEMS.map(([name, x, y]) => ({ name, x, y, score: x * user.v[0] + y * user.v[1] })).sort(
      (a, b) => b.score - a.score,
    );
    const top = ranked.slice(0, n("k"));
    return {
      panels: [
        {
          kind: "flow",
          nodes: [
            { id: "uf", label: "user features", sub: user.about, x: 0, y: 0, tone: "b" },
            { id: "ut", label: "user tower", x: 1, y: 0, tone: "b" },
            { id: "sp", label: "shared space", sub: "dot product", x: 2, y: 0.5, tone: "c" },
            { id: "if", label: "item features", sub: "all items", x: 0, y: 1, tone: "a" },
            { id: "it", label: "item tower", sub: "precomputed", x: 1, y: 1, tone: "a" },
            { id: "c", label: "candidates", sub: `top ${n("k")}`, x: 3, y: 0.5, tone: "c" },
          ],
          edges: [
            { from: "uf", to: "ut" },
            { from: "ut", to: "sp" },
            { from: "if", to: "it" },
            { from: "it", to: "sp" },
            { from: "sp", to: "c" },
          ],
        },
        {
          kind: "scatter",
          x: "sporty",
          y: "kitchen",
          domain: [0, 1.2, 0, 1.2],
          dots: [
            { x: user.v[0], y: user.v[1], tone: "b", shape: "square", label: "user" },
            ...(on("items")
              ? ITEMS.map(([name, x, y]) => ({
                  x,
                  y,
                  tone: top.some((t) => t.name === name) ? ("c" as const) : ("muted" as const),
                  label: top.some((t) => t.name === name) ? name : undefined,
                }))
              : []),
          ],
        },
      ],
      stats: top.map((t, i) => [`Candidate ${i + 1}`, `${t.name} (${t.score.toFixed(2)})`]),
      note: "Item vectors can be computed once and indexed, so only the user tower runs at request time.",
    };
  },
});
