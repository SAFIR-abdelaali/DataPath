"use client";
import { useState } from "react";
import { SceneShell, Slider, Segmented, ActionButton, Stat, type SceneProps } from "../runtime/scene-shell";
import { moments, niceMax } from "../lib/stats";

type Id = "die" | "lottery" | "skewed";
const INFO: Record<
  Id,
  { label: string; largest: number; points: (top: number) => { x: number; p: number }[] }
> = {
  die: {
    label: "Die",
    largest: 6,
    points: (top) => [1, 2, 3, 4, 5, top].map((x) => ({ x, p: 1 / 6 })),
  },
  lottery: {
    label: "Lottery",
    largest: 100,
    points: (top) => [
      { x: 0, p: 0.88 },
      { x: 5, p: 0.1 },
      { x: top, p: 0.02 },
    ],
  },
  skewed: {
    label: "Skewed",
    largest: 20,
    points: (top) => [
      { x: 1, p: 0.35 },
      { x: 2, p: 0.3 },
      { x: 3, p: 0.2 },
      { x: 4, p: 0.1 },
      { x: top, p: 0.05 },
    ],
  },
};
const W = 560;
const PAD = 42;

export default function ExpectationBalance({ spec }: SceneProps) {
  const [id, setId] = useState<Id>("lottery");
  const [largest, setLargest] = useState(INFO.lottery.largest);
  const [pivot, setPivot] = useState(20);
  const points = INFO[id].points(largest);
  const m = moments(points);
  const axis = niceMax(Math.max(6, ...points.map((q) => q.x)), 5);
  const sx = (v: number) => PAD + (v / axis) * (W - 2 * PAD);
  const at = Math.min(pivot, axis);
  const torque = m.mean - at;
  const balanced = Math.abs(torque) < axis * 0.004;
  const tilt = balanced ? 0 : Math.sign(torque) * Math.min(7, 2 + (Math.abs(torque) / axis) * 20);
  const pMax = Math.max(...points.map((q) => q.p));
  const beamY = 250;
  // second moment about the pivot: smallest when the pivot is at the mean
  const spread = points.reduce((s, q) => s + q.p * (q.x - at) ** 2, 0);

  return (
    <SceneShell
      spec={spec}
      onReset={() => {
        setId("lottery");
        setLargest(INFO.lottery.largest);
        setPivot(20);
      }}
      controls={
        <>
          <ActionButton primary onClick={() => setPivot(Number(m.mean.toFixed(2)))}>
            Move pivot to the mean
          </ActionButton>
          <Segmented
            label="Distribution"
            value={id}
            onChange={(v) => {
              setId(v);
              setLargest(INFO[v].largest);
              setPivot(v === "lottery" ? 20 : 2);
            }}
            options={(Object.keys(INFO) as Id[]).map((k) => ({ value: k, label: INFO[k].label }))}
          />
          <Slider
            label="Pivot"
            value={at}
            min={0}
            max={axis}
            step={0.5}
            onChange={setPivot}
            format={(v) => v.toFixed(2)}
          />
          <Slider label="Largest outcome" value={largest} min={6} max={100} step={1} onChange={setLargest} />
        </>
      }
      readout={
        <>
          <Stat label="Mean" value={m.mean.toFixed(3)} />
          <Stat label="Variance" value={m.variance.toFixed(2)} />
          <Stat label="Standard deviation" value={m.sd.toFixed(2)} />
          <Stat label="Mean squared distance to pivot" value={spread.toFixed(2)} />
          <p className="text-ink-muted m-0 font-sans text-[11px]" role="status">
            {balanced
              ? "Level: the pivot is at the mean"
              : torque > 0
                ? "Tips right: the mean is above the pivot"
                : "Tips left: the mean is below the pivot"}
          </p>
        </>
      }
    >
      <svg
        viewBox={`0 0 ${W} 330`}
        className="block h-auto w-full"
        role="img"
        aria-label={`Probability weights on a beam. The mean is ${m.mean.toFixed(2)} and the pivot is at ${at.toFixed(2)}.`}
      >
        <g transform={`rotate(${tilt} ${sx(at)} ${beamY})`}>
          <line
            x1={PAD - 10}
            x2={W - PAD + 10}
            y1={beamY}
            y2={beamY}
            stroke="var(--ink-primary)"
            strokeWidth={4}
          />
          {points.map((q, i) => {
            const h = (q.p / pMax) * 180;
            return (
              <g key={i}>
                <rect x={sx(q.x) - 7} y={beamY - 2 - h} width={14} height={h} fill="var(--series-1)" rx={2} />
                <text
                  x={sx(q.x)}
                  y={beamY - 8 - h}
                  textAnchor="middle"
                  className="fill-[var(--ink-primary)] text-[11px] @max-md:text-[15px]"
                >
                  {q.p.toFixed(2)}
                </text>
              </g>
            );
          })}
        </g>
        <polygon
          points={`${sx(at)},${beamY + 3} ${sx(at) - 14},${beamY + 28} ${sx(at) + 14},${beamY + 28}`}
          fill="var(--accent)"
        />
        {Array.from({ length: 6 }, (_, i) => (axis * i) / 5).map((v) => (
          <text
            key={v}
            x={sx(v)}
            y={beamY + 48}
            textAnchor="middle"
            className="fill-[var(--ink-muted)] text-[11px] @max-md:text-[16px]"
          >
            {Number(v.toFixed(2))}
          </text>
        ))}
        <line
          x1={sx(m.mean)}
          x2={sx(m.mean)}
          y1={beamY + 56}
          y2={beamY + 68}
          stroke="var(--series-2)"
          strokeWidth={3}
        />
        <text
          x={sx(m.mean)}
          y={beamY + 79}
          textAnchor={m.mean > axis * 0.8 ? "end" : m.mean < axis * 0.2 ? "start" : "middle"}
          className="fill-[var(--ink-primary)] text-[11px] @max-md:text-[16px]"
        >
          mean
        </text>
      </svg>
      <p className="text-ink-secondary m-0 px-2 pt-1 text-xs">
        Bar heights are probabilities (labelled); the triangle is the pivot.
      </p>
    </SceneShell>
  );
}
