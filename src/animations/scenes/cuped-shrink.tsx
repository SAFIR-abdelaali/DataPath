"use client";
import { useState } from "react";
import { SceneShell, Slider, Toggle, ActionButton, Stat, type SceneProps } from "../runtime/scene-shell";
import { Plot2D, useScales, LegendItem } from "../engines/plot2d";
import { Segment, VLine } from "../engines/distribution";
import { cupedData, slope } from "../lib/inference";

function Cloud({ users }: { users: { x: number; y: number; treated: boolean }[] }) {
  const { sx, sy } = useScales();
  const c = (v: number) => Math.max(-3.4, Math.min(3.4, v));
  return (
    <g aria-hidden>
      {users.map((u, i) =>
        u.treated ? (
          <rect
            key={i}
            x={sx(c(u.x)) - 2.8}
            y={sy(c(u.y)) - 2.8}
            width={5.6}
            height={5.6}
            fill="var(--series-2)"
          />
        ) : (
          <circle key={i} cx={sx(c(u.x))} cy={sy(c(u.y))} r={3} fill="var(--series-1)" />
        ),
      )}
    </g>
  );
}

export default function CupedShrink({ spec }: SceneProps) {
  const [rho, setRho] = useState(0.7);
  const [effect, setEffect] = useState(0.3);
  const [apply, setApply] = useState(false);
  const [seed, setSeed] = useState(2);
  const d = cupedData(rho, effect, seed);
  const shown = apply ? d.adjusted : d.users;
  const fit = slope(
    shown.map((u) => u.x),
    shown.map((u) => u.y),
  );
  const range = (e: { diff: number; se: number }) =>
    `${(e.diff - 1.96 * e.se).toFixed(2)} to ${(e.diff + 1.96 * e.se).toFixed(2)}`;
  const c = (v: number) => Math.max(-0.98, Math.min(1.48, v));
  return (
    <SceneShell
      spec={spec}
      onReset={() => {
        setRho(0.7);
        setEffect(0.3);
        setApply(false);
        setSeed(2);
      }}
      controls={
        <>
          <Slider
            label="Correlation with the earlier period"
            value={rho}
            min={0}
            max={0.95}
            step={0.05}
            onChange={setRho}
            format={(v) => v.toFixed(2)}
          />
          <Slider
            label="True effect"
            value={effect}
            min={0}
            max={1}
            step={0.05}
            onChange={setEffect}
            format={(v) => v.toFixed(2)}
          />
          <Toggle label="Apply CUPED" checked={apply} onChange={setApply} />
          <ActionButton onClick={() => setSeed((s) => s + 1)}>New experiment</ActionButton>
        </>
      }
      readout={
        <>
          <Stat label="Raw interval" value={range(d.raw)} />
          <Stat label="CUPED interval" value={range(d.cuped)} />
          <Stat label="Variance kept" value={`${(100 * (d.cuped.se / d.raw.se) ** 2).toFixed(0)}%`} />
          <Stat label="Theory 1 − ρ²" value={`${(100 * (1 - rho * rho)).toFixed(0)}%`} />
        </>
      }
    >
      <Plot2D
        domain={{ x: [-3.5, 3.5], y: [-3.5, 3.5] }}
        height={300}
        ticks={7}
        xLabel="before the experiment"
        yLabel={apply ? "adjusted outcome" : "outcome"}
        ariaLabel={`Outcome against earlier behavior for both variants${apply ? " after adjustment" : ""}; fitted slope ${fit.slope.toFixed(2)}`}
      >
        <Cloud users={shown} />
        <Segment from={[-3.5, fit.intercept - 3.5 * fit.slope]} to={[3.5, fit.intercept + 3.5 * fit.slope]} />
      </Plot2D>
      <div className="flex flex-wrap gap-4 px-2 py-1">
        <LegendItem color="var(--series-1)" label="Control (circles)" />
        <LegendItem color="var(--series-2)" label="Treatment (squares)" />
      </div>
      <Plot2D
        domain={{ x: [-1, 1.5], y: [0, 3] }}
        height={120}
        ticks={5}
        xTicks={[-1, -0.5, 0, 0.5, 1, 1.5]}
        yTicks={[]}
        xLabel="estimated effect, 95% interval (top raw, bottom CUPED)"
        ariaLabel={`Raw effect ${d.raw.diff.toFixed(2)}, CUPED effect ${d.cuped.diff.toFixed(2)}, true ${effect.toFixed(2)}`}
      >
        <Segment
          from={[c(d.raw.diff - 1.96 * d.raw.se), 2]}
          to={[c(d.raw.diff + 1.96 * d.raw.se), 2]}
          color="var(--ink-muted)"
          width={5}
        />
        <Segment
          from={[c(d.cuped.diff - 1.96 * d.cuped.se), 1]}
          to={[c(d.cuped.diff + 1.96 * d.cuped.se), 1]}
          color="var(--series-1)"
          width={5}
        />
        <Segment from={[c(d.raw.diff), 1.7]} to={[c(d.raw.diff), 2.3]} width={3} />
        <Segment from={[c(d.cuped.diff), 0.7]} to={[c(d.cuped.diff), 1.3]} width={3} />
        <VLine x={effect} dash="3 3" label="true" />
      </Plot2D>
    </SceneShell>
  );
}
