"use client";
import { useMemo, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { Pause, Play } from "lucide-react";
import {
  SceneShell,
  Slider,
  Toggle,
  Segmented,
  ActionButton,
  Stat,
  type SceneProps,
} from "../runtime/scene-shell";
import { useTicker } from "../runtime/use-ticker";
import { Plot2D, Handle, LegendItem } from "../engines/plot2d";
import { Arrow, Contours, Trail } from "../engines/landscape";
import { SURFACES, descend, type SurfaceId } from "../lib/sim";

const DOMAIN = { x: [-2, 2] as [number, number], y: [-1.6, 1.6] as [number, number] };
const START: [number, number] = [-1.7, 1.2];
const MAX_STEPS = 80;
const DEFAULT_LOG_LR = -0.36; // about 0.44: overshoots the steep direction, crawls along the shallow one

export default function GradientDescentLandscape({ spec }: SceneProps) {
  const reduced = useReducedMotion() ?? false;
  const wrap = useRef<HTMLDivElement>(null);
  const [surface, setSurface] = useState<SurfaceId>("ravine");
  const [start, setStart] = useState<[number, number]>(START);
  const [logLr, setLogLr] = useState(DEFAULT_LOG_LR);
  const [momentum, setMomentum] = useState(false);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const clock = useRef(0);

  const lr = 10 ** logLr;
  const run = useMemo(
    () => descend(surface, start, lr, momentum ? 0.8 : 0, MAX_STEPS),
    [surface, start, lr, momentum],
  );
  const last = run.path.length - 1;
  // under reduced motion the whole path is drawn at once
  const shown = reduced ? last : Math.min(step, last);
  const finished = shown >= last;

  useTicker(wrap, playing && !finished, (dt) => {
    clock.current += dt;
    if (clock.current < 0.18) return;
    clock.current = 0;
    setStep((s) => s + 1);
  });

  const { f, grad } = SURFACES[surface];
  const here = run.path[shown]!;
  const [gx, gy] = grad(here[0], here[1]);
  const reset = () => {
    setStep(0);
    setPlaying(false);
  };
  const outcome = !finished
    ? "Descending"
    : run.status === "diverged"
      ? "Diverged: the steps overshoot further each time"
      : run.status === "converged"
        ? "Converged: the gradient is near zero"
        : `Still moving after ${MAX_STEPS} steps`;

  return (
    <SceneShell
      spec={spec}
      onReset={() => {
        setStart(START);
        setLogLr(DEFAULT_LOG_LR);
        reset();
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
          <Segmented
            label="Surface"
            value={surface}
            onChange={(v) => {
              setSurface(v);
              reset();
            }}
            options={[
              { value: "bowl", label: "Bowl" },
              { value: "ravine", label: "Ravine" },
              { value: "valleys", label: "Two valleys" },
            ]}
          />
          <Slider
            label="Learning rate"
            value={logLr}
            min={-2}
            max={0.08}
            step={0.02}
            onChange={(v) => {
              setLogLr(v);
              reset();
            }}
            format={(v) => (10 ** v).toPrecision(2)}
          />
          <Toggle
            label="Momentum (0.8)"
            checked={momentum}
            onChange={(v) => {
              setMomentum(v);
              reset();
            }}
          />
          <p className="text-ink-muted m-0 text-xs">
            Click the surface, or drag the lime dot, to choose where to start.
          </p>
        </>
      }
      readout={
        <>
          <Stat label="Step" value={`${shown} / ${last}`} />
          <Stat label="Loss" value={f(here[0], here[1]).toFixed(4)} />
          <Stat label="Gradient size" value={Math.hypot(gx, gy).toFixed(3)} />
          <p className="text-ink-muted m-0 font-sans text-[11px]" role="status">
            {outcome}
          </p>
        </>
      }
    >
      <div ref={wrap}>
        <Plot2D
          interactive
          domain={DOMAIN}
          height={440}
          xLabel="parameter 1"
          yLabel="parameter 2"
          ticks={4}
          ariaLabel={`Contour map of the ${surface} loss surface with the gradient descent path, step ${shown} of ${last}`}
          onPointerDown={(p) => {
            setStart([p.x, p.y]);
            reset();
          }}
        >
          <Contours f={f} />
          <Trail points={run.path.slice(0, shown + 1)} />
          <Arrow from={here} by={[-gx * 0.25, -gy * 0.25]} />
          <Handle
            x={start[0]}
            y={start[1]}
            label="Start point"
            r={6}
            onMove={(p) => {
              setStart([p.x, p.y]);
              reset();
            }}
          />
        </Plot2D>
      </div>
      <div className="flex flex-wrap gap-4 px-2 pt-1">
        <LegendItem color="var(--ink-primary)" label="Path taken" />
        <LegendItem color="var(--accent)" label="Negative gradient (downhill)" />
        <span className="text-ink-secondary text-xs">Bands closest to the background color are lowest.</span>
      </div>
    </SceneShell>
  );
}
