"use client";
import { useState } from "react";
import { SceneShell, Slider, Toggle, Stat, type SceneProps } from "../runtime/scene-shell";
import {
  Scene3D,
  Axes3D,
  Arrow3D,
  PlanePatch,
  RightAngle,
  projectOntoPlane,
  dot,
  norm,
  type V3,
} from "../engines/linalg";
import { LegendItem } from "../engines/plot2d";

// Three observations, so each column is a vector in R³: the intercept column and a feature column.
const ONES: V3 = [0.8, 0.8, 0.8];
const XCOL: V3 = [-0.9, 0.1, 1.0];

export default function ProjectionGeometry({ spec }: SceneProps) {
  const [y, setY] = useState<V3>([0.4, 1.6, 1.1]);
  const [yaw, setYaw] = useState(0.95);
  const [pitch, setPitch] = useState(0.2);
  const [showAngle, setShowAngle] = useState(true);
  const { yhat, residual } = projectOntoPlane(y, ONES, XCOL);
  const set = (i: 0 | 1 | 2) => (v: number) => setY((p) => p.map((c, j) => (j === i ? v : c)) as V3);

  return (
    <SceneShell
      spec={spec}
      onReset={() => {
        setY([0.4, 1.6, 1.1]);
        setYaw(0.95);
        setPitch(0.2);
      }}
      controls={
        <>
          <p className="text-ink-secondary m-0">
            Move the target y with the sliders; drag the canvas to rotate the view.
          </p>
          <Slider
            label="y₁ (observation 1)"
            value={y[0]}
            min={-1.5}
            max={2}
            step={0.05}
            onChange={set(0)}
            format={(v) => v.toFixed(2)}
          />
          <Slider
            label="y₂ (observation 2)"
            value={y[1]}
            min={-1.5}
            max={2}
            step={0.05}
            onChange={set(1)}
            format={(v) => v.toFixed(2)}
          />
          <Slider
            label="y₃ (observation 3)"
            value={y[2]}
            min={-1.5}
            max={2}
            step={0.05}
            onChange={set(2)}
            format={(v) => v.toFixed(2)}
          />
          <Toggle label="Show right-angle marker" checked={showAngle} onChange={setShowAngle} />
        </>
      }
      readout={
        <>
          <Stat label="‖residual‖" value={norm(residual).toFixed(3)} />
          <Stat label="residual · 1" value={dot(residual, ONES).toFixed(4)} />
          <Stat label="residual · x" value={dot(residual, XCOL).toFixed(4)} />
          <p className="text-ink-muted m-0 font-sans text-[11px]">
            Both dot products stay at 0: the residual is perpendicular to every column (the normal equations).
          </p>
        </>
      }
    >
      <Scene3D
        yaw={yaw}
        pitch={pitch}
        onOrbit={(a, b) => {
          setYaw(a);
          setPitch(b);
        }}
        zoom={95}
        ariaLabel="Target vector y, its projection ŷ onto the plane spanned by the feature columns, and the perpendicular residual"
      >
        <Axes3D labels={["obs 1", "obs 2", "obs 3"]} />
        <PlanePatch u={ONES} v={XCOL} extent={1.05} />
        <Arrow3D to={ONES} color="var(--ink-secondary)" label="1" width={2} />
        <Arrow3D to={XCOL} color="var(--ink-secondary)" label="x" width={2} />
        <Arrow3D to={yhat} color="var(--accent)" label="ŷ" />
        <Arrow3D from={yhat} to={y} color="var(--series-2)" label="e" dash="5 4" />
        <Arrow3D to={y} color="var(--series-1)" label="y" />
        {showAngle && <RightAngle at={yhat} d1={residual} d2={XCOL} />}
      </Scene3D>
      <div className="flex flex-wrap gap-4 px-2 pt-1">
        <LegendItem color="var(--series-1)" label="y (data)" />
        <LegendItem color="var(--accent)" label="ŷ (fitted, in the plane)" />
        <LegendItem color="var(--series-2)" label="e = y − ŷ (residual)" dash />
        <LegendItem color="var(--ink-secondary)" label="feature columns" />
      </div>
    </SceneShell>
  );
}
