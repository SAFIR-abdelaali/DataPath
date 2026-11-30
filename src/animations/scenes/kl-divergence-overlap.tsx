"use client";
import { useState } from "react";
import { SceneShell, Slider, Segmented, Stat, type SceneProps } from "../runtime/scene-shell";
import { Plot2D, LegendItem } from "../engines/plot2d";
import { Bars, niceMax } from "../engines/distribution";
import { binnedBell, crossEntropyBits, entropyBits, klBits, normalize } from "../lib/math";

const BINS = 9;
const TICKS = Array.from({ length: BINS }, (_, i) => i);
type Truth = "one" | "two";
type Direction = "forward" | "reverse";
const TRUTHS: Record<Truth, number[]> = {
  one: binnedBell(BINS, 3, 1.1),
  two: normalize(binnedBell(BINS, 1.5, 0.7).map((x, i) => x + binnedBell(BINS, 6.5, 0.7)[i]!)),
};

export default function KlDivergenceOverlap({ spec }: SceneProps) {
  const [truth, setTruth] = useState<Truth>("two");
  const [center, setCenter] = useState(4);
  const [width, setWidth] = useState(1.5);
  const [direction, setDirection] = useState<Direction>("forward");
  const p = TRUTHS[truth];
  const q = binnedBell(BINS, center, width);
  const forward = klBits(p, q);
  const reverse = klBits(q, p);
  const [a, b] = direction === "forward" ? [p, q] : [q, p];
  const parts = a.map((x, i) => (x > 0 ? x * Math.log2(x / b[i]!) : 0));
  const top = niceMax(Math.max(...p, ...q), 4);
  const reach = niceMax(Math.max(0.05, ...parts.map(Math.abs)), 2);

  return (
    <SceneShell
      spec={spec}
      onReset={() => {
        setTruth("two");
        setCenter(4);
        setWidth(1.5);
        setDirection("forward");
      }}
      controls={
        <>
          <Segmented
            label="True distribution p"
            value={truth}
            onChange={setTruth}
            options={[
              { value: "one", label: "One peak" },
              { value: "two", label: "Two peaks" },
            ]}
          />
          <Slider
            label="Centre of model q"
            value={center}
            min={0}
            max={8}
            step={0.25}
            onChange={setCenter}
            format={(v) => v.toFixed(2)}
          />
          <Slider
            label="Width of model q"
            value={width}
            min={0.4}
            max={4}
            step={0.1}
            onChange={setWidth}
            format={(v) => v.toFixed(1)}
          />
          <Segmented
            label="Contributions shown"
            value={direction}
            onChange={setDirection}
            options={[
              { value: "forward", label: "KL(p‖q)" },
              { value: "reverse", label: "KL(q‖p)" },
            ]}
          />
        </>
      }
      readout={
        <>
          <Stat label="KL(p‖q)" value={`${forward.toFixed(3)} bits`} />
          <Stat label="KL(q‖p)" value={`${reverse.toFixed(3)} bits`} />
          <Stat label="Entropy of p" value={`${entropyBits(p).toFixed(3)} bits`} />
          <Stat label="Cross-entropy" value={`${crossEntropyBits(p, q).toFixed(3)} bits`} />
        </>
      }
    >
      <Plot2D
        domain={{ x: [-0.6, BINS - 0.4], y: [0, top] }}
        xTicks={TICKS}
        height={230}
        ticks={4}
        yLabel="probability"
        ariaLabel="True probabilities p and model probabilities q across nine outcome bins."
      >
        <Bars bars={p.map((y, i) => ({ x0: i - 0.42, x1: i, y }))} opacity={0.95} />
        <Bars
          bars={q.map((y, i) => ({ x0: i, x1: i + 0.42, y, marked: true }))}
          markedColor="var(--series-2)"
        />
      </Plot2D>
      <Plot2D
        domain={{ x: [-0.6, BINS - 0.4], y: [-reach, reach] }}
        xTicks={TICKS}
        height={200}
        ticks={4}
        xLabel="outcome bin"
        yLabel="contribution (bits)"
        ariaLabel={`Contribution of each bin to ${direction === "forward" ? "the divergence of p from q" : "the divergence of q from p"}.`}
      >
        <Bars
          bars={parts.map((y, i) => ({ x0: i - 0.3, x1: i + 0.3, y }))}
          color="var(--series-3)"
          opacity={1}
        />
      </Plot2D>
      <div className="flex flex-wrap gap-4 px-2 pt-1">
        <LegendItem color="var(--series-1)" label="p: left bar of each pair" />
        <LegendItem color="var(--series-2)" label="q: right, outlined bar" />
        <LegendItem
          color="var(--series-3)"
          label={`Contribution to ${direction === "forward" ? "KL(p‖q)" : "KL(q‖p)"}`}
        />
      </div>
    </SceneShell>
  );
}
