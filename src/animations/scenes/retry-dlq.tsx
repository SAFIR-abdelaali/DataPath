"use client";
import { defineScene, num, flag, pick, range } from "../kit";

export default defineScene({
  controls: [
    pick("fault", "Fault", ["temporary (3 s outage)", "bad record"]),
    num("max", "Maximum attempts", 1, 6, 4),
    flag("jitter", "Jitter"),
  ],
  view: ({ n, on, s }) => {
    const bad = s("fault") === "bad record";
    const max = n("max");
    const base = range(max).map((i) => (i === 0 ? 0 : 2 ** (i - 1)));
    // fixed jitter pattern so the schedule is repeatable
    const wait = base.map((w, i) =>
      on("jitter") ? Number((w * [1, 0.7, 1.2, 0.85, 1.1, 0.95][i]!).toFixed(2)) : w,
    );
    const times = wait.map((_, i) =>
      Number(
        wait
          .slice(0, i + 1)
          .reduce((a, b) => a + b, 0)
          .toFixed(2),
      ),
    );
    const success = bad ? -1 : times.findIndex((t) => t > 3);
    const used = success >= 0 ? success + 1 : max;
    return {
      panels: [
        {
          kind: "table",
          head: ["attempt", "waited (s)", "at time (s)", "outcome"],
          rows: range(used).map((i) => ({
            cells: [
              i + 1,
              wait[i]!,
              times[i]!,
              i === success ? "succeeds" : bad ? "invalid record" : "service down",
            ],
            tone: i === success ? ("good" as const) : ("bad" as const),
          })),
        },
        {
          kind: "flow",
          nodes: [
            { id: "p", label: "processor", x: 0, y: 0.5, tone: "a" },
            {
              id: "ok",
              label: "output",
              sub: success >= 0 ? "record stored" : "others continue",
              x: 1.5,
              y: 0,
              tone: "c",
            },
            {
              id: "dlq",
              label: "dead-letter queue",
              sub: success >= 0 ? "empty" : "1 record, alert",
              x: 1.5,
              y: 1,
              tone: success >= 0 ? "muted" : "bad",
            },
          ],
          edges: [
            { from: "p", to: "ok" },
            { from: "p", to: "dlq", dashed: success >= 0 },
          ],
        },
      ],
      stats: [
        ["Attempts used", used],
        ["Result", success >= 0 ? "delivered" : "dead-lettered"],
        ["Time spent", `${times[used - 1]} s`],
      ],
      note: bad
        ? "A malformed record fails every time; more attempts only add delay before it is set aside."
        : success >= 0
          ? "Growing waits outlast the brief outage, so a later attempt succeeds."
          : "The attempts ran out before the service recovered: allow more or replay from the queue later.",
    };
  },
});
