"use client";
import { defineScene, num, flag, pick, range } from "../kit";

const ROWS: [string, number, number][] = [
  ["A", 1, 10],
  ["A", 2, 5],
  ["A", 2, 5],
  ["A", 3, 8],
  ["B", 1, 4],
  ["B", 2, 6],
  ["B", 3, 2],
];

export default defineScene({
  controls: [
    pick("frame", "Frame", ["running", "trailing", "whole partition"]),
    num("width", "Preceding rows or days (trailing)", 1, 3, 1),
    flag("range", "Use RANGE instead of ROWS"),
    num("row", "Current row", 1, 7, 3),
  ],
  view: ({ n, on, s }) => {
    const [frame, width, byRange, current] = [s("frame"), n("width"), on("range"), n("row") - 1];
    const members = (i: number) =>
      range(ROWS.length).filter((j) => {
        const [p, day] = ROWS[i]!;
        const [q, other] = ROWS[j]!;
        if (p !== q) return false;
        if (frame === "whole partition") return true;
        if (byRange) return other <= day && (frame === "running" || other >= day - width);
        return j <= i && (frame === "running" || j >= i - width);
      });
    const total = (i: number) => members(i).reduce((a, j) => a + ROWS[j]![2], 0);
    const inside = members(current);
    return {
      panels: [
        {
          kind: "table",
          head: ["customer", "day", "amount", "frame sum", "in current frame"],
          rows: ROWS.map((r, i) => ({
            cells: [
              r[0],
              r[1],
              r[2],
              total(i),
              i === current ? "current row" : inside.includes(i) ? "yes" : "",
            ],
            tone: i === current ? ("b" as const) : inside.includes(i) ? ("a" as const) : undefined,
          })),
        },
      ],
      stats: [
        ["Rows in the frame", inside.length],
        ["Sum at the current row", total(current)],
        [
          "Frame unit",
          frame === "whole partition"
            ? "not relevant"
            : byRange
              ? "RANGE (values of day)"
              : "ROWS (physical rows)",
        ],
      ],
      note:
        byRange && frame !== "whole partition"
          ? "With RANGE, rows sharing the same day enter the frame together, so peers show the same sum."
          : frame === "whole partition"
            ? "Without a moving frame every row sees its whole partition."
            : "With ROWS the frame counts rows and restarts at each new customer.",
    };
  },
});
