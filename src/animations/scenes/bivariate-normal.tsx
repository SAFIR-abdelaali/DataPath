"use client";
import { useState } from "react";
import { SceneShell, Slider, Stat, type SceneProps } from "../runtime/scene-shell";
import { Plot2D, FnLine, LegendItem } from "../engines/plot2d";
import { Series, VLine, niceMax } from "../engines/distribution";
import { conditionalOf } from "../lib/stats";
import { normalPdf } from "../lib/ml-eval";

const DEFAULTS = { rho: 0.6, sx: 1, sy: 2, x: 1 };
const RANGE = 6;

export default function BivariateNormal({ spec }: SceneProps) {
  const [rho, setRho] = useState(DEFAULTS.rho);
  const [sx, setSx] = useState(DEFAULTS.sx);
  const [sy, setSy] = useState(DEFAULTS.sy);
  const [x, setX] = useState(DEFAULTS.x);
  const c = conditionalOf(x, sx, sy, rho);
  const marginal = (v: number) => normalPdf(v / sy) / sy;
  const conditional = (v: number) => normalPdf((v - c.mean) / c.sd) / c.sd;
  const top = niceMax(Math.max(marginal(0), conditional(c.mean)) * 1.05, 4);
  // contour of constant density: all points at Mahalanobis distance k
  const ellipse = (k: number): [number, number][] =>
    Array.from({ length: 121 }, (_, i) => {
      const t = (2 * Math.PI * i) / 120;
      const u = Math.cos(t);
      const w = Math.sin(t);
      return [k * sx * u, k * sy * (rho * u + Math.sqrt(1 - rho * rho) * w)];
    });
  const two = (v: number) => v.toFixed(2);

  return (
    <SceneShell
      spec={spec}
      onReset={() => {
        setRho(DEFAULTS.rho);
        setSx(DEFAULTS.sx);
        setSy(DEFAULTS.sy);
        setX(DEFAULTS.x);
      }}
      controls={
        <>
          <Slider
            label="Correlation ρ"
            value={rho}
            min={-0.95}
            max={0.95}
            step={0.05}
            onChange={setRho}
            format={two}
          />
          <Slider label="SD of x" value={sx} min={0.5} max={2} step={0.25} onChange={setSx} format={two} />
          <Slider label="SD of y" value={sy} min={0.5} max={2} step={0.25} onChange={setSy} format={two} />
          <Slider
            label="Condition on x ="
            value={x}
            min={-3}
            max={3}
            step={0.25}
            onChange={setX}
            format={two}
          />
        </>
      }
      readout={
        <>
          <Stat label="y given x: mean" value={two(c.mean)} />
          <Stat label="y given x: SD" value={two(c.sd)} />
          <Stat label="y overall: mean, SD" value={`0.00, ${two(sy)}`} />
          <Stat label="Variance remaining" value={`${(100 * (1 - rho * rho)).toFixed(0)}%`} />
        </>
      }
    >
      <Plot2D
        domain={{ x: [-RANGE, RANGE], y: [-RANGE, RANGE] }}
        height={300}
        ticks={4}
        xLabel="x"
        yLabel="y"
        ariaLabel={`Density contours with a vertical slice at x = ${two(x)}.`}
      >
        {[1, 2, 3].map((k) => (
          <Series key={k} points={ellipse(k)} color="var(--series-1)" width={k === 1 ? 2.5 : 1.5} />
        ))}
        <Series
          points={[
            [-RANGE, -RANGE * rho * (sy / sx)],
            [RANGE, RANGE * rho * (sy / sx)],
          ]}
          color="var(--series-3)"
          dash="8 4"
        />
        <VLine x={x} color="var(--series-2)" width={2.5} label="slice" />
      </Plot2D>
      <Plot2D
        domain={{ x: [-RANGE, RANGE], y: [0, top] }}
        height={200}
        ticks={4}
        xLabel="y"
        yLabel="density"
        ariaLabel={`Marginal density of y and conditional density given x, with mean ${two(c.mean)} and standard deviation ${two(c.sd)}.`}
      >
        <FnLine f={marginal} color="var(--ink-muted)" dash="5 4" samples={240} />
        <FnLine f={conditional} color="var(--series-2)" width={2.5} samples={320} />
        <VLine x={c.mean} color="var(--series-2)" dash="3 3" width={1.5} />
      </Plot2D>
      <div className="flex flex-wrap gap-4 px-2 pt-1">
        <LegendItem color="var(--series-1)" label="Contours at 1, 2 and 3 SD" />
        <LegendItem color="var(--series-3)" label="Mean of y given x" dash />
        <LegendItem color="var(--series-2)" label="Conditional density" />
        <LegendItem color="var(--ink-muted)" label="Marginal density" dash />
      </div>
    </SceneShell>
  );
}
