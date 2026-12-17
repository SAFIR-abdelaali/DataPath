"use client";
import { defineScene, num, flag, pick } from "../kit";

const BOXES = [
  "goal and metric",
  "data and labels",
  "features",
  "model",
  "evaluation",
  "serving",
  "monitoring",
];
const PLANS: Record<string, { fill: string[]; risk: string[] }> = {
  "fraud detection": {
    fill: [
      "losses avoided; precision at review capacity",
      "transactions; chargebacks arrive weeks later",
      "velocity counts, device, history",
      "gradient boosted trees",
      "time split, cost-weighted",
      "online, within the payment",
      "drift, alert volume, loss rate",
    ],
    risk: [
      "optimizing recall alone floods reviewers",
      "delayed and biased labels",
      "leaking post-payment fields",
      "adversaries adapt",
      "random splits overstate",
      "latency and fallback",
      "feedback loop from blocking",
    ],
  },
  recommendations: {
    fill: [
      "long-term engagement; ranking quality",
      "impressions and clicks",
      "user history, item attributes",
      "retrieval then ranking",
      "offline ranking metrics, then a test",
      "online, two stage",
      "coverage, freshness, engagement",
    ],
    risk: [
      "clicks reward bait",
      "position bias",
      "cold start",
      "popularity bias",
      "offline and online disagree",
      "latency budget",
      "filter bubbles",
    ],
  },
};

export default defineScene({
  controls: [
    pick("problem", "Problem", Object.keys(PLANS)),
    num("filled", "Boxes filled", 0, 7, 1),
    flag("risks", "Show risks"),
  ],
  view: ({ n, on, s }) => {
    const plan = PLANS[s("problem")]!;
    const filled = n("filled");
    return {
      panels: [
        {
          kind: "table",
          head: on("risks") ? ["box", "answer", "main risk"] : ["box", "answer"],
          rows: BOXES.map((box, i) => {
            const text = i < filled ? plan.fill[i]! : i === filled ? "fill this next" : "empty";
            return {
              cells: on("risks") ? [box, text, i < filled ? plan.risk[i]! : "·"] : [box, text],
              tone: i < filled ? ("a" as const) : i === filled ? ("b" as const) : ("muted" as const),
            };
          }),
        },
      ],
      stats: [
        ["Filled", `${filled} of 7`],
        ["Next", filled < 7 ? BOXES[filled]! : "review the whole design"],
      ],
      note:
        filled === 0
          ? "Start with the goal: every later box is judged against it."
          : filled < 7
            ? "Fill boxes in order, because each choice constrains the next."
            : "A complete canvas is a first draft: walk through each risk and say how it is handled.",
    };
  },
});
