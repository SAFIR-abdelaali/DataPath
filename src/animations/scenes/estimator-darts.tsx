"use client";
import { useState } from "react";
import { SceneShell, Slider, ActionButton, Stat, type SceneProps } from "../runtime/scene-shell";
import { Plot2D, Points, useScales } from "../engines/plot2d";
import { darts } from "../lib/inference";

function Target() {
  const { sx, sy } = useScales();
  return (
    <g aria-hidden>
      {[1, 2, 3].map((r) => (
        <circle key={r} cx={sx(0)} cy={sy(0)} r={sx(r) - sx(0)} fill="none" stroke="var(--line-axis)" />
      ))}
      <path
        d={`M${sx(-0.25)},${sy(0)}H${sx(0.25)}M${sx(0)},${sy(-0.25)}V${sy(0.25)}`}
        stroke="var(--ink-primary)"
        strokeWidth={2}
      />
    </g>
  );
}

export default function EstimatorDarts({ spec }: SceneProps) {
  const [bias, setBias] = useState(1.2);
  const [spread, setSpread] = useState(2);
  const [n, setN] = useState(4);
  const [seed, setSeed] = useState(2);
  const d = darts(bias, spread, n, seed);
  return (
    <SceneShell
      spec={spec}
      onReset={() => {
        setBias(1.2);
        setSpread(2);
        setN(4);
        setSeed(2);
      }}
      controls={
        <>
          <Slider
            label="Bias"
            value={bias}
            min={0}
            max={2.5}
            step={0.1}
            onChange={setBias}
            format={(v) => v.toFixed(1)}
          />
          <Slider
            label="Spread per observation"
            value={spread}
            min={0.5}
            max={3}
            step={0.1}
            onChange={setSpread}
            format={(v) => v.toFixed(1)}
          />
          <Slider label="Sample size" value={n} min={1} max={36} onChange={setN} />
          <ActionButton primary onClick={() => setSeed((s) => s + 1)}>
            Throw new estimates
          </ActionButton>
        </>
      }
      readout={
        <>
          <Stat label="Bias²" value={d.bias2.toFixed(2)} />
          <Stat label="Variance" value={d.variance.toFixed(2)} />
          <Stat label="Mean squared error" value={d.mse.toFixed(2)} />
        </>
      }
    >
      <div className="mx-auto max-w-[26rem]">
        <Plot2D
          domain={{ x: [-4, 4], y: [-4, 4] }}
          width={420}
          height={406}
          ticks={4}
          ariaLabel={`Sixty estimates around the true value at the center. Bias ${bias.toFixed(1)}, mean squared error ${d.mse.toFixed(2)}.`}
        >
          <Target />
          <Points points={d.points} r={4} />
        </Plot2D>
      </div>
    </SceneShell>
  );
}
