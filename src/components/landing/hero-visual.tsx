"use client";
import dynamic from "next/dynamic";
import { useReducedMotion } from "motion/react";
import { useSyncExternalStore } from "react";
import { HeroPoster } from "./hero-poster";

const HeroCanvas = dynamic(() => import("./hero-canvas"), { ssr: false, loading: () => <HeroPoster /> });

const noop = () => () => {};

/** Fixed aspect ratio (no layout shift); the live canvas is lazy and skipped under reduced motion. */
export function HeroVisual() {
  const reduced = useReducedMotion() ?? false;
  const mounted = useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );
  const live = mounted && !reduced;
  return (
    <figure className="m-0">
      <div className="border-line bg-surface-1/80 aspect-[640/420] w-full overflow-hidden rounded-lg border">
        {live ? <HeroCanvas /> : <HeroPoster />}
      </div>
      <figcaption className="text-ink-muted mt-2 text-xs">
        {live
          ? "Point inside the plot: one extreme point drags the least-squares line toward it."
          : "Records flow through a pipeline into a scatter plot with a least-squares line."}
      </figcaption>
    </figure>
  );
}
