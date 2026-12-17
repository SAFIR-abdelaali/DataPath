"use client";
import { defineScene, num, flag, pick } from "../kit";

const FEATURES: Record<string, { day: number; text: string; power: number }> = {
  "logins so far": { day: 5, text: "count of logins", power: 0.04 },
  "support complaint": { day: 18, text: "opened a complaint", power: 0.1 },
  "refund issued": { day: 26, text: "final refund paid", power: 0.24 },
};

export default defineScene({
  controls: [
    num("now", "Prediction day", 7, 28, 14),
    flag("after", "Allow features from after that day"),
    pick("feature", "Feature", Object.keys(FEATURES)),
  ],
  view: ({ n, on, s }) => {
    const now = n("now");
    const chosen = FEATURES[s("feature")]!;
    const future = chosen.day > now;
    const used = !future || on("after");
    const score = 0.68 + (used ? chosen.power : 0);
    const days = [1, 5, 10, 14, 18, 22, 26, 30];
    return {
      panels: [
        {
          kind: "cells",
          title: "One customer's month (the customer cancels on day 30)",
          rows: [
            {
              label: "day",
              cells: days.map((d) => ({
                text: String(d),
                tone: d > now ? ("muted" as const) : ("a" as const),
              })),
            },
            {
              label: "event",
              cells: days.map((d) => ({
                text:
                  d === 1
                    ? "joins"
                    : d === 5
                      ? "logins"
                      : d === 18
                        ? "complaint"
                        : d === 26
                          ? "refund"
                          : d === 30
                            ? "cancels"
                            : "·",
                tone: d === chosen.day ? (future ? ("bad" as const) : ("c" as const)) : ("plain" as const),
              })),
            },
          ],
        },
        {
          kind: "table",
          head: ["feature", "known from day", "status on prediction day"],
          rows: Object.entries(FEATURES).map(([name, f]) => ({
            cells: [name, f.day, f.day <= now ? "available" : "in the future"],
            tone: name === s("feature") ? (f.day > now ? ("bad" as const) : ("c" as const)) : undefined,
          })),
        },
      ],
      stats: [
        ["Offline score (illustrative)", score.toFixed(2)],
        ["Live score", (0.68 + (future ? 0 : chosen.power)).toFixed(2)],
        ["Leaking", future && on("after") ? "yes" : "no"],
      ],
      note:
        future && on("after")
          ? "The offline score rises using information that will not exist when the model runs: leakage."
          : future
            ? "This value does not exist yet on the prediction day, so it is left out."
            : "This value is known on the prediction day and is safe to use.",
    };
  },
});
