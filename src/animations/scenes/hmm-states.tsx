"use client";
import { defineScene, num, round } from "../kit";

const SIGNS = ["umbrella", "umbrella", "none", "umbrella", "none", "none", "none", "umbrella"];

export default defineScene({
  controls: [
    num("stay", "Probability the weather stays", 0.5, 0.95, 0.7, 0.05, (v) => v.toFixed(2)),
    num("info", "P(umbrella when rainy)", 0.5, 0.95, 0.9, 0.05, (v) => v.toFixed(2)),
    num("t", "Observations seen", 1, 8, 3),
  ],
  view: ({ n }) => {
    const [stay, info, t] = [n("stay"), n("info"), n("t")];
    const emit = (state: number, sign: string) => {
      const u = state === 0 ? info : 1 - info;
      return sign === "umbrella" ? u : 1 - u;
    };
    // forward filtering and the Viterbi path over the observations seen so far
    let belief = [0.5, 0.5];
    let best = [Math.log(0.5), Math.log(0.5)];
    const back: number[][] = [];
    const filtered: number[] = [];
    SIGNS.slice(0, t).forEach((sign, i) => {
      const prior = i === 0 ? belief : [0, 1].map((s) => belief[s]! * stay + belief[1 - s]! * (1 - stay));
      const post = [0, 1].map((s) => prior[s]! * emit(s, sign));
      belief = post.map((v) => v / (post[0]! + post[1]!));
      filtered.push(belief[0]!);
      const from: number[] = [];
      best = [0, 1].map((s) => {
        if (i === 0) return Math.log(0.5 * emit(s, sign));
        const a = best[s]! + Math.log(stay);
        const b = best[1 - s]! + Math.log(1 - stay);
        from[s] = a >= b ? s : 1 - s;
        return Math.max(a, b) + Math.log(emit(s, sign));
      });
      back.push(from);
    });
    const path: number[] = [best[0]! >= best[1]! ? 0 : 1];
    for (let i = t - 1; i > 0; i--) path.unshift(back[i]![path[0]!]!);
    return {
      panels: [
        {
          kind: "cells",
          rows: [
            {
              label: "sign seen",
              cells: SIGNS.map((s, i) => ({
                text: i < t ? (s === "none" ? "no umbrella" : s) : "?",
                tone: i < t ? ("a" as const) : ("muted" as const),
              })),
            },
            {
              label: "P(rain) now",
              cells: SIGNS.map((_, i) => ({
                text: i < t ? filtered[i]!.toFixed(2) : "·",
                tone: i < t ? ("b" as const) : ("plain" as const),
                level: filtered[i] ?? 0,
              })),
            },
            {
              label: "likeliest path",
              cells: SIGNS.map((_, i) => ({
                text: i < t ? (path[i] === 0 ? "rain" : "dry") : "·",
                tone: i < t ? (path[i] === 0 ? ("e" as const) : ("d" as const)) : ("plain" as const),
              })),
            },
          ],
        },
      ],
      stats: [
        ["P(rain) now", round(belief[0]!, 3)],
        ["Likeliest current state", belief[0]! >= 0.5 ? "rain" : "dry"],
      ],
      note:
        info < 0.65
          ? "Weak signs barely move the belief, so the estimate leans on the transition probabilities."
          : stay > 0.85
            ? "Sticky states smooth the estimate: one odd sign is not enough to switch."
            : "Each observation updates the belief carried forward from the previous step.",
    };
  },
});
