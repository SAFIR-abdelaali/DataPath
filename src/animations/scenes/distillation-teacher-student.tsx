"use client";
import { defineScene, num, pick, round } from "../kit";

const CLASSES = ["cat", "lynx", "dog", "truck"];
const LOGITS = [7, 4.5, 2.5, -1];
const soft = (t: number) => {
  const e = LOGITS.map((l) => Math.exp(l / t));
  const s = e.reduce((a, b) => a + b, 0);
  return e.map((v) => v / s);
};

export default defineScene({
  controls: [
    num("temp", "Temperature", 1, 8, 3, 0.5, (v) => v.toFixed(1)),
    num("size", "Student size (% of teacher)", 5, 50, 20, 5),
    pick("labels", "Student trains on", ["soft labels", "hard labels"]),
  ],
  view: ({ n, s }) => {
    const p = soft(n("temp"));
    const target = s("labels") === "soft labels" ? p : [1, 0, 0, 0];
    const entropy = -p.reduce((a, v) => a + (v > 0 ? v * Math.log(v) : 0), 0);
    const size = n("size");
    // illustrative accuracy: grows with size, and soft targets help small students, most at moderate temperature
    const bonus =
      s("labels") === "soft labels" ? 0.035 * Math.exp(-(((n("temp") - 3.5) / 3) ** 2)) * (1 - size / 80) : 0;
    const acc = 0.92 - 0.2 * Math.exp(-size / 15) + bonus;
    return {
      panels: [
        {
          kind: "bars",
          title: `Teacher at temperature ${n("temp").toFixed(1)}`,
          max: 1,
          items: CLASSES.map((c, i) => ({ label: c, value: p[i]!, text: p[i]!.toFixed(3), tone: "a" })),
        },
        {
          kind: "bars",
          title: "What the student is asked to match",
          max: 1,
          items: CLASSES.map((c, i) => ({
            label: c,
            value: target[i]!,
            text: target[i]!.toFixed(3),
            tone: "c",
          })),
        },
      ],
      stats: [
        ["Spread of teacher output (entropy)", round(entropy, 3)],
        ["Student accuracy (illustrative)", `${(acc * 100).toFixed(1)}%`],
        ["Student size", `${size}%`],
      ],
      note:
        s("labels") === "soft labels"
          ? "Soft targets tell the student that a lynx is far more like a cat than a truck is."
          : "A hard label says only which class is right; the similarity between classes is lost.",
    };
  },
});
