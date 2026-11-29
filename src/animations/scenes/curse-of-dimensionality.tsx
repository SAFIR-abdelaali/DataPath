"use client";
import { useMemo, useState } from "react";
import { SceneShell, Slider, Stat, type SceneProps } from "../runtime/scene-shell";
import { Plot2D, FnLine, LegendItem, useScales } from "../engines/plot2d";
import { rng } from "../lib/data";

/** Simulate n uniform points in the unit p-cube; distances from one query point to all others. */
function distances(p: number, n = 300, seed = 7) {
  const r = rng(seed + p);
  const q = Array.from({ length: p }, () => r());
  return Array.from({ length: n }, () => {
    let s = 0;
    for (let j = 0; j < p; j++) s += (r() - q[j]!) ** 2;
    return Math.sqrt(s / p); // normalized by √p so histograms share an axis
  });
}

function Histogram({ ds, bins = 30 }: { ds: number[]; bins?: number }) {
  const { sx, sy } = useScales();
  const counts = new Array(bins).fill(0) as number[];
  for (const d of ds) counts[Math.min(bins - 1, Math.floor((d / 0.8) * bins))]!++;
  const max = Math.max(...counts);
  return (
    <g>
      {counts.map((c, i) => (
        <rect
          key={i}
          x={sx((i / bins) * 0.8) + 1}
          y={sy(c / max)}
          width={Math.max(0, sx(0.8 / bins) - sx(0) - 2)}
          height={sy(0) - sy(c / max)}
          fill="var(--series-1)"
          rx={1}
        />
      ))}
    </g>
  );
}

function Marker({ x }: { x: number }) {
  const { sx, pad, H } = useScales();
  return (
    <line
      x1={sx(x)}
      x2={sx(x)}
      y1={pad.t}
      y2={H - pad.b}
      stroke="var(--accent)"
      strokeWidth={2}
      strokeDasharray="4 3"
    />
  );
}

export default function CurseOfDimensionality({ spec }: SceneProps) {
  const [p, setP] = useState(2);
  const [frac, setFrac] = useState(0.01);
  const ds = useMemo(() => distances(p), [p]);
  const ratio = Math.min(...ds) / Math.max(...ds);
  const edge = frac ** (1 / p);

  return (
    <SceneShell
      spec={spec}
      controls={
        <>
          <Slider label="Dimensions p" value={p} min={1} max={200} onChange={setP} />
          <Slider
            label="Neighborhood holds this share of data"
            value={frac}
            min={0.001}
            max={0.2}
            step={0.001}
            onChange={setFrac}
            format={(v) => `${(v * 100).toFixed(1)}%`}
          />
        </>
      }
      readout={
        <>
          <Stat label="Required edge length" value={`${(edge * 100).toFixed(0)}% of each axis`} />
          <Stat label="Nearest ÷ farthest distance" value={ratio.toFixed(2)} />
          <p className="text-ink-muted m-0 font-sans text-[11px]">
            As the ratio approaches 1, the nearest neighbor is barely nearer than the farthest point.
          </p>
        </>
      }
    >
      <Plot2D
        domain={{ x: [1, 200], y: [0, 1] }}
        height={210}
        xLabel="dimensions p"
        yLabel="edge length"
        ticks={4}
        ariaLabel="Edge length of a cube holding a fixed share of uniform data, by dimension"
      >
        <FnLine f={(d) => frac ** (1 / d)} color="var(--series-1)" samples={300} />
        <Marker x={p} />
      </Plot2D>
      <Plot2D
        domain={{ x: [0, 0.8], y: [0, 1.05] }}
        height={190}
        xLabel="distance to a query point (÷ √p)"
        yLabel="relative count"
        ticks={4}
        ariaLabel={`Histogram of distances from one point to 300 random points in ${p} dimensions`}
      >
        <Histogram ds={ds} />
      </Plot2D>
      <div className="flex flex-wrap gap-4 px-2 pt-1">
        <LegendItem color="var(--series-1)" label="Edge length = share^(1/p)" />
        <LegendItem color="var(--accent)" label="Current p" dash />
      </div>
    </SceneShell>
  );
}
