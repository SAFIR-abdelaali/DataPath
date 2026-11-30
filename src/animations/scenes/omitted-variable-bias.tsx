"use client";
import { useState } from "react";
import { SceneShell, Slider, Toggle, Stat, type SceneProps } from "../runtime/scene-shell";
import { Plot2D, FnLine, LegendItem, useScales } from "../engines/plot2d";
import { confoundedData, slope, twoSlopes } from "../lib/inference";

function Cloud({ x, y, high }: { x: number[]; y: number[]; high: boolean[] }) {
  const { sx, sy } = useScales();
  return (
    <g aria-hidden>
      {x.map((v, i) =>
        high[i] ? (
          <rect key={i} x={sx(v) - 3.5} y={sy(y[i]!) - 3.5} width={7} height={7} fill="var(--series-2)" />
        ) : (
          <circle key={i} cx={sx(v)} cy={sy(y[i]!)} r={3.8} fill="var(--series-1)" />
        ),
      )}
    </g>
  );
}

export default function OmittedVariableBias({ spec }: SceneProps) {
  const [gamma, setGamma] = useState(2.5);
  const [link, setLink] = useState(1);
  const [include, setInclude] = useState(false);
  const { h, x, y } = confoundedData(gamma, link, 8);
  const short = slope(x, y);
  const [long, hidden] = twoSlopes(x, h, y);
  const delta = slope(x, h).slope;
  const mean = (v: number[]) => v.reduce((a, b) => a + b, 0) / v.length;
  const line = (level: number) => (u: number) => mean(y) + long * (u - mean(x)) + hidden * (level - mean(h));
  const clamp = (v: number, m: number) => Math.max(-m, Math.min(m, v));
  return (
    <SceneShell
      spec={spec}
      onReset={() => {
        setGamma(2.5);
        setLink(1);
        setInclude(false);
      }}
      controls={
        <>
          <Slider
            label="Effect of the hidden variable"
            value={gamma}
            min={0}
            max={4}
            step={0.25}
            onChange={setGamma}
            format={(v) => v.toFixed(2)}
          />
          <Slider
            label="Link between hidden variable and x"
            value={link}
            min={-1.5}
            max={1.5}
            step={0.25}
            onChange={setLink}
            format={(v) => v.toFixed(2)}
          />
          <Toggle label="Include the hidden variable" checked={include} onChange={setInclude} />
        </>
      }
      readout={
        <>
          <Stat label="True slope of x" value="−1.00" />
          <Stat label="Slope without it" value={short.slope.toFixed(2)} />
          <Stat label="Slope with it" value={long.toFixed(2)} />
          <Stat label="Bias formula γ·δ" value={(hidden * delta).toFixed(2)} />
        </>
      }
    >
      <Plot2D
        domain={{ x: [-3, 3], y: [-12, 12] }}
        height={340}
        ticks={4}
        xLabel="x"
        yLabel="outcome"
        ariaLabel={`Slope of x is ${short.slope.toFixed(2)} without the hidden variable and ${long.toFixed(2)} with it`}
      >
        <Cloud x={x.map((v) => clamp(v, 3))} y={y.map((v) => clamp(v, 12))} high={h.map((v) => v > 0)} />
        {include ? (
          <>
            <FnLine f={line(0.8)} color="var(--series-2)" dash="7 4" />
            <FnLine f={line(-0.8)} color="var(--series-1)" />
          </>
        ) : (
          <FnLine f={(u) => short.intercept + short.slope * u} color="var(--ink-primary)" width={2.5} />
        )}
      </Plot2D>
      <div className="flex flex-wrap gap-4 px-2 pt-1">
        <LegendItem color="var(--series-1)" label="Low hidden value (circles)" />
        <LegendItem color="var(--series-2)" label="High hidden value (squares)" dash />
      </div>
    </SceneShell>
  );
}
