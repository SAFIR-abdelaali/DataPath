"use client";
// ProgressStore abstraction (ARCHITECTURE.md §9). There are no accounts: progress lives in this
// browser's localStorage only.
import { localDay, type ActivityLog } from "./derive";

export type ModuleStatus = "not_started" | "in_progress" | "completed";
export interface ModuleProgress {
  moduleId: string;
  status: ModuleStatus;
  progressPct: number;
  updatedAt: string;
}

export interface ProgressStore {
  getAll(): Promise<ModuleProgress[]>;
  setModule(p: Omit<ModuleProgress, "updatedAt">): Promise<void>;
  /** The only way to move a module backwards: the learner un-marks a completed lesson. */
  reopenModule(moduleId: string): Promise<void>;
}

export const PROGRESS_KEY = "datapath:v1:module-progress";
export const ACTIVITY_KEY = "datapath:v1:activity";
/** Fired on `window` after every local write, so open views re-read storage. */
export const PROGRESS_EVENT = "datapath:progress";
function readLocal(): Record<string, ModuleProgress> {
  try {
    return JSON.parse(localStorage.getItem(PROGRESS_KEY) ?? "{}") as Record<string, ModuleProgress>;
  } catch {
    return {};
  }
}
export function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    window.dispatchEvent(new Event(PROGRESS_EVENT));
  } catch {
    // storage full or blocked (private mode): progress simply isn't persisted
  }
}

/** Notes that a module was studied today (drives the streak and the activity heatmap). */
export function recordActivity(moduleId: string, now = new Date()) {
  let log: ActivityLog = {};
  try {
    log = JSON.parse(localStorage.getItem(ACTIVITY_KEY) ?? "{}") as ActivityLog;
  } catch {
    log = {};
  }
  const day = localDay(now);
  const ids = log[day] ?? [];
  if (ids.includes(moduleId)) return;
  write(ACTIVITY_KEY, { ...log, [day]: [...ids, moduleId] });
}

const rank: Record<ModuleStatus, number> = { not_started: 0, in_progress: 1, completed: 2 };

export const localProgressStore: ProgressStore = {
  async getAll() {
    return Object.values(readLocal());
  },
  async setModule(p) {
    recordActivity(p.moduleId);
    const all = readLocal();
    const prev = all[p.moduleId];
    // Never downgrade a completed module just because the lesson was reopened.
    if (prev && rank[prev.status] > rank[p.status]) return;
    write(PROGRESS_KEY, {
      ...all,
      [p.moduleId]: {
        ...p,
        progressPct: Math.max(p.progressPct, prev?.progressPct ?? 0),
        updatedAt: new Date().toISOString(),
      },
    });
  },
  async reopenModule(moduleId) {
    const all = readLocal();
    if (!all[moduleId]) return;
    write(PROGRESS_KEY, {
      ...all,
      [moduleId]: { moduleId, status: "in_progress", progressPct: 10, updatedAt: new Date().toISOString() },
    });
  },
};
