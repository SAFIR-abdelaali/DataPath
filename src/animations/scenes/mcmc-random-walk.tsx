"use client";
import { useMemo, useState } from "react";
import { SceneShell, Slider, ActionButton, Stat, type SceneProps } from "../runtime/scene-shell";
import { Plot2D, FnLine } from "../engines/plot2d";
import { Bars, Series, VLine } from "../engines/distribution";
import { metropolis, twoHumps } from "../lib/inference";
import { histogram } from "../lib/stats";

const STARTS = [-4, 4, 0, -2, 3];

export default function McmcRandomWalk({ spec }: SceneProps) {
  const [step, setStep] = useState(1.5);
  const [count, setCount] = useState(1);
  const [start, setStart] = useState(0);
  const run = useMemo(
    () => metropolis(step, count, 31 + start, STARTS[start % STARTS.length]!),
    [step, count, start],
  );
  const x = run.chain[run.chain.length - 1]!;
  const c = (v: number) => Math.max(-4.9, Math.min(4.9, v));
  const bars = histogram(run.chain, -5, 5, 50).map((b) => ({
    x0: b.x0,
    x1: b.x1,
    y: Math.min(0.6, b.count / (run.chain.length * 0.2)),
  }));
  const from = run.chain[run.chain.length - 2] ?? x;
  return (
    <SceneShell
      spec={spec}
      onReset={() => {
        setStep(1.5);
        setCount(1);
        setStart(0);
      }}
      controls={
        <>
          <Slider
            label="Proposal step size"
            value={step}
            min={0.05}
            max={12}
            step={0.05}
            onChange={setStep}
            format={(v) => v.toFixed(2)}
          />
          <ActionButton onClick={() => setCount((n) => n + 1)}>Take one step</ActionButton>
          <ActionButton primary onClick={() => setCount((n) => Math.min(5001, n + 500))}>
            Run 500 steps
          </ActionButton>
          <ActionButton
            onClick={() => {
              setStart((s) => s + 1);
              setCount(1);
            }}
          >
            Restart elsewhere
          </ActionButton>
        </>
      }
      readout={
        <>
          <Stat label="Steps" value={count} />
          <Stat label="Accepted" value={`${(run.acceptance * 100).toFixed(0)}%`} />
          <Stat
            label="Last proposal"
            value={`${run.last.proposal.toFixed(2)}: chance ${(run.last.ratio * 100).toFixed(0)}%, ${run.last.taken ? "accepted" : "rejected"}`}
          />
        </>
      }
    >
      <Plot2D
        domain={{ x: [-5, 5], y: [0, 0.6] }}
        height={240}
        ticks={3}
        xTicks={[-4, -2, 0, 2, 4]}
        xLabel="parameter"
        yLabel="density"
        ariaLabel={`Target density and histogram of ${run.chain.length} visited points`}
      >
        <Bars bars={bars} opacity={0.45} />
        <FnLine f={twoHumps} color="var(--ink-primary)" samples={200} />
        <VLine x={c(from)} color="var(--series-1)" label="current" />
        <VLine x={c(run.last.proposal)} color="var(--series-2)" dash="5 4" label="proposed" row={1} />
      </Plot2D>
      <Plot2D
        domain={{ x: [0, Math.max(50, run.chain.length - 1)], y: [-5, 5] }}
        height={150}
        ticks={5}
        yTicks={[-4, 0, 4]}
        xLabel="step (trace)"
        ariaLabel="Trace of the chain over steps"
      >
        <Series points={run.chain.map((v, i) => [i, c(v)] as [number, number])} width={1.2} />
      </Plot2D>
    </SceneShell>
  );
}
