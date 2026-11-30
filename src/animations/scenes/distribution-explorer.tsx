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
import { Plot2D, FnLine, LegendItem, Points } from "../engines/plot2d";
import { Bars, VLine, massBars, niceMax } from "../engines/distribution";
import { DISTRIBUTIONS, histogram, type DistId } from "../lib/stats";
import { rng } from "../lib/data";

const DRAWS = 500;
const ids = Object.keys(DISTRIBUTIONS) as DistId[];
const defaults = (id: DistId) => DISTRIBUTIONS[id].params.map((p) => p.value);

/** Axis window and ticks; counts get half a unit of room so the end bars are not cut. */
function frame(id: DistId): { x: [number, number]; ticks: number[] } {
  const [lo, hi] = DISTRIBUTIONS[id].domain;
  const step = (hi - lo) / (hi - lo === 1 ? 5 : hi - lo === 16 ? 4 : 5);
  const ticks = Array.from({ length: Math.round((hi - lo) / step) + 1 }, (_, i) =>
    Number((lo + i * step).toFixed(2)),
  );
  if (id === "bernoulli") return { x: [-0.6, 1.6], ticks: [0, 1] };
  return DISTRIBUTIONS[id].discrete ? { x: [lo - 0.6, hi + 0.6], ticks } : { x: [lo, hi], ticks };
}

export default function DistributionExplorer({ spec }: SceneProps) {
  const [id, setId] = useState<DistId>("binomial");
  const [params, setParams] = useState(defaults("binomial"));
  const [overlay, setOverlay] = useState(false);
  const [seed, setSeed] = useState(7);
  const d = DISTRIBUTIONS[id];
  const { x, ticks } = frame(id);
  const [lo, hi] = d.domain;
  const mean = d.mean(params);
  const variance = d.variance(params);

  const sample = useMemo(() => {
    const dist = DISTRIBUTIONS[id];
    const r = rng(seed);
    return Array.from({ length: DRAWS }, () => dist.sample(params, r));
  }, [id, params, seed]);
  const shares = useMemo(
    () =>
      d.discrete
        ? Array.from({ length: hi - lo + 1 }, (_, i) => ({
            x: lo + i,
            y: sample.filter((v) => v === lo + i).length / DRAWS,
          }))
        : [],
    [d.discrete, sample, lo, hi],
  );
  const bins = d.discrete ? [] : histogram(sample, lo, hi, 32);
  const peak = Math.max(
    ...Array.from({ length: d.discrete ? hi - lo + 1 : 201 }, (_, i) =>
      d.pdf(d.discrete ? lo + i : lo + ((hi - lo) * (i + 0.5)) / 201, params),
    ),
    ...(overlay ? (d.discrete ? shares.map((s) => s.y) : bins.map((b) => b.density)) : [0]),
  );
  const top = niceMax(peak * 1.05, 5);

  return (
    <SceneShell
      spec={spec}
      onReset={() => {
        setId("binomial");
        setParams(defaults("binomial"));
        setOverlay(false);
        setSeed(7);
      }}
      controls={
        <>
          <ActionButton
            onClick={() => {
              setOverlay(true);
              setSeed((s) => s + 17);
            }}
          >
            New sample
          </ActionButton>
          <Segmented
            label="Family"
            value={id}
            onChange={(v) => {
              setId(v);
              setParams(defaults(v));
            }}
            options={ids.map((k) => ({ value: k, label: DISTRIBUTIONS[k].label }))}
          />
          {d.params.map((p, i) => (
            <Slider
              key={`${id}-${p.label}`}
              label={p.label}
              value={params[i]!}
              min={p.min}
              max={p.max}
              step={p.step}
              onChange={(v) => setParams((old) => old.map((o, j) => (j === i ? v : o)))}
              format={(v) => String(Number(v.toFixed(2)))}
            />
          ))}
          <Toggle label={`Overlay ${DRAWS} simulated draws`} checked={overlay} onChange={setOverlay} />
        </>
      }
      readout={
        <>
          <Stat label="Kind" value={d.discrete ? "discrete" : "continuous"} />
          <Stat label="Mean" value={mean === null ? "does not exist" : mean.toFixed(3)} />
          <Stat
            label="Variance"
            value={variance === null ? (mean === null ? "does not exist" : "infinite") : variance.toFixed(3)}
          />
        </>
      }
    >
      <Plot2D
        domain={{ x, y: [0, top] }}
        xTicks={ticks}
        height={370}
        ticks={5}
        xLabel="value"
        yLabel={d.discrete ? "probability" : "density"}
        ariaLabel={`${d.label} distribution with parameters ${params.join(" and ")}.`}
      >
        {d.discrete ? (
          <>
            <Bars bars={massBars((k) => d.pdf(k, params), lo, hi)} opacity={0.85} />
            {overlay && <Points points={shares} color="var(--series-2)" r={4} />}
          </>
        ) : (
          <>
            {overlay && (
              <Bars
                bars={bins.map((b) => ({ x0: b.x0, x1: b.x1, y: b.density }))}
                color="var(--series-2)"
                opacity={0.45}
              />
            )}
            <FnLine f={(v) => d.pdf(v, params)} color="var(--series-1)" width={2.5} samples={400} />
          </>
        )}
        {mean !== null && <VLine x={mean} label="mean" dash="5 4" width={1.5} />}
      </Plot2D>
      <div className="flex flex-wrap gap-4 px-2 pt-1">
        <LegendItem
          color="var(--series-1)"
          label={d.discrete ? "Exact probability (bars)" : "Density (line)"}
        />
        {overlay && (
          <LegendItem
            color="var(--series-2)"
            label={d.discrete ? "Sample shares (dots)" : "Sample histogram"}
          />
        )}
        <LegendItem color="var(--ink-primary)" label="Mean" dash />
        <span className="text-ink-secondary text-xs">Values beyond the window are not shown.</span>
      </div>
    </SceneShell>
  );
}
