"use client";
import { useMemo, useState } from "react";
import { SceneShell, Slider, Segmented, ActionButton, Stat, type SceneProps } from "../runtime/scene-shell";
import { Plot2D, LegendItem, Points } from "../engines/plot2d";
import { Bars, VLine, massBars, niceMax } from "../engines/distribution";
import { binomialPmf, binomialTest, type Alternative } from "../lib/stats";
import { rng } from "../lib/data";

const BATCH = 200;

export default function NullDistributionPvalue({ spec }: SceneProps) {
  const [n, setN] = useState(100);
  const [heads, setHeads] = useState(60);
  const [alternative, setAlternative] = useState<Alternative>("two-sided");
  const [runs, setRuns] = useState(0);
  const k = Math.min(heads, n);
  const test = binomialTest(k, n, 0.5, alternative);
  const region = new Set(test.region);
  const simulated = useMemo(() => {
    const r = rng(41);
    return Array.from({ length: runs }, () => {
      let h = 0;
      for (let i = 0; i < n; i++) if (r() < 0.5) h++;
      return h;
    });
  }, [runs, n]);
  const shares = Array.from({ length: n + 1 }, (_, h) => ({
    x: h,
    y: runs ? simulated.filter((v) => v === h).length / runs : 0,
  })).filter((p) => p.y > 0);
  const top = niceMax(Math.max(binomialPmf(Math.floor(n / 2), n, 0.5), ...shares.map((p) => p.y)) * 1.05, 5);
  const extreme = runs ? simulated.filter((v) => region.has(v)).length / runs : null;
  const step = n / 5;

  return (
    <SceneShell
      spec={spec}
      onReset={() => {
        setN(100);
        setHeads(60);
        setAlternative("two-sided");
        setRuns(0);
      }}
      controls={
        <>
          <ActionButton primary onClick={() => setRuns((r) => Math.min(4000, r + BATCH))}>
            Simulate {BATCH} fair-coin experiments
          </ActionButton>
          <Slider
            label="Tosses n"
            value={n}
            min={10}
            max={200}
            step={10}
            onChange={(v) => {
              setHeads(Math.round((k / n) * v));
              setN(v);
              setRuns(0);
            }}
          />
          <Slider label="Observed heads" value={k} min={0} max={n} onChange={setHeads} />
          <Segmented
            label="Alternative"
            value={alternative}
            onChange={setAlternative}
            options={[
              { value: "two-sided", label: "Two-sided" },
              { value: "greater", label: "Greater" },
              { value: "less", label: "Less" },
            ]}
          />
        </>
      }
      readout={
        <>
          <Stat label="Observed share" value={(k / n).toFixed(3)} />
          <Stat
            label="p-value (exact)"
            value={test.pValue < 0.0001 ? "below 0.0001" : test.pValue.toFixed(4)}
          />
          <Stat label="At level 0.05" value={test.pValue <= 0.05 ? "reject" : "do not reject"} />
          {extreme !== null && <Stat label={`Share of ${runs} simulations`} value={extreme.toFixed(4)} />}
        </>
      }
    >
      <Plot2D
        domain={{ x: [-0.5, n + 0.5], y: [0, top] }}
        xTicks={Array.from({ length: 6 }, (_, i) => i * step)}
        height={380}
        ticks={5}
        xLabel="number of heads if the coin is fair"
        yLabel="probability"
        ariaLabel={`Null distribution for ${n} tosses with ${k} heads observed; p-value ${test.pValue.toFixed(4)}.`}
      >
        <Bars
          bars={massBars(
            (h) => binomialPmf(h, n, 0.5),
            0,
            n,
            (h) => region.has(h),
            0.9,
          )}
          color="var(--ink-muted)"
          opacity={0.55}
          gap={0.5}
        />
        {runs > 0 && <Points points={shares} color="var(--series-1)" r={3} />}
        <VLine x={k} label="observed" dash="5 3" />
      </Plot2D>
      <div className="flex flex-wrap gap-4 px-2 pt-1">
        <LegendItem color="var(--series-2)" label="As extreme or more (outlined): their sum is p" />
        <LegendItem color="var(--ink-muted)" label="Less extreme" />
        {runs > 0 && <LegendItem color="var(--series-1)" label="Simulated shares (dots)" />}
      </div>
    </SceneShell>
  );
}
