"use client";
import { useState } from "react";
import { SceneShell, Slider, Segmented, Stat, ScrollCanvas, type SceneProps } from "../runtime/scene-shell";
import { timeSplits } from "../lib/ml-eval";

const PERIODS = 24;
const INITIAL = 10;
const CELL = 22;
const LEFT = 58;

export default function TimeseriesCv({ spec }: SceneProps) {
  const [window_, setWindow] = useState<"expanding" | "sliding">("expanding");
  const [horizon, setHorizon] = useState(2);
  const [gap, setGap] = useState(0);
  const splits = timeSplits(PERIODS, INITIAL, horizon, gap, window_ === "sliding");
  const W = LEFT + PERIODS * CELL + 8;
  const H = 30 + splits.length * (CELL + 6);

  return (
    <SceneShell
      spec={spec}
      onReset={() => {
        setWindow("expanding");
        setHorizon(2);
        setGap(0);
      }}
      controls={
        <>
          <Segmented
            label="Training window"
            value={window_}
            onChange={setWindow}
            options={[
              { value: "expanding", label: "Expanding" },
              { value: "sliding", label: "Sliding" },
            ]}
          />
          <Slider label="Forecast horizon (periods)" value={horizon} min={1} max={4} onChange={setHorizon} />
          <Slider label="Gap (periods)" value={gap} min={0} max={3} onChange={setGap} />
        </>
      }
      readout={
        <>
          <Stat label="Splits" value={splits.length} />
          <Stat label="First training length" value={splits[0]!.trainEnd - splits[0]!.trainStart} />
          <Stat
            label="Last training length"
            value={splits[splits.length - 1]!.trainEnd - splits[splits.length - 1]!.trainStart}
          />
        </>
      }
    >
      <ScrollCanvas label="Rolling time-series validation splits">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="block h-auto w-full"
          role="img"
          aria-label={`${splits.length} splits with a ${window_} window, horizon ${horizon} and gap ${gap}. Training always comes before validation.`}
        >
          <text x={LEFT} y={14} fontSize="11" fill="var(--ink-muted)">
            time runs left to right; T = train, G = gap, V = validate
          </text>
          {splits.map((s, r) => (
            <g key={r}>
              <text x={4} y={24 + r * (CELL + 6) + 15} fontSize="12" fill="var(--ink-primary)">
                Split {r + 1}
              </text>
              {Array.from({ length: PERIODS }, (_, t) => {
                const kind =
                  t >= s.trainStart && t < s.trainEnd
                    ? "T"
                    : t >= s.trainEnd && t < s.validStart
                      ? "G"
                      : t >= s.validStart && t < s.validEnd
                        ? "V"
                        : "";
                return (
                  <g key={t}>
                    <rect
                      x={LEFT + t * CELL}
                      y={24 + r * (CELL + 6)}
                      width={CELL - 3}
                      height={CELL}
                      rx={3}
                      fill={
                        kind === "T"
                          ? "var(--surface-3)"
                          : kind === "V"
                            ? "var(--accent-soft)"
                            : "transparent"
                      }
                      stroke={kind === "V" ? "var(--accent)" : "var(--line-border)"}
                      strokeWidth={kind === "V" ? 2 : 1}
                      strokeDasharray={kind === "G" ? "3 2" : undefined}
                    />
                    <text
                      x={LEFT + t * CELL + (CELL - 3) / 2}
                      y={24 + r * (CELL + 6) + 15}
                      fontSize="11"
                      textAnchor="middle"
                      fill="var(--ink-primary)"
                    >
                      {kind}
                    </text>
                  </g>
                );
              })}
            </g>
          ))}
        </svg>
      </ScrollCanvas>
    </SceneShell>
  );
}
