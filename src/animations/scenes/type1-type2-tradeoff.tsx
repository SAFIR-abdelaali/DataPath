"use client";
import { useState } from "react";
import { SceneShell, Slider, Toggle, Stat, type SceneProps } from "../runtime/scene-shell";
import { Plot2D, FnLine, LegendItem } from "../engines/plot2d";
import { AreaUnder, VLine } from "../engines/distribution";
import { sampleSizeForPower, zTest } from "../lib/stats";
import { normalPdf } from "../lib/ml-eval";

/** Noise standard deviation, as in the lesson's example. */
const SD = 10;
const DEFAULTS = { effect: 3, n: 50, alpha: 0.05 };

export default function Type1Type2Tradeoff({ spec }: SceneProps) {
  const [effect, setEffect] = useState(DEFAULTS.effect);
  const [n, setN] = useState(DEFAULTS.n);
  const [alpha, setAlpha] = useState(DEFAULTS.alpha);
  const [oneSided, setOneSided] = useState(false);
  const t = zTest(effect, SD, n, alpha, oneSided);
  const nullCurve = (z: number) => normalPdf(z);
  const altCurve = (z: number) => normalPdf(z - t.shift);
  const c = t.critical;
  const needed = effect > 0 ? sampleSizeForPower(effect, SD, alpha, 0.8, oneSided) : null;

  return (
    <SceneShell
      spec={spec}
      onReset={() => {
        setEffect(DEFAULTS.effect);
        setN(DEFAULTS.n);
        setAlpha(DEFAULTS.alpha);
        setOneSided(false);
      }}
      controls={
        <>
          <Slider
            label="True effect"
            value={effect}
            min={0}
            max={6}
            step={0.25}
            onChange={setEffect}
            format={(v) => v.toFixed(2)}
          />
          <Slider label="Sample size n" value={n} min={10} max={200} step={2} onChange={setN} />
          <Slider
            label="Significance level α"
            value={alpha}
            min={0.01}
            max={0.2}
            step={0.01}
            onChange={setAlpha}
            format={(v) => v.toFixed(2)}
          />
          <Toggle label="One-sided test" checked={oneSided} onChange={setOneSided} />
          <p className="text-ink-muted m-0 text-xs">Noise standard deviation is fixed at {SD}.</p>
        </>
      }
      readout={
        <>
          <Stat label="Cut-off (z)" value={oneSided ? c.toFixed(3) : `±${c.toFixed(3)}`} />
          <Stat label="Type I rate α" value={alpha.toFixed(3)} />
          <Stat label="Type II rate β" value={effect === 0 ? "no effect to miss" : t.beta.toFixed(3)} />
          <Stat label="Power" value={effect === 0 ? "equals α" : t.power.toFixed(3)} />
          <Stat label="n for 80% power" value={needed === null ? "none" : needed} />
        </>
      }
    >
      <Plot2D
        domain={{ x: [-4, 12], y: [0, 0.5] }}
        height={190}
        ticks={5}
        xTicks={[-4, 0, 4, 8, 12]}
        yLabel="no effect"
        ariaLabel={`Distribution of the test statistic with no effect. The area beyond the cut-off is the type one error rate ${alpha.toFixed(2)}.`}
      >
        <AreaUnder f={nullCurve} from={c} to={12} color="var(--series-2)" opacity={0.8} />
        {!oneSided && <AreaUnder f={nullCurve} from={-4} to={-c} color="var(--series-2)" opacity={0.8} />}
        <FnLine f={nullCurve} color="var(--series-1)" samples={320} />
        <VLine x={c} label="cut-off" />
        {!oneSided && <VLine x={-c} />}
      </Plot2D>
      <Plot2D
        domain={{ x: [-4, 12], y: [0, 0.5] }}
        height={220}
        ticks={5}
        xTicks={[-4, 0, 4, 8, 12]}
        xLabel="test statistic z"
        yLabel="true effect"
        ariaLabel={`Distribution of the test statistic with the true effect. Power ${t.power.toFixed(3)}.`}
      >
        <AreaUnder f={altCurve} from={c} to={12} color="var(--series-3)" opacity={0.65} />
        {!oneSided && <AreaUnder f={altCurve} from={-4} to={-c} color="var(--series-3)" opacity={0.65} />}
        <AreaUnder f={altCurve} from={oneSided ? -4 : -c} to={c} color="var(--series-7)" opacity={0.3} />
        <FnLine f={altCurve} color="var(--series-3)" samples={320} />
        <VLine x={c} />
        {!oneSided && <VLine x={-c} />}
      </Plot2D>
      <div className="flex flex-wrap gap-4 px-2 pt-1">
        <LegendItem color="var(--series-2)" label="Type I: top, beyond the cut-off" />
        <LegendItem color="var(--series-3)" label="Power: bottom, beyond the cut-off" />
        <LegendItem color="var(--series-7)" label="Type II: bottom, short of the cut-off" />
      </div>
    </SceneShell>
  );
}
