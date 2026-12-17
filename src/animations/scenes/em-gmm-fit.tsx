"use client";
import { defineScene, num, random, range, round } from "../kit";

const next = random(4);
const DATA = range(45).map((i) => [2, 5, 8.2][i % 3]! + (next() - 0.5) * 1.8);

function run(k: number, iterations: number, seed: number) {
  const init = random(seed * 17 + 1);
  let mu = range(k).map(() => 1 + init() * 3);
  let sd = range(k).map(() => 1.5);
  let w = range(k).map(() => 1 / k);
  let resp: number[][] = [];
  const density = (x: number, j: number) =>
    (w[j]! / (sd[j]! * Math.sqrt(2 * Math.PI))) * Math.exp(-((x - mu[j]!) ** 2) / (2 * sd[j]! ** 2));
  const loglik = () =>
    DATA.reduce((a, x) => a + Math.log(range(k).reduce((s, j) => s + density(x, j), 0) || 1e-12), 0);
  const eStep = () => {
    resp = DATA.map((x) => {
      const p = range(k).map((j) => density(x, j));
      const total = p.reduce((a, b) => a + b, 0) || 1;
      return p.map((v) => v / total);
    });
  };
  eStep();
  for (let it = 0; it < iterations; it++) {
    const size = range(k).map((j) => resp.reduce((a, r) => a + r[j]!, 0) || 1e-9);
    mu = range(k).map((j) => resp.reduce((a, r, i) => a + r[j]! * DATA[i]!, 0) / size[j]!);
    sd = range(k).map((j) =>
      Math.max(0.35, Math.sqrt(resp.reduce((a, r, i) => a + r[j]! * (DATA[i]! - mu[j]!) ** 2, 0) / size[j]!)),
    );
    w = size.map((s) => s / DATA.length);
    eStep();
  }
  return { mu, resp, ll: loglik() };
}

export default defineScene({
  controls: [
    num("it", "EM iterations", 0, 20, 0),
    num("k", "Components", 1, 3, 3),
    num("seed", "Starting point", 1, 6, 1),
  ],
  view: ({ n }) => {
    const [it, k] = [n("it"), n("k")];
    const { mu, resp, ll } = run(k, it, n("seed"));
    const tones = ["a", "b", "c"] as const;
    return {
      panels: [
        {
          kind: "scatter",
          title: "Points shaded by the most responsible component; crosses mark centres",
          x: "value",
          y: "component",
          domain: [0, 10, -0.5, 2.8],
          dots: [
            ...DATA.map((x, i) => {
              const j = resp[i]!.indexOf(Math.max(...resp[i]!));
              return { x, y: j + (i % 5) * 0.06, tone: tones[j] };
            }),
            ...mu.map((m, j) => ({
              x: Math.min(10, Math.max(0, m)),
              y: j + 0.45,
              tone: tones[j],
              shape: "cross" as const,
              label: `mean ${round(m, 1)}`,
            })),
          ],
        },
      ],
      stats: [
        ["Log likelihood", round(ll, 2)],
        ["Centres", mu.map((m) => round(m, 1)).join(", ")],
        ["Uncertain points", resp.filter((r) => Math.max(...r) < 0.9).length],
      ],
      note:
        it === 0
          ? "Start: guessed centres and soft assignments. Each iteration updates the parameters, then the assignments."
          : "The likelihood never falls between iterations, but a different start can end in a different solution.",
    };
  },
});
