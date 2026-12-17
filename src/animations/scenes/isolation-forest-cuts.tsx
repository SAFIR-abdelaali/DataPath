"use client";
import { defineScene, num, pick, random, range, mean, round } from "../kit";

const next = random(27);
const CLOUD = range(40).map(() => [3 + next() * 2.5, 3 + next() * 2.5] as [number, number]);
const POINTS: Record<string, [number, number]> = { outlier: [9, 8.5], central: [4.2, 4.2], edge: [5.4, 3.1] };

function isolate(target: [number, number], seed: number) {
  const rng = random(seed * 991 + 5);
  let pts = [...CLOUD, POINTS.outlier!, target];
  const box = [0, 10, 0, 10];
  const cuts: { from: [number, number]; to: [number, number] }[] = [];
  while (pts.filter((p) => p[0] !== target[0] || p[1] !== target[1]).length > 0 && cuts.length < 30) {
    const axis = rng() < 0.5 ? 0 : 1;
    const values = pts.map((p) => p[axis]!);
    const [lo, hi] = [Math.min(...values), Math.max(...values)];
    if (lo === hi) continue;
    const at = lo + rng() * (hi - lo);
    cuts.push(
      axis === 0 ? { from: [at, box[2]!], to: [at, box[3]!] } : { from: [box[0]!, at], to: [box[1]!, at] },
    );
    const below = target[axis]! < at;
    pts = pts.filter((p) => p[axis]! < at === below);
    box[axis * 2 + (below ? 1 : 0)] = at;
  }
  return { cuts, left: pts.length };
}

export default defineScene({
  controls: [
    num("shown", "Random cuts shown", 0, 20, 3),
    pick("point", "Point to isolate", Object.keys(POINTS)),
    num("trees", "Trees averaged", 1, 50, 10),
  ],
  view: ({ n, s }) => {
    const target = POINTS[s("point")]!;
    const first = isolate(target, 1);
    const depth = (p: [number, number]) => mean(range(n("trees")).map((t) => isolate(p, t + 1).cuts.length));
    const average = depth(target);
    const m = 42;
    const expected = 2 * (Math.log(m - 1) + 0.5772) - (2 * (m - 1)) / m;
    const score = 2 ** (-average / expected);
    return {
      panels: [
        {
          kind: "scatter",
          title: "Cuts of the first tree that follow the chosen point",
          x: "feature 1",
          y: "feature 2",
          domain: [0, 10, 0, 10],
          dots: [
            ...CLOUD.map(([x, y]) => ({ x, y, tone: "muted" as const })),
            { x: POINTS.outlier![0], y: POINTS.outlier![1], tone: "a" as const },
            { x: target[0], y: target[1], tone: "b" as const, shape: "square" as const, label: s("point") },
          ],
          segments: first.cuts.slice(0, n("shown")).map((c) => ({ ...c, tone: "b" as const })),
        },
      ],
      stats: [
        ["Cuts to isolate in tree 1", first.cuts.length],
        ["Average over trees", round(average, 1)],
        ["Anomaly score", round(score, 3)],
      ],
      note:
        n("shown") < first.cuts.length
          ? "Each cut picks a feature and a value at random and keeps the side containing the point."
          : s("point") === "outlier"
            ? "The distant point is alone after very few cuts, which gives a high score."
            : "A point inside the cloud needs many cuts, which gives a low score.",
    };
  },
});
