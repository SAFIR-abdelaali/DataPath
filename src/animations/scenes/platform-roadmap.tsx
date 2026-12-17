"use client";
import { defineScene, num, flag } from "../kit";

export default defineScene({
  controls: [
    num("value", "Value of self-serve ingestion", 10, 100, 60, 5),
    num("conf", "Confidence in it", 0.1, 1, 0.5, 0.1, (v) => v.toFixed(1)),
    num("effort", "Effort for it", 1, 10, 5),
    flag("dep", "It depends on the access model"),
    flag("evidence", "A pilot raises confidence by 0.3"),
  ],
  view: ({ n, on }) => {
    const confidence = Math.min(1, n("conf") + (on("evidence") ? 0.3 : 0));
    const items = [
      { name: "self-serve ingestion", score: (n("value") * confidence) / n("effort") },
      { name: "access model", score: (30 * 0.8) / 3 },
      { name: "cost attribution", score: (40 * 0.9) / 4 },
      { name: "streaming platform", score: (50 * 0.3) / 9 },
    ];
    const order = [...items].sort((a, b) => b.score - a.score);
    if (on("dep")) {
      const i = order.findIndex((x) => x.name === "self-serve ingestion");
      const j = order.findIndex((x) => x.name === "access model");
      if (j > i) order.splice(i, 0, order.splice(j, 1)[0]!);
    }
    const horizon = ["now", "next", "later", "later"];
    return {
      panels: [
        {
          kind: "table",
          head: ["horizon", "item", "score (value × confidence / effort)"],
          rows: order.map((x, i) => ({
            cells: [horizon[i]!, x.name, x.score.toFixed(1)],
            tone: x.name === "self-serve ingestion" ? ("b" as const) : i === 0 ? ("c" as const) : undefined,
          })),
        },
      ],
      stats: [
        ["First priority", order[0]!.name],
        ["Ingestion position", order.findIndex((x) => x.name === "self-serve ingestion") + 1],
        ["Confidence used", confidence.toFixed(1)],
      ],
      note:
        on("dep") && order[0]!.name === "access model"
          ? "A dependency moves its prerequisite ahead, whatever the scores say."
          : on("evidence")
            ? "New evidence changes confidence, and the order may change with it."
            : "Scores start the discussion; estimates and dependencies decide the sequence.",
    };
  },
});
