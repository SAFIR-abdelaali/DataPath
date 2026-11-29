"use client";
import { useCallback, useMemo, useState } from "react";
import { SceneShell, Slider, Toggle, ActionButton, Stat, type SceneProps } from "../runtime/scene-shell";
import {
  Plot2D,
  LabeledPoints,
  Regions,
  ClassLegend,
  FnLine,
  LegendItem,
  useScales,
} from "../engines/plot2d";
import { moons } from "../lib/data";
import { growTree, treeProba, trainAccuracy } from "../lib/models";

const TEST = moons(200, 999, 0.13);
const MAXD = 14;

function DepthMarker({ depth }: { depth: number }) {
  const { sx, pad, H } = useScales();
  return (
    <line
      x1={sx(depth)}
      x2={sx(depth)}
      y1={pad.t}
      y2={H - pad.b}
      stroke="var(--accent)"
      strokeWidth={2}
      strokeDasharray="4 3"
    />
  );
}

export default function TreeDepthOverfit({ spec }: SceneProps) {
  const [depth, setDepth] = useState(3);
  const [seed, setSeed] = useState(5);
  const [showTest, setShowTest] = useState(false);
  const train = useMemo(() => moons(120, seed, 0.13), [seed]);
  const tree = useMemo(() => growTree(train, { maxDepth: depth }), [train, depth]);
  const proba = useCallback((q: { x: number; y: number }) => treeProba(tree, q), [tree]);

  const curve = useMemo(
    () =>
      Array.from({ length: MAXD }, (_, i) => {
        const t = growTree(train, { maxDepth: i + 1 });
        const p = (q: { x: number; y: number }) => treeProba(t, q);
        return { d: i + 1, train: trainAccuracy(p, train), test: trainAccuracy(p, TEST) };
      }),
    [train],
  );
  const at = curve[depth - 1]!;
  const interp = (key: "train" | "test") => (x: number) => {
    const i = Math.min(MAXD - 1, Math.max(0, Math.round(x) - 1));
    return curve[i]![key];
  };

  return (
    <SceneShell
      spec={spec}
      onReset={() => {
        setDepth(3);
        setSeed(5);
      }}
      controls={
        <>
          <Slider label="max_depth" value={depth} min={1} max={MAXD} onChange={setDepth} />
          <Toggle label="Show test points instead of training" checked={showTest} onChange={setShowTest} />
          <ActionButton onClick={() => setSeed((s) => s + 1)}>Resample training data</ActionButton>
          <p className="text-ink-muted m-0 text-xs">
            At high depth, resampling makes the regions jump: that is variance.
          </p>
        </>
      }
      readout={
        <>
          <Stat label="Train accuracy" value={`${(at.train * 100).toFixed(0)}%`} />
          <Stat label="Test accuracy" value={`${(at.test * 100).toFixed(0)}%`} />
          <Stat label="Gap" value={`${((at.train - at.test) * 100).toFixed(0)} pts`} />
        </>
      }
    >
      <Plot2D
        xLabel="feature 1"
        yLabel="feature 2"
        ariaLabel="Decision regions of a decision tree on two interleaving moons"
        height={320}
      >
        <Regions proba={proba} res={48} />
        <LabeledPoints points={showTest ? TEST : train} r={3.5} />
      </Plot2D>
      <Plot2D
        domain={{ x: [1, MAXD], y: [0.5, 1] }}
        height={150}
        ticks={4}
        xLabel="max_depth"
        yLabel="accuracy"
        ariaLabel="Train and test accuracy by tree depth"
      >
        <FnLine f={interp("train")} color="var(--series-1)" samples={MAXD * 8} />
        <FnLine f={interp("test")} color="var(--series-2)" samples={MAXD * 8} dash="6 4" />
        <DepthMarker depth={depth} />
      </Plot2D>
      <div className="flex flex-wrap gap-4 px-2 pt-1">
        <ClassLegend />
        <LegendItem color="var(--series-1)" label="Train accuracy" />
        <LegendItem color="var(--series-2)" label="Test accuracy" dash />
      </div>
    </SceneShell>
  );
}
