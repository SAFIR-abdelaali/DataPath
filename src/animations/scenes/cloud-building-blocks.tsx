"use client";
import { defineScene, num, flag, pick, round } from "../kit";

const COMPUTE: Record<string, { start: number; speed: number; price: number; idle: boolean }> = {
  "virtual machine": { start: 60, speed: 1, price: 1, idle: true },
  "container job": { start: 20, speed: 1, price: 1.1, idle: false },
  "serverless function": { start: 1, speed: 0.5, price: 1.6, idle: false },
};

export default defineScene({
  controls: [
    pick("compute", "Compute", Object.keys(COMPUTE), "container job"),
    flag("perm", "Role allows reading the bucket", true),
    flag("far", "Compute is in another region"),
    num("gb", "Data size (GB)", 1, 500, 50, 1),
  ],
  view: ({ n, on, s }) => {
    const c = COMPUTE[s("compute")]!;
    const [allowed, far, gb] = [on("perm"), on("far"), n("gb")];
    const seconds = c.start + (gb / (0.5 * c.speed)) * (far ? 3 : 1);
    const tooLong = s("compute") === "serverless function" && seconds > 900;
    const cost = (seconds / 3600) * c.price * 2 + (far ? gb * 0.02 : 0);
    return {
      panels: [
        {
          kind: "flow",
          nodes: [
            { id: "b", label: "bucket", sub: `${gb} GB`, x: 0, y: 0, tone: "c" },
            {
              id: "r",
              label: "role",
              sub: allowed ? "read allowed" : "access denied",
              x: 1,
              y: 1,
              tone: allowed ? "good" : "bad",
            },
            {
              id: "n",
              label: "network",
              sub: far ? "between regions" : "same region",
              x: 1,
              y: 0,
              tone: far ? "d" : "a",
            },
            { id: "j", label: s("compute"), x: 2, y: 0, tone: !allowed || tooLong ? "bad" : "b" },
          ],
          edges: [
            { from: "b", to: "n", dashed: !allowed },
            { from: "n", to: "j", dashed: !allowed },
            { from: "r", to: "j" },
          ],
        },
      ],
      stats: [
        ["Outcome", !allowed ? "fails: access denied" : tooLong ? "exceeds the time limit" : "succeeds"],
        ["Run time (illustrative)", allowed ? `${Math.round(seconds)} s` : "—"],
        ["Cost (illustrative units)", allowed ? round(cost, 2) : 0],
        ["Billed while idle", c.idle ? "yes" : "no"],
      ],
      note: !allowed
        ? "Nothing else matters until the job's identity is permitted to read the data."
        : tooLong
          ? "Short-lived serverless execution suits small tasks; this volume needs a longer running option."
          : far
            ? "Reading across regions is slower and adds transfer charges: place compute near data."
            : "Permission, compute, storage and network all line up.",
    };
  },
});
