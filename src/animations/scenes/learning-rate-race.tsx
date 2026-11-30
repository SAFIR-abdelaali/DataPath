"use client";
import { useMemo, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { Pause, Play } from "lucide-react";
import { SceneShell, Slider, ActionButton, Stat, type SceneProps } from "../runtime/scene-shell";
import { useTicker } from "../runtime/use-ticker";
import { Plot2D, LegendItem, Points } from "../engines/plot2d";
import { Contours } from "../engines/landscape";
import { Series, VLine } from "../engines/distribution";
import { bestRate, quadraticDescent, stabilityLimit } from "../lib/math";

const MAX_STEPS = 80;
/** Steps already taken on load, so that the three paths are visible at a glance. */
const FIRST_VIEW = 8;
const DEFAULTS = { kappa: 10, rates: [0.05, 0.18, 0.21] };
const RUNS = [
  { name: "A", color: "var(--series-1)", dash: undefined },
  { name: "B", color: "var(--series-3)", dash: "8 4" },
  { name: "C", color: "var(--series-2)", dash: "2 3" },
] as const;

export default function LearningRateRace({ spec }: SceneProps) {
  const reduced = useReducedMotion() ?? false;
  const wrap = useRef<HTMLDivElement>(null);
  const [kappa, setKappa] = useState(DEFAULTS.kappa);
  const [rates, setRates] = useState(DEFAULTS.rates);
  const [step, setStep] = useState(FIRST_VIEW);
  const [playing, setPlaying] = useState(false);
  const clock = useRef(0);

  const runs = useMemo(
    () => rates.map((rate) => quadraticDescent(kappa, rate, { maxSteps: MAX_STEPS, limit: 1e5 })),
    [kappa, rates],
  );
  const last = Math.max(...runs.map((r) => r.path.length - 1));
  const shown = reduced ? last : Math.min(step, last);
  const finished = shown >= last;

  useTicker(wrap, playing && !finished, (dt) => {
    clock.current += dt;
    if (clock.current < 0.15) return;
    clock.current = 0;
    setStep((s) => s + 1);
  });
  const restart = () => {
    setStep(FIRST_VIEW);
    setPlaying(false);
  };
  const at = (run: number) => Math.min(shown, runs[run]!.path.length - 1);
  const status = (run: number) => {
    const r = runs[run]!;
    if (at(run) < r.path.length - 1) return `loss ${r.losses[at(run)]!.toPrecision(2)}`;
    if (r.status === "converged") return `done in ${r.path.length - 1}`;
    if (r.status === "diverged") return `diverged at ${r.path.length - 1}`;
    return `loss ${r.losses.at(-1)!.toPrecision(2)}`;
  };

  return (
    <SceneShell
      spec={spec}
      onReset={() => {
        setKappa(DEFAULTS.kappa);
        setRates(DEFAULTS.rates);
        restart();
      }}
      controls={
        <>
          {!reduced && (
            <div className="flex gap-2">
              <ActionButton
                primary
                onClick={() => {
                  if (finished) setStep(0);
                  setPlaying((p) => (finished ? true : !p));
                }}
              >
                {playing && !finished ? <Pause size={14} aria-hidden /> : <Play size={14} aria-hidden />}
                {playing && !finished ? "Pause" : "Run"}
              </ActionButton>
              <ActionButton onClick={() => setStep((s) => Math.min(s, last) + 1)}>Step</ActionButton>
            </div>
          )}
          <Slider
            label="Stretch of the bowl κ"
            value={kappa}
            min={1}
            max={20}
            step={1}
            onChange={(v) => {
              setKappa(v);
              restart();
            }}
          />
          {RUNS.map((run, i) => (
            <Slider
              key={run.name}
              label={`Learning rate ${run.name}`}
              value={rates[i]!}
              min={0.01}
              max={0.5}
              step={0.01}
              onChange={(v) => {
                setRates((old) => old.map((x, j) => (j === i ? v : x)));
                restart();
              }}
              format={(v) => v.toFixed(2)}
            />
          ))}
        </>
      }
      readout={
        <>
          <Stat label="Step" value={`${shown} / ${last}`} />
          <Stat label="Stable below" value={stabilityLimit(kappa).toFixed(3)} />
          <Stat label="Best fixed rate" value={bestRate(kappa).toFixed(3)} />
          {RUNS.map((run, i) => (
            <Stat key={run.name} label={`Run ${run.name}`} value={status(i)} />
          ))}
        </>
      }
    >
      <div ref={wrap}>
        <Plot2D
          domain={{ x: [-12, 12], y: [-3, 3] }}
          height={250}
          ticks={4}
          xLabel="x (curvature 1)"
          yLabel="y (curvature κ)"
          ariaLabel={`Contour map of a bowl stretched ${kappa} times with three descent paths at step ${shown}.`}
        >
          <Contours f={(x, y) => 0.5 * (x * x + kappa * y * y)} />
          {runs.map((r, i) => {
            const path = r.path.slice(0, at(i) + 1);
            const end = path.at(-1)!;
            return (
              <g key={RUNS[i]!.name}>
                <Series points={path} color={RUNS[i]!.color} dash={RUNS[i]!.dash} />
                <Points points={[{ x: end[0], y: end[1] }]} color={RUNS[i]!.color} r={5} />
              </g>
            );
          })}
        </Plot2D>
        <Plot2D
          domain={{ x: [0, MAX_STEPS], y: [-4, 6] }}
          height={190}
          ticks={5}
          xLabel="step"
          yLabel="log₁₀ loss"
          ariaLabel="Base-ten logarithm of the loss against the step for the three runs."
        >
          {runs.map((r, i) => (
            <Series
              key={RUNS[i]!.name}
              points={r.losses.slice(0, at(i) + 1).map((l, k) => [k, Math.log10(Math.max(l, 1e-5))])}
              color={RUNS[i]!.color}
              dash={RUNS[i]!.dash}
            />
          ))}
          <VLine x={shown} color="var(--ink-muted)" width={1} />
        </Plot2D>
      </div>
      <div className="flex flex-wrap gap-4 px-2 pt-1">
        {RUNS.map((run, i) => (
          <LegendItem
            key={run.name}
            color={run.color}
            dash={!!run.dash}
            label={`Run ${run.name}: ${rates[i]!.toFixed(2)}`}
          />
        ))}
      </div>
    </SceneShell>
  );
}
