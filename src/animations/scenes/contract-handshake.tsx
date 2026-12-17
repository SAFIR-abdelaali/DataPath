"use client";
import { defineScene, flag, pick } from "../kit";

export default defineScene({
  controls: [
    pick("batch", "Batch sent", ["conforming", "breaking change", "one bad record"]),
    pick("policy", "On violation", ["block", "warn", "quarantine"]),
    flag("v2", "Publish version 2 and migrate consumers"),
  ],
  view: ({ on, s }) => {
    const batch = s("batch");
    const policy = s("policy");
    const accepted = batch === "conforming" || (batch === "breaking change" && on("v2"));
    const delivered = accepted
      ? 100
      : policy === "warn"
        ? 100
        : policy === "block"
          ? 0
          : batch === "one bad record"
            ? 99
            : 0;
    const bad = accepted ? 0 : policy === "warn" ? (batch === "breaking change" ? 100 : 1) : 0;
    return {
      panels: [
        {
          kind: "flow",
          nodes: [
            { id: "p", label: "producer", sub: batch, x: 0, y: 0, tone: accepted ? "a" : "bad" },
            {
              id: "c",
              label: "contract check",
              sub: accepted ? "passes" : "fails",
              x: 1,
              y: 0,
              tone: accepted ? "good" : "bad",
            },
            {
              id: "u",
              label: "consumers",
              sub: `${delivered} records`,
              x: 2,
              y: 0,
              tone: bad ? "bad" : delivered ? "c" : "muted",
            },
            ...(!accepted && policy === "quarantine"
              ? [
                  {
                    id: "q",
                    label: "quarantine",
                    sub: `${100 - delivered} held`,
                    x: 1,
                    y: 1,
                    tone: "d" as const,
                  },
                ]
              : []),
          ],
          edges: [
            { from: "p", to: "c" },
            { from: "c", to: "u", dashed: delivered === 0 },
            ...(!accepted && policy === "quarantine" ? [{ from: "c", to: "q" }] : []),
          ],
        },
      ],
      stats: [
        ["Records delivered", delivered],
        ["Bad records delivered", bad],
        ["Who acts", accepted ? "nobody" : "the producer is told"],
      ],
      note: accepted
        ? batch === "conforming"
          ? "The batch matches the agreement and flows through."
          : "Under the new version the changed shape is the agreed one, while version 1 is retired on a set date."
        : policy === "block"
          ? "Nothing moves until it is fixed: safe, and late."
          : policy === "warn"
            ? "Data keep flowing with the fault in them, so someone must act on the warning."
            : "Good records continue and failing ones wait for review.",
    };
  },
});
