"use client";
import { defineScene, num, flag, pick, range, clamp, round } from "../kit";

const IMAGE = [
  [0, 0, 0, 9, 9, 9],
  [0, 0, 0, 9, 9, 9],
  [0, 0, 0, 9, 9, 9],
  [0, 0, 0, 9, 9, 9],
  [0, 0, 0, 9, 9, 9],
  [0, 0, 0, 9, 9, 9],
];
const KERNELS: Record<string, number[][]> = {
  edge: [
    [-1, 0, 1],
    [-1, 0, 1],
    [-1, 0, 1],
  ],
  blur: [
    [1, 1, 1],
    [1, 1, 1],
    [1, 1, 1],
  ].map((r) => r.map((v) => v / 9)),
  sharpen: [
    [0, -1, 0],
    [-1, 5, -1],
    [0, -1, 0],
  ],
};

export default defineScene({
  controls: [
    pick("kernel", "Filter", ["edge", "blur", "sharpen"]),
    num("stride", "Stride", 1, 3, 1),
    flag("pad", "Zero padding"),
    num("at", "Window position", 0, 35, 0),
  ],
  view: ({ n, on, s }) => {
    const k = KERNELS[s("kernel")]!;
    const [stride, pad] = [n("stride"), on("pad") ? 1 : 0];
    const size = Math.floor((6 + 2 * pad - 3) / stride) + 1;
    const pixel = (r: number, c: number) => IMAGE[r - pad]?.[c - pad] ?? 0;
    const out = range(size).map((i) =>
      range(size).map((j) =>
        range(3).reduce(
          (a, r) => a + range(3).reduce((b, c) => b + k[r]![c]! * pixel(i * stride + r, j * stride + c), 0),
          0,
        ),
      ),
    );
    const at = clamp(n("at"), 0, size * size - 1);
    const [oi, oj] = [Math.floor(at / size), at % size];
    const full = 6 + 2 * pad;
    const max = Math.max(...out.flat().map(Math.abs), 1);
    return {
      panels: [
        {
          kind: "cells",
          title: "Input, with the current window marked",
          rows: range(full).map((r) => ({
            label: `row ${r + 1}`,
            cells: range(full).map((c) => {
              const inside =
                r >= oi * stride && r < oi * stride + 3 && c >= oj * stride && c < oj * stride + 3;
              return {
                text: String(pixel(r, c)),
                tone: inside ? ("b" as const) : ("plain" as const),
                level: pixel(r, c) / 9,
              };
            }),
          })),
        },
        {
          kind: "cells",
          title: "Feature map, filled up to the window",
          rows: range(size).map((i) => ({
            label: `row ${i + 1}`,
            cells: range(size).map((j) => {
              const seen = i * size + j <= at;
              return {
                text: seen ? String(round(out[i]![j]!, 1)) : "·",
                tone: i === oi && j === oj ? ("b" as const) : seen ? ("a" as const) : ("plain" as const),
                level: seen ? Math.abs(out[i]![j]!) / max : 0,
              };
            }),
          })),
        },
      ],
      stats: [
        ["Output size", `${size} × ${size}`],
        ["Window", `${at + 1} of ${size * size}`],
        ["Value here", round(out[oi]![oj]!, 2)],
      ],
      note:
        s("kernel") === "edge"
          ? "The edge filter answers strongly only where brightness changes from left to right."
          : "The same nine weights are applied at every position; only the window moves.",
    };
  },
});
