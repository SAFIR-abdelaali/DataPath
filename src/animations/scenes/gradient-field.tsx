"use client";
import { useState } from "react";
import { SceneShell, Slider, Segmented, Toggle, Stat, type SceneProps } from "../runtime/scene-shell";
import { Handle, LegendItem } from "../engines/plot2d";
import { Contours } from "../engines/landscape";
import { Plane, VectorArrow } from "../engines/linalg/plane";
import { FIELDS, directionalSlope, norm2, type FieldId, type V2 } from "../lib/math";

const RANGE = 2;
const START: V2 = [1, 1];
const LATTICE = [-1.5, -0.75, 0, 0.75, 1.5];

export default function GradientField({ spec }: SceneProps) {
  const [field, setField] = useState<FieldId>("stretched");
  const [point, setPoint] = useState<V2>(START);
  const [degrees, setDegrees] = useState(0);
  const [downhill, setDownhill] = useState(false);
  const { f, grad } = FIELDS[field];
  const g = grad(point[0], point[1]);
  const angle = (degrees * Math.PI) / 180;
  const along = directionalSlope(g, angle);
  const length = norm2(g);
  const sign = downhill ? -1 : 1;
  // arrows are drawn shorter than the true gradient so that they do not overlap
  const small = (v: V2, k: number): V2 => {
    const n = norm2(v);
    if (n < 1e-9) return [0, 0];
    const shown = Math.min(0.55, 0.12 * n + 0.1);
    return [(v[0] / n) * shown * k, (v[1] / n) * shown * k];
  };

  return (
    <SceneShell
      spec={spec}
      onReset={() => {
        setField("stretched");
        setPoint(START);
        setDegrees(0);
        setDownhill(false);
      }}
      controls={
        <>
          <Segmented
            label="Surface"
            value={field}
            onChange={setField}
            options={[
              { value: "bowl", label: "x² + y²" },
              { value: "stretched", label: "x² + 3y²" },
              { value: "saddle", label: "x² − y²" },
            ]}
          />
          <Slider
            label="Direction of travel"
            value={degrees}
            min={0}
            max={355}
            step={5}
            onChange={setDegrees}
            format={(v) => `${v}°`}
          />
          <Toggle label="Show downhill arrows" checked={downhill} onChange={setDownhill} />
          <p className="text-ink-muted m-0 text-xs">Drag the lime dot to move the point.</p>
        </>
      }
      readout={
        <>
          <Stat label="Point" value={`(${point[0].toFixed(2)}, ${point[1].toFixed(2)})`} />
          <Stat label="f" value={f(point[0], point[1]).toFixed(2)} />
          <Stat label="Gradient" value={`(${g[0].toFixed(2)}, ${g[1].toFixed(2)})`} />
          <Stat label="Steepest slope" value={length.toFixed(2)} />
          <Stat label="Slope this way" value={along.toFixed(2)} />
          <p className="text-ink-muted m-0 font-sans text-[11px]" role="status">
            {length < 0.05
              ? "Flat spot: the gradient is near zero"
              : Math.abs(along) < 0.05 * length
                ? "Along the contour: f barely changes"
                : along > 0
                  ? "Uphill in this direction"
                  : "Downhill in this direction"}
          </p>
        </>
      }
    >
      <Plane
        range={RANGE}
        ticks={4}
        interactive
        ariaLabel={`Contour map with gradient arrows. At the chosen point the gradient is ${g[0].toFixed(2)}, ${g[1].toFixed(2)}.`}
      >
        <Contours f={f} />
        {LATTICE.flatMap((x) =>
          LATTICE.map((y) => {
            const d = small(grad(x, y), sign);
            return (
              <VectorArrow
                key={`${x},${y}`}
                from={[x, y]}
                to={[x + d[0], y + d[1]]}
                color="var(--ink-muted)"
                width={1.5}
              />
            );
          }),
        )}
        <VectorArrow
          from={point}
          to={[point[0] + small(g, sign)[0] * 1.8, point[1] + small(g, sign)[1] * 1.8]}
          color="var(--ink-primary)"
          width={3.5}
        />
        <VectorArrow
          from={point}
          to={[point[0] + 0.7 * Math.cos(angle), point[1] + 0.7 * Math.sin(angle)]}
          color="var(--series-2)"
          dash="6 3"
        />
        <Handle x={point[0]} y={point[1]} label="Point" r={6} onMove={(p) => setPoint([p.x, p.y])} />
      </Plane>
      <div className="flex flex-wrap gap-4 px-2 pt-1">
        <LegendItem
          color="var(--ink-primary)"
          label={downhill ? "Negative gradient here" : "Gradient here"}
        />
        <LegendItem color="var(--series-2)" label="Direction of travel" dash />
        <span className="text-ink-secondary text-xs">Bands closest to the background color are lowest.</span>
      </div>
    </SceneShell>
  );
}
