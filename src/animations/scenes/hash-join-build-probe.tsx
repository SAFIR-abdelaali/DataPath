"use client";
import { defineScene, num, flag } from "../kit";

export default defineScene({
  controls: [
    num("small", "Rows of the smaller input (thousands)", 10, 500, 100, 10),
    num("mem", "Memory for the hash table (thousand rows)", 50, 600, 200, 50),
    flag("swap", "Build on the larger input instead"),
  ],
  view: ({ n, on }) => {
    const small = n("small");
    const large = 2000;
    const build = on("swap") ? large : small;
    const probe = on("swap") ? small : large;
    const mem = n("mem");
    const batches = Math.ceil(build / mem);
    const spill = batches > 1 ? (build + probe) * (1 - 1 / batches) : 0;
    return {
      panels: [
        {
          kind: "flow",
          nodes: [
            { id: "b", label: "build input", sub: `${build}k rows`, x: 0, y: 0, tone: "a" },
            {
              id: "h",
              label: "hash table",
              sub: batches > 1 ? `${batches} batches` : "fits in memory",
              x: 1.2,
              y: 0.5,
              tone: batches > 1 ? "bad" : "c",
            },
            { id: "p", label: "probe input", sub: `${probe}k rows`, x: 0, y: 1, tone: "b" },
            { id: "o", label: "matches", x: 2.4, y: 0.5, tone: "c" },
            ...(batches > 1
              ? [
                  {
                    id: "d",
                    label: "disk",
                    sub: `${Math.round(spill)}k rows`,
                    x: 1.2,
                    y: 1.6,
                    tone: "bad" as const,
                  },
                ]
              : []),
          ],
          edges: [
            { from: "b", to: "h", label: "build" },
            { from: "p", to: "h", label: "probe" },
            { from: "h", to: "o" },
            ...(batches > 1 ? [{ from: "h", to: "d", dashed: true }] : []),
          ],
        },
        {
          kind: "bars",
          title: "Hash table size against memory (thousand rows)",
          max: Math.max(build, mem),
          items: [
            { label: "needed", value: build, tone: build > mem ? "bad" : "a" },
            { label: "available", value: mem, tone: "muted" },
          ],
        },
      ],
      stats: [
        ["Batches", batches],
        ["Rows written to disk", `${Math.round(spill)}k`],
        ["Rows read in total", `${Math.round(build + probe + spill)}k`],
      ],
      note:
        batches > 1
          ? on("swap")
            ? "Building on the large side forces most of both inputs through disk."
            : "The build side does not fit, so both inputs are split into batches and partly written to disk."
          : "The table fits in memory: each input is read once.",
    };
  },
});
