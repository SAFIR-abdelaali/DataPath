import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { getAllCases, getTrack } from "@/lib/content";
import { PageHeader } from "@/components/layout/page-header";
import { LevelBadge } from "@/components/ui/badges";
import { CaseStatus } from "@/components/cases/case-status";

export const metadata: Metadata = {
  title: "Case studies",
  description: "Multi-step interview case studies with rubrics and model answers.",
};

export default function CasesPage() {
  return (
    <>
      <PageHeader eyebrow="Practice" title="Case studies">
        A scenario, a few exhibits and a chain of decisions. Each step unlocks after the one before, and the
        model answer appears once you have committed to yours.
      </PageHeader>
      <ul className="m-0 grid max-w-4xl list-none gap-3 p-0">
        {getAllCases().map((c) => (
          <li key={c.id} className="border-line bg-surface-1 rounded-lg border p-4">
            <Link
              href={`/practice/cases/${c.id}`}
              className="font-display text-ink inline-flex items-center gap-2 text-lg font-semibold no-underline hover:underline"
            >
              {c.title} <ArrowRight size={16} className="text-accent" aria-hidden />
            </Link>
            <p className="text-ink-secondary m-0 text-sm">{c.role}</p>
            <div className="mt-2 flex flex-wrap items-center gap-3">
              <LevelBadge level={c.level} />
              <CaseStatus
                caseId={c.id}
                steps={c.steps.map(({ id, type, rubric }) => ({ id, type, rubric, hints: [] }))}
              />
              <span className="text-ink-muted font-mono text-xs">
                {getTrack(c.track)?.title} · {c.steps.length} steps · ~{c.estimatedMinutes} min
              </span>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
