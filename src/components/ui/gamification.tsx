"use client";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { Flame } from "lucide-react";
import { cn } from "@/lib/utils";
import { spring } from "@/styles/motion";
import { STATE_META, type NodeState } from "./badges";

/** Streak counter. The flame pops when the count changes (static under reduced motion). */
export function StreakFlame({ days, unit = "day" }: { days: number; unit?: "day" | "in a row" }) {
  const reduced = useReducedMotion() ?? false;
  const active = days > 0;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-sm",
        active ? "border-warning/40 bg-warning/10 text-ink" : "border-line text-ink-muted",
      )}
    >
      <motion.span
        key={days}
        initial={reduced ? false : { scale: 0.6, rotate: -12 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={spring.snappy}
        className={active ? "text-warning" : "text-ink-muted"}
        aria-hidden
      >
        <Flame size={16} strokeWidth={2} fill={active ? "currentColor" : "none"} />
      </motion.span>
      {unit === "day" ? `${days} day${days === 1 ? "" : "s"}` : `${days} in a row`}
      {unit === "day" && <span className="sr-only">streak</span>}
    </span>
  );
}

/** A node in a skill tree. State is conveyed by icon + text + style, never by color alone. */
export function SkillNode({
  href,
  title,
  state,
  level,
  track,
}: {
  href: string;
  title: string;
  state: NodeState;
  level: number;
  track: "ds" | "de" | "fnd";
}) {
  const { label, Icon, cls } = STATE_META[state];
  const dim = state === "locked" || state === "planned";
  return (
    <Link
      href={href}
      className={cn(
        "group bg-surface-1 text-ink relative flex items-center gap-3 rounded-lg border px-3 py-2.5 no-underline transition-[border-color,transform] duration-150 hover:-translate-y-0.5",
        dim ? "border-line border-dashed opacity-75" : "border-line hover:border-ink-muted",
        state === "completed" && "border-good/50",
        state === "in_progress" && "border-accent/60",
      )}
    >
      <span
        className={cn(
          "grid size-8 shrink-0 place-items-center rounded-full border",
          { ds: "border-ds/50", de: "border-de/50", fnd: "border-fnd/50" }[track],
        )}
        aria-hidden
      >
        <Icon size={15} strokeWidth={2} className={cls} />
      </span>
      <span className="min-w-0">
        <span className="line-clamp-2 block text-sm leading-snug font-medium">{title}</span>
        <span className="text-ink-muted block font-mono text-[11px]">
          L{level} · {label}
        </span>
      </span>
    </Link>
  );
}

/** 1–5 rating as five segments with the number printed: the number carries the meaning. */
export function RatingBar({ value, label }: { value: number; label: string }) {
  return (
    <span className="inline-flex items-center gap-2" aria-label={`${label}: ${value} out of 5`}>
      <span aria-hidden className="flex gap-0.5">
        {[1, 2, 3, 4, 5].map((i) => (
          <span
            key={i}
            className={cn("h-2 w-3 rounded-[2px]", i <= value ? "bg-ink-secondary" : "bg-surface-3")}
          />
        ))}
      </span>
      <span className="text-ink-secondary font-mono text-xs tabular-nums">{value}</span>
    </span>
  );
}
