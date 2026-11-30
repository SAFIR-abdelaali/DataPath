"use client";
import { useMemo, useState } from "react";
import { SceneShell, Slider, ActionButton, Stat, type SceneProps } from "../runtime/scene-shell";
import { Plot2D, Points, useScales } from "../engines/plot2d";
import { coefficientCloud } from "../lib/inference";
import { sd } from "../lib/stats";

function Truth() {
  const { sx, sy } = useScales();
  return (
    <path
      aria-hidden
      d={`M${sx(1) - 9},${sy(1)}h18M${sx(1)},${sy(1) - 9}v18`}
      stroke="var(--ink-primary)"
      strokeWidth={2.5}
    />
  );
}

export default function MulticollinearityWobble({ spec }: SceneProps) {
  const [corr, setCorr] = useState(0.9);
  const [n, setN] = useState(40);
  const [seed, setSeed] = useState(3);
  const cloud = useMemo(() => coefficientCloud(corr, n, seed), [corr, n, seed]);
  const clamp = (v: number) => Math.max(-3, Math.min(5, v));
  const first = cloud.map((c) => c.x);
  return (
    <SceneShell
      spec={spec}
      onReset={() => {
        setCorr(0.9);
        setN(40);
        setSeed(3);
      }}
      controls={
        <>
          <Slider
            label="Correlation between predictors"
            value={corr}
            min={0}
            max={0.99}
            step={0.01}
            onChange={setCorr}
            format={(v) => v.toFixed(2)}
          />
          <Slider label="Sample size" value={n} min={15} max={200} step={5} onChange={setN} />
          <ActionButton primary onClick={() => setSeed((s) => s + 1)}>
            Draw new samples
          </ActionButton>
        </>
      }
      readout={
        <>
          <Stat label="Spread of first coefficient" value={sd(first).toFixed(2)} />
          <Stat label="Spread of the sum" value={sd(cloud.map((c) => c.x + c.y)).toFixed(2)} />
          <Stat label="Variance inflation" value={(1 / (1 - corr * corr)).toFixed(1)} />
        </>
      }
    >
      <div className="mx-auto max-w-[26rem]">
        <Plot2D
          domain={{ x: [-3, 5], y: [-3, 5] }}
          width={420}
          height={406}
          ticks={4}
          xLabel="coefficient of x₁"
          yLabel="coefficient of x₂"
          ariaLabel={`Fitted coefficient pairs from 80 samples at correlation ${corr.toFixed(2)}; the cross marks the truth`}
        >
          <Points points={cloud.map((c) => ({ x: clamp(c.x), y: clamp(c.y) }))} r={3.5} />
          <Truth />
        </Plot2D>
      </div>
    </SceneShell>
  );
}
