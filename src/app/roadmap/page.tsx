import Link from "next/link";
import type { Metadata } from "next";
import { getCurriculum, getModule, getTracks, isAuthored, moduleHref, trackHref } from "@/lib/content";
import { PageHeader } from "@/components/layout/page-header";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Roadmap",
  description: "The DataPath learning path, chapter by chapter.",
};

const DOT = { foundations: "bg-fnd", "data-scientist": "bg-ds", "data-engineer": "bg-de" } as const;

export default function RoadmapPage() {
  const { graph } = getCurriculum();
  const tracks = getTracks();
  return (
    <>
      <PageHeader eyebrow="All tracks" title="Roadmap">
        Start with the foundations, from the first math onward, then follow either career path. Each chapter
        builds on the ones before it. Published lessons are marked with a filled dot.
      </PageHeader>

      <div className="grid gap-4 lg:grid-cols-3">
        {tracks.map((t) => (
          <section
            key={t.id}
            aria-labelledby={`r-${t.id}`}
            className="border-line bg-surface-1 rounded-lg border p-4"
          >
            <h2 id={`r-${t.id}`} className="mt-0 flex items-center gap-2 text-lg">
              <span aria-hidden className={cn("size-2 rounded-full", DOT[t.id])} />
              <Link href={trackHref(t.id)} className="text-ink">
                {t.title}
              </Link>
            </h2>
            {t.chapters.map((chapter, index) => {
              const mods = chapter.modules.map((id) => getModule(id)!);
              return (
                <details key={chapter.id} open={index === 0} className="border-line border-t py-2">
                  <summary className="text-ink cursor-pointer text-sm font-medium">
                    {index + 1} · {chapter.title}{" "}
                    <span className="text-ink-muted font-mono text-xs">({mods.length})</span>
                  </summary>
                  <ul className="m-0 list-none p-0 pt-1">
                    {mods.map((m) => (
                      <li key={m.id} className="flex items-baseline gap-2 py-0.5 text-sm">
                        <span
                          aria-hidden
                          className={cn(
                            "size-1.5 shrink-0 translate-y-[-1px] rounded-full border",
                            isAuthored(m) ? "bg-ink-secondary border-ink-secondary" : "border-ink-muted",
                          )}
                        />
                        <Link href={moduleHref(m)} className="text-ink-secondary hover:text-ink">
                          {m.title}
                          {isAuthored(m) && <span className="sr-only"> (published)</span>}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </details>
              );
            })}
          </section>
        ))}
      </div>

      <details className="border-line bg-surface-1 mt-6 rounded-lg border p-4">
        <summary className="text-accent cursor-pointer text-sm font-medium">
          The whole path as one list
        </summary>
        <ol className="text-sm">
          {graph.topologicalOrder.map((id) => {
            const m = getModule(id)!;
            return (
              <li key={id}>
                <Link href={moduleHref(m)}>{m.title}</Link>{" "}
              </li>
            );
          })}
        </ol>
      </details>
    </>
  );
}
