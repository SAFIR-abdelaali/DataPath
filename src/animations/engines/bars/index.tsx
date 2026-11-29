"use client";
// bars engine: evidence accumulating along an axis (log-odds tracks, waterfalls).
import { motion, useReducedMotion } from "motion/react";
import { spring } from "@/styles/motion";

export type Contribution = { label: string; value: number; note?: string };

/**
 * Horizontal waterfall on a log-odds axis: starts at `start`, each contribution is an arrow
 * of length `value`, and the final position is marked. Positive pushes right (class B).
 */
export function EvidenceTrack({
  start,
  startLabel,
  items,
  min = -8,
  max = 8,
  leftLabel,
  rightLabel,
  ariaLabel,
}: {
  start: number;
  startLabel: string;
  items: Contribution[];
  min?: number;
  max?: number;
  leftLabel: string;
  rightLabel: string;
  ariaLabel: string;
}) {
  const reduced = useReducedMotion() ?? false;
  const W = 560;
  const rowH = 30;
  const top = 34;
  const H = top + (items.length + 2) * rowH + 24;
  const pad = 20;
  const sx = (v: number) => pad + ((Math.max(min, Math.min(max, v)) - min) / (max - min)) * (W - 2 * pad);
  // running totals without mutation (prefix sums)
  const rows = items.map((it, i) => {
    const from = items.slice(0, i).reduce((s, x) => s + x.value, start);
    return { ...it, from, to: from + it.value };
  });
  const end = rows.length ? rows[rows.length - 1]!.to : start;
  const ticks = Array.from({ length: (max - min) / 2 + 1 }, (_, i) => min + 2 * i);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="img" aria-label={ariaLabel}>
      <g aria-hidden>
        {ticks.map((t) => (
          <g key={t}>
            <line
              x1={sx(t)}
              x2={sx(t)}
              y1={top - 8}
              y2={H - 24}
              stroke={t === 0 ? "var(--line-axis)" : "var(--line-grid)"}
            />
            <text x={sx(t)} y={H - 10} textAnchor="middle" className="fill-[var(--ink-muted)] text-[10px]">
              {t}
            </text>
          </g>
        ))}
        <text x={pad} y={16} className="fill-[var(--ink-secondary)] text-[11px]">
          ← {leftLabel}
        </text>
        <text x={W - pad} y={16} textAnchor="end" className="fill-[var(--ink-secondary)] text-[11px]">
          {rightLabel} →
        </text>
      </g>
      <g>
        <circle cx={sx(start)} cy={top + rowH / 2} r={5} fill="var(--ink-secondary)" />
        <text x={sx(start) + 9} y={top + rowH / 2 + 4} className="fill-[var(--ink-secondary)] text-[11px]">
          {startLabel} ({start.toFixed(2)})
        </text>
      </g>
      {rows.map((r, i) => {
        const y = top + (i + 1) * rowH + rowH / 2;
        const x1 = sx(r.from);
        const x2 = sx(r.to);
        const color = r.value >= 0 ? "var(--series-2)" : "var(--series-1)";
        const dir = r.value >= 0 ? 1 : -1;
        return (
          <g key={`${r.label}-${i}`}>
            <line x1={x1} x2={x1} y1={y - rowH + 6} y2={y} stroke="var(--line-axis)" strokeDasharray="2 3" />
            <motion.line
              x1={x1}
              y1={y}
              y2={y}
              stroke={color}
              strokeWidth={6}
              strokeLinecap="round"
              initial={reduced ? false : { x2: x1 }}
              animate={{ x2: x2 - dir * 4 }}
              transition={spring.gentle}
            />
            <text x={Math.max(x1, x2) + 8} y={y + 4} className="fill-[var(--ink-primary)] text-[11px]">
              {r.label} {r.value >= 0 ? "+" : "−"}
              {Math.abs(r.value).toFixed(2)}
              {r.note ? ` · ${r.note}` : ""}
            </text>
          </g>
        );
      })}
      <g>
        <line x1={sx(end)} x2={sx(end)} y1={top} y2={H - 24} stroke="var(--accent)" strokeWidth={2} />
        <text
          x={sx(end)}
          y={top - 12}
          textAnchor="middle"
          className="fill-[var(--ink-primary)] text-[11px] font-semibold"
        >
          total {end.toFixed(2)}
        </text>
      </g>
    </svg>
  );
}
