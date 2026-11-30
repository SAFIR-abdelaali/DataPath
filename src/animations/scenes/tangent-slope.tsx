"use client";
import { useState } from "react";
import { SceneShell, Slider, Segmented, Toggle, Stat, type SceneProps } from "../runtime/scene-shell";
import { Plot2D, FnLine, Points, LegendItem } from "../engines/plot2d";
import { Segment } from "../engines/distribution";
import { CURVES, secantSlope, type CurveId } from "../lib/math";

const WINDOW: Record<CurveId, [number, number]> = {
  square: [-5, 20],
  sine: [-5, 5],
  cubic: [-5, 5],
  abs: [-1, 4],
};

export default function TangentSlope({ spec }: SceneProps) {
  const [curve, setCurve] = useState<CurveId>("square");
  const [x, setX] = useState(1.5);
  const [h, setH] = useState(1.5);
  const [tangent, setTangent] = useState(true);
  const { f, slope } = CURVES[curve];
  const secant = secantSlope(f, x, h);
  const exact = slope(x);
  const through = (m: number) => (t: number) => f(x) + m * (t - x);

  return (
    <SceneShell
      spec={spec}
      onReset={() => {
        setCurve("square");
        setX(1.5);
        setH(1.5);
        setTangent(true);
      }}
      controls={
        <>
          <Segmented
            label="Function"
            value={curve}
            onChange={setCurve}
            options={[
              { value: "square", label: "x²" },
              { value: "sine", label: "3 sin x" },
              { value: "cubic", label: "x³/3 − x" },
              { value: "abs", label: "|x|" },
            ]}
          />
          <Slider
            label="Point x"
            value={x}
            min={-3}
            max={3}
            step={0.25}
            onChange={setX}
            format={(v) => v.toFixed(2)}
          />
          <Slider
            label="Step h"
            value={h}
            min={0.01}
            max={2.01}
            step={0.05}
            onChange={setH}
            format={(v) => v.toFixed(2)}
          />
          <Toggle label="Show the tangent line" checked={tangent} onChange={setTangent} />
        </>
      }
      readout={
        <>
          <Stat label="Secant slope" value={secant.toFixed(3)} />
          <Stat label="Derivative at x" value={exact === null ? "no single slope" : exact.toFixed(3)} />
          <Stat label="Gap" value={exact === null ? "none" : Math.abs(secant - exact).toFixed(3)} />
          <p className="text-ink-muted m-0 font-sans text-[11px]" role="status">
            {exact === null
              ? "At the corner, steps from the right give +1 and from the left −1"
              : "Shrink h and the secant slope closes on the derivative"}
          </p>
        </>
      }
    >
      <Plot2D
        domain={{ x: [-4, 4], y: WINDOW[curve] }}
        height={380}
        ticks={5}
        xTicks={[-4, -2, 0, 2, 4]}
        xLabel="x"
        yLabel="f(x)"
        ariaLabel={`Curve with a secant line through x = ${x.toFixed(2)} and x + h = ${(x + h).toFixed(2)}, slope ${secant.toFixed(2)}`}
      >
        <FnLine f={f} color="var(--series-1)" width={2.5} samples={240} />
        <FnLine f={through(secant)} color="var(--series-2)" dash="7 4" />
        {tangent && exact !== null && <FnLine f={through(exact)} color="var(--ink-primary)" />}
        <Segment from={[x, f(x)]} to={[x + h, f(x)]} color="var(--ink-muted)" width={1.5} dash="2 3" />
        <Segment
          from={[x + h, f(x)]}
          to={[x + h, f(x + h)]}
          color="var(--ink-muted)"
          width={1.5}
          dash="2 3"
        />
        <Points points={[{ x, y: f(x) }]} color="var(--ink-primary)" r={5.5} />
        <Points points={[{ x: x + h, y: f(x + h) }]} color="var(--series-2)" />
      </Plot2D>
      <div className="flex flex-wrap gap-4 px-2 pt-1">
        <LegendItem color="var(--series-1)" label="Function" />
        <LegendItem color="var(--series-2)" label="Secant line" dash />
        <LegendItem color="var(--ink-primary)" label="Tangent line" />
      </div>
    </SceneShell>
  );
}
