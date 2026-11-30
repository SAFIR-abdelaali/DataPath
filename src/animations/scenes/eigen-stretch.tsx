"use client";
import { useState } from "react";
import { SceneShell, Slider, Segmented, Toggle, Stat, type SceneProps } from "../runtime/scene-shell";
import { LegendItem } from "../engines/plot2d";
import { Path2D, Plane, VectorArrow, circleImage } from "../engines/linalg/plane";
import { apply, eigen2, norm2, type Mat2, type V2 } from "../lib/math";

type Id = "symmetric" | "diagonal" | "shear" | "rotation" | "projection";
const MATRICES: Record<Id, { label: string; m: Mat2; note: string }> = {
  symmetric: { label: "Symmetric", m: [2, 1, 1, 2], note: "Two perpendicular eigen-directions" },
  diagonal: { label: "Diagonal", m: [2, 0, 0, 0.5], note: "The axes are the eigen-directions" },
  shear: { label: "Shear", m: [1, 1, 0, 1], note: "Only one eigen-direction" },
  rotation: { label: "Rotation", m: [0, -1, 1, 0], note: "No real eigen-direction: every vector turns" },
  projection: { label: "Projection", m: [0.5, 0.5, 0.5, 0.5], note: "One direction kept, one erased" },
};
const show = (v: number) => String(Number(v.toFixed(2)));

export default function EigenStretch({ spec }: SceneProps) {
  const [id, setId] = useState<Id>("symmetric");
  const [degrees, setDegrees] = useState(15);
  const [guides, setGuides] = useState(false);
  const { m, note } = MATRICES[id];
  const angle = (degrees * Math.PI) / 180;
  const v: V2 = [Math.cos(angle), Math.sin(angle)];
  const image = apply(m, v);
  const length = norm2(image);
  const pairs = eigen2(m);
  // signed sine and length ratio of the image relative to v
  const cross = v[0] * image[1] - v[1] * image[0];
  const aligned = length < 1e-6 || Math.abs(cross) / length < 0.02;
  const ratio = v[0] * image[0] + v[1] * image[1];

  return (
    <SceneShell
      spec={spec}
      onReset={() => {
        setId("symmetric");
        setDegrees(15);
        setGuides(false);
      }}
      controls={
        <>
          <Segmented
            label="Matrix"
            value={id}
            onChange={setId}
            options={(Object.keys(MATRICES) as Id[]).map((k) => ({ value: k, label: MATRICES[k].label }))}
          />
          <Slider
            label="Angle of v"
            value={degrees}
            min={0}
            max={355}
            step={5}
            onChange={setDegrees}
            format={(x) => `${x}°`}
          />
          <Toggle label="Show eigen-directions" checked={guides} onChange={setGuides} />
          <p className="text-ink-muted m-0 text-xs">Turn v until Av lies on the same line.</p>
        </>
      }
      readout={
        <>
          <Stat label="Matrix" value={`[${show(m[0])}, ${show(m[1])}; ${show(m[2])}, ${show(m[3])}]`} />
          <Stat label="Av" value={`(${show(image[0])}, ${show(image[1])})`} />
          <Stat
            label="Eigenvalues"
            value={
              pairs.length === 0
                ? "complex"
                : pairs.length === 1
                  ? `${show(pairs[0]!.value)} (repeated)`
                  : pairs.map((p) => show(p.value)).join(" and ")
            }
          />
          <p className="text-ink-muted m-0 font-sans text-[11px]" role="status">
            {aligned ? `Aligned: v is only scaled, by ${show(ratio)}` : `Av has turned away from v. ${note}.`}
          </p>
        </>
      }
    >
      <Plane
        range={4}
        ariaLabel={`Unit circle and its image under the ${MATRICES[id].label.toLowerCase()} matrix, with v at ${degrees} degrees.`}
      >
        <Path2D points={circleImage([1, 0, 0, 1])} closed color="var(--ink-muted)" width={1.5} dash="3 3" />
        <Path2D points={circleImage(m)} closed color="var(--series-1)" fill="var(--accent-soft)" />
        {guides &&
          pairs.map((p, i) => (
            <Path2D
              key={i}
              points={[
                [-5 * p.vector[0], -5 * p.vector[1]],
                [5 * p.vector[0], 5 * p.vector[1]],
              ]}
              color="var(--series-3)"
              dash="8 5"
              width={1.5}
            />
          ))}
        <VectorArrow to={image} color={aligned ? "var(--accent)" : "var(--series-2)"} label="Av" width={4} />
        <VectorArrow to={v} color="var(--ink-primary)" label="v" />
      </Plane>
      <div className="flex flex-wrap gap-4 px-2 pt-1">
        <LegendItem color="var(--ink-muted)" label="Unit circle" dash />
        <LegendItem color="var(--series-1)" label="Its image" />
        <LegendItem color="var(--series-3)" label="Eigen-directions" dash />
        <LegendItem color="var(--series-2)" label="Av (thick)" />
      </div>
    </SceneShell>
  );
}
