"use client";
import { useMemo, useState } from "react";
import { SceneShell, Slider, ActionButton, Stat, type SceneProps } from "../runtime/scene-shell";
import { Plot2D, Points } from "../engines/plot2d";
import { Bars, VLine, niceMax } from "../engines/distribution";
import { permutation } from "../lib/inference";
import { normal, rng } from "../lib/data";
import { histogram } from "../lib/stats";

export default function PermutationShuffle({ spec }: SceneProps) {
  const [diff, setDiff] = useState(1);
  const [n, setN] = useState(12);
  const [count, setCount] = useState(1);
  const { a, b } = useMemo(() => {
    const r = rng(27);
    return {
      a: Array.from({ length: n }, () => diff + 1.2 * normal(r)),
      b: Array.from({ length: n }, () => 1.2 * normal(r)),
    };
  }, [diff, n]);
  const result = useMemo(() => permutation(a, b, count, 23), [a, b, count]);
  const bars = histogram(result.diffs, -4, 4, 40).map((x) => ({
    x0: x.x0,
    x1: x.x1,
    y: x.count,
    marked: Math.abs((x.x0 + x.x1) / 2) >= Math.abs(result.observed),
  }));
  const top = niceMax(Math.max(4, ...bars.map((x) => x.y)));
  const clamp = (v: number) => Math.max(-3.9, Math.min(3.9, v));
  return (
    <SceneShell
      spec={spec}
      onReset={() => {
        setDiff(1);
        setN(12);
        setCount(1);
      }}
      controls={
        <>
          <Slider
            label="True difference"
            value={diff}
            min={0}
            max={2.5}
            step={0.25}
            onChange={setDiff}
            format={(v) => v.toFixed(2)}
          />
          <Slider label="Group size" value={n} min={4} max={40} onChange={setN} />
          <ActionButton onClick={() => setCount((c) => c + 1)}>Shuffle once</ActionButton>
          <ActionButton primary onClick={() => setCount((c) => Math.min(5000, c + 1000))}>
            Shuffle a thousand times
          </ActionButton>
        </>
      }
      readout={
        <>
          <Stat label="Observed difference" value={result.observed.toFixed(2)} />
          <Stat label="Shuffles" value={count} />
          <Stat label="p-value" value={result.p.toFixed(3)} />
        </>
      }
    >
      <Plot2D
        domain={{ x: [-4, 4], y: [0, 3] }}
        height={110}
        ticks={4}
        yTicks={[]}
        xLabel="values (top row: group A, bottom: group B)"
        ariaLabel={`Two groups of ${n} values`}
      >
        <Points points={a.map((v) => ({ x: clamp(v), y: 2.1 }))} r={3.5} />
        <Points points={b.map((v) => ({ x: clamp(v), y: 0.9 }))} r={3.5} color="var(--series-2)" />
      </Plot2D>
      <Plot2D
        domain={{ x: [-4, 4], y: [0, top] }}
        height={240}
        ticks={4}
        xLabel="difference in means after shuffling"
        yLabel="count"
        ariaLabel={`Null distribution with the observed difference ${result.observed.toFixed(2)}; p-value ${result.p.toFixed(3)}`}
      >
        <Bars bars={bars} />
        <VLine x={clamp(result.observed)} label="observed" />
      </Plot2D>
    </SceneShell>
  );
}
