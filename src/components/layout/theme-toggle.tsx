"use client";
import { useSyncExternalStore } from "react";
import { Monitor, Moon, Sun } from "lucide-react";

type Theme = "system" | "dark" | "light";
const KEY = "datapath:theme";
const ORDER: Theme[] = ["system", "dark", "light"];

/** Runs before paint (inlined in <head>) so the stored theme applies without a flash. */
export const themeInitScript = `try{var t=localStorage.getItem("${KEY}");if(t==="dark"||t==="light")document.documentElement.dataset.theme=t}catch(e){}`;

// The source of truth is the data-theme attribute on <html> (set by the init script or by apply()).
function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
}
const getSnapshot = (): Theme => {
  const t = document.documentElement.dataset.theme;
  return t === "dark" || t === "light" ? t : "system";
};
const getServerSnapshot = (): Theme => "system";

function apply(t: Theme) {
  if (t === "system") delete document.documentElement.dataset.theme;
  else document.documentElement.dataset.theme = t;
  try {
    if (t === "system") localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, t);
  } catch {
    // storage blocked: the choice lasts for this page view only
  }
}

export function ThemeToggle() {
  const theme = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const next = ORDER[(ORDER.indexOf(theme) + 1) % ORDER.length]!;
  const Icon = theme === "dark" ? Moon : theme === "light" ? Sun : Monitor;
  const label = { system: "System theme", dark: "Dark theme", light: "Light theme" }[theme];

  return (
    <button
      type="button"
      onClick={() => apply(next)}
      className="border-line text-ink-secondary hover:bg-surface-3 hover:text-ink inline-flex size-9 items-center justify-center rounded-md border"
      aria-label={`${label}. Switch to ${next} theme`}
      title={label}
    >
      <Icon size={18} strokeWidth={1.5} aria-hidden />
    </button>
  );
}
