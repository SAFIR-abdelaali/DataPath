"use client";
import { defineScene, num, pick, random, range, round, mean } from "../kit";

const next = random(14);
const ALL = range(60).map((t) => 40 + 0.35 * t + 7 * Math.sin((2 * Math.PI * t) / 12) + (next() - 0.5) * 5);
const N = 42;
const HISTORY = ALL.slice(0, N);

function fitted(method: string, upto: number, h: number): number {
  const y = HISTORY.slice(0, upto);
  const last = y[y.length - 1]!;
  if (method === "naive") return last;
  if (method === "seasonal naive") return y[y.length - 12 + ((h - 1) % 12)]!;
  if (method === "smoothing") return y.reduce((level, v) => 0.3 * v + 0.7 * level, y[0]!);
  const xs = range(y.length);
  const mx = mean(xs);
  const my = mean(y);
  const slope =
    xs.reduce((a, x) => a + (x - mx) * (y[x]! - my), 0) / xs.reduce((a, x) => a + (x - mx) ** 2, 0);
  return my + slope * (y.length - 1 + h - mx);
}

export default defineScene({
  controls: [
    pick("method", "Method", ["naive", "seasonal naive", "smoothing", "trend"], "seasonal naive"),
    num("h", "Horizon", 1, 18, 12),
    pick("level", "Interval level", ["50%", "80%", "95%"], "80%"),
  ],
  view: ({ n, s }) => {
    const [method, h] = [s("method"), n("h")];
    const z = { "50%": 0.674, "80%": 1.282, "95%": 1.96 }[s("level")]!;
    // error spread from one step ahead errors over the history
    const errors = range(N - 24).map((i) => HISTORY[24 + i]! - fitted(method, 24 + i, 1));
    const sd = Math.sqrt(mean(errors.map((e) => e * e)));
    const horizon = range(h).map((i) => i + 1);
    const centre = horizon.map((k) => fitted(method, N, k));
    const half = horizon.map(
      (k) => z * sd * Math.sqrt(method === "seasonal naive" ? Math.floor((k - 1) / 12) + 1 : k),
    );
    const inside = horizon.filter((k) => Math.abs(ALL[N + k - 1]! - centre[k - 1]!) <= half[k - 1]!).length;
    const line = (f: (k: number) => number) => horizon.map((k) => [N + k - 1, f(k)] as [number, number]);
    const joined = (pts: [number, number][]) => [[N - 1, HISTORY[N - 1]!] as [number, number], ...pts];
    return {
      panels: [
        {
          kind: "lines",
          x: "month",
          y: "value",
          marker: { x: N - 1, label: "forecast origin" },
          series: [
            { name: "history", pts: HISTORY.map((v, t) => [t, v]), tone: "a" },
            { name: "forecast", pts: joined(line((k) => centre[k - 1]!)), tone: "b" },
            {
              name: "interval",
              pts: joined(line((k) => centre[k - 1]! + half[k - 1]!)),
              tone: "muted",
              dashed: true,
            },
            {
              name: "interval (lower)",
              pts: joined(line((k) => centre[k - 1]! - half[k - 1]!)),
              tone: "muted",
              dashed: true,
            },
            { name: "held out", pts: joined(line((k) => ALL[N + k - 1]!)), tone: "c" },
          ],
        },
      ],
      stats: [
        ["Width at the last step", round(2 * half[h - 1]!, 1)],
        ["Held-out points covered", `${inside} of ${h}`],
        [
          "Mean absolute error",
          round(mean(horizon.map((k) => Math.abs(ALL[N + k - 1]! - centre[k - 1]!))), 2),
        ],
      ],
      note:
        method === "seasonal naive"
          ? "Repeating last season captures the pattern but ignores the trend."
          : method === "trend"
            ? "A straight trend follows growth and misses the season."
            : "A flat forecast cannot follow the season, so its error and intervals are wide.",
    };
  },
});
