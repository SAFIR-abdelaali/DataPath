"use client";
import { useMemo, useState } from "react";
import { SceneShell, Slider, Stat, type SceneProps } from "../runtime/scene-shell";
import { Plot2D, FnLine, useScales } from "../engines/plot2d";
import { averagePrecision, precisionAt, ratesAt, rocAuc } from "../lib/ml-eval";

const PREVALENCES = [0.001, 0.005, 0.01, 0.05, 0.1, 0.25, 0.5];

function Curve({ points }: { points: [number, number][] }) {
  const { sx, sy } = useScales();
  const d = points.map(([x, y], i) => `${i ? "L" : "M"}${sx(x).toFixed(1)},${sy(y).toFixed(1)}`).join("");
  return <path d={d} fill="none" stroke="var(--series-1)" strokeWidth={2.5} />;
}

function Dot({ x, y }: { x: number; y: number }) {
  const { sx, sy } = useScales();
  return (
    <circle cx={sx(x)} cy={sy(y)} r={6} fill="var(--accent)" stroke="var(--surface-1)" strokeWidth={2} />
  );
}

export default function RocPrCurves({ spec }: SceneProps) {
  const [d, setD] = useState(1.8);
  const [pi, setPi] = useState(6);
  const [t, setT] = useState(1.2);
  const prevalence = PREVALENCES[pi]!;

  const { roc, pr, ap } = useMemo(() => {
    const rates = Array.from({ length: 241 }, (_, i) => ratesAt(d + 5 - ((d + 10) * i) / 240, d));
    return {
      roc: rates.map((r) => [r.fpr, r.tpr] as [number, number]),
      pr: rates.map((r) => [r.tpr, precisionAt(r.tpr, r.fpr, prevalence)] as [number, number]),
      ap: averagePrecision(d, prevalence),
    };
  }, [d, prevalence]);
  const here = ratesAt(t, d);
  const precision = precisionAt(here.tpr, here.fpr, prevalence);
  const unit = { x: [0, 1] as [number, number], y: [0, 1] as [number, number] };

  return (
    <SceneShell
      spec={spec}
      onReset={() => {
        setD(1.8);
        setPi(6);
        setT(1.2);
      }}
      controls={
        <>
          <Slider
            label="Class separation"
            value={d}
            min={0}
            max={4}
            step={0.1}
            onChange={setD}
            format={(v) => v.toFixed(1)}
          />
          <Slider
            label="Share of positives"
            value={pi}
            min={0}
            max={PREVALENCES.length - 1}
            onChange={setPi}
            format={(v) => `${PREVALENCES[v]! * 100}%`}
          />
          <Slider
            label="Threshold"
            value={t}
            min={-3}
            max={5}
            step={0.1}
            onChange={setT}
            format={(v) => v.toFixed(1)}
          />
        </>
      }
      readout={
        <>
          <Stat label="ROC-AUC" value={rocAuc(d).toFixed(3)} />
          <Stat label="Average precision" value={ap.toFixed(3)} />
          <Stat label="True positive rate" value={here.tpr.toFixed(3)} />
          <Stat label="False positive rate" value={here.fpr.toFixed(3)} />
          <Stat label="Precision" value={precision.toFixed(3)} />
        </>
      }
    >
      <div className="grid gap-2 @xl:grid-cols-2">
        <Plot2D
          domain={unit}
          width={340}
          height={320}
          ticks={4}
          xLabel="false positive rate"
          yLabel="true positive rate"
          ariaLabel={`ROC curve with area ${rocAuc(d).toFixed(2)}; the dashed diagonal is chance`}
        >
          <FnLine f={(x) => x} color="var(--ink-muted)" dash="4 4" />
          <Curve points={roc} />
          <Dot x={here.fpr} y={here.tpr} />
        </Plot2D>
        <Plot2D
          domain={unit}
          width={340}
          height={320}
          ticks={4}
          xLabel="recall"
          yLabel="precision"
          ariaLabel={`Precision-recall curve with average precision ${ap.toFixed(2)}; the dashed line is chance at the share of positives`}
        >
          <FnLine f={() => prevalence} color="var(--ink-muted)" dash="4 4" />
          <Curve points={pr} />
          <Dot x={here.tpr} y={precision} />
        </Plot2D>
      </div>
    </SceneShell>
  );
}
