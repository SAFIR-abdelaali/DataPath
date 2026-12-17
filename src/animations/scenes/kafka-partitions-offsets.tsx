"use client";
import { defineScene, num, flag, range } from "../kit";

const KEYS = ["ann", "bob", "cho", "dev", "eli", "fay", "gus", "hal", "ivy", "jon", "kim", "lou"];
const hash = (s: string) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);

export default defineScene({
  controls: [
    num("parts", "Partitions", 1, 6, 3),
    num("cons", "Consumers in the group", 1, 6, 2),
    flag("stop", "Consumer 1 stops"),
  ],
  view: ({ n, on }) => {
    const parts = n("parts");
    const members = range(n("cons")).filter((c) => !(on("stop") && c === 0));
    const records = range(parts).map((p) => KEYS.filter((k) => hash(k) % parts === p));
    const owner = (p: number) => (members.length ? members[p % members.length]! : -1);
    const idle = members.filter((c) => !range(parts).some((p) => owner(p) === c)).length;
    return {
      panels: [
        {
          kind: "table",
          head: ["partition", "records by key, in offset order", "next offset to read", "owner"],
          rows: range(parts).map((p) => ({
            cells: [
              p,
              records[p]!.map((k, i) => `${i}:${k}`).join("  ") || "empty",
              Math.ceil(records[p]!.length / 2),
              owner(p) < 0 ? "nobody" : `consumer ${owner(p) + 1}`,
            ],
            tone: owner(p) < 0 ? ("bad" as const) : (["a", "b", "c", "d", "e", "plain"] as const)[owner(p)],
          })),
        },
      ],
      stats: [
        ["Active consumers", members.length - idle],
        ["Idle consumers", idle],
        ["Largest partition", Math.max(...records.map((r) => r.length))],
      ],
      note: !members.length
        ? "No consumer is left, so lag grows until one returns."
        : on("stop")
          ? "The remaining members take over the partitions and resume from the committed offsets."
          : idle
            ? "A partition goes to one member, so extra consumers have nothing to do."
            : "Equal keys land in one partition, where their order is kept.",
    };
  },
});
