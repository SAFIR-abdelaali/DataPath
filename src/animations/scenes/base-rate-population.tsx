"use client";
import { useState } from "react";
import { SceneShell, Slider, Toggle, Stat, type SceneProps } from "../runtime/scene-shell";
import { CellGrid, KindLegend, cellsFrom, type CellKind } from "../engines/grid";
import { screening } from "../lib/stats";

const KINDS: CellKind[] = [
  { label: "Affected, positive", shape: "diamond", color: "var(--series-2)" },
  { label: "Affected, negative", shape: "triangle", color: "var(--series-4)" },
  { label: "Not affected, positive", shape: "square", color: "var(--series-1)" },
  { label: "Not affected, negative", shape: "dot", color: "var(--ink-muted)" },
];
const DEFAULTS = { base: 2, sens: 95, spec: 90 };

export default function BaseRatePopulation({ spec }: SceneProps) {
  const [base, setBase] = useState(DEFAULTS.base);
  const [sens, setSens] = useState(DEFAULTS.sens);
  const [specificity, setSpecificity] = useState(DEFAULTS.spec);
  const [onlyPositive, setOnlyPositive] = useState(false);
  const [twice, setTwice] = useState(false);
  const s = screening(base / 100, sens / 100, specificity / 100, 1000, twice ? 2 : 1);
  const counts = [s.truePos, s.falseNeg, s.falsePos, s.trueNeg];
  const flagged = s.truePos + s.falsePos;
  const percent = (v: number) => `${v}%`;

  return (
    <SceneShell
      spec={spec}
      onReset={() => {
        setBase(DEFAULTS.base);
        setSens(DEFAULTS.sens);
        setSpecificity(DEFAULTS.spec);
        setOnlyPositive(false);
        setTwice(false);
      }}
      controls={
        <>
          <Slider
            label="Base rate"
            value={base}
            min={0.5}
            max={50}
            step={0.5}
            onChange={setBase}
            format={percent}
          />
          <Slider label="Sensitivity" value={sens} min={50} max={100} onChange={setSens} format={percent} />
          <Slider
            label="Specificity"
            value={specificity}
            min={50}
            max={100}
            onChange={setSpecificity}
            format={percent}
          />
          <Toggle label="Show only positive results" checked={onlyPositive} onChange={setOnlyPositive} />
          <Toggle label="Require a second positive" checked={twice} onChange={setTwice} />
          {twice && (
            <p className="text-ink-muted m-0 text-xs">
              Assumes the two tests err independently, given true status.
            </p>
          )}
        </>
      }
      readout={
        <>
          <Stat label={twice ? "Positive twice" : "Positive"} value={flagged} />
          <Stat label="of whom affected" value={s.truePos} />
          <Stat label="Predictive value" value={`${(100 * s.ppv).toFixed(1)}%`} />
          <p className="text-ink-muted m-0 font-sans text-[11px]" role="status">
            Counts are rounded to whole people; the percentage is exact.
          </p>
        </>
      }
    >
      <CellGrid
        cells={cellsFrom(counts)}
        kinds={KINDS}
        cols={40}
        cell={14}
        dim={onlyPositive ? new Set([1, 3]) : undefined}
        ariaLabel={`One thousand people: ${s.truePos} affected and positive, ${s.falseNeg} affected and negative, ${s.falsePos} unaffected and positive, ${s.trueNeg} unaffected and negative.`}
      />
      <KindLegend kinds={KINDS} counts={counts} />
    </SceneShell>
  );
}
