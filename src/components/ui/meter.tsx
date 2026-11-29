"use client";
import { motion, useReducedMotion } from "motion/react";
import { duration, ease } from "@/styles/motion";
import { cn } from "@/lib/utils";

/** A thin horizontal meter that fills when it scrolls into view. Always pair it with a number. */
export function Meter({
  value,
  max,
  label,
  tone = "accent",
  className,
}: {
  value: number;
  max: number;
  label: string;
  tone?: "accent" | "ds" | "de" | "fnd" | "series";
  className?: string;
}) {
  const reduced = useReducedMotion() ?? false;
  const ratio = max > 0 ? Math.min(1, value / max) : 0;
  const color = {
    accent: "bg-accent",
    ds: "bg-ds",
    de: "bg-de",
    fnd: "bg-fnd",
    series: "bg-[var(--series-1)]",
  }[tone];
  return (
    <div
      role="meter"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      className={cn("bg-surface-3 h-1.5 overflow-hidden rounded-full", className)}
    >
      <motion.div
        className={cn("h-full w-full origin-left rounded-full", color)}
        initial={{ scaleX: reduced ? ratio : 0 }}
        whileInView={{ scaleX: ratio }}
        viewport={{ once: true }}
        animate={reduced ? { scaleX: ratio } : undefined}
        transition={{ duration: reduced ? 0 : duration.scene, ease: ease.emphasized }}
      />
    </div>
  );
}
