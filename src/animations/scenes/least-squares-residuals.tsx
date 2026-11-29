"use client";
import { useMemo, useState } from "react";
import { SceneShell, Toggle, ActionButton, Stat, type SceneProps } from "../runtime/scene-shell";
import { Plot2D, Handle, FnLine, LegendItem, useScales } from "../engines/plot2d";
import { linearData, type Pt } from "../lib/data";
import { leastSquares, leastAbsolute, sse } from "../lib/models";

const XA = 0.12;
const XB = 0.88;
const initial = () => linearData(12, 3, 0.62, 0.2, 0.09);

function Squares({
  pts,
  slope,
  intercept,
  show,
}: {
  pts: Pt[];
  slope: number;
  intercept: number;
  show: boolean;
}) {
  const { sx, sy } = useScales();
  return (
    <g aria-hidden>
      {pts.map((p, i) => {
        const yhat = intercept + slope * p.x;
        const y1 = sy(p.y);
        const y2 = sy(yhat);
        const side = Math.abs(y1 - y2);
        return show ? (
          <rect
            key={i}
            x={sx(p.x)}
            y={Math.min(y1, y2)}
            width={side}
            height={side}
            fill="var(--series-2)"
            opacity={0.16}
            stroke="var(--series-2)"
            strokeOpacity={0.5}
          />
        ) : (
          <line key={i} x1={sx(p.x)} x2={sx(p.x)} y1={y1} y2={y2} stroke="var(--series-2)" strokeWidth={2} />
        );
      })}
    </g>
  );
}

export default function LeastSquaresResiduals({ spec }: SceneProps) {
  const [pts, setPts] = useState<Pt[]>(initial);
  const [line, setLine] = useState({ a: 0.45, b: 0.45 }); // y at XA and XB: starts as a flat, bad line
  const [squares, setSquares] = useState(true);
  const [compare, setCompare] = useState(false);

  const slope = (line.b - line.a) / (XB - XA);
  const intercept = line.a - slope * XA;
  const ols = useMemo(() => leastSquares(pts), [pts]);
  const lad = useMemo(() => leastAbsolute(pts), [pts]);
  const current = sse(pts, slope, intercept);
  const best = sse(pts, ols.slope, ols.intercept);
  const atBest = current - best < 1e-4;

  const snap = () => setLine({ a: ols.intercept + ols.slope * XA, b: ols.intercept + ols.slope * XB });

  return (
    <SceneShell
      spec={spec}
      onReset={() => {
        setPts(initial());
        setLine({ a: 0.45, b: 0.45 });
      }}
      controls={
        <>
          <p className="text-ink-secondary m-0">
            Drag the two lime handles to move the line, or drag any data point. Arrow keys work too.
          </p>
          <Toggle label="Show squared errors" checked={squares} onChange={setSquares} />
          <Toggle label="Compare absolute-error line" checked={compare} onChange={setCompare} />
          <ActionButton primary onClick={snap}>
            Snap to least squares
          </ActionButton>
        </>
      }
      readout={
        <>
          <Stat label="Your sum of squares" value={current.toFixed(3)} />
          <Stat label="Least-squares minimum" value={best.toFixed(3)} />
          <div className="bg-surface-3 mt-2 h-2 overflow-hidden rounded" aria-hidden>
            <div
              className="h-full rounded transition-[width] duration-200"
              style={{
                width: `${Math.min(100, (best / Math.max(current, 1e-9)) * 100)}%`,
                background: atBest ? "var(--accent)" : "var(--ink-muted)",
              }}
            />
          </div>
          <p className="text-ink-muted m-0 text-[11px]">
            {atBest ? "At the minimum." : "Bar fills as you approach the minimum."}
          </p>
        </>
      }
    >
      <Plot2D
        interactive
        domain={{ x: [0, 1], y: [0, 1.2] }}
        xLabel="x"
        yLabel="y"
        ariaLabel="Scatter plot with an adjustable regression line and its squared residuals"
      >
        <Squares pts={pts} slope={slope} intercept={intercept} show={squares} />
        {compare && <FnLine f={(x) => lad.intercept + lad.slope * x} color="var(--series-3)" dash="6 4" />}
        <FnLine f={(x) => intercept + slope * x} color="var(--ink-primary)" />
        {pts.map((p, i) => (
          <Handle
            key={i}
            x={p.x}
            y={p.y}
            r={5}
            color="var(--series-1)"
            label={`Data point ${i + 1}`}
            onMove={(q) => setPts((ps) => ps.map((pp, j) => (j === i ? q : pp)))}
          />
        ))}
        <Handle
          x={XA}
          y={line.a}
          label="Line handle, left"
          onMove={(q) => setLine((l) => ({ ...l, a: q.y }))}
        />
        <Handle
          x={XB}
          y={line.b}
          label="Line handle, right"
          onMove={(q) => setLine((l) => ({ ...l, b: q.y }))}
        />
      </Plot2D>
      <div className="flex flex-wrap gap-4 px-2 pt-1">
        <LegendItem color="var(--ink-primary)" label="Your line" />
        {compare && <LegendItem color="var(--series-3)" label="Absolute-error (median) line" dash />}
        <LegendItem color="var(--series-2)" label={squares ? "Squared residuals" : "Residuals"} />
      </div>
    </SceneShell>
  );
}
