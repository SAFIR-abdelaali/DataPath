import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getAllCases, getTrack } from "@/lib/content";
import { PageHeader } from "@/components/layout/page-header";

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
          <li
            key={c.id}
            className="border-line bg-surface-1 flex flex-wrap items-center justify-between gap-4 rounded-lg border p-4"
          >
            <div className="min-w-0 flex-1 basis-72">
              <h2 className="m-0 text-lg">{c.title}</h2>
              <p className="text-ink-secondary m-0 text-sm">{c.role}</p>
              <p className="text-ink-muted m-0 mt-1 font-mono text-xs">
                {getTrack(c.track)?.title} · {c.steps.length} steps · ~{c.estimatedMinutes} min
              </p>
            </div>
            <Button asChild variant="secondary" className="border-accent/60 text-accent">
              <Link href={`/practice/cases/${c.id}`} className="no-underline">
                Solve case <ArrowRight size={16} aria-hidden />
                <span className="sr-only">: {c.title}</span>
              </Link>
            </Button>
          </li>
        ))}
      </ul>
    </>
  );
}
