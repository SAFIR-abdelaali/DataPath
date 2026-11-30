"use client";
import { useState } from "react";
import { SceneShell, Slider, ActionButton, Stat, type SceneProps } from "../runtime/scene-shell";
import { Plot2D, FnLine, LegendItem } from "../engines/plot2d";
import { VLine, niceMax } from "../engines/distribution";
import { betaPdf, runBandit } from "../lib/inference";

const NAMES = ["Option A", "Option B", "Option C"];
const COLORS = ["var(--series-1)", "var(--series-2)", "var(--series-3)"];
const DASH = [undefined, "7 4", "2 3"];
const DEFAULTS = [0.3, 0.45, 0.6];

export default function ThompsonSampling({ spec }: SceneProps) {
  const [rates, setRates] = useState(DEFAULTS);
  const [rounds, setRounds] = useState(0);
  const [seed, setSeed] = useState(5);
  const run = runBandit(rates, "thompson", rounds, seed);
  const pdf = (i: number) => (p: number) => betaPdf(p, 1 + run.wins[i]!, 1 + run.pulls[i]! - run.wins[i]!);
  const peak = Math.max(
    1,
    ...rates.flatMap((_, i) => Array.from({ length: 99 }, (_, k) => pdf(i)((k + 1) / 100))),
  );
  const share = (i: number) => (rounds ? `${Math.round((100 * run.pulls[i]!) / rounds)}%` : "0%");
  return (
    <SceneShell
      spec={spec}
      onReset={() => {
        setRates(DEFAULTS);
        setRounds(0);
        setSeed(5);
      }}
      controls={
        <>
          {NAMES.map((name, i) => (
            <Slider
              key={name}
              label={`True rate of ${name}`}
              value={rates[i]!}
              min={0.05}
              max={0.95}
              step={0.05}
              onChange={(v) => setRates((r) => r.map((x, j) => (j === i ? v : x)))}
              format={(v) => v.toFixed(2)}
            />
          ))}
          <ActionButton onClick={() => setRounds((n) => n + 1)}>One round</ActionButton>
          <ActionButton primary onClick={() => setRounds((n) => Math.min(3000, n + 100))}>
            A hundred rounds
          </ActionButton>
          <ActionButton
            onClick={() => {
              setRounds(0);
              setSeed((s) => s + 1);
            }}
          >
            Restart
          </ActionButton>
        </>
      }
      readout={
        <>
          <Stat label="Rounds" value={rounds} />
          {NAMES.map((name, i) => (
            <Stat key={name} label={name} value={`${run.wins[i]} of ${run.pulls[i]} (${share(i)})`} />
          ))}
          <p className="text-ink m-0 font-sans" aria-live="polite">
            {rounds ? `Last round played ${NAMES[run.played]}, the highest draw` : "Nothing played yet"}
          </p>
        </>
      }
    >
      <Plot2D
        domain={{ x: [0, 1], y: [0, niceMax(peak * 1.25)] }}
        height={340}
        ticks={4}
        xLabel="success rate"
        yLabel="belief (density)"
        ariaLabel={`Posterior curves after ${rounds} rounds; shares played ${NAMES.map((nm, i) => `${nm} ${share(i)}`).join(", ")}`}
      >
        {NAMES.map((name, i) => (
          <FnLine key={name} f={pdf(i)} color={COLORS[i]!} dash={DASH[i]} samples={300} />
        ))}
        {run.draws.map((d, i) => (
          <VLine
            key={i}
            x={d}
            color={COLORS[i]!}
            dash={DASH[i]}
            width={i === run.played ? 3 : 1.5}
            label={`draw ${"ABC"[i]}`}
            row={i}
          />
        ))}
      </Plot2D>
      <div className="flex flex-wrap gap-4 px-2 pt-1">
        {NAMES.map((name, i) => (
          <LegendItem key={name} color={COLORS[i]!} label={name} dash={i > 0} />
        ))}
      </div>
    </SceneShell>
  );
}
