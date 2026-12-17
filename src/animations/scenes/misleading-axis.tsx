"use client";
import { defineScene, num, flag, pick, round } from "../kit";

const A = 96;
const B = 100;

export default defineScene({
  controls: [
    num("start", "Axis starts at", 0, 94, 0, 2),
    pick("mark", "Mark", ["bars", "points"]),
    flag("lie", "Show the lie factor", true),
  ],
  view: ({ n, on, s }) => {
    const start = n("start");
    const bars = s("mark") === "bars";
    const drawn = (B - start) / (A - start);
    const real = B / A;
    const lie = (drawn - 1) / (real - 1);
    return {
      panels: [
        bars
          ? {
              kind: "bars",
              title: `Bars drawn from ${start}`,
              max: B - start,
              items: [
                { label: "last year", value: A - start, text: String(A), tone: "a" },
                { label: "this year", value: B - start, text: String(B), tone: "b" },
              ],
            }
          : {
              kind: "scatter",
              title: `Points on an axis from ${start} (labelled)`,
              x: "year",
              y: "value",
              domain: [0, 3, start, 102],
              dots: [
                { x: 1, y: A, tone: "a", label: `last year ${A}` },
                { x: 2, y: B, tone: "b", label: `this year ${B}` },
              ],
            },
      ],
      stats: [
        ["Real increase", `${round((real - 1) * 100, 1)}%`],
        ["Bar that looks bigger by", bars ? `${round((drawn - 1) * 100, 1)}%` : "not drawn as length"],
        ["Lie factor", on("lie") ? (bars ? round(lie, 1) : "not applicable") : "hidden"],
      ],
      note: !bars
        ? "Points encode position, so a zoomed axis is acceptable when it is clearly labelled."
        : start === 0
          ? "From zero, bar length is proportional to the value."
          : "Bars promise that length shows size, so cutting the axis exaggerates the difference.",
    };
  },
});
