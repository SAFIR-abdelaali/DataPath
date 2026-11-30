"use client";
import { useState } from "react";
import { SceneShell, Slider, Segmented, Stat, type SceneProps } from "../runtime/scene-shell";
import { entropyBits, normalize, surprise } from "../lib/math";

type Count = "2" | "4";
type Preset = "even" | "skewed" | "certain";
const PRESETS: Record<Count, Record<Preset, number[]>> = {
  "2": { even: [50, 50], skewed: [90, 10], certain: [100, 0] },
  "4": { even: [25, 25, 25, 25], skewed: [50, 25, 12.5, 12.5], certain: [100, 0, 0, 0] },
};
const NAMES = ["A", "B", "C", "D"];
/** Surprise bars are drawn on a fixed scale of 0 to 8 bits; rarer outcomes fill the whole bar. */
const MAX_BITS = 8;

function Bar({ share, color, label }: { share: number; color: string; label: string }) {
  return (
    <div className="flex items-center gap-2">
      <div className="bg-surface-2 h-4 min-w-0 flex-1 overflow-hidden rounded-sm" aria-hidden>
        <div
          className="h-full origin-left rounded-sm"
          style={{ width: `${Math.min(1, share) * 100}%`, background: color }}
        />
      </div>
      <span className="text-ink w-16 shrink-0 text-right font-mono text-xs tabular-nums">{label}</span>
    </div>
  );
}

export default function EntropyBits({ spec }: SceneProps) {
  const [count, setCount] = useState<Count>("4");
  const [weights, setWeights] = useState(PRESETS["4"].skewed);
  const p = normalize(weights);
  const h = entropyBits(p);
  const max = Math.log2(Number(count));
  const preset = (Object.keys(PRESETS[count]) as Preset[]).find((k) =>
    PRESETS[count][k].every((w, i) => w === weights[i]),
  );

  return (
    <SceneShell
      spec={spec}
      onReset={() => {
        setCount("4");
        setWeights(PRESETS["4"].skewed);
      }}
      controls={
        <>
          <Segmented
            label="Outcomes"
            value={count}
            onChange={(c) => {
              setCount(c);
              setWeights(PRESETS[c].skewed);
            }}
            options={[
              { value: "2", label: "2" },
              { value: "4", label: "4" },
            ]}
          />
          <Segmented<Preset | "custom">
            label="Preset"
            value={preset ?? "custom"}
            onChange={(k) => k !== "custom" && setWeights(PRESETS[count][k])}
            options={[
              { value: "even", label: "Even" },
              { value: "skewed", label: "Skewed" },
              { value: "certain", label: "Certain" },
            ]}
          />
          {weights.map((w, i) => (
            <Slider
              key={`${count}-${i}`}
              label={`Weight of ${NAMES[i]}`}
              value={w}
              min={0}
              max={100}
              step={0.5}
              onChange={(v) => setWeights((old) => old.map((x, j) => (j === i ? v : x)))}
            />
          ))}
        </>
      }
      readout={
        <>
          <Stat label="Entropy" value={`${h.toFixed(3)} bits`} />
          <Stat label="Maximum" value={`${max.toFixed(3)} bits`} />
          <Stat label="Share of maximum" value={`${((100 * h) / max).toFixed(0)}%`} />
          <p className="text-ink-muted m-0 font-sans text-[11px]" role="status">
            {weights.every((w) => w === 0)
              ? "All weights are zero, so the outcomes are treated as even"
              : h < 1e-9
                ? "One outcome is certain: no uncertainty"
                : Math.abs(h - max) < 1e-6
                  ? "Even odds: the most uncertain case"
                  : "Unequal odds lower the average surprise"}
          </p>
        </>
      }
    >
      <div className="space-y-4 px-2 py-2">
        {p.map((share, i) => {
          const bits = share > 0 ? surprise(share) : null;
          const part = bits === null ? 0 : share * bits;
          return (
            <div key={i} className="border-line rounded-md border p-3">
              <p className="text-ink m-0 mb-1.5 text-sm font-medium">Outcome {NAMES[i]}</p>
              <dl className="text-ink-secondary m-0 grid grid-cols-[7rem_minmax(0,1fr)] items-center gap-x-2 gap-y-1 text-xs">
                <dt>Probability p</dt>
                <dd className="m-0">
                  <Bar share={share} color="var(--series-1)" label={share.toFixed(3)} />
                </dd>
                <dt>Surprise (bits)</dt>
                <dd className="m-0">
                  <Bar
                    share={bits === null ? 0 : bits / MAX_BITS}
                    color="var(--series-2)"
                    label={bits === null ? "never" : bits.toFixed(2)}
                  />
                </dd>
                <dt>p × surprise</dt>
                <dd className="m-0">
                  <Bar share={part} color="var(--series-3)" label={part.toFixed(3)} />
                </dd>
              </dl>
            </div>
          );
        })}
        <p className="text-ink m-0 text-sm">
          Entropy = sum of the last rows = <strong className="font-mono">{h.toFixed(3)} bits</strong>
        </p>
      </div>
    </SceneShell>
  );
}
