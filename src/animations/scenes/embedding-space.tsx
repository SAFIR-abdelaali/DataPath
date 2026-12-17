"use client";
import { defineScene, num, pick, random, round } from "../kit";

// final position and length (popular items get longer vectors)
const ITEMS: Record<string, [number, number]> = {
  cat: [2.2, 5.5],
  dog: [3.0, 6.6],
  horse: [1.4, 4.2],
  car: [6.4, 1.6],
  truck: [7.8, 2.4],
  bike: [4.6, 1.0],
  apple: [1.0, 1.4],
  banana: [1.7, 1.0],
};
const next = random(42);
const START: Record<string, [number, number]> = Object.fromEntries(
  Object.keys(ITEMS).map((k) => [k, [round(1 + next() * 7, 2), round(1 + next() * 6, 2)]]),
);

export default defineScene({
  controls: [
    pick("query", "Query item", ["cat", "car", "apple", "dog"]),
    pick("sim", "Similarity", ["cosine", "dot product"]),
    num("train", "Training progress", 0, 100, 100, 10, (v) => `${v}%`),
  ],
  view: ({ n, s }) => {
    const t = n("train") / 100;
    const at = Object.fromEntries(
      Object.keys(ITEMS).map((k) => [
        k,
        [0, 1].map((i) => START[k]![i]! * (1 - t) + ITEMS[k]![i]! * t) as [number, number],
      ]),
    );
    const q = at[s("query")]!;
    const dot = (a: [number, number], b: [number, number]) => a[0] * b[0] + a[1] * b[1];
    const score = (b: [number, number]) =>
      s("sim") === "cosine" ? dot(q, b) / Math.sqrt(dot(q, q) * dot(b, b)) : dot(q, b);
    const ranked = Object.keys(ITEMS)
      .filter((k) => k !== s("query"))
      .map((k) => ({ k, v: score(at[k]!) }))
      .sort((a, b) => b.v - a.v);
    const top = ranked.slice(0, 2).map((r) => r.k);
    return {
      panels: [
        {
          kind: "scatter",
          x: "dimension 1",
          y: "dimension 2",
          domain: [0, 9, 0, 8],
          dots: Object.keys(ITEMS).map((k) => ({
            x: at[k]![0],
            y: at[k]![1],
            label: k,
            tone: k === s("query") ? "b" : top.includes(k) ? "c" : "muted",
            shape: k === s("query") ? "square" : "circle",
          })),
          segments: [{ from: [0, 0], to: q, tone: "b", dashed: true }],
        },
        {
          kind: "bars",
          title: `Nearest to ${s("query")} by ${s("sim")}`,
          items: ranked.slice(0, 4).map((r) => ({
            label: r.k,
            value: r.v,
            text: r.v.toFixed(2),
            tone: top.includes(r.k) ? "c" : "muted",
          })),
        },
      ],
      stats: [
        ["Closest", ranked[0]!.k],
        ["Second", ranked[1]!.k],
      ],
      note:
        t < 0.4
          ? "Early in training positions are close to random, so neighbours mean little."
          : s("sim") === "cosine"
            ? "Cosine compares directions only, so vector length does not matter."
            : "The dot product also rewards length, which favours items with large vectors.",
    };
  },
});
