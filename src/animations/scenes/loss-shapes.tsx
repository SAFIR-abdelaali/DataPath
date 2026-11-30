"use client";
import { useMemo, useState } from "react";
import { SceneShell, Slider, Segmented, Stat, type SceneProps } from "../runtime/scene-shell";
import { Plot2D, FnLine, LegendItem, Points, useScales } from "../engines/plot2d";
import {
  absoluteLoss,
  bestConstant,
  focalLoss,
  hingeLoss,
  huberLoss,
  logLoss,
  pinballLoss,
  squaredLoss,
} from "../lib/ml-linear";

const DATA = [2, 3, 3, 4, 18];

function Marker({ x }: { x: number }) {
  const { sx, pad, H } = useScales();
  return (
    <line
      x1={sx(x)}
      x2={sx(x)}
      y1={pad.t}
      y2={H - pad.b}
      stroke="var(--accent)"
      strokeWidth={2.5}
      strokeDasharray="4 3"
    />
  );
}

export default function LossShapes({ spec }: SceneProps) {
  const [task, setTask] = useState<"regression" | "classification">("regression");
  const [delta, setDelta] = useState(1);
  const [tau, setTau] = useState(0.8);
  const [pred, setPred] = useState(6);
  const [gamma, setGamma] = useState(2);
  const [score, setScore] = useState(1);

  const losses = useMemo(
    () => [
      { name: "Squared", f: squaredLoss, color: "var(--series-1)", dash: undefined },
      { name: "Absolute", f: absoluteLoss, color: "var(--series-2)", dash: "7 4" },
      { name: "Huber", f: (r: number) => huberLoss(r, delta), color: "var(--series-3)", dash: undefined },
      { name: "Pinball", f: (r: number) => pinballLoss(r, tau), color: "var(--series-7)", dash: "2 3" },
    ],
    [delta, tau],
  );
  const best = useMemo(() => losses.map((l) => bestConstant(DATA, l.f)), [losses]);
  const classification = [
    { name: "Zero-one", f: (z: number) => (z > 0 ? 0 : 1), color: "var(--ink-muted)", dash: "2 3" },
    { name: "Hinge", f: hingeLoss, color: "var(--series-2)", dash: "7 4" },
    { name: "Log", f: logLoss, color: "var(--series-1)", dash: undefined },
    { name: "Focal", f: (z: number) => focalLoss(z, gamma), color: "var(--series-3)", dash: undefined },
  ];
  const regression = task === "regression";

  return (
    <SceneShell
      spec={spec}
      onReset={() => {
        setDelta(1);
        setTau(0.8);
        setPred(6);
        setGamma(2);
        setScore(1);
      }}
      controls={
        <>
          <Segmented
            label="Losses for"
            value={task}
            onChange={setTask}
            options={[
              { value: "regression", label: "Regression" },
              { value: "classification", label: "Classification" },
            ]}
          />
          {regression ? (
            <>
              <Slider
                label="Huber threshold δ"
                value={delta}
                min={0.25}
                max={4}
                step={0.25}
                onChange={setDelta}
                format={(v) => v.toFixed(2)}
              />
              <Slider
                label="Quantile τ"
                value={tau}
                min={0.05}
                max={0.95}
                step={0.05}
                onChange={setTau}
                format={(v) => v.toFixed(2)}
              />
              <Slider
                label="Your constant prediction"
                value={pred}
                min={0}
                max={20}
                step={0.5}
                onChange={setPred}
              />
            </>
          ) : (
            <>
              <Slider
                label="Focusing strength γ"
                value={gamma}
                min={0}
                max={5}
                step={0.5}
                onChange={setGamma}
              />
              <Slider
                label="Score of a positive example"
                value={score}
                min={-4}
                max={4}
                step={0.25}
                onChange={setScore}
                format={(v) => v.toFixed(2)}
              />
            </>
          )}
        </>
      }
      readout={
        regression ? (
          <>
            <p className="text-ink-muted m-0">Mean loss at {pred} · best constant</p>
            {losses.map((l, i) => (
              <Stat
                key={l.name}
                label={l.name}
                value={`${(DATA.reduce((s, y) => s + l.f(y - pred), 0) / DATA.length).toFixed(2)} · ${best[i]!.toFixed(2)}`}
              />
            ))}
          </>
        ) : (
          <>
            <Stat label="Probability" value={(1 / (1 + Math.exp(-score))).toFixed(2)} />
            {classification.map((l) => (
              <Stat key={l.name} label={l.name} value={l.f(score).toFixed(3)} />
            ))}
          </>
        )
      }
    >
      {regression ? (
        <>
          <Plot2D
            domain={{ x: [-4, 4], y: [0, 8] }}
            height={270}
            ticks={4}
            xLabel="residual (truth minus prediction)"
            yLabel="loss"
            ariaLabel="Squared, absolute, Huber and pinball loss against the residual"
          >
            {losses.map((l) => (
              <FnLine key={l.name} f={l.f} color={l.color} dash={l.dash} samples={200} />
            ))}
          </Plot2D>
          <Plot2D
            domain={{ x: [0, 20], y: [0, 4] }}
            height={140}
            ticks={4}
            xLabel="five observed values and your prediction"
            yLabel="count"
            ariaLabel={`Observed values ${DATA.join(", ")} with a constant prediction of ${pred}`}
          >
            <Points points={DATA.map((x, i) => ({ x, y: DATA.indexOf(x) === i ? 1 : 2 }))} />
            <Marker x={pred} />
          </Plot2D>
        </>
      ) : (
        <Plot2D
          domain={{ x: [-4, 4], y: [0, 4] }}
          height={340}
          ticks={4}
          xLabel="score (positive means class 1)"
          yLabel="loss for a positive example"
          ariaLabel="Zero-one, hinge, log and focal loss against the score of a positive example"
        >
          {classification.map((l) => (
            <FnLine key={l.name} f={l.f} color={l.color} dash={l.dash} samples={320} />
          ))}
          <Marker x={score} />
        </Plot2D>
      )}
      <div className="flex flex-wrap gap-4 px-2 pt-1">
        {(regression ? losses : classification).map((l) => (
          <LegendItem key={l.name} color={l.color} label={l.name} dash={!!l.dash} />
        ))}
      </div>
    </SceneShell>
  );
}
