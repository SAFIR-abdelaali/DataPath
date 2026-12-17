"use client";
import { defineScene, num, flag, random, range, mean, round } from "../kit";

export default defineScene({
  controls: [
    num("cut", "Selected if skill + charm exceeds", 0, 14, 11),
    flag("all", "Show unselected cases", true),
    num("sample", "Sample", 1, 10, 1),
  ],
  view: ({ n, on }) => {
    const next = random(n("sample") * 53);
    const pts = range(150).map(() => [next() * 10, next() * 10] as [number, number]);
    const chosen = pts.filter(([a, b]) => a + b > n("cut"));
    const corr = (p: [number, number][]) => {
      const mx = mean(p.map((v) => v[0]));
      const my = mean(p.map((v) => v[1]));
      const top = p.reduce((a, v) => a + (v[0] - mx) * (v[1] - my), 0);
      const bottom = Math.sqrt(
        p.reduce((a, v) => a + (v[0] - mx) ** 2, 0) * p.reduce((a, v) => a + (v[1] - my) ** 2, 0),
      );
      return bottom ? top / bottom : 0;
    };
    return {
      panels: [
        {
          kind: "scatter",
          x: "skill",
          y: "charm",
          domain: [0, 10, 0, 10],
          dots: [
            ...(on("all")
              ? pts
                  .filter(([a, b]) => a + b <= n("cut"))
                  .map(([x, y]) => ({ x, y, tone: "muted" as const, shape: "cross" as const }))
              : []),
            ...chosen.map(([x, y]) => ({ x, y, tone: "b" as const })),
          ],
        },
      ],
      stats: [
        ["Correlation, everyone", round(corr(pts), 2)],
        ["Correlation, selected", chosen.length > 2 ? round(corr(chosen), 2) : "too few"],
        ["Selected", chosen.length],
      ],
      note:
        n("cut") === 0
          ? "With everyone selected, the two traits are unrelated."
          : "Among those selected, low skill must come with high charm to pass the line, creating a negative relationship.",
    };
  },
});
