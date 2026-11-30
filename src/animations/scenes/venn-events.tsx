"use client";
import { useState } from "react";
import { SceneShell, Slider, Segmented, Stat, type SceneProps } from "../runtime/scene-shell";
import { CellGrid, KindLegend, cellsFrom, type CellKind } from "../engines/grid";
import { vennCells } from "../lib/math";

const KINDS: CellKind[] = [
  { label: "Both A and B", shape: "diamond", color: "var(--series-7)" },
  { label: "A only", shape: "square", color: "var(--series-1)" },
  { label: "B only", shape: "triangle", color: "var(--series-2)" },
  { label: "Neither", shape: "dot", color: "var(--ink-muted)" },
];
type Preset = "independent" | "exclusive" | "nested";
const PRESETS: Record<Preset, [number, number, number]> = {
  independent: [40, 30, 12],
  exclusive: [40, 30, 0],
  nested: [50, 20, 20],
};

export default function VennEvents({ spec }: SceneProps) {
  const [a, setA] = useState(40);
  const [b, setB] = useState(30);
  const [both, setBoth] = useState(12);
  const v = vennCells(a, b, both);
  const counts = [v.both, v.onlyA, v.onlyB, v.neither];
  const preset = (Object.keys(PRESETS) as Preset[]).find((k) =>
    PRESETS[k].every((x, i) => x === [a, b, v.both][i]),
  );
  const pct = (x: number) => (x / 100).toFixed(2);

  return (
    <SceneShell
      spec={spec}
      onReset={() => {
        setA(40);
        setB(30);
        setBoth(12);
      }}
      controls={
        <>
          <Segmented<Preset | "custom">
            label="Preset"
            value={preset ?? "custom"}
            onChange={(k) => {
              if (k === "custom") return;
              const [x, y, z] = PRESETS[k];
              setA(x);
              setB(y);
              setBoth(z);
            }}
            options={[
              { value: "independent", label: "Independent" },
              { value: "exclusive", label: "Exclusive" },
              { value: "nested", label: "B inside A" },
            ]}
          />
          <Slider label="P(A)" value={a} min={0} max={100} onChange={setA} format={pct} />
          <Slider label="P(B)" value={b} min={0} max={100} onChange={setB} format={pct} />
          <Slider label="P(both)" value={v.both} min={0} max={100} onChange={setBoth} format={pct} />
          <p className="text-ink-muted m-0 text-xs">
            The overlap is held within what the two probabilities allow.
          </p>
        </>
      }
      readout={
        <>
          <Stat label="P(A or B)" value={pct(v.union)} />
          <Stat label="P(A) + P(B) − both" value={`${pct(a)} + ${pct(b)} − ${pct(v.both)}`} />
          <Stat label="P(A given B)" value={v.aGivenB === null ? "B never occurs" : v.aGivenB.toFixed(2)} />
          <Stat label="P(A) × P(B)" value={((a * b) / 10000).toFixed(3)} />
          <p className="text-ink-muted m-0 font-sans text-[11px]" role="status">
            {v.independent ? "Independent: the overlap equals the product" : "Not independent"}
            {v.both === 0 && a > 0 && b > 0 ? "; mutually exclusive" : ""}
          </p>
        </>
      }
    >
      <div className="py-2">
        <CellGrid
          cells={cellsFrom(counts)}
          kinds={KINDS}
          cols={10}
          cell={34}
          ariaLabel={`One hundred cells: ${v.both} in both events, ${v.onlyA} only in A, ${v.onlyB} only in B and ${v.neither} in neither.`}
        />
      </div>
      <KindLegend kinds={KINDS} counts={counts} />
    </SceneShell>
  );
}
