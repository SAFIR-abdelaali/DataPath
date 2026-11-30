"use client";
import { useEffect } from "react";
import { localProgressStore } from "@/lib/progress/store";
import { readHistory } from "@/lib/progress/practice-store";

/**
 * Marks the module as in progress when opened (and records today's activity). A quiz passed
 * before the lesson was ever opened completes the module now.
 */
export function ModuleProgressTracker({ moduleId }: { moduleId: string }) {
  useEffect(() => {
    async function track() {
      await localProgressStore.setModule({ moduleId, status: "in_progress", progressPct: 10 });
      if (!readHistory().passed[moduleId]) return;
      await localProgressStore.setModule({ moduleId, status: "completed", progressPct: 100 });
    }
    void track();
  }, [moduleId]);
  return null;
}
