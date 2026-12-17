"use client";
import { defineScene, flag, pick, range } from "../kit";

export default defineScene({
  controls: [
    pick("order", "Consumer", ["commit, then write", "write, then commit"]),
    flag("idem", "Idempotent sink (upsert by id)"),
    flag("crash", "Crash between the two steps", true),
  ],
  view: ({ on, s }) => {
    const commitFirst = s("order").startsWith("commit");
    const [idem, crash] = [on("idem"), on("crash")];
    // records 1 to 5; the crash happens while handling 4 and 5
    const times = range(5).map((i) => {
      const hit = crash && i >= 3;
      if (!hit) return 1;
      if (commitFirst) return 0;
      return idem ? 1 : 2;
    });
    const lost = times.filter((t) => t === 0).length;
    const extra = times.filter((t) => t > 1).length;
    return {
      panels: [
        {
          kind: "table",
          head: ["record", "times in the destination", "outcome"],
          rows: times.map((t, i) => ({
            cells: [
              i + 1,
              t,
              t === 0 ? "lost" : t > 1 ? "duplicated" : crash && i >= 3 ? "replayed, stored once" : "correct",
            ],
            tone: t === 1 ? ("good" as const) : ("bad" as const),
          })),
        },
      ],
      stats: [
        ["Lost", lost],
        ["Duplicated", extra],
        ["Behaviour", commitFirst ? "at most once" : idem ? "effectively once" : "at least once"],
      ],
      note: !crash
        ? "Without a failure every arrangement looks correct, which is why guarantees must be tested by breaking things."
        : commitFirst
          ? "The position had already moved on, so unwritten records are never read again."
          : idem
            ? "The records are read again and the keyed write absorbs the repeat."
            : "The records are read again and written a second time.",
    };
  },
});
