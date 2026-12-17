"use client";
import { defineScene, num, flag, pick } from "../kit";

export default defineScene({
  controls: [
    num("rows", "Rows updated (thousands)", 1, 100, 10, 1),
    pick("mode", "Strategy", ["copy-on-write", "merge-on-read"]),
    flag("compact", "Compact"),
  ],
  view: ({ n, on, s }) => {
    const k = n("rows");
    const cow = s("mode") === "copy-on-write";
    const done = on("compact");
    // 100 files of 100 MB with 100k rows each; updates are scattered
    const files = Math.min(100, Math.round(100 * (1 - Math.exp(-k / 20))) || 1);
    const rewrite = files * 100;
    // a thousand changed rows of 1 kB each are about 1 MB
    const delta = k;
    const written = cow ? rewrite : delta + (done ? rewrite : 0);
    const readExtra = cow || done ? 0 : delta;
    return {
      panels: [
        {
          kind: "bars",
          title: "Data written for this update (MB)",
          max: 11000,
          items: [
            {
              label: "written",
              value: written,
              text: `${Math.round(written)} MB`,
              tone: written > 1000 ? "b" : "c",
            },
          ],
        },
        {
          kind: "bars",
          title: "Data read by one full query (MB)",
          max: 11000,
          items: [
            { label: "base files", value: 10000, text: "10000 MB", tone: "a" },
            { label: "extra change files", value: readExtra, text: `${Math.round(readExtra)} MB`, tone: "d" },
          ],
        },
      ],
      stats: [
        ["Files containing changed rows", files],
        ["Write amplification", `${Math.round(written / delta)}×`],
        ["Reads must merge changes", cow || done ? "no" : "yes"],
      ],
      note: cow
        ? "Every file holding a changed row is rewritten at once, so reads stay simple."
        : done
          ? "Compaction folds the changes into new base files, paying the rewrite once, later."
          : "Only the changes are written now; each read combines them with the base files.",
    };
  },
});
