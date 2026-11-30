"use client";
import { useState } from "react";
import { SceneShell, Slider, Segmented, Stat, type SceneProps } from "../runtime/scene-shell";
import { posterior } from "../lib/stats";

type Result = "positive" | "negative";
const DEFAULTS = { prior: 0.1, sens: 0.9, fpr: 0.2 };
const W = 560;
const SIDE = { x: 44, y: 30, w: 500, h: 330 };

export default function BayesGrid({ spec }: SceneProps) {
  const [prior, setPrior] = useState(DEFAULTS.prior);
  const [sens, setSens] = useState(DEFAULTS.sens);
  const [fpr, setFpr] = useState(DEFAULTS.fpr);
  const [result, setResult] = useState<Result>("positive");
  const positive = result === "positive";
  const like = positive ? sens : 1 - sens;
  const likeNot = positive ? fpr : 1 - fpr;
  const hit = prior * like;
  const miss = (1 - prior) * likeNot;
  const post = posterior(prior, like, likeNot);
  const split = SIDE.x + prior * SIDE.w;

  // each strip: positive results on top, negative below
  const strip = (x: number, width: number, rate: number, has: boolean) =>
    (["positive", "negative"] as const).map((kind) => {
      const top = kind === "positive" ? 0 : rate;
      const share = kind === "positive" ? rate : 1 - rate;
      const kept = kind === result;
      const color = has ? "var(--series-2)" : "var(--series-1)";
      return (
        <rect
          key={`${has}-${kind}`}
          x={x}
          y={SIDE.y + top * SIDE.h}
          width={Math.max(0, width)}
          height={Math.max(0, share * SIDE.h)}
          fill={color}
          fillOpacity={kept ? 0.85 : 0.14}
          stroke={kept ? "var(--ink-primary)" : "var(--line-axis)"}
          strokeWidth={kept ? 2 : 1}
        />
      );
    });

  return (
    <SceneShell
      spec={spec}
      onReset={() => {
        setPrior(DEFAULTS.prior);
        setSens(DEFAULTS.sens);
        setFpr(DEFAULTS.fpr);
        setResult("positive");
      }}
      controls={
        <>
          <Segmented
            label="Observed result"
            value={result}
            onChange={setResult}
            options={[
              { value: "positive", label: "Positive" },
              { value: "negative", label: "Negative" },
            ]}
          />
          <Slider
            label="Prior P(condition)"
            value={prior}
            min={0.01}
            max={0.99}
            step={0.01}
            onChange={setPrior}
            format={(v) => v.toFixed(2)}
          />
          <Slider
            label="Sensitivity"
            value={sens}
            min={0}
            max={1}
            step={0.01}
            onChange={setSens}
            format={(v) => v.toFixed(2)}
          />
          <Slider
            label="False positive rate"
            value={fpr}
            min={0}
            max={1}
            step={0.01}
            onChange={setFpr}
            format={(v) => v.toFixed(2)}
          />
        </>
      }
      readout={
        <>
          <Stat label="Condition area" value={hit.toFixed(4)} />
          <Stat label="Other area" value={miss.toFixed(4)} />
          <Stat label="Posterior" value={hit + miss > 0 ? post.toFixed(4) : "result impossible"} />
          <p className="text-ink-muted m-0 font-sans text-[11px]" role="status">
            {hit + miss > 0
              ? `Posterior = ${hit.toFixed(4)} / (${hit.toFixed(4)} + ${miss.toFixed(4)})`
              : "This result can never happen with these settings"}
          </p>
        </>
      }
    >
      <svg
        viewBox={`0 0 ${W} 410`}
        className="block h-auto w-full"
        role="img"
        aria-label={`Unit square. The kept areas for a ${result} result are ${hit.toFixed(4)} with the condition and ${miss.toFixed(4)} without.`}
      >
        {strip(SIDE.x, prior * SIDE.w, sens, true)}
        {strip(split, (1 - prior) * SIDE.w, fpr, false)}
        <text
          x={SIDE.x}
          y={SIDE.y - 10}
          className="fill-[var(--ink-primary)] text-[12px] @max-md:text-[16px]"
        >
          ← condition {prior.toFixed(2)}
        </text>
        <text
          x={SIDE.x + SIDE.w}
          y={SIDE.y - 10}
          textAnchor="end"
          className="fill-[var(--ink-primary)] text-[12px] @max-md:text-[16px]"
        >
          no condition {(1 - prior).toFixed(2)} →
        </text>
        <text
          transform={`translate(18 ${SIDE.y + SIDE.h / 2}) rotate(-90)`}
          textAnchor="middle"
          className="fill-[var(--ink-secondary)] text-[12px] @max-md:text-[16px]"
        >
          positive above, negative below
        </text>
        <text
          x={SIDE.x + SIDE.w / 2}
          y={SIDE.y + SIDE.h + 30}
          textAnchor="middle"
          className="fill-[var(--ink-secondary)] text-[12px] @max-md:text-[16px]"
        >
          strip width = prior; upper block height = P(positive)
        </text>
      </svg>
      <p className="text-ink-secondary m-0 px-2 pt-1 text-xs">
        Outlined, solid blocks match the observed result. Left strip: condition. Right strip: no condition.
      </p>
    </SceneShell>
  );
}
