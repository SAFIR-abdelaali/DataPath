"use client";
import { defineScene, flag, pick, steps } from "../kit";

const STAGES = ["question", "data", "analysis or model", "decision", "measure outcome"];
const DETAIL: Record<string, string[]> = {
  analytics: [
    "why did sign-ups fall?",
    "logs and surveys",
    "segment and compare",
    "change the form",
    "sign-ups next month",
  ],
  experiment: [
    "will the new page help?",
    "randomized users",
    "estimate the effect",
    "ship or not",
    "effect after launch",
  ],
  model: [
    "which orders are fraud?",
    "labelled history",
    "train and validate",
    "block or review",
    "losses and complaints",
  ],
};
const BACK = [
  "",
  "data show the question was unclear",
  "results expose data gaps",
  "evidence is too weak to decide",
  "the outcome raises a new question",
];

export default defineScene({
  controls: [
    steps("stage", "Stage", STAGES),
    pick("flavor", "Project", Object.keys(DETAIL)),
    flag("loops", "Show where projects loop back"),
  ],
  view: ({ n, on, s }) => {
    const at = n("stage");
    const detail = DETAIL[s("flavor")]!;
    return {
      panels: [
        {
          kind: "flow",
          nodes: STAGES.map((label, i) => ({
            id: `s${i}`,
            label: i === 2 ? "analyze" : i === 4 ? "measure" : label,
            sub: `step ${i + 1}`,
            x: i,
            y: 0,
            tone: i === at ? "b" : i < at ? "a" : "muted",
          })),
          edges: STAGES.slice(1).map((_, i) => ({ from: `s${i}`, to: `s${i + 1}` })),
        },
        {
          kind: "table",
          head: on("loops") ? ["stage", "in this project", "why it goes back"] : ["stage", "in this project"],
          rows: STAGES.map((label, i) => ({
            cells: on("loops") ? [label, detail[i]!, BACK[i] || "starts the cycle"] : [label, detail[i]!],
            tone: i === at ? ("b" as const) : undefined,
          })),
        },
      ],
      stats: [
        ["Now", STAGES[at]!],
        ["Next", STAGES[(at + 1) % STAGES.length]!],
      ],
      note:
        on("loops") && at > 0
          ? `From here the project often returns because ${BACK[at]}.`
          : "The outcome of one decision becomes the next question: the work is a cycle.",
    };
  },
});
