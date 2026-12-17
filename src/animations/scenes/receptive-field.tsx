"use client";
import { defineScene, num, range } from "../kit";

export default defineScene({
  controls: [
    num("layers", "Layers", 1, 6, 3),
    num("k", "Kernel size", 2, 7, 3),
    num("stride", "Stride", 1, 3, 1),
  ],
  view: ({ n }) => {
    const [layers, k, stride] = [n("layers"), n("k"), n("stride")];
    const field: number[] = [1];
    let jump = 1;
    for (let l = 0; l < layers; l++) {
      field.push(field[l]! + (k - 1) * jump);
      jump *= stride;
    }
    // field[i] after i layers; walking down from the output the marked width grows
    const total = field[layers]!;
    const width = Math.min(total, 31);
    const widthAt = (depth: number) => {
      let w = 1;
      for (let d = 0; d < depth; d++) w = (w - 1) * stride + k;
      return w;
    };
    return {
      panels: [
        {
          kind: "bars",
          title: "Receptive field of one unit after each layer",
          max: total,
          items: range(layers + 1).map((i) => ({
            label: i === 0 ? "input pixel" : `after layer ${i}`,
            value: field[i]!,
            tone: i === layers ? "b" : "a",
          })),
        },
        {
          kind: "cells",
          title: "Inputs traced from one output unit (centre cells)",
          rows: range(layers + 1).map((d) => {
            const w = Math.min(widthAt(d), width);
            const start = Math.floor((width - w) / 2);
            return {
              label: d === 0 ? "output" : d === layers ? "input" : `layer ${layers - d}`,
              cells: range(width).map((c) => {
                const marked = c >= start && c < start + w;
                return { text: marked ? "■" : "·", tone: marked ? ("b" as const) : ("plain" as const) };
              }),
            };
          }),
        },
      ],
      stats: [
        ["Receptive field", `${total} inputs per side`],
        ["Growth in last layer", total - field[layers - 1]!],
      ],
      note:
        stride > 1
          ? "With a stride above one, each later layer widens the field by a multiple, so it grows quickly."
          : `With stride one every layer adds ${k - 1} inputs${total > 31 ? "; the drawing is cut at 31 cells" : ""}.`,
    };
  },
});
