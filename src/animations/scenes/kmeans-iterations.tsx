"use client";
import { useMemo, useState } from "react";
import { SceneShell, Slider, Segmented, ActionButton, Stat, type SceneProps } from "../runtime/scene-shell";
import { Plot2D, useScales } from "../engines/plot2d";
import { ClusterPoints, clusterColor } from "../engines/plot2d/cluster-points";
import { blobs, rings } from "../lib/data";
import { assign, inertia, kmeansStart, recenter, type P2 } from "../lib/ml-unsup";

type Shape = "blobs" | "uneven" | "rings";

function data(shape: Shape): P2[] {
  if (shape === "rings") return rings(110, 5, 0.015);
  if (shape === "uneven")
    return [
      ...blobs(90, 11, 0.13, { x: 0.38, y: 0.52 }, { x: 0.38, y: 0.52 }),
      ...blobs(16, 12, 0.025, { x: 0.82, y: 0.74 }, { x: 0.82, y: 0.2 }),
    ];
  return [
    ...blobs(60, 21, 0.065, { x: 0.25, y: 0.3 }, { x: 0.72, y: 0.3 }),
    ...blobs(30, 22, 0.065, { x: 0.5, y: 0.75 }, { x: 0.5, y: 0.75 }),
  ];
}

function Centers({ centers }: { centers: P2[] }) {
  const { sx, sy } = useScales();
  return (
    <g aria-hidden>
      {centers.map((c, j) => (
        <g key={j}>
          <rect
            x={sx(c.x) - 9}
            y={sy(c.y) - 9}
            width={18}
            height={18}
            transform={`rotate(45 ${sx(c.x)} ${sy(c.y)})`}
            fill={clusterColor(j)}
            stroke="var(--ink-primary)"
            strokeWidth={2.5}
          />
          <text
            x={sx(c.x)}
            y={sy(c.y) + 4}
            textAnchor="middle"
            fontSize="11"
            fontWeight="700"
            fill="var(--surface-0)"
          >
            {j + 1}
          </text>
        </g>
      ))}
    </g>
  );
}

export default function KmeansIterations({ spec }: SceneProps) {
  const [k, setK] = useState(3);
  const [shape, setShape] = useState<Shape>("blobs");
  const [start, setStart] = useState<"spread" | "random">("random");
  const [seed, setSeed] = useState(4);
  const [step, setStep] = useState(0);
  const points = useMemo(() => data(shape), [shape]);

  // half-steps: odd ones assign, even ones move the centers
  const state = useMemo(() => {
    let centers = kmeansStart(points, k, start === "spread", seed);
    let labels = points.map(() => -1);
    let done = false;
    for (let s = 1; s <= step; s++) {
      if (s % 2 === 1) {
        const next = assign(points, centers);
        done = next.every((v, i) => v === labels[i]);
        labels = next;
      } else centers = recenter(points, labels, centers);
    }
    return { centers, labels, done };
  }, [points, k, start, seed, step]);

  const total = state.labels[0]! >= 0 ? inertia(points, state.labels, state.centers) : null;
  const restart = () => setStep(0);

  return (
    <SceneShell
      spec={spec}
      onReset={() => {
        setK(3);
        setShape("blobs");
        setStart("random");
        setSeed(4);
        setStep(0);
      }}
      controls={
        <>
          <ActionButton primary onClick={() => !state.done && setStep((s) => s + 1)}>
            {state.done ? "Converged" : step % 2 === 0 ? "Assign points" : "Move centers"}
          </ActionButton>
          <Slider
            label="Number of clusters"
            value={k}
            min={2}
            max={6}
            onChange={(v) => (setK(v), restart())}
          />
          <Segmented
            label="Data"
            value={shape}
            onChange={(v) => (setShape(v), restart())}
            options={[
              { value: "blobs", label: "Blobs" },
              { value: "uneven", label: "Uneven" },
              { value: "rings", label: "Rings" },
            ]}
          />
          <Segmented
            label="Starting centers"
            value={start}
            onChange={(v) => (setStart(v), restart())}
            options={[
              { value: "random", label: "Random" },
              { value: "spread", label: "Spread out" },
            ]}
          />
          <ActionButton onClick={() => (setSeed((s) => s + 7), restart())}>New start</ActionButton>
        </>
      }
      readout={
        <>
          <Stat label="Half-steps taken" value={step} />
          <Stat label="Total squared distance" value={total === null ? "not assigned" : total.toFixed(3)} />
          <p className="text-ink m-0 font-sans" aria-live="polite">
            {state.done ? "No point changed cluster: finished" : ""}
          </p>
        </>
      }
    >
      <Plot2D
        ariaLabel={`k-means with ${k} clusters after ${step} half-steps. Numbers mark each point's cluster; diamonds are centers.`}
      >
        <ClusterPoints points={points} labels={state.labels} r={6} unlabelled="" />
        <Centers centers={state.centers} />
      </Plot2D>
    </SceneShell>
  );
}
