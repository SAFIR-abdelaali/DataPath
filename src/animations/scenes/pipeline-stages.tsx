"use client";
import { useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { Pause, Play } from "lucide-react";
import {
  SceneShell,
  ScrollCanvas,
  Slider,
  Toggle,
  ActionButton,
  Stat,
  type SceneProps,
} from "../runtime/scene-shell";
import { useTicker } from "../runtime/use-ticker";
import { Lane, Queue, StageBox, Stream } from "../engines/flow";
import { emptyPipeline, stepPipeline, throughput } from "../lib/sim";

const Y = 90;
const X = { source: 60, ingest: 180, transform: 340, load: 460, serve: 570 };
const BAD_SHARE = 0.12;

export default function PipelineStages({ spec }: SceneProps) {
  const reduced = useReducedMotion() ?? false;
  const stage = useRef<SVGSVGElement>(null);
  const [rate, setRate] = useState(8);
  const [capacity, setCapacity] = useState(10);
  const [bad, setBad] = useState(false);
  const [playing, setPlaying] = useState(true);
  const [state, setState] = useState(emptyPipeline);
  const params = { arrivalRate: rate, capacity, badShare: bad ? BAD_SHARE : 0 };

  useTicker(stage, playing && !reduced, (dt) => setState((s) => stepPipeline(s, params, dt)));

  const out = throughput(state, params);
  const phase = (state.time * 0.55) % 1;
  const waitSeconds = state.queue / capacity;
  const falling = rate > capacity;

  return (
    <SceneShell
      spec={spec}
      onReset={() => setState(emptyPipeline)}
      controls={
        <>
          <div className="flex gap-2">
            {!reduced && (
              <ActionButton primary onClick={() => setPlaying((p) => !p)}>
                {playing ? <Pause size={14} aria-hidden /> : <Play size={14} aria-hidden />}
                {playing ? "Pause" : "Play"}
              </ActionButton>
            )}
            <ActionButton
              onClick={() =>
                setState((s) => {
                  let next = s;
                  for (let i = 0; i < 10; i++) next = stepPipeline(next, params, 0.5);
                  return next;
                })
              }
            >
              Skip 5 s
            </ActionButton>
          </div>
          <Slider label="Arrival rate (records/s)" value={rate} min={1} max={20} onChange={setRate} />
          <Slider
            label="Transform capacity (records/s)"
            value={capacity}
            min={1}
            max={20}
            onChange={setCapacity}
          />
          <Toggle label="Inject bad records (12%)" checked={bad} onChange={setBad} />
        </>
      }
      readout={
        <>
          <Stat label="Simulated time" value={`${state.time.toFixed(0)} s`} />
          <Stat label="Throughput" value={`${out.toFixed(0)}/s`} />
          <Stat label="Wait at transform" value={`${waitSeconds.toFixed(1)} s`} />
          <Stat label="Served" value={Math.round(state.served)} />
          <Stat label="Dead-lettered" value={Math.round(state.deadLettered)} />
          <p className="text-ink-muted m-0 font-sans text-[11px]" role="status">
            {falling
              ? "Arrivals exceed capacity: the queue grows every second."
              : "Capacity covers arrivals: any queue drains."}
          </p>
        </>
      }
    >
      <ScrollCanvas label="Pipeline diagram">
        <svg
          ref={stage}
          viewBox="0 0 630 250"
          className="block h-auto w-full"
          role="img"
          aria-label={`Pipeline with ${Math.round(state.queue)} records queued before the transform stage and throughput ${out.toFixed(0)} per second`}
        >
          <Lane from={{ x: X.source, y: Y }} to={{ x: X.serve, y: Y }} />
          <Lane from={{ x: X.transform, y: Y }} to={{ x: X.transform, y: 190 }} dashed />
          <Stream
            from={{ x: X.source + 46, y: Y }}
            to={{ x: X.ingest - 46, y: Y }}
            rate={rate}
            phase={phase}
          />
          <Stream
            from={{ x: X.ingest + 46, y: Y }}
            to={{ x: X.transform - 46, y: Y }}
            rate={rate}
            phase={phase}
          />
          <Stream
            from={{ x: X.transform + 46, y: Y }}
            to={{ x: X.load - 40, y: Y }}
            rate={out * (1 - params.badShare)}
            phase={phase}
          />
          <Stream
            from={{ x: X.load + 40, y: Y }}
            to={{ x: X.serve - 36, y: Y }}
            rate={out * (1 - params.badShare)}
            phase={phase}
          />
          {bad && (
            <Stream
              from={{ x: X.transform, y: Y + 24 }}
              to={{ x: X.transform, y: 176 }}
              rate={out * params.badShare * 4}
              phase={phase}
              color="var(--series-8)"
            />
          )}
          <StageBox x={X.source} y={Y} label="source" sub={`${rate}/s in`} />
          <StageBox x={X.ingest} y={Y} label="ingest" />
          <StageBox x={X.transform} y={Y} label="transform" sub={`max ${capacity}/s`} emphasis={falling} />
          <StageBox x={X.load} y={Y} w={78} label="load" />
          <StageBox x={X.serve} y={Y} w={70} label="serve" />
          <StageBox
            x={X.transform}
            y={210}
            w={140}
            label="dead-letter queue"
            sub={`${Math.round(state.deadLettered)} records`}
          />
          <Queue x={(X.ingest + X.transform) / 2} y={Y - 34} count={state.queue} label="queued" />
        </svg>
      </ScrollCanvas>
    </SceneShell>
  );
}
