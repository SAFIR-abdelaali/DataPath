"use client";
import { useMemo, useState } from "react";
import { SceneShell, Slider, Segmented, Stat, type SceneProps } from "../runtime/scene-shell";
import { Plot2D, FnLine, LegendItem, useScales } from "../engines/plot2d";
import { PATH_FEATURES, coefficientPath } from "../lib/ml-linear";

type Kind = "lasso" | "ridge" | "elastic";
const RATIO: Record<Kind, number> = { lasso: 1, ridge: 0, elastic: 0.5 };
const STEPS = 50;
const COLORS = [
  "var(--series-1)",
  "var(--series-2)",
  "var(--series-3)",
  "var(--series-4)",
  "var(--series-7)",
];
const DASHES = [undefined, "7 4", undefined, "2 3", "10 3 2 3"];

function Guides({ x }: { x: number }) {
  const { sx, sy, pad, H, domain } = useScales();
  return (
    <g aria-hidden>
      <line x1={sx(domain.x[0])} x2={sx(domain.x[1])} y1={sy(0)} y2={sy(0)} stroke="var(--line-axis)" />
      <line
        x1={sx(x)}
        x2={sx(x)}
        y1={pad.t}
        y2={H - pad.b}
        stroke="var(--accent)"
        strokeWidth={2}
        strokeDasharray="4 3"
      />
    </g>
  );
}

export default function CoefficientPaths({ spec }: SceneProps) {
  const [kind, setKind] = useState<Kind>("lasso");
  const [at, setAt] = useState(18);
  const path = useMemo(() => coefficientPath(RATIO[kind], STEPS), [kind]);
  const here = path[at]!;
  // x runs left (strong penalty) to right (weak): minus the log of the strength
  const x0 = -path[0]!.log;
  const x1 = -path[STEPS - 1]!.log;
  const line = (j: number) => (x: number) => {
    const t = ((x - x0) / (x1 - x0)) * (STEPS - 1);
    const lo = Math.max(0, Math.min(STEPS - 2, Math.floor(t)));
    return path[lo]!.beta[j]! * (1 - (t - lo)) + path[lo + 1]!.beta[j]! * (t - lo);
  };
  const nonzero = here.beta.filter((b) => b !== 0).length;

  return (
    <SceneShell
      spec={spec}
      onReset={() => {
        setKind("lasso");
        setAt(18);
      }}
      controls={
        <>
          <Segmented
            label="Penalty"
            value={kind}
            onChange={setKind}
            options={[
              { value: "lasso", label: "Lasso" },
              { value: "ridge", label: "Ridge" },
              { value: "elastic", label: "Elastic net" },
            ]}
          />
          <Slider
            label="Penalty strength (right is weaker)"
            value={at}
            min={0}
            max={STEPS - 1}
            onChange={setAt}
            format={(v) => (10 ** path[v]!.log).toPrecision(2)}
          />
        </>
      }
      readout={
        <>
          {PATH_FEATURES.map((name, j) => (
            <Stat key={name} label={name} value={here.beta[j]!.toFixed(2)} />
          ))}
          <p className="text-ink m-0 font-sans" aria-live="polite">
            {nonzero} of {PATH_FEATURES.length} coefficients are nonzero
          </p>
        </>
      }
    >
      <Plot2D
        domain={{ x: [x0, x1], y: [-1, 2.5] }}
        height={340}
        ticks={kind === "ridge" ? 5 : 7}
        xLabel="minus log10 of penalty strength"
        yLabel="coefficient"
        ariaLabel={`Coefficient paths for ${kind} regression across penalty strengths`}
      >
        <Guides x={-here.log} />
        {PATH_FEATURES.map((name, j) => (
          <FnLine key={name} f={line(j)} color={COLORS[j]!} dash={DASHES[j]} samples={STEPS * 4} />
        ))}
      </Plot2D>
      <div className="flex flex-wrap gap-4 px-2 pt-1">
        {PATH_FEATURES.map((name, j) => (
          <LegendItem key={name} color={COLORS[j]!} label={name} dash={!!DASHES[j]} />
        ))}
      </div>
    </SceneShell>
  );
}
