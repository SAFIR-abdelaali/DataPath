"use client";
import { defineScene, num, flag } from "../kit";

export default defineScene({
  controls: [
    num("every", "Commit interval (minutes)", 1, 30, 1),
    flag("compact", "Compact"),
    flag("vacuum", "Expire old versions and delete files"),
  ],
  view: ({ n, on }) => {
    const every = n("every");
    const [compact, vacuum] = [on("compact"), on("vacuum")];
    const gb = 20;
    const small = Math.round(((24 * 60) / every) * 10);
    const active = compact ? Math.ceil((gb * 1024) / 128) : small;
    const retired = compact && !vacuum ? small : 0;
    const planning = (active * 0.5) / 1000;
    return {
      panels: [
        {
          kind: "bars",
          title: "Files after one day (20 GB)",
          max: Math.max(small + active, 1),
          items: [
            {
              label: "in the current version",
              value: active,
              text: active.toLocaleString("en-US"),
              tone: active > 1000 ? "bad" : "c",
            },
            { label: "retired but kept", value: retired, text: retired.toLocaleString("en-US"), tone: "d" },
          ],
        },
      ],
      stats: [
        ["Average current file", `${((gb * 1024) / active).toFixed(1)} MB`],
        ["Planning work (0.5 ms a file)", `${planning.toFixed(1)} s`],
        ["Storage used", `${compact && !vacuum ? gb * 2 : gb} GB`],
        ["Can read yesterday's files", compact && vacuum ? "no" : "yes"],
      ],
      note: !compact
        ? vacuum
          ? "Nothing has been retired yet, so there is little to delete: compact first."
          : "Frequent commits pile up small files that every query must open."
        : vacuum
          ? "Queries are fast and storage is reclaimed, and the old versions can no longer be read."
          : "Compaction speeds reads but keeps the old files, so storage grows until expiry.",
    };
  },
});
