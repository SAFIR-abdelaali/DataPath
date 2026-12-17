"use client";
import { defineScene, flag, pick, steps } from "../kit";

const STEPS = ["business process", "grain", "dimensions", "facts"];

export default defineScene({
  controls: [
    steps("at", "Design step", STEPS),
    pick("grain", "Grain", ["order line", "order"]),
    flag("snow", "Snowflake the product dimension"),
  ],
  view: ({ n, on, s }) => {
    const at = n("at");
    const line = s("grain") === "order line";
    const snow = on("snow");
    const facts: [string, boolean][] = [
      ["quantity", line],
      ["line amount", line],
      ["order total", !line],
      ["shipping fee", !line],
    ];
    const dims = ["date", "customer", "store", ...(line ? ["product"] : [])];
    const place: Record<string, [number, number]> = {
      date: [0, 0],
      customer: [0, 2],
      store: [2, 0],
      product: [2, 2],
    };
    return {
      panels: [
        {
          kind: "flow",
          nodes: [
            {
              id: "fact",
              label: "sales fact",
              sub: at >= 1 ? `one row per ${s("grain")}` : "grain not declared",
              x: 1,
              y: 1,
              tone: "b",
            },
            ...(at >= 2
              ? dims.map((d) => ({
                  id: d,
                  label: d,
                  sub: "dimension",
                  x: place[d]![0],
                  y: place[d]![1],
                  tone: "a" as const,
                }))
              : []),
            ...(at >= 2 && snow && line
              ? [{ id: "cat", label: "category", sub: "split off", x: 3, y: 2, tone: "d" as const }]
              : []),
          ],
          edges:
            at >= 2
              ? [
                  ...dims.map((d) => ({ from: d, to: "fact" })),
                  ...(snow && line ? [{ from: "cat", to: "product" }] : []),
                ]
              : [],
        },
        ...(at >= 3
          ? [
              {
                kind: "table" as const,
                title: "Candidate measures",
                head: ["measure", "fits the grain"],
                rows: facts.map(([f, fits]) => ({
                  cells: [f, fits ? "yes" : "no, belongs to another grain"],
                  tone: fits ? ("c" as const) : ("bad" as const),
                })),
              },
            ]
          : []),
      ],
      stats: [
        ["Process", "retail sales"],
        ["Dimensions", at >= 2 ? dims.length : "not chosen"],
        ["Joins to report by category", at >= 2 && line ? (snow ? 2 : 1) : "not available"],
      ],
      note: [
        "Start by choosing the activity you will measure.",
        "State what one row means before choosing any column.",
        line
          ? "Dimensions describe a line; a snowflake adds a join for the same information."
          : "At order grain no single product applies, so product analysis is impossible.",
        "Every measure must be true at the grain; the rest go to another fact table.",
      ][at]!,
    };
  },
});
