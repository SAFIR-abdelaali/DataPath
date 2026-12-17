"use client";
import { defineScene, num, range } from "../kit";

export default defineScene({
  controls: [
    num("eng", "Change in engagement (%)", -5, 5, 2, 0.5),
    num("rev", "Change in revenue (%)", -5, 5, -1, 0.5),
    num("unc", "Uncertainty (± points)", 0.5, 4, 1, 0.5),
  ],
  view: ({ n }) => {
    const [e, r, u] = [n("eng"), n("rev"), n("unc")];
    const verdictE = e - u > 0 ? "up" : e + u < 0 ? "down" : "unclear";
    const verdictR = r - u > 0 ? "up" : r + u < 0 ? "down" : "unclear";
    const action =
      verdictE === "up" && verdictR === "up"
        ? "ship"
        : verdictE === "down" && verdictR === "down"
          ? "stop"
          : verdictE === "unclear" || verdictR === "unclear"
            ? "gather more evidence"
            : "weigh the trade-off";
    const box: [number, number][] = [
      [e - u, r - u],
      [e + u, r - u],
      [e + u, r + u],
      [e - u, r + u],
    ];
    return {
      panels: [
        {
          kind: "scatter",
          title: "Result with its uncertainty box",
          x: "engagement change",
          y: "revenue change",
          domain: [-9, 9, -9, 9],
          dots: [
            { x: e, y: r, tone: "b", shape: "square", label: action },
            ...range(4).map((i) => ({
              x: i % 2 ? 6 : -8,
              y: i < 2 ? 7.5 : -8,
              tone: "muted" as const,
              shape: "cross" as const,
              label: ["trade-off", "ship", "stop", "trade-off"][i],
            })),
          ],
          segments: [
            { from: [-9, 0], to: [9, 0], dashed: true },
            { from: [0, -9], to: [0, 9], dashed: true },
            ...box.map((p, i) => ({ from: p, to: box[(i + 1) % 4]!, tone: "b" as const })),
          ],
        },
      ],
      stats: [
        ["Engagement", verdictE],
        ["Revenue", verdictR],
        ["Suggested action", action],
      ],
      note:
        action === "weigh the trade-off"
          ? "The metrics move in opposite directions: convert them to a common value or apply the agreed guardrail."
          : action === "gather more evidence"
            ? "The interval crosses zero, so the data allow more than one story."
            : "Both metrics agree beyond the uncertainty.",
    };
  },
});
