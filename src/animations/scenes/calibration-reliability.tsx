"use client";
import { useMemo, useState } from "react";
import { SceneShell, Slider, Segmented, Stat, type SceneProps } from "../runtime/scene-shell";
import { Plot2D, FnLine, LegendItem, useScales } from "../engines/plot2d";
import {
  calibrationReport,
  fitIsotonic,
  fitSigmoid,
  scoredSample,
  type Correction,
  type Distortion,
} from "../lib/ml-eval";

const SIZES = [50, 100, 300, 1000, 5000];

function Reliability({ bins }: { bins: { n: number; pred: number; obs: number }[] }) {
  const { sx, sy } = useScales();
  const d = bins.map((b, i) => `${i ? "L" : "M"}${sx(b.pred)},${sy(b.obs)}`).join("");
  return (
    <g>
      <path d={d} fill="none" stroke="var(--series-1)" strokeWidth={2} />
      {bins.map((b) => (
        <circle
          key={b.pred}
          cx={sx(b.pred)}
          cy={sy(b.obs)}
          r={5}
          fill="var(--series-1)"
          stroke="var(--surface-1)"
          strokeWidth={1.5}
        />
      ))}
    </g>
  );
}

function Histogram({ bins, total }: { bins: { n: number; pred: number }[]; total: number }) {
  const { sx, sy } = useScales();
  return (
    <g>
      {bins.map((b) => {
        const left = Math.floor(b.pred * 10) / 10;
        return (
          <rect
            key={left}
            x={sx(left) + 1}
            y={sy(b.n / total)}
            width={sx(left + 0.1) - sx(left) - 2}
            height={sy(0) - sy(b.n / total)}
            rx={3}
            fill="var(--series-1)"
          />
        );
      })}
    </g>
  );
}

export default function CalibrationReliability({ spec }: SceneProps) {
  const [kind, setKind] = useState<Distortion>("over");
  const [fix, setFix] = useState<Correction>("none");
  const [size, setSize] = useState(3);

  const test = useMemo(() => scoredSample(5000, kind, 41), [kind]);
  const report = useMemo(() => {
    const calib = scoredSample(SIZES[size]!, kind, 7);
    const map = fix === "sigmoid" ? fitSigmoid(calib) : fix === "isotonic" ? fitIsotonic(calib) : null;
    return calibrationReport(map ? test.map((d) => ({ y: d.y, score: map(d.score) })) : test);
  }, [test, kind, fix, size]);
  const share = Math.max(...report.bins.map((b) => b.n)) / test.length;

  return (
    <SceneShell
      spec={spec}
      onReset={() => {
        setKind("over");
        setFix("none");
        setSize(3);
      }}
      controls={
        <>
          <Segmented
            label="Model's probabilities"
            value={kind}
            onChange={setKind}
            options={[
              { value: "calibrated", label: "Calibrated" },
              { value: "over", label: "Too extreme" },
              { value: "under", label: "Too timid" },
              { value: "rebalanced", label: "Rebalanced" },
            ]}
          />
          <Segmented
            label="Correction"
            value={fix}
            onChange={setFix}
            options={[
              { value: "none", label: "None" },
              { value: "sigmoid", label: "Sigmoid" },
              { value: "isotonic", label: "Isotonic" },
            ]}
          />
          <Slider
            label="Calibration examples"
            value={size}
            min={0}
            max={SIZES.length - 1}
            onChange={setSize}
            format={(v) => String(SIZES[v])}
          />
        </>
      }
      readout={
        <>
          <Stat label="Calibration error (ECE)" value={report.ece.toFixed(3)} />
          <Stat label="Brier score" value={report.brier.toFixed(3)} />
          <Stat label="ROC-AUC" value={report.auc.toFixed(3)} />
        </>
      }
    >
      <Plot2D
        domain={{ x: [0, 1], y: [0, 1] }}
        height={300}
        xLabel="predicted probability"
        yLabel="observed share"
        ariaLabel={`Reliability diagram with calibration error ${report.ece.toFixed(3)}. The dashed diagonal is perfect calibration.`}
      >
        <FnLine f={(x) => x} color="var(--ink-muted)" dash="5 4" />
        <Reliability bins={report.bins} />
      </Plot2D>
      <Plot2D
        domain={{ x: [0, 1], y: [0, Math.ceil(share * 10) / 10] }}
        height={110}
        ticks={2}
        xLabel="share of cases per bin"
        ariaLabel="Histogram of predicted probabilities on 5,000 test cases"
      >
        <Histogram bins={report.bins} total={test.length} />
      </Plot2D>
      <div className="flex flex-wrap gap-4 px-2 pt-1">
        <LegendItem color="var(--series-1)" label="Observed in each bin" />
        <LegendItem color="var(--ink-muted)" label="Perfect calibration" dash />
      </div>
    </SceneShell>
  );
}
