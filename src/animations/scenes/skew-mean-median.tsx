"use client";
import { useMemo, useState } from "react";
import { SceneShell, Slider, Toggle, ActionButton, Stat, type SceneProps } from "../runtime/scene-shell";
import { Plot2D, LegendItem } from "../engines/plot2d";
import { Bars, VLine, niceMax } from "../engines/distribution";
import { histogram, mean, median, skewedSample } from "../lib/stats";

const N = 120;
const HI = 200;

export default function SkewMeanMedian({ spec }: SceneProps) {
  const [skew, setSkew] = useState(0);
  const [extreme, setExtreme] = useState(150);
  const [include, setInclude] = useState(false);
  const [seed, setSeed] = useState(4);
  const sample = useMemo(
    () => skewedSample(N, skew, seed).map((v) => Math.min(HI, Math.max(0, v))),
    [skew, seed],
  );
  const values = include ? [...sample, extreme] : sample;
  const bins = histogram(values, 0, HI, 50);
  const top = niceMax(Math.max(...bins.map((b) => b.count)), 4);
  const m = mean(values);
  const md = median(values);
  const below = values.filter((v) => v < m).length / values.length;

  return (
    <SceneShell
      spec={spec}
      onReset={() => {
        setSkew(0);
        setExtreme(150);
        setInclude(false);
        setSeed(4);
      }}
      controls={
        <>
          <ActionButton onClick={() => setSeed((s) => s + 11)}>New sample</ActionButton>
          <Slider
            label="Skew"
            value={skew}
            min={0}
            max={1}
            step={0.05}
            onChange={setSkew}
            format={(v) => v.toFixed(2)}
          />
          <Toggle label="Include one extreme value" checked={include} onChange={setInclude} />
          <Slider
            label="Extreme value"
            value={extreme}
            min={20}
            max={HI}
            step={5}
            onChange={(v) => {
              setExtreme(v);
              setInclude(true);
            }}
          />
        </>
      }
      readout={
        <>
          <Stat label="Observations" value={values.length} />
          <Stat label="Mean" value={m.toFixed(2)} />
          <Stat label="Median" value={md.toFixed(2)} />
          <Stat label="Mean − median" value={(m - md).toFixed(2)} />
          <Stat label="Below the mean" value={`${(100 * below).toFixed(0)}%`} />
        </>
      }
    >
      <Plot2D
        domain={{ x: [0, HI], y: [0, top] }}
        height={360}
        ticks={4}
        xLabel="value"
        yLabel="observations per bin"
        ariaLabel={`Histogram with mean ${m.toFixed(1)} and median ${md.toFixed(1)}.`}
      >
        <Bars
          bars={bins.map((b) => ({
            x0: b.x0,
            x1: b.x1,
            y: b.count,
            marked: include && extreme >= b.x0 && (extreme < b.x1 || (b.x1 === HI && extreme === HI)),
          }))}
        />
        <VLine x={md} color="var(--series-3)" label="median" dash="6 4" width={2.5} />
        <VLine x={m} label="mean" width={2.5} row={1} />
      </Plot2D>
      <div className="flex flex-wrap gap-4 px-2 pt-1">
        <LegendItem color="var(--ink-primary)" label="Mean" />
        <LegendItem color="var(--series-3)" label="Median" dash />
        <LegendItem color="var(--series-2)" label="Bin holding the extreme value (outlined)" />
      </div>
    </SceneShell>
  );
}
