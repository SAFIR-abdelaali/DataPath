"use client";
import { useSyncExternalStore } from "react";
import { Sparkles } from "lucide-react";
import { MOTION_KEY } from "./motion-init";

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-motion"] });
  return () => observer.disconnect();
}
const isOn = () => document.documentElement.dataset.motion !== "off";

/** Whether decorative motion is on. It is, unless the visitor switched it off. */
export const useMotionOn = () => useSyncExternalStore(subscribe, isOn, () => true);

export function MotionToggle() {
  const on = useMotionOn();
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label="Background animations"
      title={on ? "Animations on" : "Animations off"}
      onClick={() => {
        if (on) document.documentElement.dataset.motion = "off";
        else delete document.documentElement.dataset.motion;
        try {
          if (on) localStorage.setItem(MOTION_KEY, "off");
          else localStorage.removeItem(MOTION_KEY);
        } catch {
          // storage blocked: the choice lasts for this page view only
        }
      }}
      className={`border-line hover:bg-surface-3 inline-flex size-9 items-center justify-center rounded-md border ${on ? "text-accent" : "text-ink-muted"}`}
    >
      <Sparkles size={18} strokeWidth={1.5} aria-hidden />
    </button>
  );
}
