"use client";
import { useMemo, useState } from "react";
import { SceneShell, Slider, Toggle, Stat, type SceneProps } from "../runtime/scene-shell";
import {
  Plot2D,
  Handle,
  ImplicitLine,
  ClassLegend,
  LegendItem,
  CLASS_COLOR,
  useScales,
} from "../engines/plot2d";
import { blobs, type LPt } from "../lib/data";
import { fitLinearSvm } from "../lib/models";

const initial = () => blobs(36, 12, 0.1, { x: 0.3, y: 0.34 }, { x: 0.7, y: 0.68 });

function Hinge({ pts, f }: { pts: LPt[]; f: (p: { x: number; y: number }) => number }) {
  const { sx, sy } = useScales();
  return (
    <g aria-hidden>
      {pts.map((p, i) => {
        const loss = Math.max(0, 1 - (p.label ? 1 : -1) * f(p));
        return loss > 0 ? (
          <rect
            key={i}
            x={sx(p.x) + 7}
            y={sy(p.y) - Math.min(40, loss * 14)}
            width={4}
            height={Math.min(40, loss * 14)}
            fill="var(--ink-secondary)"
            opacity={0.7}
            rx={1}
          />
        ) : null;
      })}
    </g>
  );
}

function SupportRings({ pts }: { pts: LPt[] }) {
  const { sx, sy } = useScales();
  return (
    <g aria-hidden>
      {pts.map((p, i) => (
        <circle
          key={i}
          cx={sx(p.x)}
          cy={sy(p.y)}
          r={10}
          fill="none"
          stroke="var(--ink-primary)"
          strokeWidth={1.5}
          strokeDasharray="2 2"
        />
      ))}
    </g>
  );
}

export default function SvmMargin({ spec }: SceneProps) {
  const [pts, setPts] = useState<LPt[]>(initial);
  const [logC, setLogC] = useState(1);
  const [hinge, setHinge] = useState(false);
  const C = 10 ** logC;
  const svm = useMemo(() => fitLinearSvm(pts, C), [pts, C]);
  // f(q) = w1(x-.5) + w2(y-.5) + b  →  a x + b y + c = k
  const line = (k: number) => ({ a: svm.w1, b: svm.w2, c: svm.b - 0.5 * svm.w1 - 0.5 * svm.w2 - k });
  const violations = pts.filter((p) => (p.label ? 1 : -1) * svm.f(p) < 1).length;

  return (
    <SceneShell
      spec={spec}
      onReset={() => setPts(initial())}
      controls={
        <>
          <p className="text-ink-secondary m-0">
            Drag any point. Try pulling one into the other class, then compare small and large C.
          </p>
          <Slider
            label="C (penalty on violations)"
            value={logC}
            min={-2}
            max={3}
            step={0.25}
            onChange={setLogC}
            format={(v) => (10 ** v).toPrecision(2)}
          />
          <Toggle label="Show hinge losses" checked={hinge} onChange={setHinge} />
        </>
      }
      readout={
        <>
          <Stat label="Margin width" value={svm.marginWidth.toFixed(3)} />
          <Stat label="Support vectors" value={svm.support.length} />
          <Stat label="Points inside margin or wrong side" value={violations} />
        </>
      }
    >
      <Plot2D interactive ariaLabel="Two classes separated by a maximum-margin line with dashed margin edges">
        <ImplicitLine {...line(1)} color="var(--ink-muted)" dash="6 5" />
        <ImplicitLine {...line(-1)} color="var(--ink-muted)" dash="6 5" />
        <ImplicitLine {...line(0)} color="var(--accent)" width={2.5} />
        <SupportRings pts={svm.support} />
        {hinge && <Hinge pts={pts} f={svm.f} />}
        {pts.map((p, i) => (
          <Handle
            key={i}
            x={p.x}
            y={p.y}
            r={5}
            color={CLASS_COLOR[p.label]}
            label={`${p.label ? "Class B" : "Class A"} point ${i + 1}`}
            onMove={(q) => setPts((ps) => ps.map((pp, j) => (j === i ? { ...q, label: pp.label } : pp)))}
          />
        ))}
      </Plot2D>
      <div className="flex flex-wrap gap-4 px-2 pt-1">
        <ClassLegend />
        <LegendItem color="var(--accent)" label="Boundary f(x) = 0" />
        <LegendItem color="var(--ink-muted)" label="Margin f(x) = ±1" dash />
        <span className="text-ink-secondary text-xs">Dashed rings: support vectors</span>
      </div>
    </SceneShell>
  );
}
