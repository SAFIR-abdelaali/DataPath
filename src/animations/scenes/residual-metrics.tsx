"use client";
import { useState } from "react";
import { SceneShell, Slider, Toggle, Stat, type SceneProps } from "../runtime/scene-shell";
import { Plot2D, Points, FnLine, LegendItem, useScales } from "../engines/plot2d";
import { regressionMetrics } from "../lib/ml-eval";

const ACTUAL = [18, 24, 30, 35, 41, 47, 52, 58, 63, 70, 77, 84];
const ERROR = [2, -3, 1, -2, 3, -1, -3, 2, -2, 1, 3, -1];
const OUTLIER = 8; // index of the case whose error the slider enlarges

function Residuals({ actual, predicted }: { actual: number[]; predicted: number[] }) {
  const { sx, sy } = useScales();
  return (
    <g aria-hidden>
      {actual.map((y, i) => (
        <line
          key={i}
          x1={sx(y)}
          x2={sx(y)}
          y1={sy(y)}
          y2={sy(predicted[i]!)}
          stroke="var(--series-2)"
          strokeWidth={2}
        />
      ))}
    </g>
  );
}

export default function ResidualMetrics({ spec }: SceneProps) {
  const [big, setBig] = useState(0);
  const [offset, setOffset] = useState(0);
  const [tiny, setTiny] = useState(false);

  const actual = tiny ? [...ACTUAL, 1] : ACTUAL;
  const predicted = actual.map(
    (y, i) => y + (i < ACTUAL.length ? ERROR[i]! : 6) + (i === OUTLIER ? big : 0) + offset,
  );
  const m = regressionMetrics(actual, predicted);

  return (
    <SceneShell
      spec={spec}
      onReset={() => {
        setBig(0);
        setOffset(0);
        setTiny(false);
      }}
      controls={
        <>
          <Slider label="Extra error on one case" value={big} min={0} max={30} onChange={setBig} />
          <Slider label="Offset on every prediction" value={offset} min={-10} max={10} onChange={setOffset} />
          <Toggle label="Add a case with actual value 1" checked={tiny} onChange={setTiny} />
        </>
      }
      readout={
        <>
          <Stat label="MAE" value={m.mae.toFixed(2)} />
          <Stat label="RMSE" value={m.rmse.toFixed(2)} />
          <Stat label="MAPE" value={`${m.mape.toFixed(1)}%`} />
          <Stat label="R²" value={m.r2.toFixed(3)} />
          <Stat label="Mean error (actual − predicted)" value={m.meanError.toFixed(2)} />
        </>
      }
    >
      <Plot2D
        domain={{ x: [0, 100], y: [0, 100] }}
        height={360}
        xLabel="actual"
        yLabel="predicted"
        ariaLabel="Predicted against actual values with residual lines to the diagonal of perfect prediction"
      >
        <FnLine f={(x) => x} color="var(--ink-muted)" dash="5 4" />
        <Residuals actual={actual} predicted={predicted} />
        <Points points={actual.map((x, i) => ({ x, y: predicted[i]! }))} />
      </Plot2D>
      <div className="flex flex-wrap gap-4 px-2 pt-1">
        <LegendItem color="var(--ink-muted)" label="Perfect prediction" dash />
        <LegendItem color="var(--series-2)" label="Residual" />
        <LegendItem color="var(--series-1)" label="Cases" />
      </div>
    </SceneShell>
  );
}
