"use client";
import { defineScene, num, flag } from "../kit";

export default defineScene({
  controls: [
    num("slow", "Duration of transform B (minutes)", 2, 30, 10, 2),
    flag("fail", "Transform B fails once"),
    num("retries", "Retries", 0, 2, 0),
  ],
  view: ({ n, on }) => {
    const [b, fail, retries] = [n("slow"), on("fail"), n("retries")];
    const broken = fail && retries === 0;
    const bTime = fail && retries > 0 ? b * 2 : b;
    const tasks = [
      { id: "extract", d: 5, after: [] as string[] },
      { id: "transform A", d: 12, after: ["extract"] },
      { id: "transform B", d: bTime, after: ["extract"] },
      { id: "publish", d: 4, after: ["transform A", "transform B"] },
    ];
    const end: Record<string, number> = {};
    for (const t of tasks) end[t.id] = t.d + Math.max(0, ...t.after.map((a) => end[a]!));
    const critical =
      bTime >= 12 ? ["extract", "transform B", "publish"] : ["extract", "transform A", "publish"];
    const state = (id: string) =>
      broken && id === "transform B"
        ? "failed"
        : broken && id === "publish"
          ? "upstream failed"
          : fail && id === "transform B"
            ? "success on retry"
            : "success";
    return {
      panels: [
        {
          kind: "flow",
          nodes: tasks.map((t, i) => ({
            id: t.id,
            label: t.id,
            sub: `${t.d} min`,
            x: i === 0 ? 0 : i === 3 ? 2 : 1,
            y: i === 2 ? 1 : i === 1 ? 0 : 0.5,
            tone: state(t.id).includes("failed") ? "bad" : critical.includes(t.id) ? "b" : "a",
          })),
          edges: tasks.flatMap((t) => t.after.map((a) => ({ from: a, to: t.id }))),
        },
        {
          kind: "table",
          head: ["task", "start", "end", "state"],
          rows: tasks.map((t) => ({
            cells: [
              t.id,
              state(t.id) === "upstream failed" ? "—" : end[t.id]! - t.d,
              state(t.id) === "upstream failed" ? "—" : end[t.id]!,
              state(t.id),
            ],
            tone: state(t.id).includes("failed") ? ("bad" as const) : undefined,
          })),
        },
      ],
      stats: [
        ["Finishes at", broken ? "does not finish" : `minute ${end.publish}`],
        ["Critical path", critical.join(" → ")],
      ],
      note: broken
        ? "Without a retry the failure blocks everything that depends on it, while the other branch still completes."
        : fail
          ? "The retry succeeds, at the cost of running the task twice on the clock."
          : "Branches run in parallel; only shortening the longest chain brings the end forward.",
    };
  },
});
