"use client";
import { defineScene, num, flag, random, range, mean, round } from "../kit";

const next = random(23);
const BASE = range(160).map((i) => ({ x: (i / 160) * 100, noise: (next() - 0.5) * 8 }));

export default defineScene({
  controls: [
    num("effect", "True effect at the cutoff", 0, 15, 8),
    num("bw", "Bandwidth around the cutoff", 5, 50, 20, 5),
    flag("manip", "Allow manipulation of the score"),
  ],
  view: ({ n, on }) => {
    const [effect, bw] = [n("effect"), n("bw")];
    const pts = BASE.map((d, i) => {
      // some strong cases just below the line push themselves over it
      const moved = on("manip") && d.x > 44 && d.x < 50 && i % 4 !== 0;
      const x = moved ? 100 - d.x + 0.5 : d.x;
      const y = 20 + 0.3 * d.x + d.noise + (x >= 50 ? effect : 0) + (moved ? 7 : 0);
      return { x, y };
    });
    const fit = (side: typeof pts) => {
      const mx = mean(side.map((p) => p.x));
      const my = mean(side.map((p) => p.y));
      const b =
        side.reduce((a, p) => a + (p.x - mx) * (p.y - my), 0) /
        (side.reduce((a, p) => a + (p.x - mx) ** 2, 0) || 1);
      return (x: number) => my + b * (x - mx);
    };
    const left = fit(pts.filter((p) => p.x < 50 && p.x >= 50 - bw));
    const right = fit(pts.filter((p) => p.x >= 50 && p.x <= 50 + bw));
    const jump = right(50) - left(50);
    const near = (lo: number) => pts.filter((p) => p.x >= lo && p.x < lo + 6).length;
    return {
      panels: [
        {
          kind: "scatter",
          x: "running score",
          y: "outcome",
          domain: [0, 100, 10, 80],
          dots: pts.map((p) => ({
            x: p.x,
            y: Math.min(80, Math.max(10, p.y)),
            tone: Math.abs(p.x - 50) <= bw ? (p.x >= 50 ? "b" : "a") : "muted",
          })),
          segments: [
            { from: [50 - bw, left(50 - bw)], to: [50, left(50)], tone: "a" },
            { from: [50, right(50)], to: [50 + bw, right(50 + bw)], tone: "b" },
            { from: [50, 12], to: [50, 75], dashed: true },
          ],
        },
      ],
      stats: [
        ["Estimated jump", round(jump, 2)],
        ["True effect", effect],
        ["Cases just below / above", `${near(44)} / ${near(50)}`],
      ],
      note: on("manip")
        ? "Cases bunch just above the line: those who crossed differ from those left behind, so the jump is biased."
        : bw < 12
          ? "A narrow window compares similar cases but uses few of them, so the estimate is noisy."
          : "Units just either side are alike except for treatment, so the jump estimates the effect there.",
    };
  },
});
