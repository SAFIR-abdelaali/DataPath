// Motion tokens (DESIGN.md §Motion). Every animated component imports from here; no ad-hoc timings.

export const duration = {
  instant: 0.08,
  fast: 0.16,
  base: 0.24,
  slow: 0.4,
  scene: 0.7,
} as const;

/** Cubic-bezier easings, as arrays usable by Motion and CSS `cubic-bezier()`. */
export const ease = {
  standard: [0.2, 0, 0, 1],
  emphasized: [0.3, 0, 0, 1],
  exit: [0.4, 0, 1, 1],
} as const;

export const spring = {
  snappy: { type: "spring", stiffness: 500, damping: 35 },
  gentle: { type: "spring", stiffness: 200, damping: 26 },
} as const;

export const stagger = 0.04;

export const cssEase = (e: readonly number[]) => `cubic-bezier(${e.join(",")})`;

/**
 * Collapse motion under prefers-reduced-motion: durations become 0 and springs become
 * instant tweens, so components can pass `reduced` in and keep one code path.
 */
export function motionFor(reduced: boolean) {
  return {
    duration: reduced ? { instant: 0, fast: 0, base: 0, slow: 0, scene: 0 } : duration,
    spring: reduced ? { snappy: { duration: 0 }, gentle: { duration: 0 } } : spring,
    stagger: reduced ? 0 : stagger,
  };
}
