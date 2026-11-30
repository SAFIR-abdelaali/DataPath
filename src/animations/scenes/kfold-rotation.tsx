"use client";
import { useState } from "react";
import {
  SceneShell,
  Slider,
  Segmented,
  ActionButton,
  Stat,
  ScrollCanvas,
  type SceneProps,
} from "../runtime/scene-shell";
import { CV_ROWS, assignFolds, foldSummary, type Scheme } from "../lib/ml-eval";

const CELL = 22;
const LEFT = 58;

export default function KfoldRotation({ spec }: SceneProps) {
  const [scheme, setScheme] = useState<Scheme>("plain");
  const [k, setK] = useState(4);
  const [step, setStep] = useState(0);
  const folds = assignFolds(CV_ROWS, k, scheme);
  const current = step % k;
  const here = foldSummary(CV_ROWS, folds, current);
  const all = Array.from({ length: k }, (_, f) => foldSummary(CV_ROWS, folds, f));
  const overall = CV_ROWS.filter((r) => r.positive).length / CV_ROWS.length;
  const W = LEFT + CV_ROWS.length * CELL + 8;
  const H = 26 + k * (CELL + 8);

  return (
    <SceneShell
      spec={spec}
      onReset={() => {
        setScheme("plain");
        setK(4);
        setStep(0);
      }}
      controls={
        <>
          <Segmented
            label="Scheme"
            value={scheme}
            onChange={setScheme}
            options={[
              { value: "plain", label: "In stored order" },
              { value: "stratified", label: "Stratified" },
              { value: "grouped", label: "Grouped" },
            ]}
          />
          <Slider label="Number of folds" value={k} min={2} max={6} onChange={setK} />
          <ActionButton primary onClick={() => setStep((s) => (s + 1) % k)}>
            Next fold
          </ActionButton>
        </>
      }
      readout={
        <>
          <Stat label="Fold shown" value={`${current + 1} of ${k}`} />
          <Stat label="Validation positives" value={`${here.positives} of ${here.size}`} />
          <Stat label="Overall positive share" value={`${Math.round(overall * 100)}%`} />
          <Stat label="Groups on both sides" value={here.leakedGroups} />
        </>
      }
    >
      <ScrollCanvas label="Folds of a cross-validation">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="block h-auto w-full"
          role="img"
          aria-label={`Fold ${current + 1} of ${k}: ${here.positives} positives among ${here.size} validation rows, ${here.leakedGroups} groups split across training and validation`}
        >
          <text x={LEFT} y={14} fontSize="11" fill="var(--ink-muted)">
            24 rows; letters are groups; + marks a positive; filled and outlined = validation
          </text>
          {Array.from({ length: k }, (_, f) => (
            <g key={f} opacity={f === current ? 1 : 0.5}>
              <text
                x={4}
                y={26 + f * (CELL + 8) + 15}
                fontSize="12"
                fill="var(--ink-primary)"
                fontWeight={f === current ? 600 : 400}
              >
                Fold {f + 1}
              </text>
              {CV_ROWS.map((r, i) => {
                const valid = folds[i] === f;
                return (
                  <g key={i}>
                    <rect
                      x={LEFT + i * CELL}
                      y={26 + f * (CELL + 8)}
                      width={CELL - 3}
                      height={CELL}
                      rx={3}
                      fill={valid ? "var(--accent-soft)" : "var(--surface-2)"}
                      stroke={valid ? "var(--accent)" : "var(--line-border)"}
                      strokeWidth={valid ? 2 : 1}
                    />
                    <text
                      x={LEFT + i * CELL + (CELL - 3) / 2}
                      y={26 + f * (CELL + 8) + 15}
                      fontSize="11"
                      textAnchor="middle"
                      fill="var(--ink-primary)"
                      fontWeight={r.positive ? 700 : 400}
                    >
                      {r.group}
                      {r.positive ? "+" : ""}
                    </text>
                  </g>
                );
              })}
            </g>
          ))}
        </svg>
      </ScrollCanvas>
      <table className="text-ink-secondary m-2 text-xs" style={{ width: "calc(100% - 1rem)" }}>
        <caption className="sr-only">Summary of every fold</caption>
        <thead>
          <tr>
            <th scope="col" className="text-left">
              Fold
            </th>
            <th scope="col" className="text-right">
              Rows
            </th>
            <th scope="col" className="text-right">
              Positives
            </th>
            <th scope="col" className="text-right">
              Groups leaked
            </th>
          </tr>
        </thead>
        <tbody>
          {all.map((s, f) => (
            <tr key={f}>
              <th scope="row" className="text-left font-normal">
                {f + 1}
              </th>
              <td className="text-right">{s.size}</td>
              <td className="text-right">{s.positives}</td>
              <td className="text-right">{s.leakedGroups}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </SceneShell>
  );
}
