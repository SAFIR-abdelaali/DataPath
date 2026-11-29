"use client";
import { Suspense, lazy, useEffect, useRef, useState } from "react";
import type { AnimationSpec } from "@content/schema";
import { sceneLoaders } from "../registry";

// Created once at module scope (lazy() does not fetch until the component first renders).
const LAZY_SCENES = Object.fromEntries(Object.entries(sceneLoaders).map(([id, load]) => [id, lazy(load)]));

/**
 * Loads a scene's code only when it scrolls near the viewport, then renders it.
 * Ids without a built scene fall back to the static storyboard (`fallback`).
 */
export function AnimationMount({ spec, fallback }: { spec: AnimationSpec; fallback: React.ReactNode }) {
  const Scene = LAZY_SCENES[spec.id];
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!Scene || !ref.current) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          io.disconnect();
        }
      },
      { rootMargin: "400px 0px" },
    );
    io.observe(ref.current);
    return () => io.disconnect();
  }, [Scene]);

  if (!Scene) return <>{fallback}</>;
  const skeleton = (
    <div className="border-line bg-surface-1 text-ink-muted my-8 grid h-[28rem] place-items-center rounded-lg border text-sm">
      Loading animation: {spec.title}
    </div>
  );
  return (
    <div ref={ref} className="scene-wrap">
      {visible ? (
        <Suspense fallback={skeleton}>
          <Scene spec={spec} />
        </Suspense>
      ) : (
        skeleton
      )}
    </div>
  );
}
