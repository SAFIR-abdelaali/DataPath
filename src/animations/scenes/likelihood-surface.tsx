"use client";
import { useCallback, useMemo, useState } from "react";
import { SceneShell, Slider, ActionButton, Stat, type SceneProps } from "../runtime/scene-shell";
import { Plot2D, FnLine, Points, useScales } from "../engines/plot2d";
import { Contours } from "../engines/landscape";
import { gaussLogLik, gaussMle } from "../lib/inference";
import { normal, rng } from "../lib/data";
import { normalPdf } from "../lib/ml-eval";

function Here({ x, y }: { x: number; y: number }) {
  const { sx, sy } = useScales();
  return (
    <circle
      aria-hidden
      cx={sx(x)}
      cy={sy(y)}
      r={7}
      fill="var(--series-2)"
      stroke="var(--ink-primary)"
      strokeWidth={2}
    />
  );
}

export default function LikelihoodSurface({ spec }: SceneProps) {
  const [mu, setMu] = useState(-1);
  const [sigma, setSigma] = useState(2);
  const [n, setN] = useState(12);
  const data = useMemo(() => {
    const r = rng(14);
    return Array.from({ length: 80 }, () => 0.8 + 1.1 * normal(r)).slice(0, n);
  }, [n]);
  const mle = gaussMle(data);
  const here = gaussLogLik(data, mu, sigma);
  // average log-likelihood keeps the color scale comparable across sample sizes
  const f = useCallback(
    (m: number, s: number) => -Math.max(-6, gaussLogLik(data, m, s) / data.length),
    [data],
  );
  return (
    <SceneShell
      spec={spec}
      onReset={() => {
        setMu(-1);
        setSigma(2);
        setN(12);
      }}
      controls={
        <>
          <Slider
            label="Mean μ"
            value={mu}
            min={-3}
            max={4}
            step={0.05}
            onChange={setMu}
            format={(v) => v.toFixed(2)}
          />
          <Slider
            label="Spread σ"
            value={sigma}
            min={0.4}
            max={3}
            step={0.05}
            onChange={setSigma}
            format={(v) => v.toFixed(2)}
          />
          <Slider label="Observations" value={n} min={3} max={80} onChange={setN} />
          <ActionButton
            primary
            onClick={() => {
              setMu(Math.round(mle.mu * 100) / 100);
              setSigma(Math.min(3, Math.max(0.4, Math.round(mle.sigma * 100) / 100)));
            }}
          >
            Jump to the maximum
          </ActionButton>
        </>
      }
      readout={
        <>
          <Stat label="Log-likelihood" value={here.toFixed(1)} />
          <Stat label="At the maximum" value={gaussLogLik(data, mle.mu, mle.sigma).toFixed(1)} />
          <Stat label="MLE μ, σ" value={`${mle.mu.toFixed(2)}, ${mle.sigma.toFixed(2)}`} />
        </>
      }
    >
      <Plot2D
        domain={{ x: [-4, 4], y: [0, 0.8] }}
        height={170}
        ticks={4}
        xLabel="value"
        ariaLabel={`Observations with a normal curve of mean ${mu.toFixed(2)} and spread ${sigma.toFixed(2)}`}
      >
        <FnLine f={(x) => normalPdf((x - mu) / sigma) / sigma} color="var(--ink-primary)" samples={200} />
        <Points points={data.map((x) => ({ x, y: 0.03 }))} r={3.5} />
      </Plot2D>
      <Plot2D
        domain={{ x: [-3, 4], y: [0.4, 3] }}
        height={260}
        ticks={7}
        xLabel="mean μ"
        yLabel="spread σ"
        ariaLabel="Map of the log-likelihood over mean and spread; darker is more likely, the dot is the current choice"
      >
        <Contours f={f} res={40} />
        <Here x={mu} y={sigma} />
      </Plot2D>
    </SceneShell>
  );
}
