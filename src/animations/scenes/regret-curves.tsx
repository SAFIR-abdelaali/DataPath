"use client";
import { useMemo, useState } from "react";
import { SceneShell, Slider, ActionButton, Stat, type SceneProps } from "../runtime/scene-shell";
import { Plot2D, LegendItem } from "../engines/plot2d";
import { Series, niceMax } from "../engines/distribution";
import { meanRegret, type Policy } from "../lib/inference";

const LINES: { id: Policy; label: string; color: string; dash?: string }[] = [
  { id: "uniform", label: "Equal split", color: "var(--series-1)" },
  { id: "greedy", label: "Fixed epsilon", color: "var(--series-2)", dash: "8 4" },
  { id: "ucb", label: "UCB1", color: "var(--series-3)", dash: "2 3" },
  { id: "thompson", label: "Thompson", color: "var(--series-4)", dash: "10 3 2 3" },
];

export default function RegretCurves({ spec }: SceneProps) {
  const [gap, setGap] = useState(0.2);
  const [epsilon, setEpsilon] = useState(0.2);
  const [rounds, setRounds] = useState(5000);
  const [seed, setSeed] = useState(1);
  const curves = useMemo(
    () => LINES.map((l) => meanRegret([0.5, 0.5 - gap], l.id, rounds, seed, epsilon)),
    [gap, epsilon, rounds, seed],
  );
  const top = niceMax(Math.max(1, ...curves.map((c) => c[c.length - 1]!)));
  const every = Math.max(1, Math.floor(rounds / 200));
  return (
    <SceneShell
      spec={spec}
      onReset={() => {
        setGap(0.2);
        setEpsilon(0.2);
        setRounds(5000);
        setSeed(1);
      }}
      controls={
        <>
          <Slider
            label="Gap between the two options"
            value={gap}
            min={0.02}
            max={0.4}
            step={0.02}
            onChange={setGap}
            format={(v) => v.toFixed(2)}
          />
          <Slider
            label="Epsilon"
            value={epsilon}
            min={0.01}
            max={0.5}
            step={0.01}
            onChange={setEpsilon}
            format={(v) => v.toFixed(2)}
          />
          <Slider label="Rounds" value={rounds} min={200} max={5000} step={200} onChange={setRounds} />
          <ActionButton primary onClick={() => setSeed((s) => s + 1)}>
            New runs
          </ActionButton>
        </>
      }
      readout={LINES.map((l, i) => (
        <Stat key={l.id} label={l.label} value={curves[i]![curves[i]!.length - 1]!.toFixed(0)} />
      ))}
    >
      <Plot2D
        domain={{ x: [0, rounds], y: [0, top] }}
        height={340}
        ticks={4}
        xLabel="rounds"
        yLabel="cumulative regret (average of 10 runs)"
        ariaLabel={`Regret after ${rounds} rounds: ${LINES.map((l, i) => `${l.label} ${curves[i]![curves[i]!.length - 1]!.toFixed(0)}`).join(", ")}`}
      >
        {LINES.map((l, i) => (
          <Series
            key={l.id}
            points={curves[i]!.map((v, t) => [t + 1, v] as [number, number]).filter(
              (_, t) => t % every === 0 || t === rounds - 1,
            )}
            color={l.color}
            dash={l.dash}
          />
        ))}
      </Plot2D>
      <div className="flex flex-wrap gap-4 px-2 pt-1">
        {LINES.map((l) => (
          <LegendItem key={l.id} color={l.color} label={l.label} dash={!!l.dash} />
        ))}
      </div>
    </SceneShell>
  );
}
