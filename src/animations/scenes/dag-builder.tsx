"use client";
import { defineScene, flag, pick } from "../kit";

type Path = { text: string; causal: boolean; open: (z: boolean) => boolean };
const GRAPHS: Record<string, { third: string; edges: [string, string][]; y: number; paths: Path[] }> = {
  confounder: {
    third: "season",
    edges: [
      ["z", "t"],
      ["z", "y"],
      ["t", "y"],
    ],
    y: 0,
    paths: [
      { text: "treatment → outcome", causal: true, open: () => true },
      { text: "treatment ← season → outcome", causal: false, open: (z) => !z },
    ],
  },
  mediator: {
    third: "visits",
    edges: [
      ["t", "z"],
      ["z", "y"],
      ["t", "y"],
    ],
    y: 0,
    paths: [
      { text: "treatment → outcome", causal: true, open: () => true },
      { text: "treatment → visits → outcome", causal: true, open: (z) => !z },
    ],
  },
  collider: {
    third: "reviewed",
    edges: [
      ["t", "z"],
      ["y", "z"],
      ["t", "y"],
    ],
    y: 0,
    paths: [
      { text: "treatment → outcome", causal: true, open: () => true },
      { text: "treatment → reviewed ← outcome", causal: false, open: (z) => z },
    ],
  },
};

export default defineScene({
  controls: [pick("graph", "Graph", Object.keys(GRAPHS)), flag("adjust", "Adjust for the third variable")],
  view: ({ on, s }) => {
    const g = GRAPHS[s("graph")]!;
    const adjust = on("adjust");
    const bias = g.paths.some((p) => !p.causal && p.open(adjust));
    const blocked = g.paths.some((p) => p.causal && !p.open(adjust));
    return {
      panels: [
        {
          kind: "flow",
          nodes: [
            { id: "t", label: "treatment", x: 0, y: 1, tone: "a" },
            {
              id: "z",
              label: g.third,
              sub: adjust ? "adjusted for" : "not adjusted",
              x: 1,
              y: 0,
              tone: adjust ? "d" : "plain",
            },
            { id: "y", label: "outcome", x: 2, y: 1, tone: "c" },
          ],
          edges: g.edges.map(([from, to]) => ({ from, to })),
        },
        {
          kind: "table",
          head: ["path", "kind", "state"],
          rows: g.paths.map((p) => ({
            cells: [p.text, p.causal ? "causal" : "non-causal", p.open(adjust) ? "open" : "blocked"],
            tone: p.open(adjust) !== p.causal ? ("bad" as const) : ("good" as const),
          })),
        },
      ],
      stats: [
        ["Estimate of the total effect", !bias && !blocked ? "unbiased" : "biased"],
        [
          "Reason",
          bias
            ? "a non-causal path is open"
            : blocked
              ? "part of the effect is blocked"
              : "only causal paths are open",
        ],
      ],
      note:
        s("graph") === "confounder"
          ? "Adjust for a common cause: it closes the back-door path."
          : s("graph") === "mediator"
            ? "Adjusting for a step on the causal path removes part of the effect you wanted."
            : "Leave a collider alone: conditioning on it creates an association.",
    };
  },
});
