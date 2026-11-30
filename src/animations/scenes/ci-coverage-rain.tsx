"use client";
import { useMemo, useState } from "react";
import { SceneShell, Slider, Segmented, ActionButton, Stat, type SceneProps } from "../runtime/scene-shell";
import { Plot2D, LegendItem, useScales } from "../engines/plot2d";
import { VLine } from "../engines/distribution";
import { TRUE_MEAN, intervalRain, type Interval, type IntervalMethod } from "../lib/stats";

const BATCH = 50;
const SHOWN = 50;
const MAX = 1000;
const DEFAULTS = { method: "t" as IntervalMethod, n: 20, level: 95, p: 0.1 };

function Rows({ rows }: { rows: { interval: Interval; estimate: number; covers: boolean }[] }) {
  const { sx, sy } = useScales();
  return (
    <g aria-hidden>
      {rows.map((r, i) => {
        const y = sy(SHOWN - i - 0.5);
        const color = r.covers ? "var(--series-1)" : "var(--series-2)";
        const x = sx(r.estimate);
        return (
          <g key={i}>
            <line
              x1={sx(r.interval[0])}
              x2={sx(r.interval[1])}
              y1={y}
              y2={y}
              stroke={color}
              strokeWidth={r.covers ? 2 : 3.5}
            />
            {r.covers ? (
              <circle cx={x} cy={y} r={2.5} fill={color} />
            ) : (
              <path
                d={`M${x - 4},${y - 4}L${x + 4},${y + 4}M${x - 4},${y + 4}L${x + 4},${y - 4}`}
                stroke="var(--ink-primary)"
                strokeWidth={2}
              />
            )}
          </g>
        );
      })}
    </g>
  );
}

export default function CiCoverageRain({ spec }: SceneProps) {
  const [method, setMethod] = useState<IntervalMethod>(DEFAULTS.method);
  const [n, setN] = useState(DEFAULTS.n);
  const [level, setLevel] = useState(DEFAULTS.level);
  const [p, setP] = useState(DEFAULTS.p);
  const [count, setCount] = useState(BATCH);
  const proportion = method === "wald" || method === "wilson";
  const truth = proportion ? p : TRUE_MEAN;
  const all = useMemo(
    () => intervalRain(method, { n, level: level / 100, p, count, seed: 9 }),
    [method, n, level, p, count],
  );
  const covered = all.filter((r) => r.covers).length;
  const recent = all.slice(-SHOWN);
  const restart = () => setCount(BATCH);

  return (
    <SceneShell
      spec={spec}
      onReset={() => {
        setMethod(DEFAULTS.method);
        setN(DEFAULTS.n);
        setLevel(DEFAULTS.level);
        setP(DEFAULTS.p);
        restart();
      }}
      controls={
        <>
          <ActionButton primary onClick={() => setCount((c) => Math.min(MAX, c + BATCH))}>
            Draw {BATCH} more samples
          </ActionButton>
          <Segmented
            label="Method"
            value={method}
            onChange={(v) => {
              setMethod(v);
              restart();
            }}
            options={[
              { value: "z", label: "z, known SD" },
              { value: "t", label: "t" },
              { value: "wald", label: "Wald" },
              { value: "wilson", label: "Wilson" },
            ]}
          />
          <Slider
            label="Sample size n"
            value={n}
            min={5}
            max={200}
            step={5}
            onChange={(v) => {
              setN(v);
              restart();
            }}
          />
          <Slider
            label="Confidence level"
            value={level}
            min={50}
            max={99}
            onChange={(v) => {
              setLevel(v);
              restart();
            }}
            format={(v) => `${v}%`}
          />
          {proportion && (
            <Slider
              label="True proportion"
              value={p}
              min={0.01}
              max={0.5}
              step={0.01}
              onChange={(v) => {
                setP(v);
                restart();
              }}
              format={(v) => v.toFixed(2)}
            />
          )}
        </>
      }
      readout={
        <>
          <Stat label="True value" value={truth} />
          <Stat label="Intervals" value={count} />
          <Stat label="Covering the truth" value={covered} />
          <Stat label="Coverage so far" value={`${((100 * covered) / count).toFixed(1)}%`} />
          <Stat label="Claimed" value={`${level}%`} />
          <p className="text-ink-muted m-0 font-sans text-[11px]" role="status">
            Missed {count - covered}. Only the latest {SHOWN} are drawn.
          </p>
        </>
      }
    >
      <Plot2D
        domain={{ x: proportion ? [0, 1] : [30, 70], y: [0, SHOWN] }}
        height={440}
        ticks={5}
        xTicks={proportion ? [0, 0.2, 0.4, 0.6, 0.8, 1] : [30, 40, 50, 60, 70]}
        xLabel={proportion ? "proportion" : "mean"}
        yLabel="samples (newest at bottom)"
        ariaLabel={`${count} confidence intervals, ${covered} of which contain the true value ${truth}. Intervals extending past the axis are cut off.`}
      >
        <Rows rows={recent} />
        <VLine x={truth} label="truth" />
      </Plot2D>
      <div className="flex flex-wrap gap-4 px-2 pt-1">
        <LegendItem color="var(--series-1)" label="Covers (dot)" />
        <LegendItem color="var(--series-2)" label="Misses (thicker, cross)" />
        <LegendItem color="var(--ink-primary)" label="True value" />
      </div>
    </SceneShell>
  );
}
