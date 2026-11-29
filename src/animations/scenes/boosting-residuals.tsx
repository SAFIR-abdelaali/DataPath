"use client";
import { useMemo, useState } from "react";
import { SceneShell, Slider, Segmented, ActionButton, Stat, type SceneProps } from "../runtime/scene-shell";
import { Plot2D, Points, FnLine, LegendItem, useScales } from "../engines/plot2d";
import { rng, normal, type Pt } from "../lib/data";
import { boost, stumpAt } from "../lib/models";

const truth = (x: number) => 0.5 + 0.28 * Math.sin(6 * x) + 0.12 * x;
const make = (n: number, seed: number): Pt[] => {
  const r = rng(seed);
  return Array.from({ length: n }, () => {
    const x = r();
    return { x, y: truth(x) + 0.07 * normal(r) };
  });
};
const TRAIN = make(40, 3);
const VALID = make(60, 4);
const MAX_ROUNDS = 150;

function ResidualBars({ pts, f }: { pts: Pt[]; f: (x: number) => number }) {
  const { sx, sy } = useScales();
  return (
    <g aria-hidden>
      {pts.map((p, i) => (
        <line
          key={i}
          x1={sx(p.x)}
          x2={sx(p.x)}
          y1={sy(0)}
          y2={sy(p.y - f(p.x))}
          stroke="var(--series-2)"
          strokeWidth={3}
          strokeLinecap="round"
        />
      ))}
    </g>
  );
}

function Marker({ x, color = "var(--accent)" }: { x: number; color?: string }) {
  const { sx, pad, H } = useScales();
  return (
    <line
      x1={sx(x)}
      x2={sx(x)}
      y1={pad.t}
      y2={H - pad.b}
      stroke={color}
      strokeWidth={2}
      strokeDasharray="4 3"
    />
  );
}

export default function BoostingResiduals({ spec }: SceneProps) {
  const [rounds, setRounds] = useState(0);
  const [lr, setLr] = useState<"1" | "0.3" | "0.1">("0.3");
  const eta = Number(lr);
  const model = useMemo(
    () =>
      boost(
        TRAIN.map((p) => p.x),
        TRAIN.map((p) => p.y),
        MAX_ROUNDS,
        eta,
      ),
    [eta],
  );
  const f = (x: number) => model.predict(x, rounds);
  const nextStump = model.stumps[rounds];

  const validLoss = useMemo(
    () =>
      Array.from(
        { length: MAX_ROUNDS + 1 },
        (_, m) => VALID.reduce((s, p) => s + (p.y - model.predict(p.x, m)) ** 2, 0) / VALID.length,
      ),
    [model],
  );
  const best = validLoss.indexOf(Math.min(...validLoss));
  const curveMax = Math.max(model.mse[0]!, validLoss[0]!) * 1.05;
  const at = (arr: number[]) => (r: number) => arr[Math.min(MAX_ROUNDS, Math.max(0, Math.round(r)))]!;

  return (
    <SceneShell
      spec={spec}
      onReset={() => setRounds(0)}
      controls={
        <>
          <div className="flex flex-wrap gap-2">
            <ActionButton primary onClick={() => setRounds((r) => Math.min(MAX_ROUNDS, r + 1))}>
              Add one tree
            </ActionButton>
            <ActionButton onClick={() => setRounds((r) => Math.min(MAX_ROUNDS, r + 10))}>+10</ActionButton>
          </div>
          <Slider label="Boosting rounds" value={rounds} min={0} max={MAX_ROUNDS} onChange={setRounds} />
          <Segmented
            label="Learning rate"
            value={lr}
            onChange={(v) => setLr(v)}
            options={[
              { value: "1", label: "1.0" },
              { value: "0.3", label: "0.3" },
              { value: "0.1", label: "0.1" },
            ]}
          />
          <p className="text-ink-muted m-0 text-xs">
            Each tree here is a stump (one split), fitted to the current residuals.
          </p>
        </>
      }
      readout={
        <>
          <Stat label="Train MSE" value={model.mse[rounds]!.toFixed(4)} />
          <Stat label="Validation MSE" value={validLoss[rounds]!.toFixed(4)} />
          <Stat label="Early-stopping round" value={best} />
        </>
      }
    >
      <Plot2D
        domain={{ x: [0, 1], y: [0, 1] }}
        height={250}
        xLabel="x"
        yLabel="y"
        ariaLabel="Training data with the boosted ensemble's step-function prediction"
      >
        <FnLine f={truth} color="var(--ink-muted)" dash="3 4" width={1.5} />
        <Points points={TRAIN} />
        <FnLine f={f} color="var(--ink-primary)" samples={400} />
      </Plot2D>
      <Plot2D
        domain={{ x: [0, 1], y: [-0.5, 0.5] }}
        height={150}
        ticks={4}
        xLabel="x"
        yLabel="residual"
        ariaLabel="Current residuals and the next stump fitted to them"
      >
        <ResidualBars pts={TRAIN} f={f} />
        {nextStump && <FnLine f={(x) => stumpAt(nextStump, x)} color="var(--accent)" samples={400} />}
      </Plot2D>
      <Plot2D
        domain={{ x: [0, MAX_ROUNDS], y: [0, curveMax] }}
        height={150}
        ticks={5}
        xLabel="rounds"
        yLabel="MSE"
        ariaLabel="Training and validation loss by boosting round"
      >
        <FnLine f={at(model.mse)} color="var(--series-1)" samples={MAX_ROUNDS} />
        <FnLine f={at(validLoss)} color="var(--series-2)" samples={MAX_ROUNDS} dash="6 4" />
        <Marker x={best} color="var(--ink-muted)" />
        <Marker x={rounds} />
      </Plot2D>
      <div className="flex flex-wrap gap-4 px-2 pt-1">
        <LegendItem color="var(--ink-primary)" label="Ensemble prediction" />
        <LegendItem color="var(--ink-muted)" label="True function" dash />
        <LegendItem color="var(--accent)" label="Next stump (fit to residuals)" />
        <LegendItem color="var(--series-1)" label="Train MSE" />
        <LegendItem color="var(--series-2)" label="Validation MSE" dash />
      </div>
    </SceneShell>
  );
}
