"use client";
import { useState } from "react";
import { SceneShell, Slider, Segmented, ActionButton, Stat, type SceneProps } from "../runtime/scene-shell";
import { Plot2D, useScales } from "../engines/plot2d";
import { Segment } from "../engines/distribution";
import { groups } from "../lib/inference";

type Pooling = "none" | "complete" | "partial";

function Mark({ x, y, n, hollow }: { x: number; y: number; n: number; hollow?: boolean }) {
  const { sx, sy } = useScales();
  const r = 3 + Math.min(9, Math.sqrt(n) * 1.1);
  return (
    <circle
      aria-hidden
      cx={sx(x)}
      cy={sy(y)}
      r={r}
      fill={hollow ? "none" : "var(--series-1)"}
      stroke={hollow ? "var(--ink-muted)" : "var(--surface-1)"}
      strokeWidth={1.5}
    />
  );
}

export default function PartialPoolingShrink({ spec }: SceneProps) {
  const [tau, setTau] = useState(0.4);
  const [size, setSize] = useState(8);
  const [pooling, setPooling] = useState<Pooling>("partial");
  const [seed, setSeed] = useState(3);
  const list = groups(tau, size, seed);
  const value = (g: (typeof list)[number], k: Pooling) =>
    k === "none" ? g.ybar : k === "complete" ? g.complete : g.partial;
  const error = (k: Pooling) =>
    Math.sqrt(list.reduce((s, g) => s + (value(g, k) - g.truth) ** 2, 0) / list.length);
  const mu = list[0]!.complete;
  const c = (v: number) => Math.max(-2.4, Math.min(2.4, v));
  return (
    <SceneShell
      spec={spec}
      onReset={() => {
        setTau(0.4);
        setSize(8);
        setPooling("partial");
        setSeed(3);
      }}
      controls={
        <>
          <Slider
            label="Spread of true group effects"
            value={tau}
            min={0.05}
            max={1.2}
            step={0.05}
            onChange={setTau}
            format={(v) => v.toFixed(2)}
          />
          <Slider label="Typical group size" value={size} min={3} max={60} onChange={setSize} />
          <Segmented
            label="Pooling"
            value={pooling}
            onChange={setPooling}
            options={[
              { value: "none", label: "None" },
              { value: "complete", label: "Complete" },
              { value: "partial", label: "Partial" },
            ]}
          />
          <ActionButton onClick={() => setSeed((s) => s + 1)}>New groups</ActionButton>
        </>
      }
      readout={
        <>
          <Stat label="Error, no pooling" value={error("none").toFixed(3)} />
          <Stat label="Error, complete" value={error("complete").toFixed(3)} />
          <Stat label="Error, partial" value={error("partial").toFixed(3)} />
        </>
      }
    >
      <Plot2D
        domain={{ x: [0, 13], y: [-2.5, 2.5] }}
        height={340}
        ticks={5}
        xTicks={[]}
        xLabel="12 groups, smallest on the left; mark size shows size"
        yLabel="effect"
        ariaLabel={`Group estimates with ${pooling} pooling; root mean squared error ${error(pooling).toFixed(2)}`}
      >
        <Segment from={[0, mu]} to={[13, mu]} color="var(--ink-muted)" dash="6 4" />
        {list.map((g, i) => (
          <g key={i}>
            <Segment
              from={[i + 1, c(g.ybar)]}
              to={[i + 1, c(value(g, pooling))]}
              color="var(--ink-muted)"
              width={1.5}
            />
            <Segment
              from={[i + 0.65, c(g.truth)]}
              to={[i + 1.35, c(g.truth)]}
              color="var(--series-2)"
              width={3}
            />
            <Mark x={i + 1} y={c(g.ybar)} n={g.n} hollow />
            <Mark x={i + 1} y={c(value(g, pooling))} n={g.n} />
          </g>
        ))}
      </Plot2D>
      <p className="text-ink-secondary m-0 px-2 pt-1 text-xs">
        Open circle: raw average. Filled circle: estimate. Short bar: true effect. Dashed line: overall mean.
      </p>
    </SceneShell>
  );
}
