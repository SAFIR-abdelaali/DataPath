"use client";
import { useMemo, useState } from "react";
import { SceneShell, Slider, Toggle, ActionButton, Stat, type SceneProps } from "../runtime/scene-shell";
import { Plot2D, Points, FnLine, LegendItem, useScales } from "../engines/plot2d";
import { biasVariance, polyFit, sampleCurve, trueCurve } from "../lib/sim";

const MAX_DEGREE = 12;
const N = 25;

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

export default function BiasVarianceSlider({ spec }: SceneProps) {
  const [degree, setDegree] = useState(2);
  const [noise, setNoise] = useState(0.15);
  const [many, setMany] = useState(false);
  const [seed, setSeed] = useState(3);

  const data = useMemo(() => sampleCurve(N, noise, seed), [noise, seed]);
  const fit = useMemo(() => polyFit(data.xs, data.ys, degree), [data, degree]);
  const others = useMemo(
    () =>
      Array.from({ length: 20 }, (_, i) => {
        const s = sampleCurve(N, noise, seed + 1 + i);
        return polyFit(s.xs, s.ys, degree);
      }),
    [noise, seed, degree],
  );
  const table = useMemo(
    () => Array.from({ length: MAX_DEGREE }, (_, i) => biasVariance(i + 1, noise)),
    [noise],
  );
  const at = table[degree - 1]!;
  const best = table.reduce((b, v, i) => (v.total < table[b]!.total ? i : b), 0) + 1;
  // rounded to a multiple of 0.04 so the four ticks land on round numbers
  const yMax = Math.ceil(Math.max(0.08, Math.min(0.4, table[0]!.total * 1.15)) / 0.04) * 0.04;
  const curve = (key: "bias2" | "variance" | "total") => (x: number) => {
    const lo = Math.max(1, Math.floor(x));
    const hi = Math.min(MAX_DEGREE, lo + 1);
    const t = x - lo;
    return table[lo - 1]![key] * (1 - t) + table[hi - 1]![key] * t;
  };

  return (
    <SceneShell
      spec={spec}
      onReset={() => {
        setDegree(2);
        setNoise(0.15);
        setSeed(3);
      }}
      controls={
        <>
          <Slider label="Polynomial degree" value={degree} min={1} max={MAX_DEGREE} onChange={setDegree} />
          <Toggle label="Show fits on 20 other samples" checked={many} onChange={setMany} />
          <Slider
            label="Noise (σ)"
            value={noise}
            min={0.05}
            max={0.3}
            step={0.01}
            onChange={setNoise}
            format={(v) => v.toFixed(2)}
          />
          <ActionButton onClick={() => setSeed((s) => s + 29)}>New training sample</ActionButton>
        </>
      }
      readout={
        <>
          <Stat label="Bias²" value={at.bias2.toFixed(4)} />
          <Stat label="Variance" value={at.variance.toFixed(4)} />
          <Stat label="Noise σ²" value={at.noise.toFixed(4)} />
          <Stat label="Expected error" value={at.total.toFixed(4)} />
          <Stat label="Best degree" value={best} />
        </>
      }
    >
      <Plot2D
        domain={{ x: [0, 1], y: [0, 1] }}
        height={300}
        xLabel="x"
        yLabel="y"
        ariaLabel={`Training points, the true curve and a degree ${degree} polynomial fit`}
      >
        {many &&
          others.map((f, i) => (
            <g key={i} opacity={0.3}>
              <FnLine f={f} color="var(--series-1)" width={1} />
            </g>
          ))}
        <FnLine f={trueCurve} color="var(--ink-muted)" dash="5 4" />
        <Points points={data.xs.map((x, i) => ({ x, y: data.ys[i]! }))} />
        <FnLine f={fit} color="var(--ink-primary)" width={2.5} samples={240} />
      </Plot2D>
      <Plot2D
        domain={{ x: [1, MAX_DEGREE], y: [0, yMax] }}
        height={190}
        ticks={4}
        xLabel="polynomial degree"
        yLabel="error"
        ariaLabel="Bias squared, variance and expected error by polynomial degree"
      >
        <FnLine f={curve("bias2")} color="var(--series-1)" samples={MAX_DEGREE * 10} />
        <FnLine f={curve("variance")} color="var(--series-2)" dash="6 4" samples={MAX_DEGREE * 10} />
        <FnLine f={curve("total")} color="var(--series-3)" width={2.5} samples={MAX_DEGREE * 10} />
        <Marker x={degree} />
      </Plot2D>
      <div className="flex flex-wrap gap-4 px-2 pt-1">
        <LegendItem color="var(--ink-primary)" label="Fit on this sample" />
        <LegendItem color="var(--ink-muted)" label="True curve" dash />
        <LegendItem color="var(--series-1)" label="Bias²" />
        <LegendItem color="var(--series-2)" label="Variance" dash />
        <LegendItem color="var(--series-3)" label="Expected error" />
      </div>
    </SceneShell>
  );
}
