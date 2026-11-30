"use client";
import { useMemo, useState } from "react";
import { SceneShell, Slider, ActionButton, Stat, type SceneProps } from "../runtime/scene-shell";
import { Plot2D } from "../engines/plot2d";
import { Segment, VLine } from "../engines/distribution";
import { intervalCoverage } from "../lib/inference";

export default function CredibleVsConfidence({ spec }: SceneProps) {
  const [strength, setStrength] = useState(20);
  const [n, setN] = useState(40);
  const [rate, setRate] = useState(0.2);
  const [seed, setSeed] = useState(2);
  const runs = useMemo(() => intervalCoverage(strength, n, rate, seed, 200), [strength, n, rate, seed]);
  const share = (k: "confidence" | "credible") =>
    `${((100 * runs.filter((r) => r[k][0] <= rate && rate <= r[k][1]).length) / runs.length).toFixed(0)}%`;
  const panel = (k: "confidence" | "credible", title: string) => (
    <div className="min-w-0 flex-1">
      <p className="text-ink m-0 px-2 text-xs font-semibold">{title}</p>
      <Plot2D
        domain={{ x: [0, 1], y: [0, 26] }}
        width={300}
        height={330}
        ticks={4}
        yTicks={[]}
        xLabel="probability"
        ariaLabel={`First 25 ${title} intervals; ${share(k)} of 200 contain the true rate`}
      >
        {runs.slice(0, 25).map((r, i) => {
          const [lo, hi] = r[k];
          const hit = lo <= rate && rate <= hi;
          return (
            <Segment
              key={i}
              from={[Math.max(0, lo), i + 1]}
              to={[Math.min(1, hi), i + 1]}
              color={hit ? "var(--series-1)" : "var(--series-2)"}
              width={hit ? 2 : 5}
              dash={hit ? undefined : "5 3"}
            />
          );
        })}
        <VLine x={rate} dash="2 3" />
      </Plot2D>
    </div>
  );
  return (
    <SceneShell
      spec={spec}
      onReset={() => {
        setStrength(20);
        setN(40);
        setRate(0.2);
        setSeed(2);
      }}
      controls={
        <>
          <Slider
            label="Prior strength (centered on 0.5)"
            value={strength}
            min={0}
            max={100}
            onChange={setStrength}
          />
          <Slider label="Sample size" value={n} min={10} max={500} step={10} onChange={setN} />
          <Slider
            label="True rate"
            value={rate}
            min={0.05}
            max={0.95}
            step={0.05}
            onChange={setRate}
            format={(v) => v.toFixed(2)}
          />
          <ActionButton primary onClick={() => setSeed((s) => s + 1)}>
            New repeated samples
          </ActionButton>
        </>
      }
      readout={
        <>
          <Stat label="Confidence intervals containing truth" value={share("confidence")} />
          <Stat label="Credible intervals containing truth" value={share("credible")} />
        </>
      }
    >
      <div className="flex flex-col gap-2 sm:flex-row">
        {panel("confidence", "95% confidence (Wilson)")}
        {panel("credible", "95% credible")}
      </div>
      <p className="text-ink-secondary m-0 px-2 pt-1 text-xs">
        Dashed, thicker intervals miss the true rate (dotted line). Percentages use 200 samples; 25 are drawn.
      </p>
    </SceneShell>
  );
}
