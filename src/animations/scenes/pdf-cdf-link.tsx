"use client";
import { useState } from "react";
import { SceneShell, Slider, Segmented, Stat, type SceneProps } from "../runtime/scene-shell";
import { Plot2D, FnLine, LegendItem, Points } from "../engines/plot2d";
import { AreaUnder, Bars, Segment, VLine, massBars } from "../engines/distribution";
import { normalCdf, normalPdf } from "../lib/ml-eval";

type Id = "normal" | "exponential" | "uniform" | "die";
const INFO: Record<
  Id,
  {
    label: string;
    domain: [number, number];
    ticks: number;
    step: number;
    a: number;
    b: number;
    top: number;
    pdf: (x: number) => number;
    cdf: (x: number) => number;
  }
> = {
  normal: {
    label: "Normal",
    domain: [-4, 4],
    ticks: 4,
    step: 0.1,
    a: -1,
    b: 1,
    top: 0.5,
    pdf: normalPdf,
    cdf: normalCdf,
  },
  exponential: {
    label: "Exponential",
    domain: [0, 10],
    ticks: 5,
    step: 0.25,
    a: 1,
    b: 3,
    top: 0.5,
    pdf: (x) => (x >= 0 ? 0.5 * Math.exp(-0.5 * x) : 0),
    cdf: (x) => (x > 0 ? 1 - Math.exp(-0.5 * x) : 0),
  },
  uniform: {
    label: "Uniform",
    domain: [0, 8],
    ticks: 4,
    step: 0.25,
    a: 3,
    b: 5,
    top: 0.5,
    pdf: (x) => (x >= 2 && x <= 6 ? 0.25 : 0),
    cdf: (x) => Math.min(1, Math.max(0, (x - 2) / 4)),
  },
  die: {
    label: "Die",
    domain: [0, 7],
    ticks: 7,
    step: 0.5,
    a: 2,
    b: 4,
    top: 0.25,
    pdf: (k) => (k >= 1 && k <= 6 ? 1 / 6 : 0),
    cdf: (x) => Math.min(6, Math.max(0, Math.floor(x + 1e-9))) / 6,
  },
};

export default function PdfCdfLink({ spec }: SceneProps) {
  const [id, setId] = useState<Id>("exponential");
  const [ends, setEnds] = useState<[number, number]>([1, 3]);
  const d = INFO[id];
  const a = Math.min(ends[0], ends[1]);
  const b = Math.max(ends[0], ends[1]);
  const fa = d.cdf(a);
  const fb = d.cdf(b);
  const die = id === "die";
  const label = die ? "PMF" : "density";

  return (
    <SceneShell
      spec={spec}
      onReset={() => {
        setId("exponential");
        setEnds([1, 3]);
      }}
      controls={
        <>
          <Segmented
            label="Distribution"
            value={id}
            onChange={(v) => {
              setId(v);
              setEnds([INFO[v].a, INFO[v].b]);
            }}
            options={(Object.keys(INFO) as Id[]).map((k) => ({ value: k, label: INFO[k].label }))}
          />
          <Slider
            label="Lower end a"
            value={ends[0]}
            min={d.domain[0]}
            max={d.domain[1]}
            step={d.step}
            onChange={(v) => setEnds(([, hi]) => [v, Math.max(v, hi)])}
            format={(v) => v.toFixed(2)}
          />
          <Slider
            label="Upper end b"
            value={ends[1]}
            min={d.domain[0]}
            max={d.domain[1]}
            step={d.step}
            onChange={(v) => setEnds(([lo]) => [Math.min(lo, v), v])}
            format={(v) => v.toFixed(2)}
          />
          {id === "exponential" && <p className="text-ink-muted m-0 text-xs">Rate 0.5 (mean 2).</p>}
        </>
      }
      readout={
        <>
          <Stat label="F(a) = P(X ≤ a)" value={fa.toFixed(3)} />
          <Stat label="F(b) = P(X ≤ b)" value={fb.toFixed(3)} />
          <Stat label="P(a < X ≤ b)" value={(fb - fa).toFixed(3)} />
        </>
      }
    >
      <Plot2D
        domain={{ x: d.domain, y: [0, d.top] }}
        height={210}
        ticks={d.ticks === 7 ? 7 : d.ticks}
        yLabel={label}
        ariaLabel={`${d.label} ${label} with the interval from ${a.toFixed(2)} to ${b.toFixed(2)} highlighted.`}
      >
        {die ? (
          <Bars bars={massBars(d.pdf, 1, 6, (k) => k > a && k <= b)} />
        ) : (
          <>
            <AreaUnder f={d.pdf} from={d.domain[0]} to={a} color="var(--ink-muted)" />
            <AreaUnder f={d.pdf} from={a} to={b} color="var(--series-2)" opacity={0.55} />
            <FnLine f={d.pdf} color="var(--series-1)" width={2.5} samples={320} />
          </>
        )}
        <VLine x={a} label="a" dash="4 3" width={1.5} />
        <VLine x={b} label="b" width={1.5} row={1} />
      </Plot2D>
      <Plot2D
        domain={{ x: d.domain, y: [0, 1] }}
        height={220}
        ticks={d.ticks}
        xLabel="x"
        yLabel="CDF"
        ariaLabel={`Cumulative distribution with heights ${fa.toFixed(3)} at a and ${fb.toFixed(3)} at b.`}
      >
        {die ? (
          Array.from({ length: 7 }, (_, k) => (
            <Segment
              key={k}
              from={[k, d.cdf(k)]}
              to={[k + 1, d.cdf(k)]}
              color="var(--series-1)"
              width={2.5}
            />
          ))
        ) : (
          <FnLine f={d.cdf} color="var(--series-1)" width={2.5} samples={320} />
        )}
        <Segment from={[d.domain[0], fa]} to={[a, fa]} color="var(--ink-muted)" dash="3 3" width={1.5} />
        <Segment from={[d.domain[0], fb]} to={[b, fb]} color="var(--ink-muted)" dash="3 3" width={1.5} />
        <Segment
          from={[d.domain[0] + 0.06, fa]}
          to={[d.domain[0] + 0.06, fb]}
          color="var(--series-2)"
          width={6}
        />
        <Points points={[{ x: a, y: fa }]} color="var(--ink-muted)" />
        <Points points={[{ x: b, y: fb }]} color="var(--ink-primary)" />
      </Plot2D>
      <div className="flex flex-wrap gap-4 px-2 pt-1">
        <LegendItem color="var(--series-2)" label="Probability between a and b" />
        <LegendItem color="var(--series-1)" label="Distribution" />
        {die && <span className="text-ink-secondary text-xs">The CDF jumps by 1/6 at each face.</span>}
      </div>
    </SceneShell>
  );
}
