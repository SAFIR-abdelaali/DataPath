"use client";
import { defineScene, num, flag, pick, range, round, clamp } from "../kit";

const SURFACES: Record<string, [number, number]> = {
  "round bowl": [1, 1],
  "narrow valley": [1, 25],
  "steep valley": [1, 60],
};
const NAMES = ["gradient descent", "momentum", "RMSProp", "Adam"] as const;

function path(name: (typeof NAMES)[number], curv: [number, number], rate: number, count: number) {
  let p: [number, number] = [-9, 2];
  const m = [0, 0];
  const v = [0, 0];
  const out: [number, number][] = [p];
  for (let t = 1; t <= count; t++) {
    const g = [curv[0] * p[0], curv[1] * p[1]];
    const next = [0, 1].map((i) => {
      const gi = g[i]!;
      m[i] = name === "momentum" ? 0.8 * m[i]! + gi : 0.9 * m[i]! + 0.1 * gi;
      v[i] = 0.9 * v[i]! + 0.1 * gi * gi;
      let move = rate * gi;
      if (name === "momentum") move = rate * m[i]!;
      if (name === "RMSProp") move = (rate * 8 * gi) / (Math.sqrt(v[i]!) + 1e-8);
      if (name === "Adam")
        move = (rate * 12 * (m[i]! / (1 - 0.9 ** t))) / (Math.sqrt(v[i]! / (1 - 0.9 ** t)) + 1e-8);
      return clamp(p[i]! - move, -10, 10);
    });
    p = [next[0]!, next[1]!];
    out.push(p);
  }
  return out;
}

export default defineScene({
  controls: [
    pick("surface", "Surface", Object.keys(SURFACES), "narrow valley"),
    num("rate", "Learning rate", 0.01, 0.1, 0.04, 0.005, (v) => v.toFixed(3)),
    num("count", "Steps taken", 0, 60, 20),
    flag("all", "Show every optimizer", true),
  ],
  view: ({ n, on, s }) => {
    const curv = SURFACES[s("surface")]!;
    const shown = on("all") ? [...NAMES] : [NAMES[0]];
    const tones = ["a", "b", "c", "e"] as const;
    const paths = shown.map((name) => path(name, curv, n("rate"), n("count")));
    const loss = (p: [number, number]) => 0.5 * (curv[0] * p[0] ** 2 + curv[1] * p[1] ** 2);
    return {
      panels: [
        {
          kind: "scatter",
          x: "first parameter",
          y: "second parameter",
          domain: [-10, 10, -10, 10],
          segments: paths.flatMap((pts, k) =>
            range(pts.length - 1).map((i) => ({ from: pts[i]!, to: pts[i + 1]!, tone: tones[k] })),
          ),
          dots: [
            { x: 0, y: 0, shape: "cross", tone: "good", label: "minimum" },
            ...paths.map((pts, k) => ({
              x: pts.at(-1)![0],
              y: pts.at(-1)![1],
              tone: tones[k],
              label: shown[k],
            })),
          ],
        },
      ],
      stats: shown.map((name, k) => [`Loss: ${name}`, round(loss(paths[k]!.at(-1)!), 3)]),
      note:
        n("count") === 0
          ? "All optimizers start at the same point. Take some steps."
          : curv[1] > 1
            ? "In a valley, plain descent bounces across the steep direction while crawling along the floor; momentum and adaptive scaling even this out."
            : "On a round bowl the directions are alike, so the methods differ little in shape.",
    };
  },
});
