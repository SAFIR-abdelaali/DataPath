"use client";
import Link from "next/link";
import { ArrowRight, Check, CheckCircle2, Undo2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { StateBadge } from "@/components/ui/badges";
import { useProgress } from "@/lib/progress/use-progress";
import { syncedProgressStore } from "@/lib/progress/store";
import { clearPassed } from "@/lib/progress/practice-store";
import { nodeState, type ModuleNode } from "@/lib/progress/derive";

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

/** Passing the module quiz is how a lesson becomes complete (ARCHITECTURE.md §9). */
export function ModuleQuiz({ moduleId, questions }: { moduleId: string; questions: number }) {
  const { progress } = useProgress();
  const done = progress.get(moduleId)?.status === "completed";
  const href = `/practice/mcq?mode=module&module=${moduleId}`;

  return (
    <div className="border-line bg-surface-1 flex flex-wrap items-center justify-between gap-3 rounded-lg border p-4">
      <div className="min-w-0 flex-1 basis-64">
        <p className="text-ink m-0 flex items-center gap-2 font-semibold">
          {done && <CheckCircle2 size={18} className="text-good" aria-hidden />}
          {done ? "Completed" : "Finished this lesson?"}
        </p>
        <p className="text-ink-secondary m-0 text-sm">
          {done
            ? "It now unlocks the modules that depend on it."
            : `Score 70% on its ${questions}-question quiz to complete it and unlock what depends on it.`}
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button asChild variant={done ? "secondary" : "primary"}>
          <Link href={href} className="no-underline">
            {done ? "Retake the quiz" : "Take the module quiz"} <ArrowRight size={16} aria-hidden />
          </Link>
        </Button>
        {done && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              clearPassed(moduleId);
              void syncedProgressStore.reopenModule(moduleId);
            }}
          >
            <Undo2 size={14} aria-hidden /> Mark as not complete
          </Button>
        )}
      </div>
    </div>
  );
}
