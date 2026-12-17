"use client";
import { defineScene, flag, pick, steps } from "../kit";

const STAGES = ["data", "training", "evaluation", "release", "monitoring"];

export default defineScene({
  controls: [
    steps("stage", "Stage", STAGES),
    pick(
      "auto",
      "Automation level",
      ["manual", "automated pipeline", "pipeline with gates"],
      "pipeline with gates",
    ),
    flag("fault", "Inject a data fault"),
  ],
  view: ({ n, on, s }) => {
    const at = n("stage");
    const level = s("auto");
    const fault = on("fault");
    // where the fault is stopped: gates check data before training; manual review may notice at evaluation
    const stop = level === "pipeline with gates" ? 0 : level === "manual" ? 2 : 4;
    const reached = Math.min(at, stop);
    return {
      panels: [
        {
          kind: "flow",
          nodes: STAGES.map((name, i) => ({
            id: name,
            label: name,
            sub:
              fault && i <= reached
                ? i === stop && at >= stop
                  ? "caught here"
                  : "faulty"
                : fault && at > stop && i > stop
                  ? "protected"
                  : i === at
                    ? "now"
                    : "",
            x: i,
            y: 0,
            tone: fault && i <= reached ? "bad" : i === at ? "b" : i < at ? "a" : "muted",
          })),
          edges: STAGES.slice(1).map((name, i) => ({ from: STAGES[i]!, to: name })),
        },
      ],
      stats: [
        ["Stage", STAGES[at]!],
        ["Users see the fault", fault && stop === 4 && at >= 3 ? "yes" : "no"],
        ["Retraining trigger", level === "manual" ? "someone decides" : "schedule or drift"],
      ],
      note: !fault
        ? at === 4
          ? "Monitoring feeds new data and failures back to the start of the loop."
          : "Each stage hands its output to the next, and the loop repeats."
        : level === "pipeline with gates"
          ? "A data check rejects the batch before training, and the old model keeps serving."
          : level === "manual"
            ? "A person may notice at evaluation, if the metric happens to reflect the fault."
            : "Automation without checks carries the fault to production faster; only monitoring finds it.",
    };
  },
});
