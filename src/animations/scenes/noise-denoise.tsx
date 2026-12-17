"use client";
import { defineScene, num, pick, random, range, round, clamp } from "../kit";

const next = random(5);
const normal = () => Math.sqrt(-2 * Math.log(next() || 1e-9)) * Math.cos(2 * Math.PI * next());
const SHAPE = range(40).map((i) => {
  const side = i < 20 ? -1 : 1;
  const a = ((i % 20) / 20) * Math.PI * 2;
  return [side * 3 + Math.cos(a), Math.sin(a) * 1.8] as [number, number];
});
const NOISE = range(40).map(() => [normal() * 2.2, normal() * 2.2] as [number, number]);

export default defineScene({
  controls: [
    num("t", "Time step", 0, 20, 8),
    pick("dir", "Process", ["adding noise", "denoising"]),
    num("g", "Guidance weight (towards the right cluster)", 0, 3, 0, 0.5, (v) => v.toFixed(1)),
  ],
  view: ({ n, s }) => {
    const [t, g] = [n("t"), n("g")];
    const forward = s("dir") === "adding noise";
    // share of signal left after t noising steps
    const keep = Math.cos((t / 20) * (Math.PI / 2)) ** 2;
    const done = 1 - t / 20;
    const pts = SHAPE.map(([x, y], i) => {
      const [ex, ey] = NOISE[i]!;
      // guidance moves points of the left cluster across as denoising proceeds
      const target = !forward && x < 0 && i % 20 < Math.round((g / 3) * 20) ? x + 6 : x;
      return [
        clamp(Math.sqrt(keep) * target + Math.sqrt(1 - keep) * ex, -7, 7),
        clamp(Math.sqrt(keep) * y + Math.sqrt(1 - keep) * ey, -7, 7),
      ] as [number, number];
    });
    const right = pts.filter((p) => p[0] > 0).length / pts.length;
    return {
      panels: [
        {
          kind: "scatter",
          x: "dimension 1",
          y: "dimension 2",
          domain: [-7, 7, -7, 7],
          dots: pts.map(([x, y], i) => ({
            x,
            y,
            tone: i < 20 ? "a" : "b",
            shape: i < 20 ? "circle" : "square",
          })),
        },
      ],
      stats: [
        ["Signal remaining", `${Math.round(keep * 100)}%`],
        ["Points on the right side", `${Math.round(right * 100)}%`],
        [forward ? "Steps of noise added" : "Denoising progress", forward ? t : `${round(done * 100)}%`],
      ],
      note: forward
        ? "Each step mixes in more noise until no trace of the shape remains."
        : g > 0
          ? "Guidance pulls samples towards one cluster: closer to the request, less varied."
          : "Moving the time step down reverses the noise and recovers both clusters.",
    };
  },
});
