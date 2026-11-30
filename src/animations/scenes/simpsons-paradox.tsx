"use client";
import { useState } from "react";
import { SceneShell, Slider, Toggle, Stat, type SceneProps } from "../runtime/scene-shell";
import { Plot2D, LegendItem, useScales } from "../engines/plot2d";
import { Segment } from "../engines/distribution";
import { SIMPSON, pooledRate } from "../lib/inference";

/** A circle for the new treatment, a square for the old one; size shows the number of cases. */
function Mark({ x, y, share, isNew }: { x: number; y: number; share: number; isNew: boolean }) {
  const { sx, sy } = useScales();
  const r = 4 + 12 * Math.sqrt(share);
  return isNew ? (
    <circle aria-hidden cx={sx(x)} cy={sy(y)} r={r} fill="var(--series-1)" />
  ) : (
    <rect aria-hidden x={sx(x) - r} y={sy(y) - r} width={2 * r} height={2 * r} fill="var(--series-2)" />
  );
}

export default function SimpsonsParadox({ spec }: SceneProps) {
  const [newShare, setNewShare] = useState(0.9);
  const [oldShare, setOldShare] = useState(200 / 1020);
  const [combined, setCombined] = useState(true);
  const pooledNew = pooledRate(SIMPSON.newMild, SIMPSON.newSevere, newShare);
  const pooledOld = pooledRate(SIMPSON.oldMild, SIMPSON.oldSevere, oldShare);
  const pct = (v: number) => `${(100 * v).toFixed(1)}%`;
  const winner = pooledNew > pooledOld ? "new" : "old";
  return (
    <SceneShell
      spec={spec}
      onReset={() => {
        setNewShare(0.9);
        setOldShare(200 / 1020);
        setCombined(true);
      }}
      controls={
        <>
          <Slider
            label="Severe share, new treatment"
            value={newShare}
            min={0}
            max={1}
            step={0.05}
            onChange={setNewShare}
            format={pct}
          />
          <Slider
            label="Severe share, old treatment"
            value={oldShare}
            min={0}
            max={1}
            step={0.05}
            onChange={setOldShare}
            format={pct}
          />
          <Toggle label="Show the combined result" checked={combined} onChange={setCombined} />
        </>
      }
      readout={
        <>
          <Stat label="Mild: new, old" value={`${pct(SIMPSON.newMild)}, ${pct(SIMPSON.oldMild)}`} />
          <Stat label="Severe: new, old" value={`${pct(SIMPSON.newSevere)}, ${pct(SIMPSON.oldSevere)}`} />
          {combined && <Stat label="Overall: new, old" value={`${pct(pooledNew)}, ${pct(pooledOld)}`} />}
          {combined && (
            <p className="text-ink m-0 font-sans" aria-live="polite">
              {winner === "new" ? "Overall agrees with both groups" : "Overall reverses both groups"}
            </p>
          )}
        </>
      }
    >
      <Plot2D
        domain={{ x: [-0.06, 1.06], y: [0.4, 1] }}
        height={340}
        ticks={5}
        xTicks={[0, 0.2, 0.4, 0.6, 0.8, 1]}
        yTicks={[0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1]}
        xLabel="share of severe cases (0 all mild, 1 all severe)"
        yLabel="success rate"
        ariaLabel={`New treatment leads in both groups. Overall: new ${pct(pooledNew)}, old ${pct(pooledOld)}.`}
      >
        <Segment from={[0, SIMPSON.newMild]} to={[1, SIMPSON.newSevere]} color="var(--series-1)" />
        <Segment from={[0, SIMPSON.oldMild]} to={[1, SIMPSON.oldSevere]} color="var(--series-2)" dash="7 4" />
        <Mark x={0.02} y={SIMPSON.newMild} share={1 - newShare} isNew />
        <Mark x={0.02} y={SIMPSON.oldMild} share={1 - oldShare} isNew={false} />
        <Mark x={0.98} y={SIMPSON.newSevere} share={newShare} isNew />
        <Mark x={0.98} y={SIMPSON.oldSevere} share={oldShare} isNew={false} />
        {combined && (
          <>
            <Segment from={[newShare, 0.4]} to={[newShare, pooledNew]} color="var(--series-1)" dash="2 4" />
            <Segment from={[oldShare, 0.4]} to={[oldShare, pooledOld]} color="var(--series-2)" dash="2 4" />
            <Mark x={newShare} y={pooledNew} share={0.25} isNew />
            <Mark x={oldShare} y={pooledOld} share={0.25} isNew={false} />
          </>
        )}
      </Plot2D>
      <div className="flex flex-wrap gap-4 px-2 pt-1">
        <LegendItem color="var(--series-1)" label="New (circles, solid line)" />
        <LegendItem color="var(--series-2)" label="Old (squares, dashed line)" dash />
      </div>
    </SceneShell>
  );
}
