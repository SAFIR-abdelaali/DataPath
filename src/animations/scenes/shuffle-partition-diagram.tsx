"use client";
import { useMemo, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  SceneShell,
  ScrollCanvas,
  Slider,
  Toggle,
  ActionButton,
  Stat,
  type SceneProps,
} from "../runtime/scene-shell";
import { shuffle } from "../lib/sim";
import { duration, ease } from "@/styles/motion";

const W = 620;
const CELL = 16;
const INPUTS = 3;
const BOX_W = 170;
const INPUT_X = (i: number) => 20 + i * 205;
const INPUT_Y = 28;
const OUT_Y = 190;

export default function ShufflePartitionDiagram({ spec }: SceneProps) {
  const reduced = useReducedMotion() ?? false;
  const [partitions, setPartitions] = useState(4);
  const [hot, setHot] = useState(0.4);
  const [combine, setCombine] = useState(false);
  const [done, setDone] = useState(false);
  const model = useMemo(() => shuffle({ partitions, hotShare: hot, combine }), [partitions, hot, combine]);

  const outW = Math.min(140, (W - 20) / partitions - 8);
  const outX = (p: number) => 14 + p * ((W - 20) / partitions);
  const perRow = Math.max(1, Math.floor((outW - 8) / CELL));

  // starting slot inside its input partition, final slot inside its output partition
  const records = model.sent.reduce<
    { r: (typeof model.sent)[number]; a: [number, number]; b: [number, number] }[]
  >((acc, r) => {
    const inIndex = acc.filter((x) => x.r.from === r.from).length;
    const outIndex = acc.filter((x) => x.r.to === r.to).length;
    acc.push({
      r,
      a: [INPUT_X(r.from) + 6 + (inIndex % 10) * CELL, INPUT_Y + 8 + Math.floor(inIndex / 10) * CELL],
      b: [outX(r.to) + 5 + (outIndex % perRow) * CELL, OUT_Y + 8 + Math.floor(outIndex / perRow) * CELL],
    });
    return acc;
  }, []);
  const rows = Math.max(3, ...model.received.map((n) => Math.ceil(n / perRow)));
  const outH = rows * CELL + 12;
  const H = OUT_Y + outH + 30;
  const largest = Math.max(...model.received);

  const change =
    <T,>(set: (v: T) => void) =>
    (v: T) => {
      set(v);
      setDone(false);
    };

  return (
    <SceneShell
      spec={spec}
      onReset={() => setDone(false)}
      controls={
        <>
          <ActionButton primary onClick={() => setDone((d) => !d)}>
            {done ? "Back to input" : "Run the shuffle"}
          </ActionButton>
          <Slider
            label="Output partitions"
            value={partitions}
            min={2}
            max={6}
            onChange={change(setPartitions)}
          />
          <Slider
            label="Share of records with key A"
            value={hot}
            min={0}
            max={0.9}
            step={0.05}
            onChange={change(setHot)}
            format={(v) => `${Math.round(v * 100)}%`}
          />
          <Toggle label="Map-side combine" checked={combine} onChange={change(setCombine)} />
        </>
      }
      readout={
        <>
          <Stat label="Records shuffled" value={model.sent.length} />
          <Stat label="Largest partition" value={largest} />
          <Stat label="Largest ÷ average" value={`${model.skew.toFixed(1)}×`} />
          <p className="text-ink-muted m-0 font-sans text-[11px]">
            {combine
              ? "Each input first sums its own values per key, so at most one record per key leaves it."
              : "Every record with the same key must reach the same partition."}
          </p>
        </>
      }
    >
      <ScrollCanvas label="Shuffle diagram">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="block h-auto w-full"
          role="img"
          aria-label={`${model.sent.length} records ${done ? "after" : "before"} shuffling into ${partitions} partitions. Largest receives ${largest}.`}
        >
          {Array.from({ length: INPUTS }, (_, i) => (
            <g key={i}>
              <text x={INPUT_X(i)} y={INPUT_Y - 8} fontSize="11" fill="var(--ink-secondary)">
                input partition {i + 1}
              </text>
              <rect
                x={INPUT_X(i)}
                y={INPUT_Y}
                width={BOX_W}
                height={(combine ? 1 : 2) * CELL + 14}
                rx={8}
                fill="none"
                stroke="var(--line-axis)"
              />
            </g>
          ))}
          {model.received.map((n, p) => (
            <g key={p}>
              <rect
                x={outX(p)}
                y={OUT_Y}
                width={outW}
                height={outH}
                rx={8}
                fill="none"
                stroke={done && n === largest ? "var(--ink-primary)" : "var(--line-axis)"}
                strokeWidth={done && n === largest ? 1.75 : 1}
              />
              <text
                x={outX(p) + outW / 2}
                y={OUT_Y + outH + 16}
                textAnchor="middle"
                fontSize="11"
                fill="var(--ink-secondary)"
              >
                P{p}: {done ? n : "–"}
              </text>
            </g>
          ))}
          {records.map(({ r, a, b }, i) => {
            const [x, y] = done ? b : a;
            const isHot = r.key === "A";
            return (
              <motion.g
                key={`${partitions}-${hot}-${combine}-${i}`}
                initial={false}
                animate={{ x, y }}
                transition={{
                  duration: reduced ? 0 : duration.scene,
                  ease: ease.standard,
                  delay: reduced ? 0 : (i % 12) * 0.02,
                }}
              >
                <rect
                  width={CELL - 3}
                  height={CELL - 3}
                  rx={isHot ? 6 : 2}
                  fill={isHot ? "var(--series-2)" : "var(--series-1)"}
                />
                <text
                  x={(CELL - 3) / 2}
                  y={9.5}
                  textAnchor="middle"
                  fontSize="9"
                  fontWeight="600"
                  fill="#fff"
                >
                  {r.key}
                </text>
                {r.count > 1 && <title>{`Key ${r.key}: ${r.count} records combined`}</title>}
              </motion.g>
            );
          })}
        </svg>
      </ScrollCanvas>
      <p className="text-ink-secondary m-0 px-2 text-xs">
        Round, orange: the hot key A. Square, blue: other keys.
      </p>
    </SceneShell>
  );
}
