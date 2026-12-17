"use client";
import { defineScene, num, random, range, round } from "../kit";

export default defineScene({
  controls: [
    num("trend", "Trend strength", 0, 2, 1, 0.25, (v) => v.toFixed(2)),
    num("season", "Seasonal strength", 0, 12, 6, 1),
    num("noise", "Noise", 0, 8, 2, 1),
  ],
  view: ({ n }) => {
    const next = random(9);
    const T = 48;
    const series = range(T).map(
      (t) =>
        20 +
        n("trend") * t +
        n("season") * Math.sin((2 * Math.PI * t) / 12) +
        n("noise") * (next() - 0.5) * 2,
    );
    // centred moving average over one season gives the trend
    const trend = range(T).map((t) => {
      if (t < 6 || t >= T - 6) return null;
      let s = 0.5 * (series[t - 6]! + series[t + 6]!);
      for (let k = -5; k <= 5; k++) s += series[t + k]!;
      return s / 12;
    });
    const detrended = series.map((v, t) => (trend[t] === null ? null : v - trend[t]!));
    const byMonth = range(12).map((m) => {
      const xs = detrended.filter((v, t): v is number => v !== null && t % 12 === m);
      return xs.reduce((a, b) => a + b, 0) / xs.length;
    });
    const rest = series.map((v, t) => (trend[t] === null ? null : v - trend[t]! - byMonth[t % 12]!));
    const pts = (xs: (number | null)[]) =>
      xs.flatMap((v, t) => (v === null ? [] : [[t, v] as [number, number]]));
    const spread = (xs: number[]) => Math.max(...xs) - Math.min(...xs);
    const remainder = rest.filter((v): v is number => v !== null);
    const low = Math.min(...byMonth, ...remainder, 0);
    return {
      panels: [
        {
          kind: "lines",
          title: "Observed series and its trend",
          x: "month",
          y: "value",
          series: [
            { name: "observed", pts: pts(series), tone: "a" },
            { name: "trend", pts: pts(trend), tone: "b", dashed: true },
          ],
        },
        {
          kind: "lines",
          title: "Season and remainder",
          x: "month",
          y: "value",
          yMin: Math.floor(low - 1),
          series: [
            { name: "season", pts: range(T).map((t) => [t, byMonth[t % 12]!]), tone: "c" },
            { name: "remainder", pts: pts(rest), tone: "e", dashed: true },
          ],
        },
      ],
      stats: [
        ["Trend change per month", round((trend[T - 7]! - trend[6]!) / (T - 13), 2)],
        ["Seasonal swing", round(spread(byMonth), 1)],
        ["Remainder swing", round(spread(remainder), 1)],
      ],
      note: "A moving average over a full season removes the season; averaging each month of what is left gives the seasonal pattern.",
    };
  },
});
