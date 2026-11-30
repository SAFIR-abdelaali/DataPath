"use client";
import { useMemo, useState } from "react";
import { SceneShell, Slider, Segmented, Stat, type SceneProps } from "../runtime/scene-shell";
import { Plot2D, Points, FnLine, LegendItem, useScales } from "../engines/plot2d";
import { LEARNING_SIZES, learningCurve } from "../lib/ml-fit";

const MODELS = {
  simple: { label: "Too simple", degree: 1 },
  matched: { label: "Well matched", degree: 5 },
  flexible: { label: "Flexible", degree: 11 },
} as const;
type ModelId = keyof typeof MODELS;

const Y_MAX = 0.12;
const MIN_N = LEARNING_SIZES[0];
const MAX_N = LEARNING_SIZES[LEARNING_SIZES.length - 1]!;

function Marker({ x }: { x: number }) {
  const { sx, pad, H } = useScales();
  return (
    <line
      x1={sx(x)}
      x2={sx(x)}
      y1={pad.t}
      y2={H - pad.b}
      stroke="var(--accent)"
      strokeWidth={2}
      strokeDasharray="4 3"
    />
  );
}

export default function LearningCurves({ spec }: SceneProps) {
  const [model, setModel] = useState<ModelId>("simple");
  const [noise, setNoise] = useState(0.14);
  const [at, setAt] = useState(2);

  const rows = useMemo(() => learningCurve(MODELS[model].degree, noise), [model, noise]);
  const row = rows[at]!;
  const gap = row.val - row.train;
  const aboveNoise = row.val - noise * noise;
  const verdict =
    gap > 0.5 * noise * noise
      ? "Large gap: variance dominates"
      : aboveNoise > 0.5 * noise * noise
        ? "Curves meet too high: bias dominates"
        : "Close to the noise floor";

  const line = (key: "train" | "val") => (x: number) => {
    const i = rows.findIndex((r) => r.n >= x);
    if (i <= 0) return Math.min(rows[0]![key], Y_MAX * 1.5);
    const a = rows[i - 1]!;
    const b = rows[i]!;
    const t = (x - a.n) / (b.n - a.n);
    return Math.min(a[key] * (1 - t) + b[key] * t, Y_MAX * 1.5);
  };
  const dots = (key: "train" | "val") => rows.map((r) => ({ x: r.n, y: r[key] })).filter((p) => p.y <= Y_MAX);

  return (
    <SceneShell
      spec={spec}
      onReset={() => {
        setModel("simple");
        setNoise(0.14);
        setAt(2);
      }}
      controls={
        <>
          <Segmented
            label="Model"
            value={model}
            onChange={setModel}
            options={Object.entries(MODELS).map(([value, m]) => ({
              value: value as ModelId,
              label: m.label,
            }))}
          />
          <Slider
            label="Noise (σ)"
            value={noise}
            min={0.08}
            max={0.2}
            step={0.01}
            onChange={setNoise}
            format={(v) => v.toFixed(2)}
          />
          <Slider
            label="Marked training size"
            value={at}
            min={0}
            max={LEARNING_SIZES.length - 1}
            onChange={setAt}
            format={(v) => String(LEARNING_SIZES[v])}
          />
        </>
      }
      readout={
        <>
          <Stat label="Polynomial degree" value={MODELS[model].degree} />
          <Stat label="Training error" value={row.train.toFixed(4)} />
          <Stat label="Validation error" value={row.val.toFixed(4)} />
          <Stat label="Noise floor σ²" value={(noise * noise).toFixed(4)} />
          <p className="text-ink m-0 font-sans" aria-live="polite">
            {verdict}
          </p>
        </>
      }
    >
      <Plot2D
        domain={{ x: [MIN_N, MAX_N], y: [0, Y_MAX] }}
        height={320}
        ticks={4}
        xLabel="training points"
        yLabel="error"
        ariaLabel={`Learning curves for the ${MODELS[model].label.toLowerCase()} model. Values above the chart are cut off.`}
      >
        <FnLine f={() => noise * noise} color="var(--ink-muted)" dash="2 4" />
        <FnLine f={line("train")} color="var(--series-1)" samples={200} />
        <FnLine f={line("val")} color="var(--series-2)" dash="6 4" samples={200} />
        <Points points={dots("train")} color="var(--series-1)" r={4} />
        <Points points={dots("val")} color="var(--series-2)" r={4} />
        <Marker x={row.n} />
      </Plot2D>
      <div className="flex flex-wrap gap-4 px-2 pt-1">
        <LegendItem color="var(--series-1)" label="Training error" />
        <LegendItem color="var(--series-2)" label="Validation error" dash />
        <LegendItem color="var(--ink-muted)" label="Noise floor" dash />
      </div>
    </SceneShell>
  );
}
