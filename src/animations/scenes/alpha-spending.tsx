"use client";
import { useMemo, useState } from "react";
import { SceneShell, Slider, Segmented, ActionButton, Stat, type SceneProps } from "../runtime/scene-shell";
import { Plot2D, Points } from "../engines/plot2d";
import { Bars, Series } from "../engines/distribution";
import { boundaries, crossingRate, cumulativeCrossing, zPath } from "../lib/inference";
import { rng } from "../lib/data";

type Kind = "pocock" | "obf";

export default function AlphaSpending({ spec }: SceneProps) {
  const [kind, setKind] = useState<Kind>("obf");
  const [looks, setLooks] = useState(5);
  const [effect, setEffect] = useState(0);
  const [seed, setSeed] = useState(4);
  const bounds = boundaries(kind, looks);
  const sims = useMemo(() => {
    const b = boundaries(kind, looks);
    return {
      spent: cumulativeCrossing(b, 20000, 8),
      null: crossingRate(b, 20000, 8).rate,
      alt: crossingRate(b, 20000, 9, effect),
    };
  }, [kind, looks, effect]);
  const path = zPath(looks, rng(seed), effect);
  const at = path.findIndex((z, k) => Math.abs(z) >= bounds[k]!);
  const shown = at >= 0 ? path.slice(0, at + 1) : path;
  const c = (v: number) => Math.max(-6, Math.min(6, v));
  const xs = Array.from({ length: looks }, (_, i) => i + 1);
  return (
    <SceneShell
      spec={spec}
      onReset={() => {
        setKind("obf");
        setLooks(5);
        setEffect(0);
        setSeed(4);
      }}
      controls={
        <>
          <Segmented
            label="Boundary"
            value={kind}
            onChange={setKind}
            options={[
              { value: "pocock", label: "Pocock" },
              { value: "obf", label: "O'Brien-Fleming" },
            ]}
          />
          <Slider label="Number of looks" value={looks} min={2} max={8} onChange={setLooks} />
          <Slider
            label="True effect (final z units)"
            value={effect}
            min={0}
            max={4}
            step={0.25}
            onChange={setEffect}
            format={(v) => v.toFixed(2)}
          />
          <ActionButton primary onClick={() => setSeed((s) => s + 1)}>
            Simulate an experiment
          </ActionButton>
        </>
      }
      readout={
        <>
          <Stat label="False positive rate" value={`${(sims.null * 100).toFixed(1)}%`} />
          <Stat label="Stops with this effect" value={`${(sims.alt.rate * 100).toFixed(0)}%`} />
          <Stat label="Average looks used" value={sims.alt.meanLooks.toFixed(2)} />
          <p className="text-ink m-0 font-sans" aria-live="polite">
            {at >= 0 ? `This run stops at look ${at + 1}` : "This run never crosses"}
          </p>
        </>
      }
    >
      <Plot2D
        domain={{ x: [0.4, looks + 0.6], y: [-6, 6] }}
        height={250}
        ticks={4}
        xTicks={xs}
        xLabel="look"
        yLabel="z statistic"
        ariaLabel={`Boundaries ${bounds.map((b) => b.toFixed(2)).join(", ")} and one simulated path`}
      >
        <Series
          points={bounds.map((b, i) => [i + 1, c(b)] as [number, number])}
          color="var(--ink-primary)"
          dash="7 4"
        />
        <Series
          points={bounds.map((b, i) => [i + 1, c(-b)] as [number, number])}
          color="var(--ink-primary)"
          dash="7 4"
        />
        <Series points={shown.map((z, i) => [i + 1, c(z)] as [number, number])} />
        <Points points={shown.map((z, i) => ({ x: i + 1, y: c(z) }))} r={4.5} />
      </Plot2D>
      <Plot2D
        domain={{ x: [0.4, looks + 0.6], y: [0, 6] }}
        height={150}
        ticks={3}
        xTicks={xs}
        xLabel="error spent by each look (percent, no effect)"
        ariaLabel={`Cumulative error spent: ${sims.spent.map((v) => `${(v * 100).toFixed(1)}%`).join(", ")}`}
      >
        <Bars bars={sims.spent.map((v, i) => ({ x0: i + 0.7, x1: i + 1.3, y: v * 100 }))} />
        <Series
          points={[
            [0.4, 5],
            [looks + 0.6, 5],
          ]}
          color="var(--ink-primary)"
          dash="4 4"
        />
      </Plot2D>
    </SceneShell>
  );
}
