"use client";
import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Check, CheckCircle2, Undo2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LevelUp } from "@/components/ui/celebration";
import { StateBadge } from "@/components/ui/badges";
import { useProgress } from "@/lib/progress/use-progress";
import { syncedProgressStore } from "@/lib/progress/store";
import { completedIds, completesLevel, nodeState, type ModuleNode } from "@/lib/progress/derive";

/** The learner's state for one module. Renders nothing until progress has loaded. */
export function ModuleState({ module, published }: { module: ModuleNode; published: string[] }) {
  const { ready, progress } = useProgress();
  if (!ready) return null;
  return <StateBadge state={nodeState(module, progress, new Set(published))} />;
}

/** Prerequisite links with a check mark on the ones already completed. */
export function PrerequisiteList({ items }: { items: { id: string; title: string; href: string }[] }) {
  const { progress } = useProgress();
  return (
    <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
      {items.map((p) => {
        const done = progress.get(p.id)?.status === "completed";
        return (
          <li key={p.id}>
            <Link
              href={p.href}
              className="border-line bg-surface-1 text-ink-secondary hover:text-ink inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs no-underline"
            >
              {done && <Check size={12} strokeWidth={2.5} className="text-good" aria-hidden />}
              {p.title}
              {done && <span className="sr-only">(completed)</span>}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

/**
 * Manual completion. The practice engine (Prompt 4) will also complete a module when its quiz
 * is passed; until then the learner decides.
 */
export function CompleteModule({
  moduleId,
  trackModules,
  trackTitle,
}: {
  moduleId: string;
  trackModules: ModuleNode[];
  trackTitle: string;
}) {
  const { ready, progress } = useProgress();
  const [celebrate, setCelebrate] = useState(false);
  const done = progress.get(moduleId)?.status === "completed";
  const level = trackModules.find((m) => m.id === moduleId)?.level ?? 0;

  async function complete() {
    const leveledUp = completesLevel(trackModules, moduleId, completedIds(progress));
    await syncedProgressStore.setModule({ moduleId, status: "completed", progressPct: 100 });
    if (leveledUp) setCelebrate(true);
    else toast.success("Lesson marked as complete");
  }

  return (
    <div className="border-line bg-surface-1 flex flex-wrap items-center justify-between gap-3 rounded-lg border p-4">
      <div>
        <p className="text-ink m-0 font-semibold">{done ? "Completed" : "Finished this lesson?"}</p>
        <p className="text-ink-secondary m-0 text-sm">
          {done
            ? "It now unlocks the modules that depend on it."
            : "Mark it complete to unlock the modules that depend on it."}
        </p>
      </div>
      {done ? (
        <div className="flex items-center gap-2">
          <CheckCircle2 size={20} className="text-good" aria-hidden />
          <Button variant="ghost" size="sm" onClick={() => void syncedProgressStore.reopenModule(moduleId)}>
            <Undo2 size={14} aria-hidden /> Mark as not complete
          </Button>
        </div>
      ) : (
        <Button onClick={() => void complete()} disabled={!ready}>
          <Check size={16} aria-hidden /> Mark as complete
        </Button>
      )}
      <LevelUp open={celebrate} onOpenChange={setCelebrate} level={level} trackTitle={trackTitle} />
    </div>
  );
}
