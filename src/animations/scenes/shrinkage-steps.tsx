"use client";
import { useMemo, useState } from "react";
import { SceneShell, Slider, type SceneProps } from "../runtime/scene-shell";
import { Plot2D, FnLine, LegendItem, useScales } from "../engines/plot2d";
import { rng, normal, type Pt } from "../lib/data";
import { boost } from "../lib/models";

const truth = (x: number) => 0.5 + 0.28 * Math.sin(6 * x) + 0.12 * x;
const make = (n: number, seed: number): Pt[] => {
  const r = rng(seed);
  return Array.from({ length: n }, () => {
    const x = r();
    return { x, y: truth(x) + 0.09 * normal(r) };
  });
};
const TRAIN = make(50, 21);
const VALID = make(200, 22);
const ROUNDS = 300;
const RATES = [
  { lr: 1, color: "var(--series-1)", dash: undefined },
  { lr: 0.3, color: "var(--series-2)", dash: "6 4" },
  { lr: 0.1, color: "var(--series-3)", dash: "2 3" },
  { lr: 0.03, color: "var(--series-4)", dash: "8 3 2 3" },
] as const;

function Dot({ x, y, color }: { x: number; y: number; color: string }) {
  const { sx, sy } = useScales();
  return <circle cx={sx(x)} cy={sy(y)} r={5} fill={color} stroke="var(--surface-1)" strokeWidth={2} />;
}
function Cursor({ x }: { x: number }) {
  const { sx, pad, H } = useScales();
  return (
    <line x1={sx(x)} x2={sx(x)} y1={pad.t} y2={H - pad.b} stroke="var(--ink-muted)" strokeDasharray="3 3" />
  );
}

export default function ShrinkageSteps({ spec }: SceneProps) {
  const [shown, setShown] = useState(ROUNDS);
  const curves = useMemo(
    () =>
      RATES.map((r) => {
        const m = boost(
          TRAIN.map((p) => p.x),
          TRAIN.map((p) => p.y),
          ROUNDS,
          r.lr,
        );
        const v = Array.from(
          { length: ROUNDS + 1 },
          (_, k) => VALID.reduce((s, p) => s + (p.y - m.predict(p.x, k)) ** 2, 0) / VALID.length,
        );
        const best = v.indexOf(Math.min(...v));
        return { ...r, v, best, bestLoss: v[best]! };
      }),
    [],
  );
  const yMax = Math.max(...curves.map((c) => c.v[0]!)) * 1.02;

  return (
    <SceneShell
      spec={spec}
      controls={
        <>
          <Slider label="Rounds drawn" value={shown} min={1} max={ROUNDS} onChange={setShown} />
          <p className="text-ink-muted m-0 text-xs">
            Validation loss for four learning rates on the same data. Dots mark each curve&apos;s minimum
            (where early stopping would stop).
          </p>
        </>
      }
      readout={
        <table className="m-0 w-full text-[11px]">
          <thead>
            <tr>
              <th scope="col">Rate</th>
              <th scope="col">Best round</th>
              <th scope="col">Best MSE</th>
            </tr>
          </thead>
          <tbody>
            {curves.map((c) => (
              <tr key={c.lr}>
                <td>{c.lr}</td>
                <td>{c.best}</td>
                <td>{c.bestLoss.toFixed(4)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      }
    >
      <Plot2D
        domain={{ x: [0, ROUNDS], y: [0, yMax] }}
        height={360}
        xLabel="boosting rounds"
        yLabel="validation MSE"
        ariaLabel="Validation loss curves for learning rates 1, 0.3, 0.1 and 0.03"
      >
        {curves.map((c) => (
          <FnLine
            key={c.lr}
            f={(x) => (x <= shown ? c.v[Math.round(x)]! : NaN)}
            color={c.color}
            dash={c.dash}
            samples={ROUNDS}
          />
        ))}
        {curves.map((c) =>
          c.best <= shown ? <Dot key={c.lr} x={c.best} y={c.bestLoss} color={c.color} /> : null,
        )}
        <Cursor x={shown} />
      </Plot2D>
      <div className="flex flex-wrap gap-4 px-2 pt-1">
        {curves.map((c) => (
          <LegendItem key={c.lr} color={c.color} label={`learning rate ${c.lr}`} dash={!!c.dash} />
        ))}
      </div>
    </SceneShell>
  );
}
