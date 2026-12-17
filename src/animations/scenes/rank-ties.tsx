"use client";
import { defineScene, num, flag, pick, range } from "../kit";

const NAMES = ["Ana", "Ben", "Cal", "Dee", "Eve"];

export default defineScene({
  controls: [
    num("tied", "Rows tied at the top-second score", 1, 4, 2),
    pick("fn", "Function", ["ROW_NUMBER", "RANK", "DENSE_RANK"], "RANK"),
    flag("breaker", "Add a tie breaker on name"),
  ],
  view: ({ n, on, s }) => {
    const tied = n("tied");
    const scores = range(5).map((i) => (i === 0 ? 100 : i <= tied ? 90 : 90 - (i - tied) * 10));

    const rows = range(5).map((i) => {
      const rank = on("breaker") ? i + 1 : scores.findIndex((v) => v === scores[i]) + 1;
      const dense = on("breaker") ? i + 1 : new Set(scores.slice(0, i + 1)).size;
      return { number: i + 1, rank, dense };
    });
    const key = s("fn") === "ROW_NUMBER" ? "number" : s("fn") === "RANK" ? "rank" : "dense";
    return {
      panels: [
        {
          kind: "table",
          head: ["name", "score", "ROW_NUMBER", "RANK", "DENSE_RANK"],
          rows: rows.map((r, i) => ({
            cells: [NAMES[i]!, scores[i]!, r.number, r.rank, r.dense],
            tone: r[key] <= 2 ? ("b" as const) : undefined,
          })),
        },
      ],
      stats: [
        [`Rows with ${s("fn")} ≤ 2`, rows.filter((r) => r[key] <= 2).length],
        ["Highest number given", Math.max(...rows.map((r) => r[key]))],
        ["Tied rows", !on("breaker") && tied > 1 ? tied : "none"],
      ],
      note: on("breaker")
        ? "With a tie breaker no rows are peers, so all three functions agree."
        : s("fn") === "ROW_NUMBER" && tied > 1
          ? "ROW_NUMBER still gives different numbers to tied rows, and which one comes first is arbitrary."
          : s("fn") === "RANK"
            ? "RANK gives peers one number and then skips ahead."
            : s("fn") === "DENSE_RANK"
              ? "DENSE_RANK gives peers one number without leaving gaps."
              : "With no ties the three functions give the same numbers.",
    };
  },
});
