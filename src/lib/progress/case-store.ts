"use client";
// Case-study work, saved as the learner types so it can be resumed. Local first; signed-in
// learners are synced through server actions.
import { useEffect, useMemo, useSyncExternalStore } from "react";
import { loadCaseSubmissions, saveCaseSubmission } from "@/app/actions/progress";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { emptyCase, mergeCases, type CaseProgress } from "@/lib/practice/case-session";
import { claimLocalData, PROGRESS_EVENT, write } from "./store";

export const CASES_KEY = "datapath:v1:cases";
/** Uploads wait for a pause in typing. */
const PUSH_DELAY = 1500;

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

const pending = new Map<string, number>();

async function push(caseId: string) {
  const p = readCases()[caseId];
  if (!p) return;
  await saveCaseSubmission({ caseId, ...p }).catch(() => undefined); // retried on the next sync
}

export function writeCase(caseId: string, progress: CaseProgress) {
  write(CASES_KEY, { ...readCases(), [caseId]: progress });
  if (!isSupabaseConfigured) return;
  window.clearTimeout(pending.get(caseId));
  pending.set(
    caseId,
    window.setTimeout(() => void push(caseId), PUSH_DELAY),
  );
}

/** Starts a case over. The empty copy is newer, so it also replaces the saved one on the account. */
export const resetCase = (caseId: string) =>
  writeCase(caseId, { ...emptyCase(), updatedAt: new Date().toISOString() });

async function sync() {
  if (!isSupabaseConfigured) return;
  const remote = await loadCaseSubmissions().catch(() => null);
  if (!remote?.ok) return;
  claimLocalData(remote.data.userId);
  const theirs: Cases = Object.fromEntries(remote.data.cases.map(({ caseId, ...p }) => [caseId, p]));
  const merged = mergeCases(readCases(), theirs);
  write(CASES_KEY, merged);
  for (const [id, p] of Object.entries(merged)) {
    if (p.updatedAt > (theirs[id]?.updatedAt ?? "")) await push(id);
  }
}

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
  useEffect(() => {
    void sync();
  }, []);
  return useMemo(() => ({ ready: raw !== null, cases: parse(raw) }), [raw]);
}
