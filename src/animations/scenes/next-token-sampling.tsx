"use client";
import { defineScene, num, random } from "../kit";

const TOKENS: [string, number][] = [
  ["rain", 3.2],
  ["sun", 2.6],
  ["snow", 1.7],
  ["wind", 1.4],
  ["fog", 0.7],
  ["hail", 0.2],
  ["frogs", -1.2],
  ["tax", -2],
];

export default defineScene({
  controls: [
    num("temp", "Temperature", 0.1, 2, 1, 0.1, (v) => v.toFixed(1)),
    num("p", "Top-p", 0.1, 1, 0.9, 0.05, (v) => v.toFixed(2)),
    num("k", "Top-k", 1, 8, 8),
    num("draw", "Sample number", 1, 30, 1),
  ],
  view: ({ n }) => {
    const [temp, p, k] = [n("temp"), n("p"), n("k")];
    const exp = TOKENS.map(([, l]) => Math.exp(l / temp));
    const total = exp.reduce((a, b) => a + b, 0);
    const probs = exp.map((v) => v / total);
    // tokens are already sorted; keep until the top-k count or the top-p mass is reached
    let mass = 0;
    const keep = probs.map((q, i) => {
      const inside = i < k && mass < p - 1e-12;
      mass += q;
      return inside;
    });
    const kept = probs.reduce((a, q, i) => a + (keep[i] ? q : 0), 0);
    const final = probs.map((q, i) => (keep[i] ? q / kept : 0));
    let u = random(n("draw") * 7919)();
    let chosen = 0;
    for (let i = 0; i < final.length; i++) {
      u -= final[i]!;
      if (u <= 0) {
        chosen = i;
        break;
      }
    }
    return {
      panels: [
        {
          kind: "bars",
          title: "“Tomorrow expect …” — probability after truncation",
          max: 1,
          items: TOKENS.map(([w], i) => ({
            label: `${w}${i === chosen ? " ◀ drawn" : keep[i] ? "" : " (cut)"}`,
            value: final[i]!,
            text: final[i]!.toFixed(3),
            tone: i === chosen ? "c" : keep[i] ? "a" : "muted",
          })),
        },
      ],
      stats: [
        ["Candidates kept", keep.filter(Boolean).length],
        ["Mass before renormalizing", kept.toFixed(3)],
        ["Drawn token", TOKENS[chosen]![0]],
      ],
      note:
        temp < 0.5
          ? "A low temperature concentrates probability on the leading token, so draws repeat."
          : temp > 1.4
            ? "A high temperature flattens the distribution; truncation then matters more to avoid odd words."
            : "Truncation removes the tail, the rest is renormalized, and one token is drawn.",
    };
  },
});
