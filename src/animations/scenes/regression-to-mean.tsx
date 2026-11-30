"use client";
import { useState } from "react";
import { SceneShell, Slider, ActionButton, Stat, type SceneProps } from "../runtime/scene-shell";
import { Plot2D, useScales } from "../engines/plot2d";
import { Segment } from "../engines/distribution";
import { testRetest } from "../lib/inference";

function Cloud({ points, cut }: { points: { x: number; y: number }[]; cut: number }) {
  const { sx, sy } = useScales();
  const c = (v: number) => Math.max(-3.4, Math.min(3.4, v));
  return (
    <g aria-hidden>
      {points.map((p, i) =>
        p.x >= cut ? (
          <rect
            key={i}
            x={sx(c(p.x)) - 4}
            y={sy(c(p.y)) - 4}
            width={8}
            height={8}
            fill="var(--series-2)"
            stroke="var(--ink-primary)"
          />
        ) : (
          <circle key={i} cx={sx(c(p.x))} cy={sy(c(p.y))} r={3} fill="var(--series-1)" fillOpacity={0.7} />
        ),
      )}
    </g>
  );
}

export default function RegressionToMean({ spec }: SceneProps) {
  const [rho, setRho] = useState(0.5);
  const [top, setTop] = useState(0.1);
  const [seed, setSeed] = useState(4);
  const d = testRetest(rho, top, seed);
  return (
    <SceneShell
      spec={spec}
      onReset={() => {
        setRho(0.5);
        setTop(0.1);
        setSeed(4);
      }}
      controls={
        <>
          <Slider
            label="Correlation between measurements"
            value={rho}
            min={0}
            max={1}
            step={0.05}
            onChange={setRho}
            format={(v) => v.toFixed(2)}
          />
          <Slider
            label="Share of top performers selected"
            value={top}
            min={0.05}
            max={0.5}
            step={0.05}
            onChange={setTop}
            format={(v) => `${Math.round(v * 100)}%`}
          />
          <ActionButton primary onClick={() => setSeed((s) => s + 1)}>
            New sample
          </ActionButton>
        </>
      }
      readout={
        <>
          <Stat label="Top group, first score" value={d.first.toFixed(2)} />
          <Stat label="Same group, second score" value={d.second.toFixed(2)} />
          <Stat label="Expected second" value={(rho * d.first).toFixed(2)} />
        </>
      }
    >
      <div className="mx-auto max-w-[28rem]">
        <Plot2D
          domain={{ x: [-3.5, 3.5], y: [-3.5, 3.5] }}
          width={440}
          height={426}
          ticks={7}
          xLabel="first score"
          yLabel="second score"
          ariaLabel={`Top performers averaged ${d.first.toFixed(2)} first and ${d.second.toFixed(2)} second`}
        >
          <Cloud points={d.points} cut={d.cut} />
          <Segment from={[-3.5, -3.5]} to={[3.5, 3.5]} color="var(--ink-muted)" dash="4 4" />
          <Segment from={[-3.5, -3.5 * rho]} to={[3.5, 3.5 * rho]} />
          <Segment from={[d.cut, d.second]} to={[3.5, d.second]} color="var(--series-2)" width={3} />
        </Plot2D>
      </div>
      <p className="text-ink-secondary m-0 px-2 pt-1 text-xs">
        Squares are the selected group; the short line is their average second score. Dashed: no change.
        Solid: expected second score.
      </p>
    </SceneShell>
  );
}
