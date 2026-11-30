"use client";
import { useMemo, useState } from "react";
import { SceneShell, Slider, Toggle, ActionButton, Stat, type SceneProps } from "../runtime/scene-shell";
import { Plot2D, Points, FnLine, LegendItem, useScales } from "../engines/plot2d";
import { errorsByDegree } from "../lib/ml-fit";
import { polyFit, sampleCurve, trueCurve } from "../lib/sim";

const NOISE = 0.14;
const MAX_DEGREE = 12;

function HeldOut({ points }: { points: { x: number; y: number }[] }) {
  const { sx, sy } = useScales();
  return (
    <g aria-hidden>
      {points.map((p, i) => (
        <rect
          key={i}
          x={sx(p.x) - 3}
          y={sy(p.y) - 3}
          width={6}
          height={6}
          fill="none"
          stroke="var(--series-2)"
          strokeWidth={1.5}
        />
      ))}
    </g>
  );
}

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

export default function OverfitPolynomial({ spec }: SceneProps) {
  const [degree, setDegree] = useState(1);
  const [n, setN] = useState(18);
  const [seed, setSeed] = useState(4);
  const [heldOut, setHeldOut] = useState(false);

  const train = useMemo(() => sampleCurve(n, NOISE, seed), [n, seed]);
  const test = useMemo(() => sampleCurve(40, NOISE, seed + 1000), [seed]);
  const fit = useMemo(() => polyFit(train.xs, train.ys, degree), [train, degree]);
  const errors = useMemo(() => errorsByDegree(n, NOISE, seed, MAX_DEGREE), [n, seed]);
  const at = errors[degree - 1]!;
  const best = errors.reduce((b, e) => (e.test < b.test ? e : b)).degree;
  const yMax = 0.12;
  const curve = (key: "train" | "test") => (x: number) => {
    const lo = Math.max(1, Math.floor(x));
    const hi = Math.min(MAX_DEGREE, lo + 1);
    const v = errors[lo - 1]![key] * (1 - (x - lo)) + errors[hi - 1]![key] * (x - lo);
    return Math.min(v, yMax * 1.5);
  };

  return (
    <SceneShell
      spec={spec}
      onReset={() => {
        setDegree(1);
        setN(18);
        setSeed(4);
        setHeldOut(false);
      }}
      controls={
        <>
          <Slider label="Polynomial degree" value={degree} min={1} max={MAX_DEGREE} onChange={setDegree} />
          <Slider label="Training points" value={n} min={14} max={80} step={2} onChange={setN} />
          <ActionButton onClick={() => setSeed((s) => s + 17)}>New training sample</ActionButton>
          <Toggle label="Show held-out points" checked={heldOut} onChange={setHeldOut} />
        </>
      }
      readout={
        <>
          <Stat label="Training MSE" value={at.train.toFixed(4)} />
          <Stat label="Held-out MSE" value={at.test.toFixed(4)} />
          <Stat label="Noise σ²" value={(NOISE * NOISE).toFixed(4)} />
          <Stat label="Best held-out degree" value={best} />
        </>
      }
    >
      <Plot2D
        domain={{ x: [0, 1], y: [0, 1] }}
        height={290}
        xLabel="x"
        yLabel="y"
        ariaLabel={`Training points and a degree ${degree} polynomial fit`}
      >
        <FnLine f={trueCurve} color="var(--ink-muted)" dash="5 4" />
        {heldOut && <HeldOut points={test.xs.map((x, i) => ({ x, y: test.ys[i]! }))} />}
        <Points points={train.xs.map((x, i) => ({ x, y: train.ys[i]! }))} />
        <FnLine f={fit} color="var(--ink-primary)" width={2.5} samples={240} />
      </Plot2D>
      <Plot2D
        domain={{ x: [1, MAX_DEGREE], y: [0, yMax] }}
        height={180}
        ticks={4}
        xLabel="polynomial degree"
        yLabel="error"
        ariaLabel="Training and held-out error by polynomial degree. Values above the chart are cut off."
      >
        <FnLine f={curve("train")} color="var(--series-1)" samples={MAX_DEGREE * 10} />
        <FnLine f={curve("test")} color="var(--series-2)" dash="6 4" samples={MAX_DEGREE * 10} />
        <Marker x={degree} />
      </Plot2D>
      <div className="flex flex-wrap gap-4 px-2 pt-1">
        <LegendItem color="var(--ink-primary)" label="Fit" />
        <LegendItem color="var(--ink-muted)" label="True curve" dash />
        <LegendItem color="var(--series-1)" label="Training error" />
        <LegendItem color="var(--series-2)" label="Held-out error (squares)" dash />
      </div>
    </SceneShell>
  );
}
