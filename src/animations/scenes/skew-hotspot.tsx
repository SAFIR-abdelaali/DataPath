"use client";
import { defineScene, num, flag, range, round } from "../kit";

export default defineScene({
  controls: [
    num("hot", "Share of rows in one key", 0, 0.8, 0.4, 0.1, (v) => `${Math.round(v * 100)}%`),
    num("w", "Workers", 2, 8, 5),
    flag("split", "Split the hot key"),
  ],
  view: ({ n, on }) => {
    const [hot, w, split] = [n("hot"), n("w"), on("split")];
    const rows = 100;
    const load = range(w).map((i) =>
      split ? rows / w : (rows * (1 - hot)) / w + (i === 0 ? rows * hot : 0),
    );
    const time = Math.max(...load) + (split && hot > 0 ? 2 : 0);
    const mean = rows / w;
    return {
      panels: [
        {
          kind: "bars",
          title: "Time per worker (seconds, one per million rows)",
          max: rows,
          items: load.map((v, i) => ({
            label: `worker ${i + 1}`,
            value: v,
            text: `${round(v, 1)} s`,
            tone: v > mean * 1.5 ? "bad" : "a",
          })),
        },
      ],
      stats: [
        ["Stage finishes after", `${round(time, 1)} s`],
        ["Skew ratio (max / typical)", round(Math.max(...load) / Math.min(...load), 1)],
        ["Idle worker time", `${round(w * Math.max(...load) - rows, 1)} s`],
      ],
      note: split
        ? "Splitting the heavy key balances the work, for a small cost of combining the parts."
        : hot > 1 / w
          ? "One task holds the stage open while the others sit finished; more workers would not shorten it much."
          : "Keys are spread well enough that workers finish together.",
    };
  },
});
