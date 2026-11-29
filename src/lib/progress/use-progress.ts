"use client";
import { useEffect, useMemo, useSyncExternalStore } from "react";
import {
  ACTIVITY_KEY,
  PROGRESS_EVENT,
  PROGRESS_KEY,
  syncedProgressStore,
  type ModuleProgress,
} from "./store";
import type { ActivityLog } from "./derive";

const SEP = "\u0000";

function subscribe(onChange: () => void) {
  window.addEventListener(PROGRESS_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(PROGRESS_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}
// A string snapshot keeps useSyncExternalStore stable: it only changes when storage changes.
function snapshot(): string {
  try {
    return `${localStorage.getItem(PROGRESS_KEY) ?? "{}"}${SEP}${localStorage.getItem(ACTIVITY_KEY) ?? "{}"}`;
  } catch {
    return `{}${SEP}{}`;
  }
}
const serverSnapshot = () => null;

function parse<T>(raw: string | undefined, fallback: T): T {
  try {
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

/**
 * Live progress for client views. `ready` is false during server rendering and hydration, so
 * components render a neutral state first and never mismatch the static HTML.
 */
export function useProgress() {
  const raw = useSyncExternalStore(subscribe, snapshot, serverSnapshot);
  useEffect(() => {
    void syncedProgressStore.getAll(); // pulls remote changes into local storage when signed in
  }, []);
  return useMemo(() => {
    const [p, a] = raw?.split(SEP) ?? [];
    const modules = parse<Record<string, ModuleProgress>>(p, {});
    return {
      ready: raw !== null,
      progress: new Map(Object.entries(modules)),
      activity: parse<ActivityLog>(a, {}),
    };
  }, [raw]);
}
