"use client";
import { useMemo, useState } from "react";
import { SceneShell, Slider, Segmented, ActionButton, Stat, type SceneProps } from "../runtime/scene-shell";
import { Plot2D, Points } from "../engines/plot2d";
import { Bars, VLine, niceMax } from "../engines/distribution";
import { bootstrapStats, percentileInterval } from "../lib/inference";
import { histogram, mean, median, quantile, skewedSample } from "../lib/stats";

const STATS = { mean, median, p90: (v: number[]) => quantile(v, 0.9) };
type Kind = keyof typeof STATS;

export default function BootstrapResample({ spec }: SceneProps) {
  const [kind, setKind] = useState<Kind>("median");
  const [n, setN] = useState(30);
  const [count, setCount] = useState(1);
  const data = useMemo(() => skewedSample(n, 1.5, 4).map((v) => Math.min(99, Math.max(1, v))), [n]);
  const stats = useMemo(() => bootstrapStats(data, STATS[kind], count, 11), [data, kind, count]);
  const bins = histogram(stats, 0, 100, 50);
  const bars = bins.map((b) => ({ x0: b.x0, x1: b.x1, y: b.count }));
  const top = niceMax(Math.max(4, ...bars.map((b) => b.y)));
  const [lo, hi] = percentileInterval(stats);
  const observed = STATS[kind](data);
  return (
    <SceneShell
      spec={spec}
      onReset={() => {
        setKind("median");
        setN(30);
        setCount(1);
      }}
      controls={
        <>
          <Segmented
            label="Statistic"
            value={kind}
            onChange={setKind}
            options={[
              { value: "mean", label: "Mean" },
              { value: "median", label: "Median" },
              { value: "p90", label: "90th pct" },
            ]}
          />
          <Slider label="Sample size" value={n} min={5} max={100} onChange={setN} />
          <ActionButton onClick={() => setCount((c) => c + 1)}>Draw one resample</ActionButton>
          <ActionButton primary onClick={() => setCount((c) => Math.min(5000, c + 1000))}>
            Draw a thousand
          </ActionButton>
        </>
      }
      readout={
        <>
          <Stat label="Observed statistic" value={observed.toFixed(1)} />
          <Stat label="Resamples" value={count} />
          <Stat
            label="95% percentile interval"
            value={count < 100 ? "need 100+" : `${lo.toFixed(1)} to ${hi.toFixed(1)}`}
          />
        </>
      }
    >
      <Plot2D
        domain={{ x: [0, 100], y: [0, 3] }}
        height={100}
        ticks={4}
        yTicks={[]}
        xLabel="original data"
        ariaLabel={`The ${n} observed values`}
      >
        <Points points={data.map((x, i) => ({ x, y: 0.6 + (i % 5) * 0.45 }))} r={3} />
      </Plot2D>
      <Plot2D
        domain={{ x: [0, 100], y: [0, top] }}
        height={250}
        ticks={4}
        xLabel="resampled statistic"
        yLabel="count"
        ariaLabel={`Histogram of ${count} bootstrap statistics around ${observed.toFixed(1)}`}
      >
        <Bars bars={bars} />
        <VLine x={observed} label="observed" />
        {count >= 100 && <VLine x={lo} color="var(--accent)" dash="5 4" />}
        {count >= 100 && <VLine x={hi} color="var(--accent)" dash="5 4" />}
      </Plot2D>
    </SceneShell>
  );
}
