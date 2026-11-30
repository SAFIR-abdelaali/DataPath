"use client";
import { useMemo, useState } from "react";
import { SceneShell, Slider, Toggle, ActionButton, Stat, type SceneProps } from "../runtime/scene-shell";
import { Plot2D, useScales } from "../engines/plot2d";
import { Series } from "../engines/distribution";
import { calibratedConstant, zFor, zPath } from "../lib/inference";
import { rng } from "../lib/data";

function Cross({ x, y }: { x: number; y: number }) {
  const { sx, sy } = useScales();
  return (
    <rect
      aria-hidden
      x={sx(x) - 5}
      y={sy(y) - 5}
      width={10}
      height={10}
      fill="var(--series-2)"
      stroke="var(--ink-primary)"
    />
  );
}

export default function PeekingFalsePositive({ spec }: SceneProps) {
  const [looks, setLooks] = useState(5);
  const [alpha, setAlpha] = useState(0.05);
  const [count, setCount] = useState(2000);
  const [strict, setStrict] = useState(false);
  const bound = useMemo(
    () => (strict ? calibratedConstant(looks, alpha, 20000, 99) : zFor(1 - alpha / 2)),
    [strict, looks, alpha],
  );
  const paths = useMemo(() => {
    const r = rng(12);
    return Array.from({ length: count }, () => zPath(looks, r));
  }, [looks, count]);
  const crossing = (p: number[]) => p.findIndex((z) => Math.abs(z) >= bound);
  const hits = paths.filter((p) => crossing(p) >= 0).length;
  const c = (v: number) => Math.max(-4, Math.min(4, v));
  return (
    <SceneShell
      spec={spec}
      onReset={() => {
        setLooks(5);
        setAlpha(0.05);
        setCount(2000);
        setStrict(false);
      }}
      controls={
        <>
          <Slider label="Number of looks" value={looks} min={1} max={20} onChange={setLooks} />
          <Slider
            label="Nominal level"
            value={alpha}
            min={0.01}
            max={0.1}
            step={0.01}
            onChange={setAlpha}
            format={(v) => v.toFixed(2)}
          />
          <Toggle label="Use a stricter boundary" checked={strict} onChange={setStrict} />
          <ActionButton primary onClick={() => setCount((n) => Math.min(20000, n + 2000))}>
            Simulate more experiments
          </ActionButton>
        </>
      }
      readout={
        <>
          <Stat label="Boundary |z|" value={bound.toFixed(2)} />
          <Stat label="Experiments" value={count} />
          <Stat label="Falsely declared winners" value={`${((100 * hits) / count).toFixed(1)}%`} />
          <Stat label="Planned rate" value={`${(alpha * 100).toFixed(0)}%`} />
        </>
      }
    >
      <Plot2D
        domain={{ x: [0, looks], y: [-4, 4] }}
        height={340}
        ticks={4}
        xTicks={looks <= 10 ? Array.from({ length: looks }, (_, i) => i + 1) : [1, 5, 10, looks]}
        xLabel="look"
        yLabel="z statistic"
        ariaLabel={`Test statistics of null experiments over ${looks} looks; ${((100 * hits) / count).toFixed(1)}% cross the boundary at some look`}
      >
        <Series
          points={[
            [0, bound],
            [looks, bound],
          ]}
          color="var(--ink-primary)"
          dash="7 4"
        />
        <Series
          points={[
            [0, -bound],
            [looks, -bound],
          ]}
          color="var(--ink-primary)"
          dash="7 4"
        />
        {paths.slice(0, 24).map((p, i) => {
          const at = crossing(p);
          const shown = at >= 0 ? p.slice(0, at + 1) : p;
          return (
            <g key={i}>
              <Series
                points={[[0, 0], ...shown.map((z, k) => [k + 1, c(z)] as [number, number])]}
                color={at >= 0 ? "var(--series-2)" : "var(--series-1)"}
                width={at >= 0 ? 2 : 1}
                opacity={at >= 0 ? 1 : 0.45}
              />
              {at >= 0 && <Cross x={at + 1} y={c(p[at]!)} />}
            </g>
          );
        })}
      </Plot2D>
      <p className="text-ink-secondary m-0 px-2 pt-1 text-xs">
        Nothing is going on in any experiment. 24 are drawn; a square marks a stop at the dashed boundary.
      </p>
    </SceneShell>
  );
}
