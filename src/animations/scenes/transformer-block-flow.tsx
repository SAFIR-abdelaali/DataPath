"use client";
import { defineScene, num, pick, steps, range } from "../kit";

const TOKENS = ["we", "ship", "data", "daily"];

export default defineScene({
  controls: [
    steps("at", "Block stage", [
      "token vectors",
      "self-attention",
      "add and normalize",
      "feedforward",
      "add and normalize again",
    ]),
    pick("order", "Normalization", ["after (post-norm)", "before (pre-norm)"]),
    num("token", "Highlighted token", 1, 4, 3),
  ],
  view: ({ n, s }) => {
    const at = n("at");
    const pre = s("order").startsWith("before");
    const tok = n("token") - 1;
    const tone = (i: number) => (at === i ? ("b" as const) : at > i ? ("a" as const) : ("muted" as const));
    const attention = pre ? "normalize, attend" : "attend";
    const feed = pre ? "normalize, feedforward" : "feedforward";
    return {
      panels: [
        {
          kind: "flow",
          nodes: [
            { id: "in", label: "vectors", x: 0, y: 0, tone: tone(0) },
            { id: "att", label: attention, x: 1, y: 0, tone: tone(1) },
            { id: "add1", label: pre ? "add input" : "add, normalize", x: 2, y: 0, tone: tone(2) },
            { id: "ff", label: feed, x: 3, y: 0, tone: tone(3) },
            { id: "add2", label: pre ? "add input" : "add, normalize", x: 4, y: 0, tone: tone(4) },
          ],
          edges: [
            { from: "in", to: "att" },
            { from: "att", to: "add1" },
            { from: "add1", to: "ff" },
            { from: "ff", to: "add2" },
          ],
        },
        {
          kind: "cells",
          title: "Which tokens feed the highlighted token at this stage",
          rows: [
            {
              label: "tokens",
              cells: TOKENS.map((w, i) => ({
                text: w,
                tone: i === tok ? ("b" as const) : at === 1 ? ("a" as const) : ("plain" as const),
              })),
            },
            {
              label: "contributes",
              cells: range(4).map((i) => ({
                text: i === tok || at === 1 ? "yes" : "no",
                tone: i === tok || at === 1 ? ("a" as const) : ("muted" as const),
              })),
            },
          ],
        },
      ],
      stats: [
        ["Mixes positions", at === 1 ? "yes" : "no"],
        ["Shortcut used", at === 2 || at === 4 ? "yes" : "no"],
      ],
      note: [
        "Each position starts with its own vector.",
        "Attention is the only step where information moves between positions.",
        "The shortcut adds the stage's input back, keeping a direct path.",
        "The feedforward network treats every position separately with the same weights.",
        pre
          ? "Pre-norm normalizes inside each branch, leaving the shortcut path clean."
          : "Post-norm normalizes the sum after each shortcut.",
      ][at]!,
    };
  },
});
