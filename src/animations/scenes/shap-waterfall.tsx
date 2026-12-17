"use client";
import { defineScene, num, flag, pick, round } from "../kit";

const BASE = 40;
const NAMES = ["income", "late payments", "age of account"];
const CASES: Record<string, number[]> = {
  "applicant A": [1, 0, 1],
  "applicant B": [0, 1, 0],
  "applicant C": [1, 1, 1],
};
// a model with an interaction between late payments and account age
const model = (x: number[], on: boolean[]) =>
  BASE +
  (on[0] ? (x[0] ? -8 : 6) : 0) +
  (on[1] ? (x[1] ? 20 : -5) : 0) +
  (on[2] ? (x[2] ? -6 : 4) : 0) +
  (on[1] && on[2] && x[1] && x[2] ? -9 : 0);

export default defineScene({
  controls: [
    pick("who", "Case", Object.keys(CASES)),
    num("added", "Features added", 0, 3, 1),
    flag("reverse", "Add in the reverse order"),
  ],
  view: ({ n, on, s }) => {
    const x = CASES[s("who")]!;
    const order = on("reverse") ? [2, 1, 0] : [0, 1, 2];
    const present = [false, false, false];
    let value = BASE;
    const rows = order.map((f, i) => {
      present[f] = true;
      const nextValue = model(x, present);
      const change = nextValue - value;
      value = nextValue;
      return { f, change, value: nextValue, shown: i < n("added") };
    });
    // Shapley values: average the change over all orders
    const orders = [
      [0, 1, 2],
      [0, 2, 1],
      [1, 0, 2],
      [1, 2, 0],
      [2, 0, 1],
      [2, 1, 0],
    ];
    const fair = NAMES.map(
      (_, f) =>
        orders.reduce((total, o) => {
          const before = [false, false, false];
          for (const g of o.slice(0, o.indexOf(f))) before[g] = true;
          const after = [...before];
          after[f] = true;
          return total + model(x, after) - model(x, before);
        }, 0) / 6,
    );
    const current = n("added") ? rows[n("added") - 1]!.value : BASE;
    return {
      panels: [
        {
          kind: "table",
          title: "Risk score, step by step",
          head: ["step", "change in this order", "running value", "average over all orders"],
          rows: [
            { cells: ["average prediction", "", BASE, ""] },
            ...rows.map((r) => ({
              cells: [
                NAMES[r.f]!,
                r.shown ? (r.change >= 0 ? `+${r.change}` : r.change) : "·",
                r.shown ? r.value : "·",
                round(fair[r.f]!, 2),
              ],
              tone: r.shown ? (r.change >= 0 ? ("b" as const) : ("a" as const)) : ("muted" as const),
            })),
          ],
        },
      ],
      stats: [
        ["Current value", current],
        ["Final prediction", model(x, [true, true, true])],
        ["Baseline plus fair shares", round(BASE + fair.reduce((a, b) => a + b, 0), 2)],
      ],
      note:
        x[1] && x[2]
          ? "Two features interact here, so a feature's change depends on the order; averaging over orders shares it fairly."
          : "Each feature moves the score from the average towards this case's prediction.",
    };
  },
});
