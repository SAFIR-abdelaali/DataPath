"use client";
import { useEffect, useMemo, useSyncExternalStore } from "react";
import { emptyHistory, type PracticeHistory } from "@/lib/practice/history";
import { PRACTICE_KEY, syncPractice } from "./practice-store";
import { PROGRESS_EVENT } from "./store";

function subscribe(onChange: () => void) {
  window.addEventListener(PROGRESS_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(PROGRESS_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}
function snapshot(): string {
  try {
    return localStorage.getItem(PRACTICE_KEY) ?? "{}";
  } catch {
    return "{}";
  }
}
const serverSnapshot = () => null;

/** Live practice history. `ready` is false during server rendering and hydration. */
export function usePractice() {
  const raw = useSyncExternalStore(subscribe, snapshot, serverSnapshot);
  useEffect(() => {
    void syncPractice();
  }, []);
  return useMemo(() => {
    let history: PracticeHistory = emptyHistory();
    try {
      if (raw) history = { ...history, ...(JSON.parse(raw) as Partial<PracticeHistory>) };
    } catch {
      // corrupted storage reads as no history
    }
    return { ready: raw !== null, history };
  }, [raw]);
}
