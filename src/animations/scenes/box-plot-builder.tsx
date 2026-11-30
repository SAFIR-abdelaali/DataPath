"use client";
import { useState } from "react";
import { SceneShell, Slider, Segmented, Toggle, Stat, type SceneProps } from "../runtime/scene-shell";
import { Plot2D, LegendItem, useScales } from "../engines/plot2d";
import { Dots, Segment, VLine } from "../engines/distribution";
import { boxStats, type QuantileRule } from "../lib/stats";

type Id = "example" | "humps" | "even";
const DATA: Record<Id, { label: string; values: number[]; movable: number }> = {
  example: { label: "Long tail", values: [2, 4, 4, 5, 7, 8, 9, 10, 12], movable: 30 },
  humps: { label: "Two humps", values: [3, 4, 4, 5, 5, 6, 14, 15, 15, 16], movable: 16 },
  even: { label: "Symmetric", values: [6, 8, 9, 10, 10, 11, 11, 12], movable: 14 },
};
const show = (v: number) => String(Number(v.toFixed(2)));

function Box({ q1, q3, y0, y1 }: { q1: number; q3: number; y0: number; y1: number }) {
  const { sx, sy } = useScales();
  return (
    <rect
      x={sx(q1)}
      y={sy(y1)}
      width={Math.max(1, sx(q3) - sx(q1))}
      height={sy(y0) - sy(y1)}
      fill="var(--accent-soft)"
      stroke="var(--accent)"
      strokeWidth={2}
      aria-hidden
    />
  );
}

export default function BoxPlotBuilder({ spec }: SceneProps) {
  const [id, setId] = useState<Id>("example");
  const [moved, setMoved] = useState(DATA.example.movable);
  const [rule, setRule] = useState<QuantileRule>("linear");
  const [fences, setFences] = useState(true);
  const values = [...DATA[id].values, moved];
  const s = boxStats(values, rule);
  const flagged = new Set(s.outliers);

  return (
    <SceneShell
      spec={spec}
      onReset={() => {
        setId("example");
        setMoved(DATA.example.movable);
        setRule("linear");
        setFences(true);
      }}
      controls={
        <>
          <Segmented
            label="Dataset"
            value={id}
            onChange={(v) => {
              setId(v);
              setMoved(DATA[v].movable);
            }}
            options={(Object.keys(DATA) as Id[]).map((k) => ({ value: k, label: DATA[k].label }))}
          />
          <Slider label="Movable point" value={moved} min={0} max={40} step={1} onChange={setMoved} />
          <Segmented
            label="Quartile rule"
            value={rule}
            onChange={setRule}
            options={[
              { value: "linear", label: "(n−1)q" },
              { value: "nplus1", label: "(n+1)q" },
            ]}
          />
          <Toggle label="Show fences" checked={fences} onChange={setFences} />
        </>
      }
      readout={
        <>
          <Stat label="Q1 · median · Q3" value={`${show(s.q1)} · ${show(s.median)} · ${show(s.q3)}`} />
          <Stat label="IQR" value={show(s.iqr)} />
          <Stat label="Fences" value={`${show(s.lowerFence)} and ${show(s.upperFence)}`} />
          <Stat label="Whiskers" value={`${show(s.low)} to ${show(s.high)}`} />
          <Stat label="Outside the fences" value={s.outliers.length ? s.outliers.join(", ") : "none"} />
        </>
      }
    >
      <Plot2D
        domain={{ x: [-20, 50], y: [0, 8] }}
        height={340}
        ticks={7}
        yTicks={[]}
        xLabel="value"
        ariaLabel={`Dots and box plot. Quartiles ${show(s.q1)} and ${show(s.q3)}, median ${show(s.median)}.`}
      >
        {fences && (
          <>
            <VLine x={s.lowerFence} color="var(--series-7)" dash="3 4" label="fence" />
            <VLine x={s.upperFence} color="var(--series-7)" dash="3 4" label="fence" />
          </>
        )}
        <Dots values={values} bin={1} y0={0.5} step={0.5} marked={(v) => flagged.has(v)} />
        <Box q1={s.q1} q3={s.q3} y0={4.4} y1={6} />
        <Segment from={[s.median, 4.4]} to={[s.median, 6]} width={3.5} />
        <Segment from={[s.low, 5.2]} to={[s.q1, 5.2]} />
        <Segment from={[s.q3, 5.2]} to={[s.high, 5.2]} />
        <Segment from={[s.low, 4.8]} to={[s.low, 5.6]} />
        <Segment from={[s.high, 4.8]} to={[s.high, 5.6]} />
        <Dots values={s.outliers} bin={1} y0={5.2} step={0.45} marked={() => true} />
      </Plot2D>
      <div className="flex flex-wrap gap-4 px-2 pt-1">
        <LegendItem color="var(--accent)" label="Box: middle half" />
        <LegendItem color="var(--ink-primary)" label="Median and whiskers" />
        <LegendItem color="var(--series-7)" label="Fences" dash />
        <span className="text-ink-secondary text-xs">Squares are values outside the fences.</span>
      </div>
    </SceneShell>
  );
}
