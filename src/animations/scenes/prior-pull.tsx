"use client";
import { useState } from "react";
import { SceneShell, Slider, Stat, type SceneProps } from "../runtime/scene-shell";
import { Plot2D, FnLine, LegendItem } from "../engines/plot2d";
import { VLine, niceMax } from "../engines/distribution";
import { betaPdf } from "../lib/inference";

export default function PriorPull({ spec }: SceneProps) {
  const [strength, setStrength] = useState(20);
  const [center, setCenter] = useState(0.3);
  const [n, setN] = useState(10);
  const [share, setShare] = useState(0.7);
  const h = Math.round(n * share);
  const a = 1 + strength * center;
  const b = 1 + strength * (1 - center);
  const prior = (p: number) => betaPdf(p, a, b);
  const posterior = (p: number) => betaPdf(p, a + h, b + n - h);
  const likelihood = (p: number) => betaPdf(p, h + 1, n - h + 1);
  const mle = h / n;
  const map = (a + h - 1) / (a + b + n - 2);
  const peak = Math.max(
    ...Array.from({ length: 99 }, (_, i) =>
      Math.max(prior((i + 1) / 100), posterior((i + 1) / 100), likelihood((i + 1) / 100)),
    ),
  );
  return (
    <SceneShell
      spec={spec}
      onReset={() => {
        setStrength(20);
        setCenter(0.3);
        setN(10);
        setShare(0.7);
      }}
      controls={
        <>
          <Slider
            label="Prior strength (pseudo-tosses)"
            value={strength}
            min={0}
            max={100}
            onChange={setStrength}
          />
          <Slider
            label="Prior center"
            value={center}
            min={0.05}
            max={0.95}
            step={0.05}
            onChange={setCenter}
            format={(v) => v.toFixed(2)}
          />
          <Slider label="Tosses" value={n} min={1} max={500} onChange={setN} />
          <Slider
            label="Share of heads"
            value={share}
            min={0}
            max={1}
            step={0.05}
            onChange={setShare}
            format={(v) => v.toFixed(2)}
          />
        </>
      }
      readout={
        <>
          <Stat label="Heads" value={`${h} of ${n}`} />
          <Stat label="Maximum likelihood" value={mle.toFixed(3)} />
          <Stat label="MAP" value={map.toFixed(3)} />
        </>
      }
    >
      <Plot2D
        domain={{ x: [0, 1], y: [0, niceMax(peak)] }}
        height={320}
        ticks={4}
        xLabel="probability of heads"
        yLabel="density"
        ariaLabel={`Prior, likelihood and posterior. MAP ${map.toFixed(2)}, maximum likelihood ${mle.toFixed(2)}.`}
      >
        <FnLine f={prior} color="var(--ink-muted)" dash="3 4" samples={200} />
        <FnLine f={likelihood} color="var(--series-2)" dash="8 4" samples={200} />
        <FnLine f={posterior} color="var(--series-1)" width={2.5} samples={200} />
        <VLine x={map} color="var(--series-1)" label="MAP" />
        <VLine x={mle} color="var(--series-2)" dash="8 4" label="MLE" row={1} />
      </Plot2D>
      <div className="flex flex-wrap gap-4 px-2 pt-1">
        <LegendItem color="var(--ink-muted)" label="Prior" dash />
        <LegendItem color="var(--series-2)" label="Likelihood (scaled)" dash />
        <LegendItem color="var(--series-1)" label="Posterior" />
      </div>
    </SceneShell>
  );
}
