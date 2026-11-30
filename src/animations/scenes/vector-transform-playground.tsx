"use client";
import { useState } from "react";
import { SceneShell, Slider, Segmented, Stat, type SceneProps } from "../runtime/scene-shell";
import { Handle, LegendItem } from "../engines/plot2d";
import { MappedGrid, Path2D, Plane, VectorArrow } from "../engines/linalg/plane";
import { apply, det, type Mat2, type V2 } from "../lib/math";

type Preset = "identity" | "rotate" | "stretch" | "shear" | "reflect" | "collapse";
const PRESETS: Record<Preset, { label: string; m: Mat2 }> = {
  identity: { label: "Identity", m: [1, 0, 0, 1] },
  rotate: { label: "Rotate", m: [0, -1, 1, 0] },
  stretch: { label: "Stretch", m: [2, 0, 0, 0.5] },
  shear: { label: "Shear", m: [1, 1, 0, 1] },
  reflect: { label: "Reflect", m: [-1, 0, 0, 1] },
  collapse: { label: "Collapse", m: [2, 1, 1, 0.5] },
};
const START: V2 = [1, 2];
const INITIAL: Mat2 = [2, 1, 0, 1];
const show = (v: number) => String(Number(v.toFixed(2)));

export default function VectorTransformPlayground({ spec }: SceneProps) {
  const [m, setM] = useState<Mat2>(INITIAL);
  const [v, setV] = useState<V2>(START);
  const image = apply(m, v);
  const d = det(m);
  const e1 = apply(m, [1, 0]);
  const e2 = apply(m, [0, 1]);
  const preset = (Object.keys(PRESETS) as Preset[]).find((k) => PRESETS[k].m.every((x, i) => x === m[i]));
  const set = (i: number) => (x: number) => setM((old) => old.map((y, j) => (j === i ? x : y)) as Mat2);

  return (
    <SceneShell
      spec={spec}
      onReset={() => {
        setM(INITIAL);
        setV(START);
      }}
      controls={
        <>
          <Segmented<Preset | "custom">
            label="Preset"
            value={preset ?? "custom"}
            onChange={(k) => k !== "custom" && setM(PRESETS[k].m)}
            options={(Object.keys(PRESETS) as Preset[]).map((k) => ({ value: k, label: PRESETS[k].label }))}
          />
          {(["a (top left)", "b (top right)", "c (bottom left)", "d (bottom right)"] as const).map(
            (label, i) => (
              <Slider
                key={label}
                label={label}
                value={m[i]!}
                min={-2}
                max={2}
                step={0.25}
                onChange={set(i)}
              />
            ),
          )}
          <p className="text-ink-muted m-0 text-xs">Drag the lime dot to move the test vector v.</p>
        </>
      }
      readout={
        <>
          <Stat label="Matrix" value={`[${show(m[0])}, ${show(m[1])}; ${show(m[2])}, ${show(m[3])}]`} />
          <Stat label="v" value={`(${show(v[0])}, ${show(v[1])})`} />
          <Stat label="Av" value={`(${show(image[0])}, ${show(image[1])})`} />
          <Stat label="Determinant" value={show(d)} />
          <p className="text-ink-muted m-0 font-sans text-[11px]" role="status">
            {Math.abs(d) < 1e-9
              ? "Collapsed: the plane lands on a line or a point"
              : `Areas scale by ${show(Math.abs(d))}${d < 0 ? " and orientation flips" : ""}`}
          </p>
        </>
      }
    >
      <Plane
        range={4}
        interactive
        ariaLabel={`Grid transformed by the matrix. The first basis vector maps to ${show(e1[0])}, ${show(e1[1])} and the second to ${show(e2[0])}, ${show(e2[1])}.`}
      >
        <g opacity={0.5}>
          <MappedGrid m={m} />
        </g>
        <Path2D
          points={[[0, 0], e1, [e1[0] + e2[0], e1[1] + e2[1]], e2]}
          closed
          fill="var(--accent-soft)"
          color="var(--accent)"
          width={1.5}
        />
        <VectorArrow to={e1} color="var(--series-2)" label="Ae₁" />
        <VectorArrow to={e2} color="var(--series-3)" label="Ae₂" />
        <VectorArrow to={v} color="var(--ink-muted)" label="v" dash="5 4" />
        <VectorArrow to={image} color="var(--ink-primary)" label="Av" width={3} />
        <Handle x={v[0]} y={v[1]} label="Test vector v" r={6} onMove={(p) => setV([p.x, p.y])} />
      </Plane>
      <div className="flex flex-wrap gap-4 px-2 pt-1">
        <LegendItem color="var(--series-2)" label="Image of the first basis vector" />
        <LegendItem color="var(--series-3)" label="Image of the second" />
        <LegendItem color="var(--ink-muted)" label="Test vector" dash />
        <LegendItem color="var(--accent)" label="Image of the unit square" />
      </div>
    </SceneShell>
  );
}
