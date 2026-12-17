"use client";
import { defineScene, flag } from "../kit";

export default defineScene({
  controls: [
    flag("edit", "Configuration: add a bucket and drop the queue"),
    flag("manual", "Someone changes retention by hand"),
    flag("apply", "Apply the plan"),
  ],
  view: ({ on }) => {
    const [edit, manual, apply] = [on("edit"), on("manual"), on("apply")];
    const desired: Record<string, string> = {
      "bucket raw": "30 days",
      ...(edit ? { "bucket curated": "90 days" } : { "queue jobs": "on" }),
    };
    const actualBefore: Record<string, string> = {
      "bucket raw": manual ? "7 days" : "30 days",
      "queue jobs": "on",
    };
    const actual = apply ? desired : actualBefore;
    const names = [...new Set([...Object.keys(desired), ...Object.keys(actual)])];
    const action = (r: string) =>
      !(r in actual)
        ? "create"
        : !(r in desired)
          ? "destroy"
          : actual[r] !== desired[r]
            ? "update"
            : "no change";
    const rows = names.map((r) => ({ r, a: action(r) }));
    return {
      panels: [
        {
          kind: "table",
          head: ["resource", "desired (code)", "actual", "planned action"],
          rows: rows.map(({ r, a }) => ({
            cells: [r, desired[r] ?? "absent", actual[r] ?? "absent", a],
            tone:
              a === "destroy"
                ? ("bad" as const)
                : a === "create"
                  ? ("good" as const)
                  : a === "update"
                    ? ("d" as const)
                    : undefined,
          })),
        },
      ],
      stats: [
        ["To create", rows.filter((x) => x.a === "create").length],
        ["To update", rows.filter((x) => x.a === "update").length],
        ["To destroy", rows.filter((x) => x.a === "destroy").length],
        ["Drift", !apply && manual ? "retention differs from code" : "none"],
      ],
      note: apply
        ? "Reality now matches the code, including undoing any manual change."
        : edit
          ? "Read the plan: a destroy is listed, and applying will remove that resource."
          : manual
            ? "The plan reveals drift and would put the coded value back."
            : "Code and reality agree, so there is nothing to do.",
    };
  },
});
