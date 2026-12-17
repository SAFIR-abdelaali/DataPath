"use client";
import { defineScene, pick } from "../kit";

const VALUES = ["5", "7", "NULL"];
const show = (v: boolean | null) => (v === null ? "unknown" : v ? "true" : "false");

export default defineScene({
  controls: [
    pick("l", "Left value", VALUES),
    pick("op", "Operator", ["=", "<>", "<", "IS"]),
    pick("r", "Right value", VALUES, "NULL"),
  ],
  view: ({ s }) => {
    const [l, op, r] = [s("l"), s("op"), s("r")];
    const unknown = l === "NULL" || r === "NULL";
    const result: boolean | null =
      op === "IS"
        ? l === r
        : unknown
          ? null
          : op === "="
            ? l === r
            : op === "<>"
              ? l !== r
              : Number(l) < Number(r);
    const and = (a: boolean | null, b: boolean | null) =>
      a === false || b === false ? false : a === null || b === null ? null : true;
    const or = (a: boolean | null, b: boolean | null) =>
      a === true || b === true ? true : a === null || b === null ? null : false;
    const expression = op === "IS" ? `${l} IS NOT DISTINCT FROM ${r}` : `${l} ${op} ${r}`;
    return {
      panels: [
        {
          kind: "table",
          head: ["expression", "result", "row kept by WHERE"],
          rows: [
            {
              cells: [expression, show(result), result === true ? "yes" : "no"],
              tone:
                result === true ? ("good" as const) : result === null ? ("d" as const) : ("muted" as const),
            },
          ],
        },
        {
          kind: "table",
          title: "Combining this result",
          head: ["combined with", "AND", "OR"],
          rows: [true, false, null].map((b) => ({
            cells: [show(b), show(and(result, b)), show(or(result, b))],
          })),
        },
      ],
      stats: [
        ["Result", show(result)],
        ["NOT result", show(result === null ? null : !result)],
      ],
      note:
        result === null
          ? "Comparing with null gives unknown; its negation is also unknown, and a filter treats it like false."
          : op === "IS"
            ? "This form treats two nulls as the same and never returns unknown."
            : "With both values known, ordinary two-valued logic applies.",
    };
  },
});
