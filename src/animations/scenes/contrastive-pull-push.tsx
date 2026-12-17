"use client";
import { defineScene, num, range, round, random } from "../kit";

const next = random(11);
const START = range(8).map(() => next() * Math.PI * 2);
const TARGET = range(4).flatMap((i) => [(i * Math.PI) / 2, (i * Math.PI) / 2]);

export default defineScene({
  controls: [
    num("step", "Training steps", 0, 20, 0),
    num("temp", "Temperature", 0.1, 1, 0.5, 0.1, (v) => v.toFixed(1)),
    num("aug", "Augmentation strength", 0, 1, 0.3, 0.1, (v) => v.toFixed(1)),
  ],
  view: ({ n }) => {
    const [step, temp, aug] = [n("step"), n("temp"), n("aug")];
    const t = 1 - 0.82 ** step;
    // stronger augmentation keeps the two views of an item further apart
    const spread = (k: number) => (k % 2 ? 1 : -1) * aug * 0.5;
    const angle = START.map((a, k) => a * (1 - t) + (TARGET[k]! + spread(k)) * t);
    const sim = (i: number, j: number) => Math.cos(angle[i]! - angle[j]!);
    const loss =
      range(8).reduce((total, i) => {
        const j = i ^ 1;
        const all = range(8)
          .filter((k) => k !== i)
          .reduce((a, k) => a + Math.exp(sim(i, k) / temp), 0);
        return total - Math.log(Math.exp(sim(i, j) / temp) / all);
      }, 0) / 8;
    const tones = ["a", "b", "c", "e"] as const;
    const at = (k: number): [number, number] => [
      round(Math.cos(angle[k]!), 3),
      round(Math.sin(angle[k]!), 3),
    ];
    return {
      panels: [
        {
          kind: "scatter",
          title: "Embeddings on a circle; lines join two views of one image",
          x: "dimension 1",
          y: "dimension 2",
          domain: [-1.4, 1.4, -1.3, 1.3],
          dots: range(8).map((k) => ({
            x: at(k)[0],
            y: at(k)[1],
            tone: tones[k >> 1],
            shape: k % 2 ? ("square" as const) : ("circle" as const),
            label: `img ${(k >> 1) + 1}`,
          })),
          segments: range(4).map((i) => ({ from: at(2 * i), to: at(2 * i + 1), tone: tones[i] })),
        },
      ],
      stats: [
        ["Contrastive loss", round(loss, 3)],
        [
          "Similarity of matching views",
          round(range(4).reduce((a, i) => a + sim(2 * i, 2 * i + 1), 0) / 4, 3),
        ],
      ],
      note:
        step === 0
          ? "Before training, views of the same image are no closer than views of different ones."
          : aug > 0.7
            ? "Very strong augmentation makes matching views hard to pull together, so the loss stays higher."
            : "Matching views are drawn together while other images are pushed apart.",
    };
  },
});
