"use client";
import { useCallback, useMemo, useState } from "react";
import { SceneShell, Slider, Segmented, Stat, type SceneProps } from "../runtime/scene-shell";
import { Plot2D, LegendItem, useScales } from "../engines/plot2d";
import { Contours } from "../engines/landscape";
import { boundaryRadius, constrained, rss, type Penalty, type Vec } from "../lib/ml-linear";

const OLS: Vec = [2.2, 0.9];
const DOMAIN = { x: [-1.6, 3.2] as [number, number], y: [-1.6, 3.2] as [number, number] };

function Region({ penalty, t }: { penalty: Penalty; t: number }) {
  const { sx, sy } = useScales();
  const pts = Array.from({ length: 181 }, (_, i) => {
    const a = (2 * Math.PI * i) / 180;
    const r = boundaryRadius(penalty, t, a);
    return `${sx(r * Math.cos(a))},${sy(r * Math.sin(a))}`;
  });
  return (
    <g aria-hidden>
      <polygon
        points={pts.join(" ")}
        fill="var(--surface-1)"
        fillOpacity={0.55}
        stroke="var(--ink-primary)"
        strokeWidth={2}
      />
      <line x1={sx(DOMAIN.x[0])} x2={sx(DOMAIN.x[1])} y1={sy(0)} y2={sy(0)} stroke="var(--line-axis)" />
      <line y1={sy(DOMAIN.y[0])} y2={sy(DOMAIN.y[1])} x1={sx(0)} x2={sx(0)} stroke="var(--line-axis)" />
    </g>
  );
}

/** The contour of squared error that passes through the solution. */
function Touching({ level, rho }: { level: number; rho: number }) {
  const { sx, sy } = useScales();
  // (d)ᵀ[[1,ρ],[ρ,1]](d) = level has axes along the diagonals
  const a = Math.sqrt(level / (1 + rho));
  const b = Math.sqrt(level / (1 - rho));
  const pts = Array.from({ length: 121 }, (_, i) => {
    const t = (2 * Math.PI * i) / 120;
    const u = a * Math.cos(t);
    const v = b * Math.sin(t);
    return `${sx(OLS[0] + (u - v) / Math.SQRT2)},${sy(OLS[1] + (u + v) / Math.SQRT2)}`;
  });
  return <polyline aria-hidden points={pts.join(" ")} fill="none" stroke="var(--accent)" strokeWidth={2} />;
}

function Marker({ at, square }: { at: Vec; square?: boolean }) {
  const { sx, sy } = useScales();
  return square ? (
    <rect
      aria-hidden
      x={sx(at[0]) - 5}
      y={sy(at[1]) - 5}
      width={10}
      height={10}
      fill="var(--ink-primary)"
      stroke="var(--surface-1)"
      strokeWidth={2}
    />
  ) : (
    <circle
      aria-hidden
      cx={sx(at[0])}
      cy={sy(at[1])}
      r={7}
      fill="var(--series-2)"
      stroke="var(--ink-primary)"
      strokeWidth={2}
    />
  );
}

export default function L1L2Geometry({ spec }: SceneProps) {
  const [penalty, setPenalty] = useState<Penalty>("l1");
  const [t, setT] = useState(1.1);
  const [rho, setRho] = useState(0.3);

  const solution = useMemo(() => constrained(penalty, t, OLS, rho), [penalty, t, rho]);
  const f = useCallback((x: number, y: number) => rss([x, y], OLS, rho), [rho]);
  const zeros = solution.filter((v) => v === 0).length;
  const free = solution === OLS;

  return (
    <SceneShell
      spec={spec}
      onReset={() => {
        setPenalty("l1");
        setT(1.1);
        setRho(0.3);
      }}
      controls={
        <>
          <Segmented
            label="Penalty"
            value={penalty}
            onChange={setPenalty}
            options={[
              { value: "l1", label: "L1" },
              { value: "l2", label: "L2" },
              { value: "elastic", label: "Elastic net" },
            ]}
          />
          <Slider
            label="Size of allowed region"
            value={t}
            min={0.2}
            max={3}
            step={0.05}
            onChange={setT}
            format={(v) => v.toFixed(2)}
          />
          <Slider
            label="Feature correlation"
            value={rho}
            min={-0.8}
            max={0.8}
            step={0.05}
            onChange={setRho}
            format={(v) => v.toFixed(2)}
          />
        </>
      }
      readout={
        <>
          <Stat label="β₁" value={solution[0].toFixed(2)} />
          <Stat label="β₂" value={solution[1].toFixed(2)} />
          <Stat label="Extra squared error" value={rss(solution, OLS, rho).toFixed(2)} />
          <p className="text-ink m-0 font-sans" aria-live="polite">
            {free
              ? "The region contains the least-squares point: no shrinkage"
              : zeros
                ? "A coefficient is exactly zero"
                : "Both coefficients are shrunk but nonzero"}
          </p>
        </>
      }
    >
      <div className="mx-auto max-w-[26rem]">
        <Plot2D
          domain={DOMAIN}
          width={420}
          height={406}
          ticks={4}
          xLabel="β₁"
          yLabel="β₂"
          ariaLabel={`Penalty region and error contours. Solution: first coefficient ${solution[0].toFixed(2)}, second ${solution[1].toFixed(2)}`}
        >
          <Contours f={f} />
          <Region penalty={penalty} t={t} />
          {!free && <Touching level={rss(solution, OLS, rho)} rho={rho} />}
          <Marker at={OLS} square />
          <Marker at={solution} />
        </Plot2D>
      </div>
      <div className="flex flex-wrap gap-4 px-2 pt-1">
        <LegendItem color="var(--ink-primary)" label="Allowed region (square: least squares)" />
        <LegendItem color="var(--accent)" label="Error contour through the solution (circle)" />
      </div>
    </SceneShell>
  );
}
