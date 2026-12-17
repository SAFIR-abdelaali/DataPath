"use client";
import { defineScene, flag, pick, round } from "../kit";

const DOCS: Record<string, string> = {
  billing: "the invoice shows the charge the refund is late the invoice is wrong",
  login: "the password reset link fails the login page is blank",
  shipping: "the parcel is late the parcel tracking shows the wrong address",
};
const tokens = Object.fromEntries(Object.entries(DOCS).map(([k, v]) => [k, v.split(" ")]));

export default defineScene({
  controls: [
    pick("doc", "Document", Object.keys(DOCS)),
    flag("idf", "Inverse document frequency"),
    flag("norm", "Normalize to unit length"),
  ],
  view: ({ on, s }) => {
    const words = tokens[s("doc")]!;
    const vocab = [...new Set(words)];
    const rows = vocab.map((w) => {
      const tf = words.filter((x) => x === w).length;
      const df = Object.values(tokens).filter((d) => d.includes(w)).length;
      const idf = Math.log((1 + 3) / (1 + df)) + 1;
      return { w, tf, df, weight: tf * (on("idf") ? idf : 1) };
    });
    const length = Math.sqrt(rows.reduce((a, r) => a + r.weight ** 2, 0));
    const scored = rows
      .map((r) => ({ ...r, weight: on("norm") ? r.weight / length : r.weight }))
      .sort((a, b) => b.weight - a.weight);
    return {
      panels: [
        {
          kind: "bars",
          title: `“${DOCS[s("doc")]}”`,
          items: scored.slice(0, 8).map((r) => ({
            label: `${r.w} (in ${r.df} of 3)`,
            value: r.weight,
            text: r.weight.toFixed(2),
            tone: r.df === 3 ? "muted" : "a",
          })),
        },
      ],
      stats: [
        ["Top word", scored[0]!.w],
        ["Second", scored[1]!.w],
        ["Vector length", round(Math.sqrt(scored.reduce((a, r) => a + r.weight ** 2, 0)), 2)],
      ],
      note: on("idf")
        ? "Words found in every document are pushed down, so the distinctive ones stand out."
        : "Raw counts let common words such as “the” dominate.",
    };
  },
});
