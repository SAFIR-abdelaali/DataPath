"use client";
import { useMemo, useState } from "react";
import { SceneShell, Slider, Segmented, ActionButton, Stat, type SceneProps } from "../runtime/scene-shell";
import { Plot2D, Handle, LegendItem, Points } from "../engines/plot2d";
import { patternPoints, pearson, spearman, type PatternId } from "../lib/stats";

const OUTLIER = { x: 0.92, y: 0.9 };

export default function CorrelationScatter({ spec }: SceneProps) {
  const [pattern, setPattern] = useState<PatternId>("linear");
  const [strength, setStrength] = useState(0.6);
  const [seed, setSeed] = useState(3);
  const [outlier, setOutlier] = useState(OUTLIER);
  const cloud = useMemo(() => patternPoints(pattern, strength, seed), [pattern, strength, seed]);
  const hasOutlier = pattern === "outlier";
  const all = hasOutlier ? [...cloud, outlier] : cloud;
  const r = pearson(
    all.map((p) => p.x),
    all.map((p) => p.y),
  );
  const rank = spearman(
    all.map((p) => p.x),
    all.map((p) => p.y),
  );
  const without = hasOutlier
    ? pearson(
        cloud.map((p) => p.x),
        cloud.map((p) => p.y),
      )
    : null;
  const show = (v: number) => (Math.abs(v) < 0.005 ? "0.00" : v.toFixed(2));

  return (
    <SceneShell
      spec={spec}
      onReset={() => {
        setPattern("linear");
        setStrength(0.6);
        setSeed(3);
        setOutlier(OUTLIER);
      }}
      controls={
        <>
          <ActionButton onClick={() => setSeed((s) => s + 19)}>New sample</ActionButton>
          <Segmented
            label="Pattern"
            value={pattern}
            onChange={setPattern}
            options={[
              { value: "linear", label: "Linear" },
              { value: "ushape", label: "U shape" },
              { value: "curve", label: "Rising curve" },
              { value: "outlier", label: "One outlier" },
            ]}
          />
          <Slider
            label="Tightness"
            value={strength}
            min={0}
            max={1}
            step={0.05}
            onChange={setStrength}
            format={(v) => v.toFixed(2)}
          />
          {hasOutlier && (
            <p className="text-ink-muted m-0 text-xs">Drag the lime dot, or use the arrow keys.</p>
          )}
        </>
      }
      readout={
        <>
          <Stat label="Pearson r" value={show(r)} />
          <Stat label="Spearman" value={show(rank)} />
          {without !== null && <Stat label="Pearson without the lime dot" value={show(without)} />}
          <p className="text-ink-muted m-0 font-sans text-[11px]" role="status">
            {pattern === "ushape"
              ? "A clear pattern that neither coefficient reports"
              : pattern === "curve"
                ? "Ranks follow the curve; the straight-line measure is lower"
                : pattern === "outlier"
                  ? "One point can create most of the linear correlation"
                  : "For a straight cloud the two agree closely"}
          </p>
        </>
      }
    >
      <Plot2D
        interactive={hasOutlier}
        domain={{ x: [0, 1], y: [0, 1] }}
        height={420}
        xLabel="x"
        yLabel="y"
        ariaLabel={`Scatter plot. Pearson ${show(r)}, Spearman ${show(rank)}.`}
      >
        <Points points={cloud} />
        {hasOutlier && <Handle x={outlier.x} y={outlier.y} label="Outlier point" r={7} onMove={setOutlier} />}
      </Plot2D>
      <div className="flex flex-wrap gap-4 px-2 pt-1">
        <LegendItem color="var(--series-1)" label="Observations" />
        {hasOutlier && <LegendItem color="var(--accent)" label="Movable point" />}
      </div>
    </SceneShell>
  );
}
