"use client";
import { defineScene, num, pick, steps } from "../kit";

const STAGES = ["generate", "ingest", "transform", "serve"];

export default defineScene({
  controls: [
    steps("at", "Send an event", STAGES),
    pick("fail", "Failing stage", ["none", ...STAGES]),
    num("every", "Schedule interval (minutes)", 5, 120, 60, 5),
  ],
  view: ({ n, s }) => {
    const at = n("at");
    const fail = STAGES.indexOf(s("fail"));
    const lost = fail >= 0 && at >= fail;
    const delay = [0, 1, n("every") / 2 + 4, n("every") / 2 + 6];
    return {
      panels: [
        {
          kind: "flow",
          nodes: STAGES.map((name, i) => ({
            id: name,
            label: name,
            sub: i === fail ? "failing" : i <= at && !(fail >= 0 && i > fail) ? `+${delay[i]} min` : "",
            x: i,
            y: 0,
            tone:
              i === fail
                ? "bad"
                : fail >= 0 && i > fail && at >= fail
                  ? "muted"
                  : i === at
                    ? "b"
                    : i < at
                      ? "a"
                      : "plain",
          })),
          edges: STAGES.slice(1).map((name, i) => ({
            from: STAGES[i]!,
            to: name,
            dashed: fail >= 0 && i >= fail,
          })),
        },
      ],
      stats: [
        ["Reached", lost ? STAGES[fail]! : STAGES[at]!],
        ["Average age at the report", lost ? "never arrives" : `${delay[3]} min`],
        ["Report shows", lost ? "incomplete figures" : at === 3 ? "the event" : "older data"],
      ],
      note: lost
        ? "The record stops at the failing stage; the report still renders and silently misses it."
        : at === 3
          ? "The event is visible, later than it happened by the sum of the waits."
          : "Each stage adds delay, and a longer schedule interval dominates it.",
    };
  },
});
