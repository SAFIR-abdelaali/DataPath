"use client";
import { useState } from "react";
import { SceneShell, Slider, ActionButton, Stat, type SceneProps } from "../runtime/scene-shell";
import { Plot2D, FnLine, LegendItem } from "../engines/plot2d";
import { AreaUnder, VLine, niceMax } from "../engines/distribution";
import { betaPdf, betaQuantile, successes } from "../lib/inference";

export default function BetaBinomialUpdate({ spec }: SceneProps) {
  const [a, setA] = useState(1);
  const [b, setB] = useState(1);
  const [rate, setRate] = useState(0.25);
  const [obs, setObs] = useState({ n: 0, wins: 0 });
  const observe = (count: number) =>
    setObs((o) => ({ n: o.n + count, wins: o.wins + successes(rate, o.n, count) }));
  const pa = a + obs.wins;
  const pb = b + obs.n - obs.wins;
  const prior = (p: number) => betaPdf(p, a, b);
  const post = (p: number) => betaPdf(p, pa, pb);
  const lo = betaQuantile(0.025, pa, pb);
  const hi = betaQuantile(0.975, pa, pb);
  const peak = Math.max(1, ...Array.from({ length: 199 }, (_, i) => post((i + 1) / 200)));
  return (
    <SceneShell
      spec={spec}
      onReset={() => {
        setA(1);
        setB(1);
        setRate(0.25);
        setObs({ n: 0, wins: 0 });
      }}
      controls={
        <>
          <Slider label="Prior successes (a)" value={a} min={1} max={60} onChange={setA} />
          <Slider label="Prior failures (b)" value={b} min={1} max={60} onChange={setB} />
          <Slider
            label="True success rate"
            value={rate}
            min={0.05}
            max={0.95}
            step={0.05}
            onChange={setRate}
            format={(v) => v.toFixed(2)}
          />
          <ActionButton onClick={() => observe(1)}>Observe one trial</ActionButton>
          <ActionButton primary onClick={() => observe(20)}>
            Observe twenty trials
          </ActionButton>
        </>
      }
      readout={
        <>
          <Stat label="Observed" value={`${obs.wins} of ${obs.n}`} />
          <Stat label="Posterior" value={`Beta(${pa}, ${pb})`} />
          <Stat label="Posterior mean" value={(pa / (pa + pb)).toFixed(3)} />
          <Stat label="95% credible interval" value={`${lo.toFixed(3)} to ${hi.toFixed(3)}`} />
        </>
      }
    >
      <Plot2D
        domain={{ x: [0, 1], y: [0, niceMax(peak * 1.25)] }}
        height={320}
        ticks={4}
        xLabel="success probability"
        yLabel="density"
        ariaLabel={`Posterior Beta(${pa}, ${pb}) with mean ${(pa / (pa + pb)).toFixed(2)}`}
      >
        <AreaUnder f={post} from={lo} to={hi} />
        <FnLine f={prior} color="var(--ink-muted)" dash="4 4" samples={300} />
        <FnLine f={post} color="var(--series-1)" width={2.5} samples={300} />
        <VLine x={rate} dash="2 3" label="true rate" />
      </Plot2D>
      <div className="flex flex-wrap gap-4 px-2 pt-1">
        <LegendItem color="var(--ink-muted)" label="Prior" dash />
        <LegendItem color="var(--series-1)" label="Posterior, shaded 95% interval" />
      </div>
    </SceneShell>
  );
}
