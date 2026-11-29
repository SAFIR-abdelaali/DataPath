"use client";
import { motion, useReducedMotion } from "motion/react";
import { Trophy } from "lucide-react";
import { Dialog, DialogContent } from "./primitives";
import { Button } from "./button";
import { duration, ease, spring } from "@/styles/motion";
import { LEVEL_NAMES } from "@/lib/utils";

// Fixed burst directions: deterministic, so there is nothing random to hydrate.
const BURST = Array.from({ length: 24 }, (_, i) => {
  const angle = (i / 24) * Math.PI * 2;
  const radius = 90 + (i % 3) * 34;
  return {
    x: Math.cos(angle) * radius,
    y: Math.sin(angle) * radius * 0.7,
    color: ["var(--accent)", "var(--track-ds)", "var(--track-de)"][i % 3]!,
    round: i % 2 === 0,
  };
});

/** Shown when a learner finishes every published module of a level. Static under reduced motion. */
export function LevelUp({
  open,
  onOpenChange,
  level,
  trackTitle,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  level: number;
  trackTitle: string;
}) {
  const reduced = useReducedMotion() ?? false;
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        title={`Level ${level} complete`}
        description={`You finished every published ${trackTitle} module at the ${LEVEL_NAMES[level]} level.`}
        className="max-w-md overflow-hidden text-center"
      >
        <div className="relative grid h-40 place-items-center">
          {!reduced &&
            BURST.map((p, i) => (
              <motion.span
                key={i}
                aria-hidden
                className="absolute size-2"
                style={{ background: p.color, borderRadius: p.round ? 999 : 2 }}
                initial={{ x: 0, y: 0, opacity: 1, scale: 0.4 }}
                animate={{ x: p.x, y: p.y, opacity: 0, scale: 1 }}
                transition={{ duration: duration.scene * 1.6, ease: ease.emphasized, delay: (i % 4) * 0.03 }}
              />
            ))}
          <motion.div
            initial={reduced ? false : { scale: 0.4, rotate: -20 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={spring.snappy}
            className="bg-accent-soft border-accent text-accent grid size-20 place-items-center rounded-full border"
          >
            <Trophy size={36} strokeWidth={1.5} aria-hidden />
          </motion.div>
        </div>
        <Button onClick={() => onOpenChange(false)}>Keep going</Button>
      </DialogContent>
    </Dialog>
  );
}
