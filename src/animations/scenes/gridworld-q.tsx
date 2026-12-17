"use client";
import { defineScene, num, pick, random, range, round } from "../kit";

const W = 5;
const H = 4;
const GOAL = 4;
const PIT = 9;
const MOVES = [
  [-1, 0, "↑"],
  [1, 0, "↓"],
  [0, -1, "←"],
  [0, 1, "→"],
] as const;

function learn(episodes: number, explore: number, gamma: number) {
  const q = range(W * H).map(() => [0, 0, 0, 0]);
  const next = random(3);
  let lastReturn = 0;
  for (let e = 0; e < episodes; e++) {
    let s = (H - 1) * W;
    lastReturn = 0;
    for (let t = 0; t < 60 && s !== GOAL && s !== PIT; t++) {
      const best = Math.max(...q[s]!);
      const ties = range(4).filter((a) => q[s]![a] === best);
      const a = next() < explore ? Math.floor(next() * 4) : ties[Math.floor(next() * ties.length)]!;
      const r = Math.min(H - 1, Math.max(0, Math.floor(s / W) + MOVES[a]![0]));
      const c = Math.min(W - 1, Math.max(0, (s % W) + MOVES[a]![1]));
      const to = r * W + c;
      const reward = to === GOAL ? 1 : to === PIT ? -1 : -0.02;
      const future = to === GOAL || to === PIT ? 0 : Math.max(...q[to]!);
      q[s]![a] = q[s]![a]! + 0.5 * (reward + gamma * future - q[s]![a]!);
      lastReturn += reward;
      s = to;
    }
  }
  return { q, lastReturn };
}

export default defineScene({
  controls: [
    pick("eps", "Episodes", ["0", "1", "10", "50", "200"], "50"),
    num("explore", "Exploration rate", 0, 1, 0.2, 0.1, (v) => v.toFixed(1)),
    num("gamma", "Discount factor", 0.5, 0.99, 0.9, 0.01, (v) => v.toFixed(2)),
  ],
  view: ({ n, s }) => {
    const { q, lastReturn } = learn(Number(s("eps")), n("explore"), n("gamma"));
    const value = (cell: number) => Math.max(...q[cell]!);
    const known = range(W * H).filter((c) => Math.abs(value(c)) > 0.005).length;
    return {
      panels: [
        {
          kind: "cells",
          title: "Best known value and greedy action per cell",
          rows: range(H).map((r) => ({
            label: `row ${r + 1}`,
            cells: range(W).map((c) => {
              const cell = r * W + c;
              if (cell === GOAL) return { text: "GOAL +1", tone: "good" as const, level: 1 };
              if (cell === PIT) return { text: "PIT −1", tone: "bad" as const, level: 1 };
              const v = value(cell);
              const arrow = q[cell]!.some((x) => x !== 0) ? MOVES[q[cell]!.indexOf(v)]![2] : "·";
              return {
                text: `${arrow} ${v.toFixed(2)}`,
                tone: v > 0 ? ("a" as const) : v < 0 ? ("b" as const) : ("plain" as const),
                level: Math.abs(v),
              };
            }),
          })),
        },
      ],
      stats: [
        ["Value of the start", round(value((H - 1) * W), 3)],
        ["Cells with a value", `${known} of 18`],
        ["Last episode return", round(lastReturn, 2)],
      ],
      note:
        s("eps") === "0"
          ? "Nothing is known yet: every action looks the same."
          : n("explore") === 0
            ? "Without exploration the agent keeps repeating what it already found and may never discover better paths."
            : "Value spreads backwards from the goal, one visited step at a time; a lower discount fades it faster.",
    };
  },
});
