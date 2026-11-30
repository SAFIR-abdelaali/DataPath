"use client";
import { useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

const VIEWS = [
  ["scenario", "Scenario and data"],
  ["work", "Your work"],
] as const;

/** Scenario beside the workspace on wide screens; one at a time, with a switch, on narrow ones. */
export function CaseLayout({ scenario, workspace }: { scenario: ReactNode; workspace: ReactNode }) {
  const [view, setView] = useState<(typeof VIEWS)[number][0]>("scenario");
  return (
    <>
      <div
        role="group"
        aria-label="Show"
        className="border-line bg-surface-1 sticky top-26 z-20 mt-4 flex gap-1 rounded-md border p-1 lg:hidden"
      >
        {VIEWS.map(([id, label]) => (
          <button
            key={id}
            type="button"
            aria-pressed={view === id}
            onClick={() => setView(id)}
            className={cn(
              "flex-1 rounded px-3 py-2 text-sm",
              view === id ? "bg-surface-3 text-ink font-medium" : "text-ink-secondary",
            )}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="mt-4 gap-8 lg:grid lg:grid-cols-2">
        {/* stays in view beside the steps on wide screens */}
        <section
          aria-label="Scenario and data"
          tabIndex={0}
          className={cn(
            "min-w-0 lg:sticky lg:top-20 lg:block lg:max-h-[calc(100vh-6rem)] lg:self-start lg:overflow-y-auto lg:pr-2",
            view !== "scenario" && "hidden",
          )}
        >
          {scenario}
        </section>
        <div className={cn("min-w-0 lg:block", view !== "work" && "hidden")}>{workspace}</div>
      </div>
    </>
  );
}
