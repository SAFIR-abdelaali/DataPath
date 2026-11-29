"use client";
import { useId, useState } from "react";
import { useReducedMotion } from "motion/react";
import { RotateCcw, ListOrdered } from "lucide-react";
import type { AnimationSpec } from "@content/schema";
import { cn } from "@/lib/utils";

export interface SceneProps {
  spec: AnimationSpec;
}

/**
 * Common frame for every concept animation: title, the one idea it teaches, the interactive
 * canvas, a controls row, the takeaway, and a text storyboard that doubles as the accessible
 * description and the reduced-motion fallback.
 */
export function SceneShell({
  spec,
  children,
  controls,
  readout,
  onReset,
  className,
}: {
  spec: AnimationSpec;
  children: React.ReactNode;
  controls?: React.ReactNode;
  readout?: React.ReactNode;
  onReset?: () => void;
  className?: string;
}) {
  const descId = useId();
  const reduced = useReducedMotion() ?? false;
  const [showStory, setShowStory] = useState(false);

  return (
    <figure
      className={cn("border-line bg-surface-1 @container my-8 overflow-hidden rounded-lg border", className)}
      data-animation-id={spec.id}
      aria-labelledby={`${descId}-t`}
      aria-describedby={descId}
    >
      <figcaption className="border-line flex flex-wrap items-start gap-x-4 gap-y-1 border-b px-4 py-3">
        <div className="min-w-0 basis-full @lg:flex-1 @lg:basis-0">
          <p id={`${descId}-t`} className="font-display text-ink m-0 text-base font-semibold">
            {spec.title}
          </p>
          <p className="text-ink-secondary m-0 text-sm">{spec.teaches}</p>
        </div>
        <div className="flex gap-1">
          <button
            type="button"
            onClick={() => setShowStory((s) => !s)}
            aria-expanded={showStory}
            className="text-ink-muted hover:bg-surface-3 hover:text-ink inline-flex h-8 items-center gap-1.5 rounded-md px-2 text-xs"
          >
            <ListOrdered size={14} aria-hidden /> Steps
          </button>
          {onReset && (
            <button
              type="button"
              onClick={onReset}
              className="text-ink-muted hover:bg-surface-3 hover:text-ink inline-flex h-8 items-center gap-1.5 rounded-md px-2 text-xs"
              aria-keyshortcuts="R"
            >
              <RotateCcw size={14} aria-hidden /> Reset
            </button>
          )}
        </div>
      </figcaption>

      <div className="grid grid-cols-1 @3xl:grid-cols-[minmax(0,1fr)_17rem]">
        <div className="bg-surface-0/40 relative min-w-0 p-2 sm:p-3">{children}</div>
        <div className="border-line flex flex-col gap-4 border-t p-4 text-sm @3xl:border-t-0 @3xl:border-l">
          {controls}
          {readout && <div className="text-ink-secondary mt-auto space-y-1 font-mono text-xs">{readout}</div>}
        </div>
      </div>

      <div className="border-line text-ink-secondary border-t px-4 py-2.5 text-sm">
        <span className="text-ink font-medium">Takeaway: </span>
        {spec.takeaway}
      </div>

      <div
        id={descId}
        className={cn("border-line border-t px-4 py-3 text-sm", !(showStory || reduced) && "sr-only")}
      >
        {reduced && <p className="text-ink-secondary m-0 mb-2">{spec.reducedMotion}</p>}
        <ol className="text-ink-secondary m-0 space-y-1 pl-5">
          {spec.frames.map((f, i) => (
            <li key={i}>{f}</li>
          ))}
        </ol>
      </div>
    </figure>
  );
}

// ---------- controls ----------
export function Slider({
  label,
  value,
  min,
  max,
  step = 1,
  onChange,
  format = (v: number) => String(v),
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (v: number) => void;
  format?: (v: number) => string;
}) {
  const id = useId();
  return (
    <div>
      <div className="mb-1 flex items-baseline justify-between gap-2">
        <label htmlFor={id} className="text-ink-secondary">
          {label}
        </label>
        <output htmlFor={id} className="text-ink font-mono text-xs tabular-nums">
          {format(value)}
        </output>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-[var(--accent)]"
      />
    </div>
  );
}

export function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="text-ink-secondary flex cursor-pointer items-center justify-between gap-3">
      {label}
      <input
        type="checkbox"
        role="switch"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="size-4 accent-[var(--accent)]"
      />
    </label>
  );
}

export function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <fieldset className="m-0 border-0 p-0">
      <legend className="text-ink-secondary mb-1">{label}</legend>
      <div className="border-line bg-surface-0/50 flex flex-wrap gap-1 rounded-md border p-1">
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            aria-pressed={value === o.value}
            onClick={() => onChange(o.value)}
            className={cn(
              "flex-1 rounded px-2 py-1 text-xs",
              value === o.value ? "bg-surface-3 text-ink" : "text-ink-secondary hover:text-ink",
            )}
          >
            {o.label}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

export function ActionButton({
  children,
  onClick,
  primary = false,
}: {
  children: React.ReactNode;
  onClick: () => void;
  primary?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "inline-flex h-8 items-center justify-center gap-1.5 rounded-md px-3 text-xs font-medium",
        primary
          ? "bg-accent text-accent-ink hover:brightness-110"
          : "border-line bg-surface-2 text-ink hover:bg-surface-3 border",
      )}
    >
      {children}
    </button>
  );
}

export function Stat({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-2">
      <span className="text-ink-muted">{label}</span>
      <span className="text-ink tabular-nums">{value}</span>
    </div>
  );
}

/** Diagrams with small labels keep a readable minimum width and scroll sideways on phones. */
export function ScrollCanvas({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="overflow-x-auto [&>svg]:min-w-[30rem]" role="region" aria-label={label} tabIndex={0}>
      {children}
    </div>
  );
}
