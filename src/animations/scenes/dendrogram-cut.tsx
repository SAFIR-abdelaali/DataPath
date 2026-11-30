"use client";
import { useMemo, useState } from "react";
import { SceneShell, Slider, Segmented, Stat, type SceneProps } from "../runtime/scene-shell";
import { Plot2D } from "../engines/plot2d";
import { ClusterPoints, clusterColor } from "../engines/plot2d/cluster-points";
import { agglomerate, cutTree, leafOrder, type Linkage, type P2 } from "../lib/ml-unsup";

// two compact groups, a trail between them and one distant pair
const POINTS: P2[] = [
  { x: 0.12, y: 0.3 },
  { x: 0.18, y: 0.38 },
  { x: 0.1, y: 0.44 },
  { x: 0.22, y: 0.28 },
  { x: 0.33, y: 0.36 },
  { x: 0.45, y: 0.4 },
  { x: 0.58, y: 0.42 },
  { x: 0.68, y: 0.36 },
  { x: 0.76, y: 0.44 },
  { x: 0.72, y: 0.28 },
  { x: 0.4, y: 0.85 },
  { x: 0.5, y: 0.9 },
];
const W = 560;
const H = 220;
const TOP = 12;
const BOTTOM = 190;

export default function DendrogramCut({ spec }: SceneProps) {
  const [linkage, setLinkage] = useState<Linkage>("single");
  const [cut, setCut] = useState(0.18);
  const merges = useMemo(() => agglomerate(POINTS, linkage), [linkage]);
  const order = useMemo(() => leafOrder(POINTS.length, merges), [merges]);
  const labels = cutTree(POINTS.length, merges, cut);
  const clusters = new Set(labels).size;
  const top = merges[merges.length - 1]!.height * 1.08;
  const y = (h: number) => BOTTOM - (h / top) * (BOTTOM - TOP);

  const x = new Map<number, number>(
    order.map((leaf, i) => [leaf, 30 + (i * (W - 60)) / (POINTS.length - 1)]),
  );
  const height = new Map<number, number>(POINTS.map((_, i) => [i, 0]));
  const lines = merges.map((m) => {
    const xa = x.get(m.a)!;
    const xb = x.get(m.b)!;
    x.set(m.id, (xa + xb) / 2);
    height.set(m.id, m.height);
    return { m, xa, xb, ha: height.get(m.a)!, hb: height.get(m.b)! };
  });

  return (
    <SceneShell
      spec={spec}
      onReset={() => {
        setLinkage("single");
        setCut(0.18);
      }}
      controls={
        <>
          <Segmented
            label="Linkage"
            value={linkage}
            onChange={setLinkage}
            options={[
              { value: "single", label: "Single" },
              { value: "complete", label: "Complete" },
              { value: "average", label: "Average" },
            ]}
          />
          <Slider
            label="Cut height"
            value={cut}
            min={0}
            max={0.9}
            step={0.01}
            onChange={setCut}
            format={(v) => v.toFixed(2)}
          />
        </>
      }
      readout={
        <>
          <Stat label="Clusters below the cut" value={clusters} />
          <Stat label="Last merge height" value={merges[merges.length - 1]!.height.toFixed(2)} />
        </>
      }
    >
      <div className="mx-auto max-w-[30rem]">
        <Plot2D
          height={330}
          ariaLabel={`Twelve points in ${clusters} clusters; the number on each point names its cluster`}
        >
          <ClusterPoints points={POINTS} labels={labels} />
        </Plot2D>
      </div>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="block h-auto w-full"
        role="img"
        aria-label={`Dendrogram for ${linkage} linkage with a cut at height ${cut.toFixed(2)}, leaving ${clusters} clusters`}
      >
        {lines.map(({ m, xa, xb, ha, hb }) => (
          <path
            key={m.id}
            d={`M${xa},${y(ha)} V${y(m.height)} H${xb} V${y(hb)}`}
            fill="none"
            stroke={m.height <= cut ? "var(--ink-primary)" : "var(--line-axis)"}
            strokeWidth={m.height <= cut ? 2 : 1.2}
          />
        ))}
        {order.map((leaf) => (
          <g key={leaf}>
            <circle cx={x.get(leaf)} cy={BOTTOM + 14} r={9} fill={clusterColor(labels[leaf]!)} />
            <text
              x={x.get(leaf)}
              y={BOTTOM + 17.5}
              textAnchor="middle"
              fontSize="10"
              fontWeight="700"
              fill="var(--surface-0)"
            >
              {labels[leaf]! + 1}
            </text>
          </g>
        ))}
        {cut <= top && (
          <g>
            <line
              x1={8}
              x2={W - 8}
              y1={y(cut)}
              y2={y(cut)}
              stroke="var(--accent)"
              strokeWidth={2}
              strokeDasharray="6 4"
            />
            <text x={10} y={y(cut) - 4} fontSize="11" fill="var(--ink-primary)">
              cut {cut.toFixed(2)}
            </text>
          </g>
        )}
      </svg>
    </SceneShell>
  );
}
