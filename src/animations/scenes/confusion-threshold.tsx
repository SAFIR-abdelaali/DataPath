"use client";
import { useState } from "react";
import { SceneShell, Slider, ActionButton, Stat, type SceneProps } from "../runtime/scene-shell";
import { Plot2D, FnLine, LegendItem, useScales } from "../engines/plot2d";
import { confusion, normalPdf, probabilityAt, scoreFor } from "../lib/ml-eval";

const D = 2.2; // distance between the two score distributions
const PREVALENCES = [0.001, 0.005, 0.01, 0.05, 0.1, 0.25, 0.5];

function Threshold({ x }: { x: number }) {
  const { sx, pad, H } = useScales();
  return <line x1={sx(x)} x2={sx(x)} y1={pad.t} y2={H - pad.b} stroke="var(--accent)" strokeWidth={3} />;
}

const pct = (v: number) => (Number.isFinite(v) ? `${(100 * v).toFixed(1)}%` : "none flagged");

export default function ConfusionThreshold({ spec }: SceneProps) {
  const [t, setT] = useState(1.1);
  const [pi, setPi] = useState(2);
  const [ratio, setRatio] = useState(20);
  const prevalence = PREVALENCES[pi]!;
  const c = confusion(t, D, prevalence);
  // a false alarm costs 1, a miss costs `ratio`
  const cost = c.fp + ratio * c.fn;
  const best = Math.max(-3, Math.min(5, scoreFor(1 / (1 + ratio), D, prevalence)));

  const cell = "border-line border p-2 text-right font-mono tabular-nums";
  return (
    <SceneShell
      spec={spec}
      onReset={() => {
        setT(1.1);
        setPi(2);
        setRatio(20);
      }}
      controls={
        <>
          <Slider
            label="Decision threshold (score)"
            value={t}
            min={-3}
            max={5}
            step={0.05}
            onChange={setT}
            format={(v) => v.toFixed(2)}
          />
          <Slider
            label="Share of positives"
            value={pi}
            min={0}
            max={PREVALENCES.length - 1}
            onChange={setPi}
            format={(v) => `${PREVALENCES[v]! * 100}%`}
          />
          <Slider
            label="Cost of a miss (false alarm = 1)"
            value={ratio}
            min={1}
            max={100}
            onChange={setRatio}
          />
          <ActionButton primary onClick={() => setT(Math.round(best * 100) / 100)}>
            Use lowest-cost threshold
          </ActionButton>
        </>
      }
      readout={
        <>
          <Stat label="Probability at threshold" value={pct(probabilityAt(t, D, prevalence))} />
          <Stat label="Precision" value={pct(c.tp / (c.tp + c.fp))} />
          <Stat label="Recall" value={pct(c.tp / (c.tp + c.fn))} />
          <Stat label="Accuracy" value={pct((c.tp + c.tn) / 10000)} />
          <Stat label="Total cost" value={cost.toLocaleString("en-US")} />
        </>
      }
    >
      <Plot2D
        domain={{ x: [-3, 5], y: [0, 0.45] }}
        height={230}
        ticks={4}
        xLabel="model score"
        ariaLabel={`Score distributions of negatives and positives with the threshold at ${t.toFixed(2)}. Each class is drawn at its own scale.`}
      >
        <FnLine f={(x) => normalPdf(x)} color="var(--series-1)" />
        <FnLine f={(x) => normalPdf(x - D)} color="var(--series-2)" dash="7 4" />
        <Threshold x={t} />
      </Plot2D>
      <div className="flex flex-wrap gap-4 px-2 py-1">
        <LegendItem color="var(--series-1)" label="Negatives" />
        <LegendItem color="var(--series-2)" label="Positives (own scale)" dash />
        <LegendItem color="var(--accent)" label="Threshold" />
      </div>
      <table className="text-ink m-2 border-collapse text-sm" style={{ width: "calc(100% - 1rem)" }}>
        <caption className="text-ink-muted pb-1 text-left text-xs">Outcomes for 10,000 cases</caption>
        <thead>
          <tr>
            <td className="border-line border p-2" />
            <th scope="col" className="border-line border p-2 text-right">
              Flagged
            </th>
            <th scope="col" className="border-line border p-2 text-right">
              Not flagged
            </th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row" className="border-line border p-2 text-left">
              Positive
            </th>
            <td className={cell}>{c.tp.toLocaleString("en-US")} caught</td>
            <td className={cell}>{c.fn.toLocaleString("en-US")} missed</td>
          </tr>
          <tr>
            <th scope="row" className="border-line border p-2 text-left">
              Negative
            </th>
            <td className={cell}>{c.fp.toLocaleString("en-US")} false alarms</td>
            <td className={cell}>{c.tn.toLocaleString("en-US")} left alone</td>
          </tr>
        </tbody>
      </table>
    </SceneShell>
  );
}
