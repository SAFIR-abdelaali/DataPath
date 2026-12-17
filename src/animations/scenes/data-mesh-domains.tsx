"use client";
import { defineScene, num, flag, pick, range } from "../kit";

const DOMAINS = ["sales", "shipping", "finance", "support", "product"];

export default defineScene({
  controls: [
    num("count", "Domains", 2, 5, 3),
    flag("own", "Domains own their data products"),
    pick("rule", "Governance rule", ["owner named", "personal data masked", "contract published"]),
  ],
  view: ({ n, on, s }) => {
    const count = n("count");
    const own = on("own");
    const rule = s("rule");
    const passes = (i: number) =>
      rule === "owner named" ? own || i === 0 : rule === "personal data masked" ? i !== 3 : own && i < 3;
    return {
      panels: [
        {
          kind: "flow",
          nodes: [
            ...range(count).map((i) => ({
              id: DOMAINS[i]!,
              label: DOMAINS[i]!,
              sub: own ? "builds its product" : "files requests",
              x: i,
              y: 0,
              tone: "a" as const,
            })),
            {
              id: "mid",
              label: own ? "self-serve platform" : "central data team",
              sub: own ? "tools and rules" : `${count * 4} requests queued`,
              x: (count - 1) / 2,
              y: 1,
              tone: own ? "c" : "bad",
            },
          ],
          edges: range(count).map((i) =>
            own ? { from: "mid", to: DOMAINS[i]! } : { from: DOMAINS[i]!, to: "mid" },
          ),
        },
        {
          kind: "table",
          title: `Automated check: ${rule}`,
          head: ["data product", "result"],
          rows: range(count).map((i) => ({
            cells: [`${DOMAINS[i]} data`, passes(i) ? "passes" : "fails"],
            tone: passes(i) ? ("good" as const) : ("bad" as const),
          })),
        },
      ],
      stats: [
        ["Waiting at a central team", own ? 0 : count * 4],
        ["Products passing the rule", `${range(count).filter(passes).length} of ${count}`],
        ["Possible team to team interfaces", (count * (count - 1)) / 2],
      ],
      note: own
        ? "Domains move without a queue, so shared rules must be checked automatically."
        : "One team serving every domain becomes the bottleneck as domains are added.",
    };
  },
});
