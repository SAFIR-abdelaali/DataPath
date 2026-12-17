"use client";
import { defineScene, num, flag, pick } from "../kit";

export default defineScene({
  controls: [
    num("rate", "Events per second (thousands)", 1, 50, 10),
    pick("fail", "Failed stage", ["none", "stream job", "raw files"]),
    num("mins", "Minutes failed", 1, 60, 10),
    flag("late", "Offline phones send late events"),
  ],
  view: ({ n, on, s }) => {
    const [rate, mins, failed] = [n("rate"), n("mins"), s("fail")];
    const backlog = failed === "none" ? 0 : rate * mins * 60;
    // spare capacity of half the arrival rate is used to catch up
    const catchUp = failed === "none" ? 0 : mins * 2;
    return {
      panels: [
        {
          kind: "flow",
          nodes: [
            { id: "collector", label: "collector", sub: `${rate}k/s`, x: 0, y: 0.5, tone: "a" },
            {
              id: "log",
              label: "log",
              sub: backlog ? "holding backlog" : "flowing",
              x: 1,
              y: 0.5,
              tone: backlog ? "d" : "a",
            },
            ...["raw files", "stream job"].map((id, i) => ({
              id,
              label: id,
              sub: id === failed ? "down" : on("late") && id === "stream job" ? "revises windows" : "ok",
              x: 2,
              y: i,
              tone: id === failed ? ("bad" as const) : ("a" as const),
            })),
            {
              id: "warehouse",
              label: "warehouse",
              sub: failed === "raw files" ? "falls behind" : "up to date",
              x: 3,
              y: 0,
              tone: failed === "raw files" ? "d" : "c",
            },
          ],
          edges: [
            { from: "collector", to: "log" },
            { from: "log", to: "raw files", dashed: failed === "raw files" },
            { from: "log", to: "stream job", dashed: failed === "stream job" },
            { from: "raw files", to: "warehouse" },
          ],
        },
      ],
      stats: [
        ["Backlog", `${(backlog / 1000).toLocaleString("en-US")} million events`],
        ["Catch-up time", catchUp ? `${catchUp} min` : "none"],
        ["Events lost", 0],
        ["Late events", on("late") ? "placed by event time" : "none"],
      ],
      note:
        failed !== "none"
          ? "The log keeps events while one consumer is down; the other carries on and nothing is lost within retention."
          : on("late")
            ? "Late events belong to the time they happened, so recent figures can still change."
            : "A durable log decouples the collector from every consumer.",
    };
  },
});
