"use client";
import { defineScene, num, range, curve, round, fmt } from "../kit";

const NAMES = [
  "layer 1: edges",
  "layer 2: textures",
  "layer 3: parts",
  "layer 4: objects",
  "layer 5: concepts",
];

export default defineScene({
  controls: [
    num("open", "Unfrozen layers (from the top)", 0, 5, 1),
    num("data", "Target examples (thousands)", 1, 50, 5, 1),
    num("sim", "Similarity of the tasks", 0, 1, 0.7, 0.1, (v) => v.toFixed(1)),
  ],
  view: ({ n }) => {
    const [open, data, sim] = [n("open"), n("data"), n("sim")];
    // a sketch: freezing costs bias when tasks differ; unfreezing costs variance when data are few
    const error = (k: number) => 0.08 + (1 - sim) * 0.22 * (1 - k / 5) + (0.05 * k * k) / (data + 2);
    const best = range(6).reduce((b, k) => (error(k) < error(b) ? k : b), 0);
    return {
      panels: [
        {
          kind: "table",
          title: "Pretrained stack with a new head",
          head: ["layer", "state"],
          rows: [
            { cells: ["new head", "trained"], tone: "b" as const },
            ...range(5).map((i) => {
              const layer = 4 - i;
              const trained = i < open;
              return {
                cells: [NAMES[layer]!, trained ? "fine-tuned" : "frozen"],
                tone: trained ? ("b" as const) : ("muted" as const),
              };
            }),
          ],
        },
        {
          kind: "lines",
          title: "Sketch of validation error",
          x: "unfrozen layers",
          y: "error",
          marker: { x: open, label: `${open} open` },
          series: [{ name: "validation error (illustrative)", pts: curve(error, 0, 5, 5), tone: "a" }],
        },
      ],
      stats: [
        ["Error here", fmt(round(error(open), 3))],
        ["Best depth", `${best} layers`],
      ],
      note:
        best <= 1
          ? "With little data or very similar tasks, keeping the pretrained layers frozen does best."
          : "More data, or a more different task, favours adapting more layers, usually with a small learning rate.",
    };
  },
});
