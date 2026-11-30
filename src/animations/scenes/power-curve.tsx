"use client";
import { useState } from "react";
import { SceneShell, Slider, Stat, type SceneProps } from "../runtime/scene-shell";
import { Plot2D, FnLine, Points, LegendItem } from "../engines/plot2d";
import { AreaUnder, VLine, niceMax } from "../engines/distribution";
import { powerOf, zFor } from "../lib/inference";
import { normalPdf } from "../lib/ml-eval";

export default function PowerCurve({ spec }: SceneProps) {
  const [effect, setEffect] = useState(0.2);
  const [n, setN] = useState(300);
  const [alpha, setAlpha] = useState(0.05);
  const se = Math.sqrt(2 / n);
  const cut = zFor(1 - alpha / 2) * se;
  const nil = (x: number) => normalPdf(x / se) / se;
  const alt = (x: number) => normalPdf((x - effect) / se) / se;
  const power = powerOf(effect, n, alpha);
  return (
    <SceneShell
      spec={spec}
      onReset={() => {
        setEffect(0.2);
        setN(300);
        setAlpha(0.05);
      }}
      controls={
        <>
          <Slider
            label="True effect (standard deviations)"
            value={effect}
            min={0}
            max={0.6}
            step={0.01}
            onChange={setEffect}
            format={(v) => v.toFixed(2)}
          />
          <Slider label="Sample size per group" value={n} min={20} max={2000} step={20} onChange={setN} />
          <Slider
            label="Significance level"
            value={alpha}
            min={0.01}
            max={0.2}
            step={0.01}
            onChange={setAlpha}
            format={(v) => v.toFixed(2)}
          />
        </>
      }
      readout={
        <>
          <Stat label="Standard error" value={se.toFixed(3)} />
          <Stat label="Rejection threshold" value={`±${cut.toFixed(3)}`} />
          <Stat label="Power" value={`${(power * 100).toFixed(0)}%`} />
        </>
      }
    >
      <Plot2D
        domain={{ x: [-0.8, 1.2], y: [0, niceMax(0.4 / se)] }}
        height={220}
        ticks={4}
        xTicks={[-0.8, -0.4, 0, 0.4, 0.8, 1.2]}
        xLabel="observed difference"
        ariaLabel={`Null and alternative sampling distributions; power ${(power * 100).toFixed(0)} percent`}
      >
        <AreaUnder f={alt} from={cut} to={1.2} color="var(--series-2)" opacity={0.45} samples={240} />
        <AreaUnder f={alt} from={-0.8} to={-cut} color="var(--series-2)" opacity={0.45} samples={240} />
        <FnLine f={nil} color="var(--series-1)" dash="6 4" samples={300} />
        <FnLine f={alt} color="var(--series-2)" samples={300} />
        <VLine x={cut} label="threshold" />
        <VLine x={-cut} />
      </Plot2D>
      <div className="flex flex-wrap gap-4 px-2 py-1">
        <LegendItem color="var(--series-1)" label="No effect" dash />
        <LegendItem color="var(--series-2)" label="True effect; shaded area is power" />
      </div>
      <Plot2D
        domain={{ x: [0, 0.6], y: [0, 1] }}
        height={200}
        ticks={4}
        xTicks={[0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6]}
        xLabel="true effect"
        yLabel="power"
        ariaLabel={`Power against effect size, currently ${(power * 100).toFixed(0)} percent`}
      >
        <FnLine f={(d) => powerOf(d, n, alpha)} color="var(--ink-primary)" samples={120} />
        <Points points={[{ x: effect, y: power }]} r={6} />
      </Plot2D>
    </SceneShell>
  );
}
