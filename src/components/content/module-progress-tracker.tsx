"use client";
import { useEffect } from "react";
import { syncedProgressStore } from "@/lib/progress/store";

/** Marks the module as in progress when opened (and records today's activity). */
export function ModuleProgressTracker({ moduleId }: { moduleId: string }) {
  useEffect(() => {
    void syncedProgressStore.setModule({ moduleId, status: "in_progress", progressPct: 10 });
  }, [moduleId]);
  return null;
}
