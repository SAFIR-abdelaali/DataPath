"use client";
import { useState } from "react";
import { SceneShell, Slider, Toggle, ActionButton, Stat, type SceneProps } from "../runtime/scene-shell";
import { Plot2D, LegendItem } from "../engines/plot2d";
import { Bars, niceMax } from "../engines/distribution";
import { randomizedGroups } from "../lib/inference";
import { histogram, mean } from "../lib/stats";

export default function RandomizationSplit({ spec }: SceneProps) {
  const [n, setN] = useState(400);
  const [self, setSelf] = useState(false);
  const [strength, setStrength] = useState(1.5);
  const [seed, setSeed] = useState(5);
  const g = randomizedGroups(n, self, strength, seed);
  const bins = (v: number[]) =>
    histogram(
      v.map((x) => Math.max(-2.99, Math.min(2.99, x))),
      -3,
      3,
      15,
    );
  const c = bins(g.control);
  const t = bins(g.treated);
  const top = niceMax(Math.max(1, ...c.map((b) => b.count), ...t.map((b) => b.count)));
  const avg = (v: number[]) => (v.length ? mean(v).toFixed(2) : "no users");
  return (
    <SceneShell
      spec={spec}
      onReset={() => {
        setN(400);
        setSelf(false);
        setStrength(1.5);
        setSeed(5);
      }}
      controls={
        <>
          <Slider label="Number of users" value={n} min={20} max={3000} step={20} onChange={setN} />
          <Toggle label="Let users choose their group" checked={self} onChange={setSelf} />
          <Slider
            label="Strength of self-selection"
            value={strength}
            min={0}
            max={3}
            step={0.25}
            onChange={setStrength}
            format={(v) => v.toFixed(2)}
          />
          <ActionButton primary onClick={() => setSeed((s) => s + 1)}>
            Assign again
          </ActionButton>
        </>
      }
      readout={
        <>
          <Stat label="Engagement, control" value={avg(g.control)} />
          <Stat label="Engagement, treatment" value={avg(g.treated)} />
          <Stat label="Measured effect" value={g.effect.toFixed(2)} />
          <Stat label="True effect" value="0.00" />
        </>
      }
    >
      <Plot2D
        domain={{ x: [-3, 3], y: [0, top] }}
        height={320}
        ticks={4}
        xTicks={[-3, -2, -1, 0, 1, 2, 3]}
        xLabel="hidden engagement"
        yLabel="users"
        ariaLabel={`Engagement of ${g.control.length} control and ${g.treated.length} treated users; measured effect ${g.effect.toFixed(2)} when the true effect is zero`}
      >
        <Bars bars={c.map((b) => ({ x0: b.x0, x1: (b.x0 + b.x1) / 2, y: b.count }))} />
        <Bars bars={t.map((b) => ({ x0: (b.x0 + b.x1) / 2, x1: b.x1, y: b.count, marked: true }))} />
      </Plot2D>
      <div className="flex flex-wrap gap-4 px-2 pt-1">
        <LegendItem color="var(--series-1)" label="Control (left bar)" />
        <LegendItem color="var(--series-2)" label="Treatment (right bar, outlined)" />
      </div>
    </SceneShell>
  );
}
