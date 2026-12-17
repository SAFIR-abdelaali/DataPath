"use client";
import { defineScene, num, pick, round } from "../kit";

export default defineScene({
  controls: [
    pick("fresh", "Freshness needed", ["next morning", "15 minutes", "seconds"]),
    num("events", "Events per day (millions)", 1, 1000, 50, 1),
    pick("who", "Consumers", ["analysts", "an application"]),
  ],
  view: ({ n, s }) => {
    const [fresh, millions, who] = [s("fresh"), n("events"), s("who")];
    const peak = (millions * 1e6 * 4) / 86400;
    const ingest =
      fresh === "seconds"
        ? "event log, stream"
        : fresh === "15 minutes"
          ? "change capture, micro-batches"
          : "nightly extraction";
    const process =
      fresh === "seconds"
        ? "stream processor with state"
        : fresh === "15 minutes"
          ? "frequent incremental models"
          : "batch transformations";
    const serve =
      who === "an application" ? "key-value store behind an interface" : "warehouse tables and dashboards";
    const store = millions > 200 ? "partitioned open tables plus a warehouse" : "warehouse with a raw copy";
    return {
      panels: [
        {
          kind: "table",
          head: ["stage", "choice", "driven by"],
          rows: [
            { cells: ["ingestion", ingest, "freshness"], tone: "b" as const },
            { cells: ["storage", store, "volume"], tone: "d" as const },
            { cells: ["processing", process, "freshness"], tone: "b" as const },
            { cells: ["serving", serve, "consumers"], tone: "c" as const },
          ],
        },
      ],
      stats: [
        ["Peak events per second", Math.round(peak).toLocaleString("en-US")],
        ["Volume per day at 1 kB", `${round(millions, 0)} GB`],
        [
          "Relative cost",
          fresh === "seconds" ? "high, always on" : fresh === "15 minutes" ? "medium" : "low",
        ],
      ],
      note: "Change one requirement and see which stages follow it: every choice should trace back to a reason.",
    };
  },
});
