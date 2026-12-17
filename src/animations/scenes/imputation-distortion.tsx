"use client";
import { defineScene, num, flag, pick, random, range, mean, round, clamp } from "../kit";

const next = random(12);
const normal = () => Math.sqrt(-2 * Math.log(next() || 1e-9)) * Math.cos(2 * Math.PI * next());
const DATA = range(100).map(() => {
  const x = clamp(5 + 1.8 * normal(), 0, 10);
  return { x, y: clamp(1 + 0.8 * x + 1.3 * normal(), 0, 11), u: next(), z: normal() };
});

export default defineScene({
  controls: [
    pick("method", "Fill with", ["mean", "regression", "random draw"]),
    num("share", "Share missing", 0, 0.6, 0.3, 0.1, (v) => `${Math.round(v * 100)}%`),
    flag("original", "Show original values"),
  ],
  view: ({ n, on, s }) => {
    const seen = DATA.filter((d) => d.u >= n("share"));
    const gone = DATA.filter((d) => d.u < n("share"));
    const mx = mean(seen.map((d) => d.x));
    const my = mean(seen.map((d) => d.y));
    const slope =
      seen.reduce((a, d) => a + (d.x - mx) * (d.y - my), 0) / seen.reduce((a, d) => a + (d.x - mx) ** 2, 0);
    const resid = Math.sqrt(mean(seen.map((d) => (d.y - my - slope * (d.x - mx)) ** 2)));
    const method = s("method");
    const fill = (d: (typeof DATA)[number]) =>
      method === "mean"
        ? my
        : clamp(my + slope * (d.x - mx) + (method === "random draw" ? resid * d.z : 0), 0, 11);
    const done = DATA.map((d) => (d.u < n("share") ? { x: d.x, y: fill(d) } : d));
    const stats = (pts: { x: number; y: number }[]) => {
      const a = mean(pts.map((p) => p.x));
      const b = mean(pts.map((p) => p.y));
      const sy = Math.sqrt(mean(pts.map((p) => (p.y - b) ** 2)));
      const sx = Math.sqrt(mean(pts.map((p) => (p.x - a) ** 2)));
      return { sy, r: mean(pts.map((p) => (p.x - a) * (p.y - b))) / (sx * sy) };
    };
    const [after, truth] = [stats(done), stats(DATA)];
    return {
      panels: [
        {
          kind: "scatter",
          x: "x",
          y: "y",
          domain: [0, 10, 0, 11],
          dots: [
            ...seen.map((d) => ({ x: d.x, y: d.y, tone: "a" as const })),
            ...gone.map((d) => ({ x: d.x, y: fill(d), tone: "b" as const, shape: "square" as const })),
            ...(on("original")
              ? gone.map((d) => ({ x: d.x, y: d.y, tone: "muted" as const, shape: "cross" as const }))
              : []),
          ],
        },
      ],
      stats: [
        ["Spread of y: filled vs true", `${round(after.sy, 2)} vs ${round(truth.sy, 2)}`],
        ["Correlation: filled vs true", `${round(after.r, 2)} vs ${round(truth.r, 2)}`],
        ["Values filled", gone.length],
      ],
      note:
        gone.length === 0
          ? "Nothing is missing, so nothing changes."
          : method === "mean"
            ? "Squares line up at one height: the spread shrinks and the relationship weakens."
            : method === "regression"
              ? "Filled points sit exactly on the fitted line, which exaggerates the relationship."
              : "Adding random noise restores spread; repeating it several times also shows the uncertainty.",
    };
  },
});
