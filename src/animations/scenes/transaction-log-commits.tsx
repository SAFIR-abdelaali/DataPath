"use client";
import { defineScene, num, flag } from "../kit";

export default defineScene({
  controls: [
    num("commits", "Commits made", 0, 4, 3),
    num("read", "Version to read", 0, 4, 4),
    flag("fail", "A fifth writer crashes before committing"),
  ],
  view: ({ n, on }) => {
    const made = n("commits");
    const log = [
      { add: ["f1"], remove: [] as string[], what: "append" },
      { add: ["f2"], remove: [], what: "append" },
      { add: ["f3"], remove: ["f1"], what: "update rows in f1" },
      { add: ["f4"], remove: ["f2", "f3"], what: "compact" },
    ].slice(0, made);
    const version = Math.min(n("read"), made);
    const files = new Set<string>();
    for (const c of log.slice(0, version)) {
      c.remove.forEach((f) => files.delete(f));
      c.add.forEach((f) => files.add(f));
    }
    const stored = [...new Set(log.flatMap((c) => c.add)), ...(on("fail") ? ["f9 (orphan)"] : [])];
    return {
      panels: [
        {
          kind: "table",
          title: "Transaction log",
          head: ["version", "operation", "adds", "removes"],
          rows: log.length
            ? log.map((c, i) => ({
                cells: [i + 1, c.what, c.add.join(", "), c.remove.join(", ") || "—"],
                tone: i < version ? ("a" as const) : ("muted" as const),
              }))
            : [{ cells: [0, "empty table", "—", "—"] }],
        },
        {
          kind: "cells",
          title: "Files in storage",
          rows: [
            {
              label: "files",
              cells: (stored.length ? stored : ["none"]).map((f) => ({
                text: f,
                tone: files.has(f)
                  ? ("c" as const)
                  : f.includes("orphan")
                    ? ("bad" as const)
                    : ("muted" as const),
              })),
            },
          ],
        },
      ],
      stats: [
        ["Reading version", version],
        ["Files in that version", [...files].join(", ") || "none"],
        ["Files stored", stored.length],
      ],
      note: on("fail")
        ? "The crashed writer left a file no commit refers to: readers never see it, and cleanup removes it later."
        : version < made
          ? "Reading an earlier version uses its file set, which still exists because nothing was deleted."
          : "The log, not the folder listing, says which files make up the table.",
    };
  },
});
