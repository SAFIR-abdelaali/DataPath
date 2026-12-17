"use client";
import { defineScene, num, flag, pick } from "../kit";

export default defineScene({
  controls: [
    pick("how", "Write method", ["append", "overwrite partition", "merge on key"]),
    num("fail", "Rows written before the failure", 0, 100, 60, 10),
    flag("rerun", "Rerun the job", true),
  ],
  view: ({ n, on, s }) => {
    const [how, written, rerun] = [s("how"), n("fail"), on("rerun")];
    const append = how === "append";
    const rows = !rerun ? written : append ? written + 100 : 100;
    const duplicates = rerun && append ? written : 0;
    return {
      panels: [
        {
          kind: "bars",
          title: "Rows in the target (the batch has 100)",
          max: 200,
          items: [
            { label: "after the failure", value: written, tone: "d" },
            {
              label: "after the rerun",
              value: rerun ? rows : 0,
              text: rerun ? String(rows) : "not run",
              tone: duplicates ? "bad" : "a",
            },
            { label: "correct", value: 100, tone: "c" },
          ],
        },
        {
          kind: "table",
          head: ["method", "what a rerun does"],
          rows: [
            { cells: ["append", "adds the whole batch again"], tone: append ? ("b" as const) : undefined },
            {
              cells: ["overwrite partition", "replaces whatever the slice holds"],
              tone: how === "overwrite partition" ? ("b" as const) : undefined,
            },
            {
              cells: ["merge on key", "updates existing keys and inserts the rest"],
              tone: how === "merge on key" ? ("b" as const) : undefined,
            },
          ],
        },
      ],
      stats: [
        ["Rows now", rows],
        ["Duplicates", duplicates],
        ["Correct", rows === 100 && !duplicates ? "yes" : "no"],
      ],
      note: !rerun
        ? "The job died part way, leaving a partial result unless publication is atomic."
        : duplicates
          ? "The rows written before the failure are now stored twice."
          : append
            ? "Nothing had been written, so this rerun happens to be safe. It will not always be."
            : "The rerun converges to the correct table however far the first attempt got.",
    };
  },
});
