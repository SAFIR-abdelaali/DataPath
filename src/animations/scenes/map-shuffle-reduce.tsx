"use client";
import { defineScene, num, flag, range } from "../kit";

const TEXT = "data flows data grows team ships data team flows data".split(" ");

export default defineScene({
  controls: [
    num("maps", "Map tasks", 2, 5, 3),
    flag("combine", "Combiner"),
    flag("fail", "The worker running map task 1 fails"),
  ],
  view: ({ n, on }) => {
    const m = n("maps");
    const parts = range(m).map((i) => TEXT.filter((_, k) => k % m === i));
    const emitted = parts.map((p) =>
      on("combine")
        ? [...new Set(p)].map((w) => [w, p.filter((x) => x === w).length] as const)
        : p.map((w) => [w, 1] as const),
    );
    const words = [...new Set(TEXT)];
    const moved = emitted.reduce((a, e) => a + e.length, 0);
    return {
      panels: [
        {
          kind: "table",
          title: "Map output",
          head: ["task", "input words", "pairs sent to reducers"],
          rows: parts.map((p, i) => ({
            cells: [
              i === 0 && on("fail") ? "map 1 (run again)" : `map ${i + 1}`,
              p.join(" "),
              emitted[i]!.map(([w, c]) => `${w}:${c}`).join(" "),
            ],
            tone: i === 0 && on("fail") ? ("d" as const) : undefined,
          })),
        },
        {
          kind: "table",
          title: "Reduce: all pairs of a word meet",
          head: ["word", "values received", "total"],
          rows: words.map((w) => {
            const v = emitted.flatMap((e) => e.filter(([x]) => x === w).map(([, c]) => c));
            return { cells: [w, v.join(" + "), v.reduce((a, b) => a + b, 0)], tone: "c" as const };
          }),
        },
      ],
      stats: [
        ["Pairs shuffled", moved],
        ["Words in total", TEXT.length],
        ["Tasks run", m + words.length + (on("fail") ? 1 : 0)],
      ],
      note: on("fail")
        ? "The failed task's output is lost with its machine, so it runs again; the totals are unchanged."
        : on("combine")
          ? "Adding counts on each machine first sends fewer pairs across the network."
          : "Every occurrence travels to the reducer of its word.",
    };
  },
});
