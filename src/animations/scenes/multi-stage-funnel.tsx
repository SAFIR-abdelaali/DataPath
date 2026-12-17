"use client";
import { defineScene, num, round } from "../kit";

export default defineScene({
  controls: [
    num("size", "Catalogue size (log10)", 4, 8, 6, 1, (v) => (10 ** v).toLocaleString("en-US")),
    num("kept", "Candidates after retrieval", 100, 2000, 500, 100),
    num("budget", "Latency budget (ms)", 30, 200, 100, 10),
  ],
  view: ({ n }) => {
    const [items, kept, budget] = [10 ** n("size"), n("kept"), n("budget")];
    // illustrative costs: approximate search grows slowly with the catalogue, ranking per candidate
    const retrieve = 3 * n("size");
    const rank = kept * 0.08;
    const rerank = 8;
    const total = retrieve + rank + rerank;
    const brute = items * 0.08;
    const over = total > budget;
    return {
      panels: [
        {
          kind: "flow",
          nodes: [
            { id: "all", label: "catalogue", sub: items.toLocaleString("en-US"), x: 0, y: 0, tone: "a" },
            { id: "ret", label: "retrieval", sub: `${round(retrieve)} ms`, x: 1, y: 0, tone: "a" },
            {
              id: "rank",
              label: "ranking",
              sub: `${kept} in ${round(rank)} ms`,
              x: 2,
              y: 0,
              tone: over ? "bad" : "b",
            },
            { id: "re", label: "re-ranking", sub: `top 50, ${rerank} ms`, x: 3, y: 0, tone: "c" },
            { id: "show", label: "shown", sub: "10 items", x: 4, y: 0, tone: "c" },
          ],
          edges: [
            { from: "all", to: "ret" },
            { from: "ret", to: "rank", label: String(kept) },
            { from: "rank", to: "re", label: "50" },
            { from: "re", to: "show", label: "10" },
          ],
        },
        {
          kind: "bars",
          title: "Time per stage (ms)",
          max: Math.max(budget, total),
          items: [
            { label: "retrieval", value: retrieve, text: `${round(retrieve)}`, tone: "a" },
            { label: "ranking", value: rank, text: `${round(rank)}`, tone: "b" },
            { label: "re-ranking", value: rerank, text: `${rerank}`, tone: "c" },
            { label: "budget", value: budget, text: `${budget}`, tone: "muted" },
          ],
        },
      ],
      stats: [
        ["Total", `${round(total)} ms`],
        ["Within budget", over ? "no" : "yes"],
        [
          "Ranking the whole catalogue",
          `${(brute / 1000).toLocaleString("en-US", { maximumFractionDigits: 1 })} s`,
        ],
      ],
      note: over
        ? "The heavy ranker has too many candidates for the time allowed: retrieve fewer or use a cheaper model."
        : "A cheap stage narrows millions to hundreds so that an expensive model only scores those.",
    };
  },
});
