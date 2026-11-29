"use client";
import { useMemo, useState } from "react";
import { SceneShell, Slider, Segmented, Stat, type SceneProps } from "../runtime/scene-shell";
import { Scene3D, Axes3D, Points3D, HorizontalPlane, type V3 } from "../engines/linalg";
import { Plot2D, LabeledPoints, ClassLegend, CLASS_COLOR, useScales } from "../engines/plot2d";
import { rings } from "../lib/data";

const DATA = rings(120, 9, 0.035);
// center and scale to [-1, 1]
const P = DATA.map((p) => ({ x: (p.x - 0.5) * 2.4, y: (p.y - 0.5) * 2.4, label: p.label }));
const lift = (x: number, y: number) => x * x + y * y; // feature map z = x² + y²

function Circle2D({ r }: { r: number }) {
  const { sx, sy } = useScales();
  // data coordinates in this plot are the original [0,1]²; the scaled circle radius maps back by /2.4
  const rr = r / 2.4;
  return (
    <ellipse
      cx={sx(0.5)}
      cy={sy(0.5)}
      rx={Math.abs(sx(0.5 + rr) - sx(0.5))}
      ry={Math.abs(sy(0.5 + rr) - sy(0.5))}
      fill="none"
      stroke="var(--accent)"
      strokeWidth={2.5}
    />
  );
}

export default function KernelLift({ spec }: SceneProps) {
  const [view, setView] = useState<"2d" | "3d">("3d");
  const [h, setH] = useState(0.45);
  const [yaw, setYaw] = useState(0.6);
  const [pitch, setPitch] = useState(0.45);

  const pts3 = useMemo(
    () =>
      P.map((p) => ({
        p: [p.x, p.y, lift(p.x, p.y)] as V3,
        color: CLASS_COLOR[p.label],
        square: p.label === 1,
      })),
    [],
  );
  const errors = P.filter((p) => (lift(p.x, p.y) > h ? 1 : 0) !== p.label).length;

  return (
    <SceneShell
      spec={spec}
      controls={
        <>
          <Segmented
            label="View"
            value={view}
            onChange={setView}
            options={[
              { value: "3d", label: "Lifted (3-D)" },
              { value: "2d", label: "Original (2-D)" },
            ]}
          />
          <Slider
            label="Plane height (z threshold)"
            value={h}
            min={0.05}
            max={1.2}
            step={0.01}
            onChange={setH}
            format={(v) => v.toFixed(2)}
          />
          <p className="text-ink-muted m-0 text-xs">
            The lift uses the feature z = x₁² + x₂². A flat plane at height z cuts the lifted points; back in
            2-D that cut is a circle of radius √z.
          </p>
        </>
      }
      readout={
        <>
          <Stat label="Misclassified points" value={errors} />
          <Stat label="2-D boundary radius" value={Math.sqrt(h).toFixed(2)} />
        </>
      }
    >
      {view === "3d" ? (
        <Scene3D
          yaw={yaw}
          pitch={pitch}
          zoom={120}
          onOrbit={(a, b) => {
            setYaw(a);
            setPitch(b);
          }}
          ariaLabel="Points lifted into 3-D by z = x₁² + x₂², with a horizontal separating plane"
        >
          <Axes3D length={1.4} labels={["x₁", "x₂", "z = x₁²+x₂²"]} />
          <Points3D points={pts3.filter((q) => q.p[2] <= h)} />
          <HorizontalPlane h={h} s={1.3} />
          <Points3D points={pts3.filter((q) => q.p[2] > h)} />
        </Scene3D>
      ) : (
        <Plot2D
          xLabel="x₁"
          yLabel="x₂"
          ticks={4}
          ariaLabel="Original 2-D data: an inner disk and an outer ring, with the circular boundary implied by the plane"
        >
          <LabeledPoints points={DATA} />
          <Circle2D r={Math.sqrt(h)} />
        </Plot2D>
      )}
      <ClassLegend names={["Inner disk", "Outer ring"]} />
    </SceneShell>
  );
}
