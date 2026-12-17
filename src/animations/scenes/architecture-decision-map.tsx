"use client";
import { defineScene, num, flag, pick } from "../kit";

const PLANS: Record<
  string,
  { baseline: string; little: string; medium: string; much: string; strict: string }
> = {
  tables: {
    baseline: "linear model",
    little: "regularized linear model",
    medium: "gradient boosted trees",
    much: "boosted trees, compare a neural net",
    strict: "small tree or linear model",
  },
  images: {
    baseline: "pretrained features + linear head",
    little: "frozen pretrained CNN",
    medium: "fine-tuned CNN or ViT",
    much: "larger CNN or ViT, partly from scratch",
    strict: "compact CNN, distilled",
  },
  text: {
    baseline: "TF-IDF + logistic regression",
    little: "TF-IDF or frozen encoder",
    medium: "fine-tuned encoder",
    much: "larger fine-tuned encoder",
    strict: "TF-IDF + linear model",
  },
  "time series": {
    baseline: "seasonal naive",
    little: "exponential smoothing",
    medium: "boosted trees on lags",
    much: "global neural forecaster",
    strict: "exponential smoothing",
  },
};

export default defineScene({
  controls: [
    pick("type", "Data type", Object.keys(PLANS)),
    num("data", "Labelled examples", 2, 6, 3, 1, (v) => (10 ** v).toLocaleString("en-US")),
    flag("strict", "Strict latency or interpretability"),
  ],
  view: ({ n, on, s }) => {
    const plan = PLANS[s("type")]!;
    const size = n("data") <= 3 ? "little" : n("data") <= 4 ? "medium" : "much";
    const pickText = on("strict") ? plan.strict : plan[size];
    return {
      panels: [
        {
          kind: "flow",
          nodes: [
            { id: "type", label: s("type"), sub: "data type", x: 0, y: 0, tone: "a" },
            {
              id: "size",
              label: `${size} data`,
              sub: (10 ** n("data")).toLocaleString("en-US"),
              x: 1,
              y: 0,
              tone: "a",
            },
            {
              id: "limit",
              label: on("strict") ? "constrained" : "flexible",
              sub: "constraints",
              x: 2,
              y: 0,
              tone: on("strict") ? "d" : "a",
            },
            { id: "start", label: "start here", sub: "see table", x: 3, y: 0, tone: "c" },
          ],
          edges: [
            { from: "type", to: "size" },
            { from: "size", to: "limit" },
            { from: "limit", to: "start" },
          ],
        },
        {
          kind: "table",
          head: ["role", "suggestion"],
          rows: [
            { cells: ["baseline to beat", plan.baseline], tone: "muted" as const },
            { cells: ["recommended start", pickText], tone: "c" as const },
          ],
        },
      ],
      stats: [
        ["Data regime", size],
        ["Constraint applied", on("strict") ? "yes" : "no"],
      ],
      note: "A starting point, not a verdict: keep the baseline, and move to something larger only when it measurably wins.",
    };
  },
});
