"use client";
import { defineScene, num, pick, range, round } from "../kit";

const CODES: [number, number][] = [
  [-2, 1.6],
  [-1.7, 1.9],
  [-2.2, 2.1],
  [1.8, 1.4],
  [2.1, 1.8],
  [1.6, 2],
  [0.2, -2],
  [-0.2, -1.6],
  [0.4, -1.7],
];

export default defineScene({
  controls: [
    num("a", "First latent coordinate", -3, 3, 0, 0.25),
    num("b", "Second latent coordinate", -3, 3, 0, 0.25),
    pick("kind", "Autoencoder", ["plain", "variational"]),
  ],
  view: ({ n, s }) => {
    const [a, b] = [n("a"), n("b")];
    const variational = s("kind") === "variational";
    // a variational encoder packs codes near the origin and fills the gaps between them
    const k = variational ? 0.55 : 1;
    const codes = CODES.map(([x, y]) => [x * k, y * k] as [number, number]);
    const near = Math.min(...codes.map(([x, y]) => Math.hypot(a - x, b - y)));
    const valid = variational ? Math.hypot(a, b) < 2.6 : near < 0.8;
    // the decoded shape: width, height and roundness follow the code
    const size = 9;
    const rx = 1.4 + ((a + 3) / 6) * 2.6;
    const ry = 1.4 + ((b + 3) / 6) * 2.6;
    const cell = (r: number, c: number) => {
      const d = ((c - 4) / rx) ** 2 + ((r - 4) / ry) ** 2;
      if (valid) return d <= 1.05;
      return (r * 7 + c * 5 + Math.round(a * 4) * 3 + Math.round(b * 4)) % 5 < 2;
    };
    return {
      panels: [
        {
          kind: "scatter",
          title: "Codes of training items and your point",
          x: "latent 1",
          y: "latent 2",
          domain: [-3, 3, -3, 3],
          dots: [
            ...codes.map(([x, y]) => ({ x, y, tone: "a" as const })),
            {
              x: a,
              y: b,
              tone: valid ? ("c" as const) : ("bad" as const),
              shape: "square" as const,
              label: "you",
            },
          ],
        },
        {
          kind: "cells",
          title: "Decoded output",
          rows: range(size).map((r) => ({
            label: "",
            cells: range(size).map((c) => ({
              text: cell(r, c) ? "■" : "·",
              tone: cell(r, c) ? (valid ? ("c" as const) : ("bad" as const)) : ("plain" as const),
            })),
          })),
        },
      ],
      stats: [
        ["Distance to nearest code", round(near, 2)],
        ["Output", valid ? "a coherent shape" : "noise"],
      ],
      note: variational
        ? "The prior pulls codes together, so points between them still decode to sensible, gradually changing shapes."
        : valid
          ? "Near a training code a plain autoencoder decodes well."
          : "This region was never used in training, so a plain decoder produces nonsense here.",
    };
  },
});
