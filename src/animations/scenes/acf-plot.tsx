"use client";
import { defineScene, num, flag, pick, random, range, mean, round } from "../kit";

export default defineScene({
  controls: [
    pick("kind", "Series", ["noise", "trend", "seasonal", "autoregressive"], "trend"),
    num("len", "Length", 40, 200, 120, 20),
    flag("diff", "Difference the series"),
  ],
  view: ({ n, on, s }) => {
    const next = random(21);
    const normal = () => Math.sqrt(-2 * Math.log(next() || 1e-9)) * Math.cos(2 * Math.PI * next());
    const raw: number[] = [];
    range(n("len")).forEach((t) => {
      const e = normal();
      if (s("kind") === "trend") raw.push(0.3 * t + 2 * e);
      else if (s("kind") === "seasonal") raw.push(6 * Math.sin((2 * Math.PI * t) / 12) + 1.5 * e);
      else if (s("kind") === "autoregressive") raw.push(0.8 * (raw[t - 1] ?? 0) + e);
      else raw.push(e);
    });
    const series = on("diff") ? raw.slice(1).map((v, i) => v - raw[i]!) : raw;
    const m = mean(series);
    const denom = series.reduce((a, v) => a + (v - m) ** 2, 0) || 1;
    const acf = range(18).map((k) => {
      const lag = k + 1;
      let top = 0;
      for (let t = lag; t < series.length; t++) top += (series[t]! - m) * (series[t - lag]! - m);
      return top / denom;
    });
    const band = 1.96 / Math.sqrt(series.length);
    const outside = acf.filter((v) => Math.abs(v) > band).length;
    return {
      panels: [
        {
          kind: "lines",
          title: "Series",
          x: "time",
          y: "value",
          yMin: Math.min(...series) - 0.5,
          series: [
            { name: on("diff") ? "differences" : "series", pts: series.map((v, i) => [i, v]), tone: "a" },
          ],
        },
        {
          kind: "bars",
          title: `Autocorrelation by lag (noise band ±${band.toFixed(2)}; striped bars are negative)`,
          max: 1,
          items: acf.map((v, i) => ({
            label: `lag ${i + 1}`,
            value: v,
            text: v.toFixed(2),
            tone: Math.abs(v) > band ? "b" : "muted",
          })),
        },
      ],
      stats: [
        ["Lag 1", round(acf[0]!, 2)],
        ["Lag 12", round(acf[11]!, 2)],
        ["Lags outside the band", outside],
      ],
      note:
        s("kind") === "trend" && !on("diff")
          ? "A trend makes autocorrelations large and slowly falling at every lag."
          : s("kind") === "seasonal"
            ? "A season shows as peaks at its period and troughs half way."
            : on("diff") && s("kind") === "noise"
              ? "Differencing noise that needed none creates a negative first lag."
              : "Bars within the band are consistent with no correlation at that lag.",
    };
  },
});
