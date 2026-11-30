"use client";
import { useMemo, useState } from "react";
import { SceneShell, Slider, Segmented, ActionButton, Stat, type SceneProps } from "../runtime/scene-shell";
import { CellGrid, KindLegend, type CellKind } from "../engines/grid";
import { manyTests, rejections, type Adjust } from "../lib/inference";

const KINDS: CellKind[] = [
  { label: "True discovery", shape: "square", color: "var(--series-3)" },
  { label: "False discovery", shape: "triangle", color: "var(--series-2)" },
  { label: "Missed real effect", shape: "ring", color: "var(--series-1)" },
  { label: "Correctly ignored", shape: "dot", color: "var(--ink-muted)" },
];

export default function FdrVsFwer({ spec }: SceneProps) {
  const [method, setMethod] = useState<Adjust>("none");
  const [real, setReal] = useState(40);
  const [effect, setEffect] = useState(3);
  const [seed, setSeed] = useState(5);
  const tests = useMemo(() => manyTests(200, real, effect, seed), [real, effect, seed]);
  const rejected = rejections(
    tests.map((t) => t.p),
    method,
  );
  const cells = tests.map((t, i) => (rejected[i] ? (t.isReal ? 0 : 1) : t.isReal ? 2 : 3));
  const counts = [0, 1, 2, 3].map((k) => cells.filter((c) => c === k).length);
  const found = counts[0]! + counts[1]!;
  return (
    <SceneShell
      spec={spec}
      onReset={() => {
        setMethod("none");
        setReal(40);
        setEffect(3);
        setSeed(5);
      }}
      controls={
        <>
          <Segmented
            label="Method"
            value={method}
            onChange={setMethod}
            options={[
              { value: "none", label: "None" },
              { value: "bonferroni", label: "Bonferroni" },
              { value: "holm", label: "Holm" },
              { value: "bh", label: "BH" },
            ]}
          />
          <Slider
            label="Real effects among 200 tests"
            value={real}
            min={0}
            max={100}
            step={5}
            onChange={setReal}
          />
          <Slider
            label="Strength of real effects"
            value={effect}
            min={1}
            max={5}
            step={0.5}
            onChange={setEffect}
            format={(v) => v.toFixed(1)}
          />
          <ActionButton onClick={() => setSeed((s) => s + 1)}>New experiment</ActionButton>
        </>
      }
      readout={
        <>
          <Stat label="Discoveries" value={found} />
          <Stat label="False discoveries" value={counts[1]!} />
          <Stat
            label="Share false"
            value={found ? `${((100 * counts[1]!) / found).toFixed(0)}%` : "none found"}
          />
          <Stat label="Real effects found" value={`${counts[0]} of ${real}`} />
        </>
      }
    >
      <CellGrid
        cells={cells}
        kinds={KINDS}
        cols={20}
        cell={18}
        ariaLabel={`200 tests: ${counts[0]} true and ${counts[1]} false discoveries, ${counts[2]} real effects missed`}
      />
      <KindLegend kinds={KINDS} counts={counts} />
    </SceneShell>
  );
}
