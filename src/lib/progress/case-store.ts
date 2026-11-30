"use client";
// Case-study work, saved in this browser as the learner types so it can be resumed.
import { useMemo, useSyncExternalStore } from "react";
import { emptyCase, type CaseProgress } from "@/lib/practice/case-session";
import { PROGRESS_EVENT, write } from "./store";

export const CASES_KEY = "datapath:v1:cases";
type Cases = Record<string, CaseProgress>;

function parse(raw: string | null): Cases {
  try {
    return raw ? (JSON.parse(raw) as Cases) : {};
  } catch {
    return {};
  }
}
function snapshot(): string {
  try {
    return localStorage.getItem(CASES_KEY) ?? "{}";
  } catch {
    return "{}";
  }
}
export const readCases = () => parse(snapshot());

export function writeCase(caseId: string, progress: CaseProgress) {
  write(CASES_KEY, { ...readCases(), [caseId]: progress });
}

/** Starts a case over. */
export const resetCase = (caseId: string) =>
  writeCase(caseId, { ...emptyCase(), updatedAt: new Date().toISOString() });

function subscribe(onChange: () => void) {
  window.addEventListener(PROGRESS_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(PROGRESS_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}
const serverSnapshot = () => null;

/** Live case progress. `ready` is false during server rendering and hydration. */
export function useCases() {
  const raw = useSyncExternalStore(subscribe, snapshot, serverSnapshot);
  return useMemo(() => ({ ready: raw !== null, cases: parse(raw) }), [raw]);
}
