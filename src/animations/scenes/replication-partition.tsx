"use client";
import { defineScene, num, flag, range } from "../kit";

const NODES = 4;

export default defineScene({
  controls: [
    num("parts", "Partitions", 2, 6, 4),
    num("rf", "Replication factor", 1, 3, 2),
    flag("fail", "Node 1 fails"),
    flag("lag", "A follower lags"),
  ],
  view: ({ n, on }) => {
    const [parts, rf, fail, lag] = [n("parts"), n("rf"), on("fail"), on("lag")];
    // partition p is stored on rf consecutive nodes; the first living one leads
    const homes = range(parts).map((p) => range(rf).map((r) => (p + r) % NODES));
    const leader = homes.map((h) => h.find((node) => !(fail && node === 0)));
    const lost = leader.filter((l) => l === undefined).length;
    return {
      panels: [
        {
          kind: "cells",
          title: "Which node holds which partition (L = leader, f = follower)",
          rows: range(NODES).map((node) => ({
            label: `node ${node + 1}${fail && node === 0 ? " (down)" : ""}`,
            cells: range(parts).map((p) => {
              if (!homes[p]!.includes(node)) return { text: "·", tone: "muted" as const };
              if (fail && node === 0) return { text: "✕", tone: "bad" as const };
              const lead = leader[p] === node;
              return {
                text: lead ? `P${p + 1} L` : `P${p + 1} ${lag ? "f old" : "f"}`,
                tone: lead ? ("b" as const) : lag ? ("d" as const) : ("a" as const),
              };
            }),
          })),
        },
      ],
      stats: [
        ["Partitions unavailable", lost],
        ["Copies stored", parts * rf],
        ["Stale reads possible", lag && rf > 1 ? "yes, from followers" : "no"],
      ],
      note: fail
        ? lost
          ? "With only one copy, the partitions on the failed node are unavailable."
          : "Followers take over leadership, so every partition stays available."
        : lag && rf > 1
          ? "A read from a lagging follower returns the old value."
          : "Partitioning spreads the data; replication gives each part more than one home.",
    };
  },
});
