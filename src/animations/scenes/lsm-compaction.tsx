"use client";
import { defineScene, num, flag, pick } from "../kit";

const OPS: [string, string | null][] = [
  ["a", "1"],
  ["b", "1"],
  ["c", "1"],
  ["a", "2"],
  ["d", "1"],
  ["b", null],
  ["e", "1"],
  ["c", "2"],
  ["a", "3"],
  ["f", "1"],
  ["d", null],
  ["e", "2"],
];

export default defineScene({
  controls: [
    num("ops", "Operations applied", 0, 12, 8),
    flag("compact", "Run compaction"),
    pick("style", "Compaction style", ["leveled", "tiered"]),
  ],
  view: ({ n, on, s }) => {
    const done = OPS.slice(0, n("ops"));
    const flushed = Math.floor(done.length / 3);
    const files = Array.from({ length: flushed }, (_, i) => new Map(done.slice(i * 3, i * 3 + 3)));
    const mem = new Map(done.slice(flushed * 3));
    // leveled merges everything into one sorted run; tiered merges only the two oldest files
    const merge = (list: Map<string, string | null>[]) => new Map(list.flatMap((f) => [...f]));
    let shown = files.map((f, i) => ({ name: `file ${i + 1}`, data: f }));
    let rewritten = 0;
    if (on("compact") && files.length > 1) {
      const take = s("style") === "leveled" ? files.length : 2;
      const merged = merge(files.slice(0, take));
      if (s("style") === "leveled") for (const [k, v] of merged) if (v === null) merged.delete(k);
      rewritten = merged.size;
      shown = [{ name: "merged file", data: merged }, ...shown.slice(take)];
    }
    const render = (m: Map<string, string | null>) =>
      [...m]
        .sort()
        .map(([k, v]) => `${k}=${v ?? "deleted"}`)
        .join(", ") || "empty";
    const stored = shown.reduce((a, f) => a + f.data.size, 0) + mem.size;
    const live = [...merge([...files, mem])].filter(([, v]) => v !== null).length;
    return {
      panels: [
        {
          kind: "table",
          head: ["place (newest first)", "keys"],
          rows: [
            { cells: ["memtable (memory)", render(mem)], tone: "b" as const },
            ...[...shown].reverse().map((f) => ({
              cells: [f.name, render(f.data)],
              tone: f.name === "merged file" ? ("c" as const) : ("a" as const),
            })),
          ],
        },
      ],
      stats: [
        ["Files to check on a miss", shown.length],
        ["Entries stored / live keys", `${stored} / ${live}`],
        ["Entries rewritten", rewritten],
      ],
      note:
        on("compact") && files.length > 1
          ? s("style") === "leveled"
            ? "Merging all files removes old versions and delete markers, at the price of rewriting more."
            : "Merging only some files writes less now and leaves more files and old entries behind."
          : "Writes go to memory and the log, then become immutable sorted files; reads check newest first.",
    };
  },
});
