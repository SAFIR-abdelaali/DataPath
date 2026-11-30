"use client";
import { useState } from "react";
import { SceneShell, Toggle, Stat, type SceneProps } from "../runtime/scene-shell";
import { Handle, LegendItem } from "../engines/plot2d";
import { Path2D, Plane, VectorArrow } from "../engines/linalg/plane";
import { cosine, dot2, norm2, project, type V2 } from "../lib/math";

const A: V2 = [3, 4];
const B: V2 = [4, 3];
const show = (v: number) => (Math.abs(v) < 0.005 ? "0.00" : v.toFixed(2));

export default function DotProductProjection({ spec }: SceneProps) {
  const [a, setA] = useState<V2>(A);
  const [b, setB] = useState<V2>(B);
  const [unit, setUnit] = useState(false);

  const rescale = (v: V2): V2 => {
    const n = norm2(v);
    return n > 1e-9 ? [v[0] / n, v[1] / n] : [0, 0];
  };
  const u = unit ? rescale(a) : a;
  const w = unit ? rescale(b) : b;
  const shadow = project(u, w);
  const cos = cosine(u, w);
  const dot = dot2(u, w);
  const range = unit ? 1.5 : 5;
  // the line through b, long enough to cross the plot
  const along = rescale(w);
  const line: V2[] = [
    [-along[0] * range * 1.5, -along[1] * range * 1.5],
    [along[0] * range * 1.5, along[1] * range * 1.5],
  ];

  return (
    <SceneShell
      spec={spec}
      onReset={() => {
        setA(A);
        setB(B);
        setUnit(false);
      }}
      controls={
        <>
          <Toggle label="Rescale both to length one" checked={unit} onChange={setUnit} />
          <p className="text-ink-muted m-0 text-xs">
            Drag the two dots, or focus one and use the arrow keys.
          </p>
        </>
      }
      readout={
        <>
          <Stat label="a" value={`(${show(u[0])}, ${show(u[1])})`} />
          <Stat label="b" value={`(${show(w[0])}, ${show(w[1])})`} />
          <Stat label="a · b" value={show(dot)} />
          <Stat label="|a| · |b|" value={`${show(norm2(u))} · ${show(norm2(w))}`} />
          <Stat label="Cosine" value={cos === null ? "none" : show(cos)} />
          <Stat
            label="Angle"
            value={cos === null ? "none" : `${((Math.acos(cos) * 180) / Math.PI).toFixed(1)}°`}
          />
          <p className="text-ink-muted m-0 font-sans text-[11px]" role="status">
            {cos === null
              ? "A zero vector has no direction"
              : Math.abs(cos) < 0.02
                ? "At right angles: no shadow, dot product near zero"
                : cos > 0
                  ? "The shadow points along b: positive dot product"
                  : "The shadow points against b: negative dot product"}
          </p>
        </>
      }
    >
      <Plane
        range={range}
        ticks={unit ? 6 : 10}
        interactive
        ariaLabel={`Two vectors with the projection of a onto b. Dot product ${show(dot)}.`}
      >
        <Path2D points={line} color="var(--line-axis)" dash="3 4" width={1.5} />
        <Path2D points={[u, shadow]} color="var(--ink-muted)" dash="4 3" />
        <VectorArrow to={w} color="var(--series-3)" label="b" />
        <VectorArrow to={u} color="var(--series-1)" label="a" />
        <VectorArrow to={shadow} color="var(--series-2)" width={5} />
        {unit ? null : (
          <>
            <Handle
              x={a[0]}
              y={a[1]}
              label="Vector a"
              color="var(--series-1)"
              r={6}
              onMove={(p) => setA([p.x, p.y])}
            />
            <Handle
              x={b[0]}
              y={b[1]}
              label="Vector b"
              color="var(--series-3)"
              r={6}
              onMove={(p) => setB([p.x, p.y])}
            />
          </>
        )}
      </Plane>
      <div className="flex flex-wrap gap-4 px-2 pt-1">
        <LegendItem color="var(--series-1)" label="a" />
        <LegendItem color="var(--series-3)" label="b" />
        <LegendItem color="var(--series-2)" label="Shadow of a on b (thick)" />
        <LegendItem color="var(--ink-muted)" label="Perpendicular leftover" dash />
      </div>
    </SceneShell>
  );
}
