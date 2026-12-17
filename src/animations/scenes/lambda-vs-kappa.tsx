"use client";
import { defineScene, num, flag, pick } from "../kit";

export default defineScene({
  controls: [
    pick("arch", "Architecture", ["Lambda", "Kappa"]),
    flag("change", "A business rule changes"),
    num("days", "History length (days)", 7, 360, 90, 1),
  ],
  view: ({ n, on, s }) => {
    const lambda = s("arch") === "Lambda";
    const change = on("change");
    const days = n("days");
    // batch reads history at 60 days per hour; replay through the stream at 10 days per hour
    const hours = lambda ? days / 60 : days / 10;
    return {
      panels: [
        {
          kind: "flow",
          nodes: lambda
            ? [
                { id: "e", label: "events", x: 0, y: 0.5, tone: "a" },
                {
                  id: "b",
                  label: "batch layer",
                  sub: change ? "edit and recompute" : "all history",
                  x: 1,
                  y: 0,
                  tone: change ? "b" : "a",
                },
                {
                  id: "s",
                  label: "speed layer",
                  sub: change ? "edit too" : "recent data",
                  x: 1,
                  y: 1,
                  tone: change ? "b" : "a",
                },
                { id: "v", label: "serving", sub: "merges both", x: 2, y: 0.5, tone: "c" },
              ]
            : [
                { id: "e", label: "retained log", sub: `${days} days`, x: 0, y: 0.5, tone: "a" },
                { id: "j", label: "stream job v1", x: 1, y: 0, tone: change ? "muted" : "a" },
                ...(change
                  ? [
                      {
                        id: "j2",
                        label: "stream job v2",
                        sub: "replays history",
                        x: 1,
                        y: 1,
                        tone: "b" as const,
                      },
                    ]
                  : []),
                {
                  id: "v",
                  label: "serving",
                  sub: change ? "switch when caught up" : "one result",
                  x: 2,
                  y: 0.5,
                  tone: "c",
                },
              ],
          edges: lambda
            ? [
                { from: "e", to: "b" },
                { from: "e", to: "s" },
                { from: "b", to: "v" },
                { from: "s", to: "v" },
              ]
            : [
                { from: "e", to: "j" },
                { from: "j", to: "v" },
                ...(change
                  ? [
                      { from: "e", to: "j2" },
                      { from: "j2", to: "v" },
                    ]
                  : []),
              ],
        },
      ],
      stats: [
        ["Code bases to edit", change ? (lambda ? 2 : 1) : 0],
        ["Rebuild time (illustrative)", change ? `${hours.toFixed(1)} h` : "none"],
        [
          "Event history that must stay readable",
          lambda ? "in batch storage" : `${days} days in the log or an archive`,
        ],
      ],
      note: change
        ? lambda
          ? "The rule must be changed twice and the two versions kept agreeing; the batch layer recomputes quickly."
          : "One job is changed and replays history beside the old one, which takes longer for long histories."
        : lambda
          ? "Two paths compute the same thing: one thorough, one fast."
          : "A single path serves both fresh results and rebuilds.",
    };
  },
});
