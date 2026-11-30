"use client";
import { useMemo, useState } from "react";
import { SceneShell, Slider, Segmented, ActionButton, Stat, type SceneProps } from "../runtime/scene-shell";
import { Plot2D, Points, FnLine, LegendItem } from "../engines/plot2d";
import { rng } from "../lib/data";
import { inverseLink, outcomeSd, sampleOutcome, type Family } from "../lib/ml-linear";

const INFO: Record<Family, { label: string; link: string; variance: string; y: [number, number] }> = {
  gaussian: { label: "Gaussian", link: "identity", variance: "constant", y: [-4, 4] },
  bernoulli: { label: "Bernoulli", link: "logit", variance: "μ(1 − μ)", y: [-0.5, 1.5] },
  poisson: { label: "Poisson", link: "log", variance: "μ", y: [0, 16] },
  gamma: { label: "Gamma", link: "log", variance: "μ² / 4", y: [0, 16] },
};

export default function LinkFunction({ spec }: SceneProps) {
  const [family, setFamily] = useState<Family>("poisson");
  const [b0, setB0] = useState(0.4);
  const [b1, setB1] = useState(0.8);
  const [seed, setSeed] = useState(5);
  const info = INFO[family];
  const eta = (x: number) => b0 + b1 * x;
  const mean = (x: number) => inverseLink[family](eta(x));

  const points = useMemo(() => {
    const r = rng(seed);
    return Array.from({ length: 70 }, () => {
      const x = -2 + 4 * r();
      return { x, y: sampleOutcome(family, inverseLink[family](b0 + b1 * x), r) };
    });
  }, [family, b0, b1, seed]);
  const visible = points.filter((p) => p.y >= info.y[0] && p.y <= info.y[1]);
  const band = (sign: 1 | -1) => (x: number) => mean(x) + sign * outcomeSd[family](mean(x));
  const step = family === "poisson" || family === "gamma" ? Math.exp(b1) : null;

  return (
    <SceneShell
      spec={spec}
      onReset={() => {
        setFamily("poisson");
        setB0(0.4);
        setB1(0.8);
        setSeed(5);
      }}
      controls={
        <>
          <Segmented
            label="Family"
            value={family}
            onChange={setFamily}
            options={Object.entries(INFO).map(([value, i]) => ({ value: value as Family, label: i.label }))}
          />
          <Slider
            label="Intercept β₀"
            value={b0}
            min={-1}
            max={1.5}
            step={0.1}
            onChange={setB0}
            format={(v) => v.toFixed(1)}
          />
          <Slider
            label="Slope β₁"
            value={b1}
            min={-1.5}
            max={1.5}
            step={0.1}
            onChange={setB1}
            format={(v) => v.toFixed(1)}
          />
          <ActionButton onClick={() => setSeed((s) => s + 13)}>New sample</ActionButton>
        </>
      }
      readout={
        <>
          <Stat label="Link" value={info.link} />
          <Stat label="Variance" value={info.variance} />
          <Stat label="Mean at x = 0" value={mean(0).toFixed(2)} />
          <Stat label="Mean at x = 1" value={mean(1).toFixed(2)} />
          {step !== null && <Stat label="Factor per unit of x" value={step.toFixed(2)} />}
        </>
      }
    >
      <Plot2D
        domain={{ x: [-2, 2], y: [-6, 6] }}
        height={160}
        ticks={4}
        yLabel="η = β₀ + β₁x"
        ariaLabel={`Linear predictor with intercept ${b0.toFixed(1)} and slope ${b1.toFixed(1)}`}
      >
        <FnLine f={eta} color="var(--ink-primary)" />
      </Plot2D>
      <Plot2D
        domain={{ x: [-2, 2], y: info.y }}
        height={250}
        ticks={4}
        xLabel="x"
        yLabel="outcome"
        ariaLabel={`Expected outcome after the inverse ${info.link} link, with spread of the ${info.label} family. Points outside the chart are not shown.`}
      >
        <Points points={visible} r={3.5} />
        <FnLine f={band(1)} color="var(--ink-muted)" dash="4 4" width={1.5} />
        <FnLine f={band(-1)} color="var(--ink-muted)" dash="4 4" width={1.5} />
        <FnLine f={mean} color="var(--ink-primary)" width={2.5} />
      </Plot2D>
      <div className="flex flex-wrap gap-4 px-2 pt-1">
        <LegendItem color="var(--ink-primary)" label="Linear predictor and mean" />
        <LegendItem color="var(--ink-muted)" label="Mean ± one standard deviation" dash />
        <LegendItem color="var(--series-1)" label="Sampled outcomes" />
      </div>
    </SceneShell>
  );
}
