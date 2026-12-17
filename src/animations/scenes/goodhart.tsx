"use client";
import { defineScene, num, flag, curve, round } from "../kit";

export default defineScene({
  controls: [
    num("effort", "Effort spent on the proxy", 0, 100, 30, 5),
    num("link", "How closely proxy and goal are linked", 0.1, 1, 0.6, 0.1, (v) => v.toFixed(1)),
    flag("counter", "Add a counter-metric"),
  ],
  view: ({ n, on }) => {
    const [effort, link] = [n("effort"), n("link")];
    const proxy = (e: number) => 20 + 0.8 * e;
    // early effort helps both; beyond a point that depends on the link, gaming erodes the goal
    const turn = 100 * link;
    const goal = (e: number) =>
      20 + 0.6 * link * Math.min(e, turn) - 0.8 * (1 - link) * Math.max(0, e - turn);
    const harm = (e: number) => 5 + 60 * (1 - link) * Math.max(0, (e - turn) / 100);
    return {
      panels: [
        {
          kind: "lines",
          x: "effort on the proxy",
          y: "value",
          yMin: 0,
          yMax: 110,
          marker: { x: effort, label: "now" },
          series: [
            { name: "proxy metric", pts: curve(proxy, 0, 100, 20), tone: "a" },
            { name: "true value", pts: curve(goal, 0, 100, 20), tone: "c" },
            ...(on("counter")
              ? [
                  {
                    name: "complaints (counter-metric)",
                    pts: curve(harm, 0, 100, 20),
                    tone: "bad" as const,
                    dashed: true,
                  },
                ]
              : []),
          ],
        },
      ],
      stats: [
        ["Proxy", round(proxy(effort))],
        ["True value", round(goal(effort))],
        ["Counter-metric", on("counter") ? round(harm(effort)) : "not measured"],
      ],
      note:
        effort > turn
          ? on("counter")
            ? "The proxy still climbs, and the counter-metric rising is the warning that value is being traded away."
            : "The proxy still climbs while the thing it stood for declines, and nothing on the dashboard says so."
          : "So far effort on the proxy also improves the real goal.",
    };
  },
});
