"use client";
import { useState } from "react";
import { SceneShell, Slider, Stat, type SceneProps } from "../runtime/scene-shell";
import { Plot2D, FnLine, Points } from "../engines/plot2d";
import { niceMax } from "../engines/distribution";
import { samplePerGroup } from "../lib/inference";

export default function MdeSampleSize({ spec }: SceneProps) {
  const [base, setBase] = useState(0.05);
  const [mde, setMde] = useState(0.5);
  const [daily, setDaily] = useState(5000);
  const [power, setPower] = useState(0.8);
  const size = (points: number) => samplePerGroup(base, points / 100, 0.05, power);
  const n = size(mde);
  const days = Math.ceil((2 * n) / daily);
  const top = niceMax((n * 2.5) / 1000);
  const fmt = (v: number) => v.toLocaleString("en-US");
  return (
    <SceneShell
      spec={spec}
      onReset={() => {
        setBase(0.05);
        setMde(0.5);
        setDaily(5000);
        setPower(0.8);
      }}
      controls={
        <>
          <Slider
            label="Baseline rate"
            value={base}
            min={0.01}
            max={0.5}
            step={0.01}
            onChange={setBase}
            format={(v) => `${Math.round(v * 100)}%`}
          />
          <Slider
            label="Minimum detectable effect (points)"
            value={mde}
            min={0.1}
            max={3}
            step={0.05}
            onChange={setMde}
            format={(v) => v.toFixed(2)}
          />
          <Slider
            label="Daily eligible users"
            value={daily}
            min={500}
            max={100000}
            step={500}
            onChange={setDaily}
            format={fmt}
          />
          <Slider
            label="Power"
            value={power}
            min={0.5}
            max={0.95}
            step={0.05}
            onChange={setPower}
            format={(v) => `${Math.round(v * 100)}%`}
          />
        </>
      }
      readout={
        <>
          <Stat label="Users per group" value={fmt(n)} />
          <Stat label="Users in total" value={fmt(2 * n)} />
          <Stat label="Days needed" value={fmt(days)} />
          <Stat label="Per group for half the effect" value={fmt(size(mde / 2))} />
        </>
      }
    >
      <Plot2D
        domain={{ x: [0.1, 3.1], y: [0, top] }}
        height={340}
        ticks={4}
        xTicks={[0.1, 0.6, 1.1, 1.6, 2.1, 2.6, 3.1]}
        xLabel="minimum detectable effect (percentage points)"
        yLabel="users per group (thousands)"
        ariaLabel={`Required sample against detectable effect; ${fmt(n)} users per group at ${mde} points`}
      >
        <FnLine f={(m) => size(m) / 1000} color="var(--series-1)" samples={400} />
        <Points points={[{ x: mde, y: n / 1000 }]} r={6} />
      </Plot2D>
    </SceneShell>
  );
}
