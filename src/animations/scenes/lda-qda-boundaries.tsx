"use client";
import { useCallback, useMemo, useState } from "react";
import { SceneShell, Slider, Segmented, ActionButton, Stat, type SceneProps } from "../runtime/scene-shell";
import { Plot2D, LabeledPoints, Regions, ClassLegend, CLASS_COLOR, useScales } from "../engines/plot2d";
import { ellipse, estimate, gaussian2d, pooled, posterior, type GaussClass } from "../lib/ml-linear";

function Ellipse({ c, color }: { c: GaussClass; color: string }) {
  const { sx, sy } = useScales();
  const e = ellipse(c.cov);
  const pts = Array.from({ length: 73 }, (_, i) => {
    const t = (2 * Math.PI * i) / 72;
    const u = e.major * Math.cos(t);
    const v = e.minor * Math.sin(t);
    const x = c.mean[0] + u * Math.cos(e.angle) - v * Math.sin(e.angle);
    const y = c.mean[1] + u * Math.sin(e.angle) + v * Math.cos(e.angle);
    return `${sx(x)},${sy(y)}`;
  });
  return <polyline aria-hidden points={pts.join(" ")} fill="none" stroke={color} strokeWidth={2} />;
}

export default function LdaQdaBoundaries({ spec }: SceneProps) {
  const [method, setMethod] = useState<"lda" | "qda">("lda");
  const [spread, setSpread] = useState(0.18);
  const [tilt, setTilt] = useState(60);
  const [n, setN] = useState(60);
  const [seed, setSeed] = useState(8);

  const points = useMemo(() => {
    const a = gaussian2d(n, [0.38, 0.42], 0.08, 0.06, 0, seed);
    const b = gaussian2d(n, [0.62, 0.58], spread, 0.05, (tilt * Math.PI) / 180, seed + 1);
    return [...a.map((p) => ({ ...p, label: 0 as const })), ...b.map((p) => ({ ...p, label: 1 as const }))];
  }, [n, spread, tilt, seed]);

  const classes = useMemo<[GaussClass, GaussClass]>(() => {
    const a = estimate(
      points.filter((p) => p.label === 0),
      0.5,
    );
    const b = estimate(
      points.filter((p) => p.label === 1),
      0.5,
    );
    return method === "lda" ? pooled(a, b) : [a, b];
  }, [points, method]);

  const proba = useCallback(
    (q: { x: number; y: number }) => posterior(classes[0], classes[1], q.x, q.y),
    [classes],
  );
  const accuracy = points.filter((p) => (proba(p) >= 0.5 ? 1 : 0) === p.label).length / points.length;

  return (
    <SceneShell
      spec={spec}
      onReset={() => {
        setMethod("lda");
        setSpread(0.18);
        setTilt(60);
        setN(60);
        setSeed(8);
      }}
      controls={
        <>
          <Segmented
            label="Method"
            value={method}
            onChange={setMethod}
            options={[
              { value: "lda", label: "LDA (shared)" },
              { value: "qda", label: "QDA (separate)" },
            ]}
          />
          <Slider
            label="Spread of class B"
            value={spread}
            min={0.05}
            max={0.24}
            step={0.01}
            onChange={setSpread}
            format={(v) => v.toFixed(2)}
          />
          <Slider
            label="Tilt of class B (degrees)"
            value={tilt}
            min={0}
            max={175}
            step={5}
            onChange={setTilt}
          />
          <Slider label="Points per class" value={n} min={8} max={150} step={2} onChange={setN} />
          <ActionButton onClick={() => setSeed((s) => s + 11)}>New sample</ActionButton>
        </>
      }
      readout={
        <>
          <Stat label="Training accuracy" value={`${(accuracy * 100).toFixed(0)}%`} />
          <Stat label="Covariance values estimated" value={method === "lda" ? 3 : 6} />
        </>
      }
    >
      <Plot2D
        ariaLabel={`Two classes with ${method === "lda" ? "a straight LDA" : "a curved QDA"} decision boundary and covariance ellipses`}
      >
        <Regions proba={proba} res={46} strength={0.34} />
        <LabeledPoints points={points} r={3.5} />
        <Ellipse c={classes[0]} color={CLASS_COLOR[0]} />
        <Ellipse c={classes[1]} color={CLASS_COLOR[1]} />
      </Plot2D>
      <ClassLegend />
    </SceneShell>
  );
}
