"use client";
import { useCallback, useMemo, useState } from "react";
import { SceneShell, Slider, Segmented, Stat, type SceneProps } from "../runtime/scene-shell";
import {
  Plot2D,
  LabeledPoints,
  Regions,
  FnLine,
  ImplicitLine,
  ClassLegend,
  LegendItem,
  CLASS_COLOR,
  useScales,
} from "../engines/plot2d";
import { blobs, rng, normal, type LPt } from "../lib/data";
import { fitLogistic, sigmoid } from "../lib/models";

const DATA2D = blobs(90, 41, 0.15);
const logit = (t: number) => Math.log(t / (1 - t));

// 1-D data: hours of usage → churned (labels drawn from a true sigmoid)
const DATA1D: LPt[] = (() => {
  const r = rng(8);
  return Array.from({ length: 40 }, () => {
    const x = r() * 10;
    const p = sigmoid(-4 + 0.9 * x);
    return { x, y: 0, label: (r() < p ? 1 : 0) as 0 | 1 };
  });
})();

function Strip({ pts }: { pts: LPt[] }) {
  const { sx, sy } = useScales();
  return (
    <g>
      {pts.map((p, i) => {
        const y = p.label ? 1 : 0;
        const jitter = 0.03 * normal(rng(i + 1));
        const cx = sx(p.x);
        const cy = sy(y + jitter);
        return p.label ? (
          <rect
            key={i}
            x={cx - 4}
            y={cy - 4}
            width={8}
            height={8}
            rx={1.5}
            fill={CLASS_COLOR[1]}
            stroke="var(--surface-1)"
          />
        ) : (
          <circle key={i} cx={cx} cy={cy} r={4} fill={CLASS_COLOR[0]} stroke="var(--surface-1)" />
        );
      })}
    </g>
  );
}

function VLine({ x, label }: { x: number; label: string }) {
  const { sx, pad, H } = useScales();
  return (
    <g aria-hidden>
      <line
        x1={sx(x)}
        x2={sx(x)}
        y1={pad.t}
        y2={H - pad.b}
        stroke="var(--accent)"
        strokeWidth={2}
        strokeDasharray="5 4"
      />
      <text x={sx(x) + 5} y={pad.t + 12} className="fill-[var(--ink-secondary)] text-[10px]">
        {label}
      </text>
    </g>
  );
}

export default function SigmoidBoundary({ spec }: SceneProps) {
  const [view, setView] = useState<"1d" | "2d">("1d");
  const [b0, setB0] = useState(-4);
  const [b1, setB1] = useState(0.9);
  const [t, setT] = useState(0.5);

  const fit2d = useMemo(() => fitLogistic(DATA2D), []);
  const proba = useCallback((q: { x: number; y: number }) => fit2d.predict(q), [fit2d]);

  const boundary1d = (logit(t) - b0) / b1;
  const cm = useMemo(() => {
    const pts = view === "1d" ? DATA1D : DATA2D;
    const pred = (p: LPt) => (view === "1d" ? sigmoid(b0 + b1 * p.x) : fit2d.predict(p)) >= t;
    const c = { tp: 0, fp: 0, tn: 0, fn: 0 };
    for (const p of pts) {
      const yhat = pred(p);
      if (yhat && p.label) c.tp++;
      else if (yhat) c.fp++;
      else if (p.label) c.fn++;
      else c.tn++;
    }
    return c;
  }, [view, b0, b1, t, fit2d]);

  // 2-D boundary: w0 + w1(x-.5) + w2(y-.5) = logit(t)
  const { w0, w1, w2 } = fit2d;

  return (
    <SceneShell
      spec={spec}
      onReset={() => {
        setB0(-4);
        setB1(0.9);
        setT(0.5);
      }}
      controls={
        <>
          <Segmented
            label="View"
            value={view}
            onChange={setView}
            options={[
              { value: "1d", label: "1 feature" },
              { value: "2d", label: "2 features" },
            ]}
          />
          {view === "1d" && (
            <>
              <Slider
                label="Coefficient β₁"
                value={b1}
                min={0.1}
                max={3}
                step={0.05}
                onChange={setB1}
                format={(v) => v.toFixed(2)}
              />
              <Slider
                label="Intercept β₀"
                value={b0}
                min={-10}
                max={2}
                step={0.1}
                onChange={setB0}
                format={(v) => v.toFixed(1)}
              />
            </>
          )}
          <Slider
            label="Decision threshold"
            value={t}
            min={0.05}
            max={0.95}
            step={0.01}
            onChange={setT}
            format={(v) => v.toFixed(2)}
          />
        </>
      }
      readout={
        <>
          <p className="text-ink-muted m-0 mb-1 font-sans text-[11px]">
            Confusion matrix (actual × predicted)
          </p>
          <table className="m-0 w-full text-[11px]">
            <thead>
              <tr>
                <th scope="col" />
                <th scope="col">Pred A</th>
                <th scope="col">Pred B</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">Actual A</th>
                <td>{cm.tn}</td>
                <td>{cm.fp}</td>
              </tr>
              <tr>
                <th scope="row">Actual B</th>
                <td>{cm.fn}</td>
                <td>{cm.tp}</td>
              </tr>
            </tbody>
          </table>
          {view === "1d" && <Stat label="Boundary at x =" value={boundary1d.toFixed(2)} />}
        </>
      }
    >
      {view === "1d" ? (
        <Plot2D
          domain={{ x: [0, 10], y: [-0.1, 1.1] }}
          xLabel="hours of weekly usage (x)"
          yLabel="P(churn)"
          ariaLabel="Sigmoid curve mapping a linear score to probability, with a threshold"
        >
          <FnLine f={(x) => b0 + b1 * x} color="var(--ink-muted)" dash="3 4" width={1.5} />
          <FnLine f={() => t} color="var(--ink-muted)" dash="2 4" width={1} />
          <FnLine f={(x) => sigmoid(b0 + b1 * x)} color="var(--ink-primary)" width={2.5} />
          <Strip pts={DATA1D} />
          {boundary1d > 0 && boundary1d < 10 && <VLine x={boundary1d} label="boundary" />}
        </Plot2D>
      ) : (
        <Plot2D
          xLabel="feature 1"
          yLabel="feature 2"
          ariaLabel="Probability heatmap with a straight decision boundary"
        >
          <Regions proba={proba} res={40} />
          <LabeledPoints points={DATA2D} />
          <ImplicitLine a={w1} b={w2} c={w0 - 0.5 * w1 - 0.5 * w2 - logit(t)} color="var(--accent)" />
        </Plot2D>
      )}
      <div className="flex flex-wrap gap-4 px-2 pt-1">
        <ClassLegend names={["Stayed (A)", "Churned (B)"]} />
        {view === "1d" ? (
          <>
            <LegendItem color="var(--ink-primary)" label="σ(β₀ + β₁x)" />
            <LegendItem color="var(--ink-muted)" label="linear score β₀ + β₁x" dash />
          </>
        ) : (
          <LegendItem color="var(--accent)" label="Decision boundary" />
        )}
      </div>
    </SceneShell>
  );
}
