"use client";
import { useEffect, useRef } from "react";
import { animate, motion, useReducedMotion } from "motion/react";
import { duration, ease, spring, stagger } from "@/styles/motion";
import { cn } from "@/lib/utils";

/**
 * Number that counts up the first time it is seen. The final value is in the server HTML, and the
 * width is reserved, so there is no layout shift and nothing is lost without JavaScript.
 */
export function CountUp({ value, className }: { value: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion() ?? false;
  useEffect(() => {
    const el = ref.current;
    if (!el || reduced) return;
    let controls: ReturnType<typeof animate> | undefined;
    const io = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      io.disconnect();
      controls = animate(0, value, {
        duration: duration.scene,
        ease: [...ease.emphasized],
        onUpdate: (v) => (el.textContent = String(Math.round(v))),
      });
    });
    io.observe(el);
    return () => {
      io.disconnect();
      controls?.stop();
      el.textContent = String(value);
    };
  }, [value, reduced]);
  return (
    <span
      ref={ref}
      className={cn("inline-block tabular-nums", className)}
      style={{ minWidth: `${String(value).length}ch` }}
    >
      {value}
    </span>
  );
}

/** Spring lift on hover and focus-within (transform only). */
export function Lift({ children, className }: { children: React.ReactNode; className?: string }) {
  const reduced = useReducedMotion() ?? false;
  return (
    <motion.div
      className={cn("h-full", className)}
      whileHover={reduced ? undefined : { y: -4 }}
      transition={spring.gentle}
    >
      {children}
    </motion.div>
  );
}

/** Staggered reveal for content that appears on the client (results, dashboard cards). */
export function Reveal({
  index = 0,
  children,
  className,
}: {
  index?: number;
  children: React.ReactNode;
  className?: string;
}) {
  const reduced = useReducedMotion() ?? false;
  return (
    <motion.div
      className={className}
      initial={reduced ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: reduced ? 0 : duration.slow,
        ease: ease.standard,
        delay: reduced ? 0 : index * stagger,
      }}
    >
      {children}
    </motion.div>
  );
}
