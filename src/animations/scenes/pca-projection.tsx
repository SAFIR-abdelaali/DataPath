"use client";
import { useMemo, useState } from "react";
import { SceneShell, Slider, Segmented, Toggle, Stat, type SceneProps } from "../runtime/scene-shell";
import { Scene3D, Axes3D, Arrow3D, Points3D, scale, add, dot, type V3 } from "../engines/linalg";
import { LegendItem } from "../engines/plot2d";
import { normal, rng } from "../lib/data";
import { pca } from "../lib/ml-unsup";

// a tilted, flattened cloud: two strong directions and one thin one
const CLOUD: number[][] = (() => {
  const r = rng(19);
  return Array.from({ length: 60 }, () => {
    const a = 0.9 * normal(r);
    const b = 0.45 * normal(r);
    const c = 0.16 * normal(r);
    return [a * 0.75 - b * 0.55 + c * 0.35, a * 0.6 + b * 0.75 - c * 0.1, a * 0.25 - b * 0.15 - c * 0.9];
  });
})();
const COLORS = ["var(--series-2)", "var(--series-3)", "var(--series-4)"];

export default function PcaProjection({ spec }: SceneProps) {
  const [keep, setKeep] = useState<"all" | "1" | "2">("all");
  const [units, setUnits] = useState(1);
  const [standard, setStandard] = useState(false);
  const [yaw, setYaw] = useState(0.7);
  const [pitch, setPitch] = useState(0.35);

  const rows = useMemo(() => CLOUD.map((p) => [p[0]!, p[1]!, p[2]! * units]), [units]);
  const model = useMemo(() => pca(rows, standard), [rows, standard]);
  const k = keep === "all" ? 3 : Number(keep);
  // fit the picture into the view whatever the units are
  const reach = Math.max(...model.x.map((r) => Math.hypot(...r)), 2);
  const fit = (p: number[]) => scale(p as V3, 2.3 / reach);
  const original = model.x.map(fit);
  const shown = original.map((p) =>
    model.components.slice(0, k).reduce<V3>((sum, w) => add(sum, scale(w as V3, dot(p, w as V3))), [0, 0, 0]),
  );
  const kept = model.ratio.slice(0, k).reduce((s, v) => s + v, 0);

  return (
    <SceneShell
      spec={spec}
      onReset={() => {
        setKeep("all");
        setUnits(1);
        setStandard(false);
        setYaw(0.7);
        setPitch(0.35);
      }}
      controls={
        <>
          <p className="text-ink-secondary m-0">
            Drag the picture, or focus it and use the arrow keys, to rotate.
          </p>
          <Segmented
            label="Components kept"
            value={keep}
            onChange={setKeep}
            options={[
              { value: "all", label: "All 3" },
              { value: "2", label: "2" },
              { value: "1", label: "1" },
            ]}
          />
          <Slider
            label="Units of feature 3 (multiplier)"
            value={units}
            min={1}
            max={8}
            step={0.5}
            onChange={setUnits}
          />
          <Toggle label="Standardize features" checked={standard} onChange={setStandard} />
        </>
      }
      readout={
        <>
          {model.ratio.map((v, i) => (
            <Stat key={i} label={`Component ${i + 1} share`} value={`${(100 * v).toFixed(1)}%`} />
          ))}
          <Stat label="Variance kept" value={`${(100 * kept).toFixed(1)}%`} />
          <Stat
            label="PC1 weights"
            value={model.components[0]!.map((v) => Math.abs(v).toFixed(2)).join(" / ")}
          />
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
        zoom={68}
        ariaLabel={`Point cloud in three features with its principal directions. Keeping ${k} of 3 components retains ${(100 * kept).toFixed(0)} percent of the variance.`}
      >
        <Axes3D labels={["feature 1", "feature 2", "feature 3"]} />
        {k < 3 &&
          original.map((p, i) => (
            <Arrow3D key={i} from={shown[i]!} to={p} color="var(--ink-muted)" width={0.8} />
          ))}
        <Points3D points={shown.map((p) => ({ p, color: "var(--series-1)" }))} />
        {model.components.slice(0, k).map((w, i) => (
          <Arrow3D
            key={i}
            to={scale(w as V3, 2.6 * Math.sqrt(model.variance[i]! / model.variance[0]!))}
            color={COLORS[i]!}
            label={`PC${i + 1}`}
            width={3}
          />
        ))}
      </Scene3D>
      <div className="flex flex-wrap gap-4 px-2 pt-1">
        <LegendItem color="var(--series-1)" label={k === 3 ? "Observations" : "Projected observations"} />
        {k < 3 && <LegendItem color="var(--ink-muted)" label="Distance lost" />}
      </div>
    </SceneShell>
  );
}
