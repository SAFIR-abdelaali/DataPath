"use client";
import { useMemo, useState } from "react";
import { SceneShell, Segmented, Slider, ActionButton, Stat, type SceneProps } from "../runtime/scene-shell";
import { Plot2D, LabeledPoints, ClassLegend, CLASS_COLOR, useScales, FnLine } from "../engines/plot2d";
import { blobs } from "../lib/data";
import { growTree, splitScan, treeRects, type Criterion } from "../lib/models";

const DATA = blobs(80, 31, 0.13, { x: 0.3, y: 0.62 }, { x: 0.68, y: 0.38 });

function Rects({ depth, criterion }: { depth: number; criterion: Criterion }) {
  const { sx, sy } = useScales();
  const rects = useMemo(
    () => (depth === 0 ? [] : treeRects(growTree(DATA, { maxDepth: depth, criterion }))),
    [depth, criterion],
  );
  return (
    <g aria-hidden>
      {rects.map((r, i) => (
        <rect
          key={i}
          x={sx(r.x0)}
          y={sy(r.y1)}
          width={sx(r.x1) - sx(r.x0)}
          height={sy(r.y0) - sy(r.y1)}
          fill={r.p1 >= 0.5 ? CLASS_COLOR[1] : CLASS_COLOR[0]}
          opacity={0.08 + 0.22 * Math.abs(r.p1 - 0.5) * 2}
          stroke="var(--ink-secondary)"
          strokeWidth={1}
          strokeOpacity={0.7}
        />
      ))}
    </g>
  );
}

function Sweep({ feature, threshold }: { feature: "x" | "y"; threshold: number }) {
  const { sx, sy, pad, W, H } = useScales();
  return feature === "x" ? (
    <line
      x1={sx(threshold)}
      x2={sx(threshold)}
      y1={pad.t}
      y2={H - pad.b}
      stroke="var(--accent)"
      strokeWidth={2.5}
    />
  ) : (
    <line
      y1={sy(threshold)}
      y2={sy(threshold)}
      x1={pad.l}
      x2={W - pad.r}
      stroke="var(--accent)"
      strokeWidth={2.5}
    />
  );
}

export default function TreeSplits({ spec }: SceneProps) {
  const [feature, setFeature] = useState<"x" | "y">("x");
  const [threshold, setThreshold] = useState(0.3);
  const [criterion, setCriterion] = useState<Criterion>("gini");
  const [depth, setDepth] = useState(0);

  const scan = useMemo(() => splitScan(DATA, feature, criterion), [feature, criterion]);
  const gainAt = (t: number) => {
    let best = scan[0];
    for (const s of scan) if (Math.abs(s.threshold - t) < Math.abs((best?.threshold ?? 0) - t)) best = s;
    return best?.gain ?? 0;
  };
  const bestHere = scan.reduce((a, b) => (b.gain > a.gain ? b : a), scan[0] ?? { threshold: 0.5, gain: 0 });
  const bestX = splitScan(DATA, "x", criterion).reduce((a, b) => (b.gain > a.gain ? b : a));
  const bestY = splitScan(DATA, "y", criterion).reduce((a, b) => (b.gain > a.gain ? b : a));
  const winner = bestX.gain >= bestY.gain ? { f: "x" as const, ...bestX } : { f: "y" as const, ...bestY };
  const stepFn = (x: number) => gainAt(x);

  return (
    <SceneShell
      spec={spec}
      onReset={() => {
        setDepth(0);
        setThreshold(0.3);
        setFeature("x");
      }}
      controls={
        <>
          <Segmented
            label="Candidate split on"
            value={feature}
            onChange={setFeature}
            options={[
              { value: "x", label: "Feature 1 (x)" },
              { value: "y", label: "Feature 2 (y)" },
            ]}
          />
          <Slider
            label="Threshold"
            value={threshold}
            min={0.02}
            max={0.98}
            step={0.01}
            onChange={setThreshold}
            format={(v) => v.toFixed(2)}
          />
          <Segmented
            label="Impurity"
            value={criterion}
            onChange={setCriterion}
            options={[
              { value: "gini", label: "Gini" },
              { value: "entropy", label: "Entropy" },
            ]}
          />
          <div className="flex flex-wrap gap-2">
            <ActionButton
              onClick={() => {
                setFeature(winner.f);
                setThreshold(winner.threshold);
              }}
            >
              Let CART pick
            </ActionButton>
            <ActionButton primary onClick={() => setDepth((d) => Math.min(5, d + 1))}>
              Grow one level
            </ActionButton>
          </div>
        </>
      }
      readout={
        <>
          <Stat label="Impurity decrease here" value={gainAt(threshold).toFixed(3)} />
          <Stat
            label={`Best on ${feature === "x" ? "feature 1" : "feature 2"}`}
            value={`${bestHere.gain.toFixed(3)} @ ${bestHere.threshold.toFixed(2)}`}
          />
          <Stat label="Tree depth shown" value={depth} />
        </>
      }
    >
      <Plot2D
        xLabel="feature 1"
        yLabel="feature 2"
        ariaLabel="Scatter of two classes with a sweeping candidate split and the grown tree's rectangles"
        height={330}
      >
        <Rects depth={depth} criterion={criterion} />
        <LabeledPoints points={DATA} />
        {depth === 0 && <Sweep feature={feature} threshold={threshold} />}
      </Plot2D>
      <Plot2D
        domain={{ x: [0, 1], y: [0, 0.5] }}
        height={150}
        xLabel={`threshold on ${feature === "x" ? "feature 1" : "feature 2"}`}
        yLabel="gain"
        ticks={4}
        ariaLabel="Impurity decrease for every candidate threshold"
      >
        <FnLine f={stepFn} color="var(--series-1)" samples={200} />
        <Sweep feature="x" threshold={threshold} />
      </Plot2D>
      <ClassLegend />
    </SceneShell>
  );
}
