"use client";
import { defineScene, flag, pick } from "../kit";

export default defineScene({
  controls: [
    pick("mode", "Order", ["ETL", "ELT"]),
    flag("rule", "A business rule changes"),
    flag("sensitive", "A field is sensitive"),
  ],
  view: ({ on, s }) => {
    const etl = s("mode") === "ETL";
    const [rule, secret] = [on("rule"), on("sensitive")];
    return {
      panels: [
        {
          kind: "flow",
          nodes: etl
            ? [
                { id: "s", label: "source", x: 0, y: 0, tone: rule ? "d" : "a" },
                {
                  id: "t",
                  label: "transform engine",
                  sub: secret ? "removes field" : "applies rules",
                  x: 1,
                  y: 0,
                  tone: "b",
                },
                { id: "w", label: "warehouse", sub: "results only", x: 2, y: 0, tone: "c" },
              ]
            : [
                { id: "s", label: "source", x: 0, y: 0, tone: "a" },
                {
                  id: "r",
                  label: "raw tables",
                  sub: secret ? "field stored raw" : "as received",
                  x: 1,
                  y: 0,
                  tone: secret ? "bad" : rule ? "d" : "a",
                },
                { id: "t", label: "transform inside", sub: "queries", x: 2, y: 0, tone: "b" },
                { id: "w", label: "modeled tables", x: 3, y: 0, tone: "c" },
              ],
          edges: etl
            ? [
                { from: "s", to: "t", label: rule ? "extract again" : undefined },
                { from: "t", to: "w" },
              ]
            : [
                { from: "s", to: "r" },
                { from: "r", to: "t", label: rule ? "rerun" : undefined },
                { from: "t", to: "w" },
              ],
        },
      ],
      stats: [
        ["Raw data in the warehouse", etl ? "no" : "yes"],
        [
          "To apply a new rule to history",
          !rule ? "no change" : etl ? "extract from the source again" : "rerun on stored raw data",
        ],
        [
          "Sensitive field reaches warehouse",
          !secret ? "none flagged" : etl ? "no" : "yes, unless masked on the way in",
        ],
      ],
      note:
        secret && !etl
          ? "Loading everything raw would put the sensitive field in the warehouse: mask or tokenize it before loading."
          : rule && etl
            ? "ETL discarded the input, so history depends on the source still holding it."
            : etl
              ? "The data are shaped before they arrive."
              : "The data land first and are shaped where they are stored.",
    };
  },
});
