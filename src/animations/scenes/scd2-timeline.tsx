"use client";
import { defineScene, num, pick } from "../kit";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export default defineScene({
  controls: [
    pick("type", "SCD type", ["type 1", "type 2", "type 3"], "type 2"),
    num("move", "Month of the move to Paris", 2, 11, 7, 1, (v) => MONTHS[v - 1]!),
    num("order", "Month of the order", 1, 12, 3, 1, (v) => MONTHS[v - 1]!),
  ],
  view: ({ n, s }) => {
    const [type, move, order] = [s("type"), n("move"), n("order")];
    const m = MONTHS[move - 1]!;
    const before = order < move;
    const table =
      type === "type 1"
        ? { head: ["key", "customer", "city"], rows: [{ cells: [901, "C7", "Paris"], tone: "b" as const }] }
        : type === "type 2"
          ? {
              head: ["key", "customer", "city", "valid from", "valid to", "current"],
              rows: [
                { cells: [901, "C7", "Lyon", "Jan", m, "no"], tone: before ? ("b" as const) : undefined },
                { cells: [902, "C7", "Paris", m, "—", "yes"], tone: before ? undefined : ("b" as const) },
              ],
            }
          : {
              head: ["key", "customer", "city", "previous city"],
              rows: [{ cells: [901, "C7", "Paris", "Lyon"], tone: "b" as const }],
            };
    const counted = type === "type 2" ? (before ? "Lyon" : "Paris") : "Paris";
    return {
      panels: [
        {
          kind: "cells",
          rows: [
            {
              label: "city in reality",
              cells: MONTHS.map((name, i) => ({
                text: i + 1 === order ? `${name} ●` : name,
                tone: i + 1 < move ? ("a" as const) : ("c" as const),
              })),
            },
          ],
        },
        { kind: "table", title: "Dimension rows", ...table },
      ],
      stats: [
        ["Order placed while living in", before ? "Lyon" : "Paris"],
        ["Report counts it under", counted],
        [
          "Also available",
          type === "type 3" ? "previous city: Lyon" : type === "type 2" ? "full history" : "nothing",
        ],
      ],
      note:
        type === "type 2"
          ? "The fact points at the version valid on its date, so history stays as it was."
          : type === "type 1"
            ? before
              ? "The overwrite moved an old Lyon order to Paris."
              : "Overwriting is right for current orders and erases where earlier ones happened."
            : "One extra column keeps one earlier value, so either grouping can be chosen, once.",
    };
  },
});
