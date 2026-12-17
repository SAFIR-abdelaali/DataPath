"use client";
import { defineScene, flag, pick } from "../kit";

export default defineScene({
  controls: [
    pick("key", "Partition key", ["none", "date", "customer"]),
    flag("cluster", "Cluster by customer within files"),
    flag("compact", "Compact small files"),
  ],
  view: ({ on, s }) => {
    const key = s("key");
    const [cluster, compact] = [on("cluster"), on("compact")];
    // 30 days of data; the query asks for one day and one customer
    const files = compact ? 300 : 9000;
    const partitions = key === "date" ? 30 : key === "customer" ? 5000 : 1;
    const effective = key === "customer" ? Math.max(files, partitions) : files;
    let read = effective;
    if (key === "date") read = effective / 30;
    if (key === "customer") read = effective / 5000;
    if (cluster && key !== "customer") read = read / (compact ? 5 : 3);
    read = Math.max(1, Math.round(read));
    return {
      panels: [
        {
          kind: "bars",
          title: "Files read for one day and one customer",
          max: effective,
          items: [
            {
              label: "files in the table",
              value: effective,
              text: effective.toLocaleString("en-US"),
              tone: "muted",
            },
            {
              label: "files read",
              value: read,
              text: read.toLocaleString("en-US"),
              tone: read < effective / 50 ? "good" : "b",
            },
          ],
        },
      ],
      stats: [
        ["Partitions", partitions.toLocaleString("en-US")],
        ["Average file size", `${key === "customer" ? 0.6 : compact ? 100 : 3.3} MB`],
        ["Share of files read", `${((read / effective) * 100).toFixed(1)}%`],
      ],
      note:
        key === "customer"
          ? "Partitioning by a high-cardinality column prunes well for one customer but creates tiny files and thousands of partitions."
          : key === "date"
            ? cluster
              ? "Date partitions prune the days and clustering narrows the files within the day."
              : "Only the requested day's partition is read."
            : cluster
              ? "Without partitions, clustering alone still skips files outside the customer's range."
              : "With no layout, every file is a candidate.",
    };
  },
});
