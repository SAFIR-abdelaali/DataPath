"use client";
import { defineScene, flag, pick, steps } from "../kit";

const LAYERS = ["sources", "ingestion", "storage", "processing", "serving"];
const CONCERNS: Record<string, string> = {
  sources: "schema agreements",
  ingestion: "delivery and retries",
  storage: "access and retention",
  processing: "tests and lineage",
  serving: "freshness and cost",
};

export default defineScene({
  controls: [
    steps("at", "Trace a record upward", LAYERS),
    flag("cross", "Show cross-cutting concerns"),
    pick("fail", "Failing layer", ["none", ...LAYERS]),
  ],
  view: ({ n, on, s }) => {
    const at = n("at");
    const fail = LAYERS.indexOf(s("fail"));
    return {
      panels: [
        {
          kind: "table",
          title: "The stack, from consumers down to sources",
          head: on("cross")
            ? ["layer", "record", "state", "typical concern here"]
            : ["layer", "record", "state"],
          rows: [...LAYERS].reverse().map((layer) => {
            const i = LAYERS.indexOf(layer);
            const broken = i === fail;
            const affected = fail >= 0 && i > fail;
            const cells = [
              layer,
              i === at ? "● here" : i < at ? "passed" : "",
              broken ? "failing" : affected ? "affected" : "healthy",
            ];
            if (on("cross")) cells.push(CONCERNS[layer]!);
            return {
              cells,
              tone: broken
                ? ("bad" as const)
                : affected
                  ? ("d" as const)
                  : i === at
                    ? ("b" as const)
                    : undefined,
            };
          }),
        },
      ],
      stats: [
        ["Record is in", fail >= 0 && at > fail ? `stuck below ${LAYERS[fail]}` : LAYERS[at]!],
        ["Layers affected", fail < 0 ? 0 : LAYERS.length - fail],
      ],
      note:
        fail >= 0
          ? "A fault spreads upward: everything above the failing layer works with missing or stale data."
          : on("cross")
            ? "Quality, security, lineage and cost cut across every layer rather than living in one."
            : "Each layer consumes what the one below provides.",
    };
  },
});
