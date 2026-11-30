"use client";
import { useMemo, useState } from "react";
import { SceneShell, Slider, Toggle, ActionButton, Stat, type SceneProps } from "../runtime/scene-shell";
import { Plot2D } from "../engines/plot2d";
import { Bars, Segment } from "../engines/distribution";
import { manyTests } from "../lib/inference";

export default function JellyBeanTests({ spec }: SceneProps) {
  const [m, setM] = useState(20);
  const [bonferroni, setBonferroni] = useState(false);
  const [seed, setSeed] = useState(3);
  const tests = useMemo(() => manyTests(m, 0, 0, seed), [m, seed]);
  const threshold = bonferroni ? 0.05 / m : 0.05;
  const hits = tests.filter((t) => t.p <= threshold).length;
  // share of 400 repeated families with at least one flagged test
  const share = useMemo(() => {
    let any = 0;
    for (let s = 0; s < 400; s++) if (manyTests(m, 0, 0, 1000 + s).some((t) => t.p <= threshold)) any++;
    return any / 400;
  }, [m, threshold]);
  // bars show evidence, −log10 p, so a significant test stands tall
  const height = (p: number) => Math.min(4, -Math.log10(Math.max(p, 1e-9)));
  return (
    <SceneShell
      spec={spec}
      onReset={() => {
        setM(20);
        setBonferroni(false);
        setSeed(3);
      }}
      controls={
        <>
          <Slider label="Number of tests" value={m} min={1} max={100} onChange={setM} />
          <ActionButton primary onClick={() => setSeed((s) => s + 1)}>
            Run all tests again
          </ActionButton>
          <Toggle label="Apply Bonferroni" checked={bonferroni} onChange={setBonferroni} />
        </>
      }
      readout={
        <>
          <Stat label="Flagged this run" value={hits} />
          <Stat label="Runs with any flag (400)" value={`${(share * 100).toFixed(0)}%`} />
          <Stat label="Theory, no correction" value={`${((1 - 0.95 ** m) * 100).toFixed(0)}%`} />
          <Stat label="Threshold p" value={threshold.toPrecision(2)} />
        </>
      }
    >
      <Plot2D
        domain={{ x: [0, m], y: [0, 4] }}
        height={300}
        ticks={4}
        xLabel="test number"
        yLabel="evidence (−log10 p)"
        ariaLabel={`${m} tests where nothing is going on; ${hits} pass the threshold`}
      >
        <Bars
          bars={tests.map((t, i) => ({ x0: i + 0.1, x1: i + 0.9, y: height(t.p), marked: t.p <= threshold }))}
        />
        <Segment from={[0, height(threshold)]} to={[m, height(threshold)]} dash="6 4" />
      </Plot2D>
      <p className="text-ink-secondary m-0 px-2 pt-1 text-xs">
        Every test is a true null. Outlined bars cross the dashed threshold.
      </p>
    </SceneShell>
  );
}
