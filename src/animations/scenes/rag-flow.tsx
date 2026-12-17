"use client";
import { defineScene, num, flag, pick } from "../kit";

const DOCS = [
  "Refunds are issued within 14 days.",
  "Premium plans include phone support.",
  "Passwords expire every 90 days.",
  "Data are stored in the EU region.",
  "The office closes at 18:00.",
];
const QUESTIONS: Record<string, { q: string; scores: number[]; answer: number; guess: string }> = {
  refunds: {
    q: "How long do refunds take?",
    scores: [0.91, 0.32, 0.12, 0.18, 0.22],
    answer: 0,
    guess: "Usually about 30 days.",
  },
  storage: {
    q: "Where is my data kept?",
    scores: [0.1, 0.28, 0.35, 0.89, 0.14],
    answer: 3,
    guess: "Probably in the United States.",
  },
  support: {
    q: "Can I call support?",
    scores: [0.3, 0.87, 0.16, 0.12, 0.4],
    answer: 1,
    guess: "Phone support is available to everyone.",
  },
};

export default defineScene({
  controls: [
    pick("q", "Question", Object.keys(QUESTIONS)),
    num("k", "Passages retrieved", 1, 4, 2),
    flag("rag", "Retrieval on", true),
  ],
  view: ({ n, on, s }) => {
    const item = QUESTIONS[s("q")]!;
    const k = n("k");
    const ranked = DOCS.map((text, i) => ({ text, i, score: item.scores[i]! })).sort(
      (a, b) => b.score - a.score,
    );
    const used = on("rag") ? ranked.slice(0, k) : [];
    return {
      panels: [
        {
          kind: "flow",
          nodes: [
            { id: "q", label: "question", sub: s("q"), x: 0, y: 0, tone: "a" },
            {
              id: "r",
              label: "retriever",
              sub: on("rag") ? `top ${k}` : "off",
              x: 1,
              y: 0,
              tone: on("rag") ? "b" : "muted",
            },
            { id: "p", label: "prompt", sub: `${used.length} passages`, x: 2, y: 0, tone: "a" },
            { id: "m", label: "model", sub: "writes answer", x: 3, y: 0, tone: "c" },
          ],
          edges: [
            { from: "q", to: "r", dashed: !on("rag") },
            { from: "r", to: "p", dashed: !on("rag") },
            { from: "p", to: "m" },
          ],
        },
        {
          kind: "table",
          title: `Question: ${item.q}`,
          head: ["passage", "similarity", "in prompt"],
          rows: ranked.map((d) => {
            const inside = used.some((u) => u.i === d.i);
            return {
              cells: [d.text, d.score.toFixed(2), inside ? "yes" : "no"],
              tone: inside ? ("b" as const) : ("muted" as const),
            };
          }),
        },
      ],
      stats: [
        ["Answer", on("rag") ? DOCS[item.answer]! : item.guess],
        ["Source cited", on("rag") ? `passage ${item.answer + 1}` : "none"],
        ["Off-topic passages", used.filter((u) => u.score < 0.5).length],
      ],
      note: on("rag")
        ? k > 2
          ? "Extra passages add context that is mostly off topic here, which costs tokens and can distract."
          : "The answer is grounded in a retrieved passage that a reader can check."
        : "Without retrieval the model answers from memory, fluently and here wrongly, with nothing to check.",
    };
  },
});
