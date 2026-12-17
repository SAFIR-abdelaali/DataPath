"use client";
import { defineScene, num, flag, pick, range } from "../kit";

const COLS = ["id", "date", "city", "item", "qty", "total"];

export default defineScene({
  controls: [
    pick("layout", "Layout", ["row store", "column store"]),
    num("cols", "Columns requested", 1, 6, 2),
    flag("one", "Fetch one whole record instead"),
  ],
  view: ({ n, on, s }) => {
    const row = s("layout") === "row store";
    const [k, one] = [n("cols"), on("one")];
    const wanted = (r: number, c: number) => (one ? r === 2 : c < k);
    // blocks are rows in a row store and columns in a column store
    const blocks = row
      ? range(4).map((r) => ({ label: `block: row ${r + 1}`, cells: range(6).map((c) => [r, c] as const) }))
      : range(6).map((c) => ({ label: `block: ${COLS[c]}`, cells: range(4).map((r) => [r, c] as const) }));
    const touched = blocks.filter((b) => b.cells.some(([r, c]) => wanted(r, c)));
    const read = touched.reduce((a, b) => a + b.cells.length, 0);
    const needed = one ? 6 : 4 * k;
    return {
      panels: [
        {
          kind: "cells",
          title: "Storage blocks on disk",
          rows: blocks.map((b) => ({
            label: b.label,
            cells: b.cells.map(([r, c]) => {
              const used = wanted(r, c);
              const inBlock = touched.includes(b);
              return {
                text: `${COLS[c]}${r + 1}`,
                tone: used ? ("b" as const) : inBlock ? ("d" as const) : ("muted" as const),
              };
            }),
          })),
        },
      ],
      stats: [
        ["Blocks read", `${touched.length} of ${blocks.length}`],
        ["Values read", read],
        ["Values needed", needed],
      ],
      note: one
        ? row
          ? "A whole record sits in one block, so one read fetches it."
          : "A record is scattered across every column block, so it takes several reads to gather."
        : row
          ? "A row store reads every value of each row to obtain a few columns."
          : "A column store reads only the blocks of the requested columns.",
    };
  },
});
