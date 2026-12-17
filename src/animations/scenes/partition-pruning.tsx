"use client";
import { defineScene, num, flag, pick, range } from "../kit";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export default defineScene({
  controls: [
    pick("col", "Filter column", ["order date", "customer"]),
    num("span", "Months in the date range", 1, 12, 2),
    flag("fn", "Wrap the column in a function"),
  ],
  view: ({ n, on, s }) => {
    const byDate = s("col") === "order date";
    const span = n("span");
    const prunes = byDate && !on("fn");
    const scanned = range(12).filter((m) => !prunes || m >= 12 - span);
    return {
      panels: [
        {
          kind: "cells",
          title: "A table partitioned by month (3 million rows each)",
          rows: [
            {
              label: "partition",
              cells: MONTHS.map((m, i) => ({
                text: m,
                tone: scanned.includes(i) ? ("b" as const) : ("muted" as const),
              })),
            },
            {
              label: "read",
              cells: range(12).map((i) => ({
                text: scanned.includes(i) ? "yes" : "skip",
                tone: scanned.includes(i) ? ("b" as const) : ("muted" as const),
              })),
            },
          ],
        },
      ],
      stats: [
        ["Partitions scanned", `${scanned.length} of 12`],
        ["Rows read", `${scanned.length * 3} million`],
        [
          "Filter used",
          byDate
            ? on("fn")
              ? "function(order date) = …"
              : `order date in last ${span} months`
            : `customer = 42 (${on("fn") ? "function" : "plain"})`,
        ],
      ],
      note: prunes
        ? "The condition compares the partition key directly, so other months are skipped."
        : byDate
          ? "The planner cannot relate the function's result to partition bounds, so it reads everything."
          : "The filter says nothing about the date, so no partition can be excluded.",
    };
  },
});
