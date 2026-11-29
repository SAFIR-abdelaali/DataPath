"use client";
import { useCallback, useMemo, useState } from "react";
import { SceneShell, Slider, Toggle, Segmented, Stat, type SceneProps } from "../runtime/scene-shell";
import { Plot2D, LabeledPoints, Regions, ClassLegend, CLASS_COLOR, useScales } from "../engines/plot2d";
import { blobs, type Pt } from "../lib/data";
import { knnNeighbors, knnProba, type Metric } from "../lib/models";

const DATA = blobs(110, 21, 0.17);

function NeighborLines({ q, idx, radius, metric }: { q: Pt; idx: number[]; radius: number; metric: Metric }) {
  const { sx, sy } = useScales();
  const rx = Math.abs(sx(radius) - sx(0));
  const ry = Math.abs(sy(radius) - sy(0));
  return (
    <g aria-hidden>
      {metric === "euclidean" ? (
        <ellipse
          cx={sx(q.x)}
          cy={sy(q.y)}
          rx={rx}
          ry={ry}
          fill="none"
          stroke="var(--ink-secondary)"
          strokeDasharray="4 4"
        />
      ) : (
        <polygon
          points={`${sx(q.x)},${sy(q.y) - ry} ${sx(q.x) + rx},${sy(q.y)} ${sx(q.x)},${sy(q.y) + ry} ${sx(q.x) - rx},${sy(q.y)}`}
          fill="none"
          stroke="var(--ink-secondary)"
          strokeDasharray="4 4"
        />
      )}
      {idx.map((i) => (
        <line
          key={i}
          x1={sx(q.x)}
          y1={sy(q.y)}
          x2={sx(DATA[i]!.x)}
          y2={sy(DATA[i]!.y)}
          stroke="var(--ink-muted)"
          strokeWidth={1}
        />
      ))}
    </g>
  );
}

function Query({ q, label }: { q: Pt; label: 0 | 1 }) {
  const { sx, sy } = useScales();
  return (
    <g aria-hidden>
      <circle
        cx={sx(q.x)}
        cy={sy(q.y)}
        r={9}
        fill={CLASS_COLOR[label]}
        stroke="var(--ink-primary)"
        strokeWidth={2.5}
      />
      <text
        x={sx(q.x)}
        y={sy(q.y) + 3.5}
        textAnchor="middle"
        className="fill-[var(--surface-0)] text-[10px] font-bold"
      >
        ?
      </text>
    </g>
  );
}

export default function KnnVote({ spec }: SceneProps) {
  const [q, setQ] = useState<Pt>({ x: 0.5, y: 0.48 });
  const [k, setK] = useState(5);
  const [weighted, setWeighted] = useState(false);
  const [metric, setMetric] = useState<Metric>("euclidean");
  const [regions, setRegions] = useState(true);

  const nb = useMemo(() => knnNeighbors(DATA, q, k, metric), [q, k, metric]);
  const p1 = knnProba(DATA, q, k, weighted, metric);
  const votes1 = nb.filter((n) => DATA[n.i]!.label === 1).length;
  const label: 0 | 1 = p1 >= 0.5 ? 1 : 0;
  const proba = useCallback((pt: Pt) => knnProba(DATA, pt, k, weighted, metric), [k, weighted, metric]);

  return (
    <SceneShell
      spec={spec}
      onReset={() => {
        setQ({ x: 0.5, y: 0.48 });
        setK(5);
      }}
      controls={
        <>
          <p className="text-ink-secondary m-0">Click or tap anywhere to place the query point.</p>
          <Slider label="k (neighbors)" value={k} min={1} max={51} step={2} onChange={setK} />
          <Toggle label="Weight votes by 1/distance" checked={weighted} onChange={setWeighted} />
          <Segmented
            label="Distance"
            value={metric}
            onChange={setMetric}
            options={[
              { value: "euclidean", label: "Euclidean" },
              { value: "manhattan", label: "Manhattan" },
            ]}
          />
          <Toggle label="Shade decision regions" checked={regions} onChange={setRegions} />
        </>
      }
      readout={
        <>
          <Stat label="Votes A / B" value={`${k - votes1} / ${votes1}`} />
          <Stat label="P(B)" value={p1.toFixed(2)} />
          <Stat label="Prediction" value={label ? "B (square)" : "A (circle)"} />
        </>
      }
    >
      <Plot2D
        ariaLabel="Two classes of points with a query point and its k nearest neighbors"
        onPointerDown={setQ}
      >
        {regions && <Regions proba={proba} res={k <= 3 ? 44 : 34} />}
        <NeighborLines q={q} idx={nb.map((n) => n.i)} radius={nb[nb.length - 1]?.d ?? 0} metric={metric} />
        <LabeledPoints points={DATA} highlight={new Set(nb.map((n) => n.i))} />
        <Query q={q} label={label} />
      </Plot2D>
      <ClassLegend />
    </SceneShell>
  );
}
