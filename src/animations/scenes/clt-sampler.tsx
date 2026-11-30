"use client";
import { useMemo, useState } from "react";
import {
  SceneShell,
  Slider,
  Segmented,
  Toggle,
  ActionButton,
  Stat,
  type SceneProps,
} from "../runtime/scene-shell";
import { Plot2D, FnLine, LegendItem } from "../engines/plot2d";
import { AreaUnder, Bars, VLine, niceMax } from "../engines/distribution";
import { POPULATIONS, histogram, mean, quantile, sampleMeans, sd, type PopulationId } from "../lib/stats";
import { normalPdf } from "../lib/ml-eval";

const BATCH = 200;
const MAX_DRAWS = 4000;
const ids = Object.keys(POPULATIONS) as PopulationId[];

export default function CltSampler({ spec }: SceneProps) {
  const [population, setPopulation] = useState<PopulationId>("skewed");
  const [n, setN] = useState(5);
  const [draws, setDraws] = useState(BATCH * 2);
  const [curve, setCurve] = useState(true);
  const info = POPULATIONS[population];
  const means = useMemo(() => sampleMeans(population, n, draws, 3), [population, n, draws]);
  const [lo, hi] = info.domain;
  const bins = histogram(means, lo, hi, 64);
  const se = info.sd === null ? null : info.sd / Math.sqrt(n);
  const normal = (x: number) => (se === null ? 0 : normalPdf((x - info.mean!) / se) / se);
  const top = niceMax(
    Math.max(...bins.map((b) => b.density), curve && se !== null ? normal(info.mean!) : 0) * 1.05,
    4,
  );
  const popTop = niceMax(
    Math.max(...Array.from({ length: 200 }, (_, i) => info.density(lo + ((hi - lo) * i) / 199))) * 1.05,
    2,
  );
  const iqr = quantile(means, 0.75) - quantile(means, 0.25);
  const outside = means.filter((m) => m < lo || m > hi).length;

  return (
    <SceneShell
      spec={spec}
      onReset={() => {
        setPopulation("skewed");
        setN(5);
        setDraws(BATCH * 2);
        setCurve(true);
      }}
      controls={
        <>
          <ActionButton primary onClick={() => setDraws((d) => Math.min(MAX_DRAWS, d + BATCH))}>
            Draw {BATCH} more samples
          </ActionButton>
          <Segmented
            label="Population"
            value={population}
            onChange={(v) => {
              setPopulation(v);
              setDraws(BATCH * 2);
            }}
            options={ids.map((k) => ({ value: k, label: POPULATIONS[k].label }))}
          />
          <Slider label="Sample size n" value={n} min={1} max={100} onChange={setN} />
          <Toggle label="Show the normal approximation" checked={curve} onChange={setCurve} />
        </>
      }
      readout={
        <>
          <Stat label="Samples drawn" value={draws} />
          <Stat
            label="Mean of the means"
            value={info.mean === null ? "no true mean" : mean(means).toFixed(3)}
          />
          <Stat label="SD of the means" value={se === null ? "does not settle" : sd(means).toFixed(3)} />
          <Stat label="Predicted σ/√n" value={se === null ? "none" : se.toFixed(3)} />
          <Stat label="Middle half width" value={iqr.toFixed(3)} />
          {outside > 0 && <Stat label="Outside the window" value={outside} />}
        </>
      }
    >
      <Plot2D
        domain={{ x: info.domain, y: [0, popTop] }}
        height={160}
        ticks={4}
        yLabel="density"
        ariaLabel={`Density of the ${info.label.toLowerCase()} population.`}
      >
        <AreaUnder f={info.density} from={lo} to={hi} samples={400} />
        <FnLine f={info.density} color="var(--series-1)" samples={400} />
        {info.mean !== null && <VLine x={info.mean} dash="5 4" width={1.5} label="mean" />}
      </Plot2D>
      <Plot2D
        domain={{ x: info.domain, y: [0, top] }}
        height={250}
        ticks={4}
        xLabel="sample mean"
        yLabel="density"
        ariaLabel={`Histogram of ${draws} sample means, each from ${n} values.`}
      >
        <Bars
          bars={bins.map((b) => ({ x0: b.x0, x1: b.x1, y: b.density }))}
          color="var(--series-3)"
          gap={0.5}
        />
        {curve && se !== null && <FnLine f={normal} width={2.5} samples={300} />}
      </Plot2D>
      <div className="flex flex-wrap gap-4 px-2 pt-1">
        <LegendItem color="var(--series-1)" label="Population (top)" />
        <LegendItem color="var(--series-3)" label="Sample means (bottom)" />
        {se !== null ? (
          <LegendItem color="var(--ink-primary)" label="Normal with the predicted spread" />
        ) : (
          <span className="text-ink-secondary text-xs">No finite variance: the theorem does not apply.</span>
        )}
      </div>
    </SceneShell>
  );
}
