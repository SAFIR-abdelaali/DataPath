"use client";
import { defineScene, num, flag, pick, range } from "../kit";

const COLS = ["date", "city", "item", "total"];
const PICKS: Record<string, string[]> = {
  "total only": ["total"],
  "date and total": ["date", "total"],
  "all columns": COLS,
};

export default defineScene({
  controls: [
    flag("columnar", "Columnar layout", true),
    pick("q", "Columns queried", Object.keys(PICKS), "date and total"),
    num("groups", "Row groups matching the date filter", 1, 4, 2),
  ],
  view: ({ n, on, s }) => {
    const columnar = on("columnar");
    const cols = PICKS[s("q")]!;
    const match = n("groups");
    // 4 row groups, 4 columns, 25 MB per column chunk
    const read = (g: number, c: string) => (columnar ? cols.includes(c) && g < match : true);
    const bytes = range(4).reduce((a, g) => a + COLS.filter((c) => read(g, c)).length * 25, 0);
    return {
      panels: [
        {
          kind: "cells",
          title: columnar
            ? "Row groups, each holding one chunk per column"
            : "A row file: records one after another",
          rows: range(4).map((g) => ({
            label: columnar
              ? `row group ${g + 1} (month ${g + 1})`
              : `records ${g * 100 + 1}–${(g + 1) * 100}`,
            cells: COLS.map((c) => ({
              text: columnar ? c : cols.includes(c) ? c : `${c}*`,
              tone: read(g, c) ? ("b" as const) : ("muted" as const),
            })),
          })),
        },
      ],
      stats: [
        ["Read", `${bytes} MB of 400 MB`],
        ["Share skipped", `${100 - bytes / 4}%`],
        ["Row groups opened", columnar ? match : 4],
      ],
      note: columnar
        ? "Unneeded columns are never fetched, and row groups whose statistics cannot match the filter are skipped."
        : "A row file must be read through to find the wanted values (starred columns are read and thrown away).",
    };
  },
});
