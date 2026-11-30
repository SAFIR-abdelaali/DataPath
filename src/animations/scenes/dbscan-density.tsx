"use client";
import { useMemo, useState } from "react";
import { SceneShell, Slider, Segmented, Stat, type SceneProps } from "../runtime/scene-shell";
import { Plot2D, useScales } from "../engines/plot2d";
import { ClusterPoints } from "../engines/plot2d/cluster-points";
import { blobs, moons, rings, rng } from "../lib/data";
import { dbscan, type P2 } from "../lib/ml-unsup";

type Shape = "moons" | "rings" | "blobs";

function data(shape: Shape): P2[] {
  const r = rng(77);
  const noise = Array.from({ length: 12 }, () => ({ x: 0.04 + 0.92 * r(), y: 0.04 + 0.92 * r() }));
  const base =
    shape === "moons"
      ? moons(110, 9, 0.022)
      : shape === "rings"
        ? rings(120, 5, 0.012)
        : blobs(100, 31, 0.05);
  return [...base, ...noise];
}

function Radius({ at, eps }: { at: P2; eps: number }) {
  const { sx, sy } = useScales();
  return (
    <ellipse
      aria-hidden
      cx={sx(at.x)}
      cy={sy(at.y)}
      rx={Math.abs(sx(eps) - sx(0))}
      ry={Math.abs(sy(eps) - sy(0))}
      fill="var(--accent-soft)"
      stroke="var(--ink-primary)"
      strokeWidth={1.5}
      strokeDasharray="4 3"
    />
  );
}

export default function DbscanDensity({ spec }: SceneProps) {
  const [shape, setShape] = useState<Shape>("moons");
  const [eps, setEps] = useState(0.08);
  const [min, setMin] = useState(4);
  const [at, setAt] = useState(0);
  const points = useMemo(() => data(shape), [shape]);
  const result = useMemo(() => dbscan(points, eps, min), [points, eps, min]);
  const count = (kind: string) => result.kind.filter((k) => k === kind).length;
  const border = new Set(result.kind.flatMap((k, i) => (k === "border" ? [i] : [])));
  const here = Math.min(at, points.length - 1);

  return (
    <SceneShell
      spec={spec}
      onReset={() => {
        setShape("moons");
        setEps(0.08);
        setMin(4);
        setAt(0);
      }}
      controls={
        <>
          <Segmented
            label="Data"
            value={shape}
            onChange={setShape}
            options={[
              { value: "moons", label: "Moons" },
              { value: "rings", label: "Rings" },
              { value: "blobs", label: "Blobs" },
            ]}
          />
          <Slider
            label="Radius eps"
            value={eps}
            min={0.02}
            max={0.2}
            step={0.005}
            onChange={setEps}
            format={(v) => v.toFixed(3)}
          />
          <Slider label="Minimum samples" value={min} min={2} max={12} onChange={setMin} />
          <Slider label="Highlighted point" value={here} min={0} max={points.length - 1} onChange={setAt} />
        </>
      }
      readout={
        <>
          <Stat label="Clusters" value={result.clusters} />
          <Stat label="Core points" value={count("core")} />
          <Stat label="Border points" value={count("border")} />
          <Stat label="Noise points" value={count("noise")} />
          <Stat label="Neighbors of highlighted" value={result.near[here]!.length} />
          <Stat label="It is a" value={`${result.kind[here]} point`} />
        </>
      }
    >
      <Plot2D
        ariaLabel={`DBSCAN found ${result.clusters} clusters and ${count("noise")} noise points. Filled numbers are core points, outlined numbers border points, crosses noise.`}
      >
        <Radius at={points[here]!} eps={eps} />
        <ClusterPoints points={points} labels={result.labels} hollow={border} r={6} />
      </Plot2D>
      <p className="text-ink-secondary m-0 px-2 pt-1 text-xs">
        Filled = core, outlined = border, × = noise. Numbers name the cluster.
      </p>
    </SceneShell>
  );
}
