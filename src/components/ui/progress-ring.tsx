"use client";
import { motion, useReducedMotion } from "motion/react";
import { duration, ease } from "@/styles/motion";

/** Circular progress (0–100). The value is always printed in the center, so color is never the only cue. */
export function ProgressRing({
  value,
  size = 72,
  stroke = 6,
  label,
  tone = "accent",
  display,
}: {
  value: number;
  size?: number;
  stroke?: number;
  label: string;
  tone?: "accent" | "ds" | "de" | "fnd";
  /** Replaces the printed percentage, e.g. "<1%". */
  display?: string;
}) {
  const reduced = useReducedMotion() ?? false;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(100, value));
  const color = {
    accent: "var(--accent)",
    ds: "var(--track-ds)",
    de: "var(--track-de)",
    fnd: "var(--track-fnd)",
  }[tone];
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(pct)}
      className="relative inline-grid place-items-center"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90" aria-hidden>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="var(--line-axis)"
          strokeWidth={stroke}
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: reduced ? c * (1 - pct / 100) : c }}
          animate={{ strokeDashoffset: c * (1 - pct / 100) }}
          transition={{ duration: reduced ? 0 : duration.slow * 2, ease: ease.emphasized }}
        />
      </svg>
      <span
        className={`text-ink absolute font-mono font-medium tabular-nums ${size >= 100 ? "text-2xl" : "text-sm"}`}
      >
        {display ?? `${Math.round(pct)}%`}
      </span>
    </div>
  );
}
