"use client";
import { useMemo, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { SceneShell, Slider, ActionButton, Stat, type SceneProps } from "../runtime/scene-shell";
import { useTicker } from "../runtime/use-ticker";
import { Plot2D, Points } from "../engines/plot2d";
import { Series } from "../engines/distribution";
import { srmSeries } from "../lib/inference";

const DAYS = 21;

export default function SrmDetector({ spec }: SceneProps) {
  const reduced = useReducedMotion() ?? false;
  const wrap = useRef<HTMLDivElement>(null);
  const clock = useRef(0);
  const [loss, setLoss] = useState(0.03);
  const [daily, setDaily] = useState(5000);
  const [seed, setSeed] = useState(3);
  const [day, setDay] = useState(DAYS);
  const series = useMemo(() => srmSeries(daily, loss, seed, DAYS), [daily, loss, seed]);
  useTicker(wrap, !reduced && day < DAYS, (dt) => {
    clock.current += dt;
    if (clock.current < 0.35) return;
    clock.current = 0;
    setDay((d) => Math.min(DAYS, d + 1));
  });
  const shown = reduced ? DAYS : day;
  // chi-square on one degree of freedom; the alarm level 0.0005 corresponds to 12.12
  const threshold = 12.12;
  const alarm = series.findIndex((d) => d.chi >= threshold);
  const now = series[shown - 1]!;
  const top = Math.max(20, Math.ceil(Math.max(...series.map((d) => d.chi)) / 10) * 10);
  return (
    <SceneShell
      spec={spec}
      onReset={() => {
        setLoss(0.03);
        setDaily(5000);
        setSeed(3);
        setDay(DAYS);
      }}
      controls={
        <>
          <Slider
            label="Share of treatment users lost"
            value={loss}
            min={0}
            max={0.1}
            step={0.005}
            onChange={setLoss}
            format={(v) => `${(v * 100).toFixed(1)}%`}
          />
          <Slider label="Daily users" value={daily} min={500} max={50000} step={500} onChange={setDaily} />
          <ActionButton
            primary
            onClick={() => {
              setSeed((s) => s + 1);
              setDay(1);
            }}
          >
            Restart
          </ActionButton>
        </>
      }
      readout={
        <>
          <Stat label="Day" value={shown} />
          <Stat
            label="Control, treatment"
            value={`${now.control.toLocaleString("en-US")}, ${now.treatment.toLocaleString("en-US")}`}
          />
          <Stat label="Chi-square" value={now.chi.toFixed(1)} />
          <p className="text-ink m-0 font-sans" aria-live="polite">
            {alarm >= 0 && alarm < shown ? `Alarm tripped on day ${alarm + 1}` : "No alarm so far"}
          </p>
        </>
      }
    >
      <div ref={wrap}>
        <Plot2D
          domain={{ x: [0, DAYS], y: [0, top] }}
          height={320}
          ticks={4}
          xTicks={[1, 7, 14, 21]}
          xLabel="day"
          yLabel="chi-square of cumulative counts"
          ariaLabel={`Sample ratio check over ${shown} days; statistic ${now.chi.toFixed(1)}, alarm level ${threshold}`}
        >
          <Series
            points={[
              [0, threshold],
              [DAYS, threshold],
            ]}
            dash="7 4"
          />
          <Series points={series.slice(0, shown).map((d, i) => [i + 1, d.chi] as [number, number])} />
          <Points points={series.slice(0, shown).map((d, i) => ({ x: i + 1, y: d.chi }))} r={4} />
        </Plot2D>
      </div>
      <p className="text-ink-secondary m-0 px-2 pt-1 text-xs">
        Above the dashed line the p-value is below 0.0005 and the results should not be trusted.
      </p>
    </SceneShell>
  );
}
