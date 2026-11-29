"use client";
// ProgressStore abstraction (ARCHITECTURE.md §9). Guests use localStorage; signed-in users also sync
// through server actions. Local writes always happen first, so the UI never waits on the network.
import { saveModuleProgress, loadRemoteProgress } from "@/app/actions/progress";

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
}

const KEY = "datapath:v1:module-progress";

function readLocal(): Record<string, ModuleProgress> {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "{}") as Record<string, ModuleProgress>;
  } catch {
    return {};
  }
}
function writeLocal(all: Record<string, ModuleProgress>) {
  try {
    localStorage.setItem(KEY, JSON.stringify(all));
  } catch {
    // storage full or blocked (private mode): progress simply isn't persisted
  }
}

const rank: Record<ModuleStatus, number> = { not_started: 0, in_progress: 1, completed: 2 };

export const localProgressStore: ProgressStore = {
  async getAll() {
    return Object.values(readLocal());
  },
  async setModule(p) {
    const all = readLocal();
    const prev = all[p.moduleId];
    // Never downgrade a completed module just because the lesson was reopened.
    if (prev && rank[prev.status] > rank[p.status]) return;
    all[p.moduleId] = {
      ...p,
      progressPct: Math.max(p.progressPct, prev?.progressPct ?? 0),
      updatedAt: new Date().toISOString(),
    };
    writeLocal(all);
  },
};

/** Local-first store that mirrors writes to Supabase when the user is signed in. */
export const syncedProgressStore: ProgressStore = {
  async getAll() {
    const local = readLocal();
    const remote = await loadRemoteProgress().catch(() => null);
    if (remote?.ok) {
      for (const r of remote.data.modules) {
        const l = local[r.moduleId];
        if (!l || l.updatedAt < r.updatedAt) local[r.moduleId] = { ...r, status: r.status as ModuleStatus };
      }
      writeLocal(local);
    }
    return Object.values(local);
  },
  async setModule(p) {
    await localProgressStore.setModule(p);
    const merged = readLocal()[p.moduleId];
    if (merged)
      void saveModuleProgress({
        moduleId: merged.moduleId,
        status: merged.status,
        progressPct: merged.progressPct,
      }).catch(() => undefined);
  },
};
