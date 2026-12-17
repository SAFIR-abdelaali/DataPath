"use client";
import { defineScene, flag, pick, mean, round } from "../kit";

const VARS: Record<
  string,
  { level: number; values: number[]; labels?: string[]; recode: (v: number) => number }
> = {
  "colour (nominal)": {
    level: 0,
    values: [1, 2, 2, 3, 2],
    labels: ["", "red", "blue", "green"],
    recode: (v) => [0, 7, 3, 5][v]!,
  },
  "rating (ordinal)": { level: 1, values: [1, 2, 3, 5, 5], recode: (v) => v ** 2 },
  "temperature °C (interval)": { level: 2, values: [10, 15, 20, 20, 25], recode: (v) => v * 1.8 + 32 },
  "weight kg (ratio)": { level: 3, values: [2, 4, 4, 6, 8], recode: (v) => v * 1000 },
};
const NEEDS: Record<string, number> = { mode: 0, median: 1, mean: 2, "ratio of max to min": 3 };

export default defineScene({
  controls: [
    pick("variable", "Variable", Object.keys(VARS)),
    pick("summary", "Summary", Object.keys(NEEDS)),
    flag("recode", "Recode the values"),
  ],
  view: ({ on, s }) => {
    const v = VARS[s("variable")]!;
    const summary = s("summary");
    const values = on("recode") ? v.values.map(v.recode) : v.values;
    const sorted = [...values].sort((a, b) => a - b);
    const count = (x: number) => values.filter((y) => y === x).length;
    const mode = values.reduce((a, b) => (count(b) > count(a) ? b : a));
    const result =
      summary === "mode"
        ? mode
        : summary === "median"
          ? sorted[2]!
          : summary === "mean"
            ? mean(values)
            : sorted[4]! / sorted[0]!;
    const allowed = v.level >= NEEDS[summary]!;
    const name = (x: number) => (v.labels && !on("recode") ? v.labels[x]! : String(x));
    return {
      panels: [
        {
          kind: "table",
          head: ["value", ...values.map((_, i) => String(i + 1))],
          rows: [{ cells: [on("recode") ? "recoded" : "original", ...values.map(name)] }],
        },
        {
          kind: "table",
          head: ["summary", "allowed for this level"],
          rows: Object.entries(NEEDS).map(([k, need]) => ({
            cells: [k, v.level >= need ? "yes" : "no"],
            tone: k === summary ? (allowed ? ("good" as const) : ("bad" as const)) : undefined,
          })),
        },
      ],
      stats: [
        [summary, summary === "mode" || summary === "median" ? name(result) : round(result, 2)],
        ["Meaningful", allowed ? "yes" : "no"],
      ],
      note: allowed
        ? "This summary keeps its meaning when the values are recoded in a way the level permits."
        : on("recode")
          ? "A harmless recoding changed what this summary says, which shows it never meant anything here."
          : "A number comes out, but this level does not support it. Recode the values and watch.",
    };
  },
});
