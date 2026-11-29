import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import "katex/dist/katex.min.css";
import { getAllCases, getCase, getTrack } from "@/lib/content";
import { Md } from "@/components/content/mdx";
import { Badge, LevelBadge } from "@/components/ui/badges";
import { FocusableOverflow } from "@/components/ui/focusable-overflow";

export const dynamicParams = false;
export function generateStaticParams() {
  return getAllCases().map((c) => ({ case: c.id }));
}
export async function generateMetadata({ params }: { params: Promise<{ case: string }> }): Promise<Metadata> {
  const c = getCase((await params).case);
  return c ? { title: c.title, description: c.role } : {};
}

const disclosure = "border-line border-t pt-3 mt-3";
const summary = "text-accent cursor-pointer text-sm font-medium";

/** Read-only case view. The step-unlocking workspace is built in Prompt 4. */
export default async function CasePage({ params }: { params: Promise<{ case: string }> }) {
  const c = getCase((await params).case);
  if (!c) notFound();
  const lists = [
    { title: "How a strong candidate structures it", items: c.strongAnswerStructure, ordered: true },
    { title: "Common mistakes", items: c.commonMistakes, ordered: false },
    { title: "Interviewer follow-ups", items: c.interviewerFollowUps, ordered: false },
  ];
  return (
    <article id="case-study">
      <FocusableOverflow targetId="case-study" />
      <nav aria-label="Breadcrumb" className="text-sm">
        <Link href="/practice/cases">All case studies</Link>
      </nav>
      <h1 className="mt-3">{c.title}</h1>
      <div className="flex flex-wrap items-center gap-3">
        <LevelBadge level={c.level} />
        <span className="text-ink-muted font-mono text-xs">
          {getTrack(c.track)?.title} · ~{c.estimatedMinutes} min
        </span>
      </div>

      <div className="mt-4 gap-8 lg:grid lg:grid-cols-2">
        {/* scenario and data: stays in view beside the steps on wide screens */}
        <div className="min-w-0 lg:sticky lg:top-20 lg:max-h-[calc(100vh-6rem)] lg:self-start lg:overflow-y-auto lg:pr-2">
          <p className="text-ink border-accent border-l-2 pl-3 font-medium">{c.role}</p>
          <Md>{c.scenario}</Md>
          {c.exhibits.map((e) => (
            <section key={e.id} className="border-line bg-surface-1 my-4 rounded-lg border p-4">
              <h2 className="mt-0 text-base">{e.title}</h2>
              <p className="text-ink-muted text-sm">{e.description}</p>
              {e.columns && e.rows && (
                <div className="overflow-x-auto" role="region" aria-label={`${e.title} data`} tabIndex={0}>
                  <table className="m-0 w-full text-sm">
                    <thead>
                      <tr>
                        {e.columns.map((col) => (
                          <th scope="col" key={col.name} title={col.description}>
                            {col.name}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {e.rows.map((r, i) => (
                        <tr key={i}>
                          {r.map((v, j) => (
                            <td key={j}>{String(v)}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          ))}
        </div>

        <div className="min-w-0">
          <h2 className="mt-4">Steps</h2>
          <ol className="m-0 grid list-none gap-4 p-0">
            {c.steps.map((s, i) => (
              <li key={s.id} className="border-line bg-surface-1 rounded-lg border p-4">
                <div className="flex items-center gap-2">
                  <span className="text-ink-muted font-mono text-xs">Step {i + 1}</span>
                  <Badge>{s.type}</Badge>
                </div>
                <div data-scroll-label={`Step ${i + 1} prompt`} className="overflow-x-auto">
                  <Md>{s.prompt}</Md>
                </div>
                {s.options && (
                  <ul className="m-0 grid list-none gap-2 p-0">
                    {s.options.map((o) => (
                      <li key={o.id} className="border-line flex gap-3 rounded-md border px-3 py-2 text-sm">
                        <span className="text-ink-muted font-mono text-xs uppercase">{o.id}</span>
                        {o.text}
                      </li>
                    ))}
                  </ul>
                )}
                <details className={disclosure}>
                  <summary className={summary}>Hints</summary>
                  <ol>
                    {s.hints.map((h) => (
                      <li key={h}>{h}</li>
                    ))}
                  </ol>
                </details>
                <details className={disclosure}>
                  <summary className={summary}>Model answer and rubric</summary>
                  <div data-scroll-label={`Step ${i + 1} model answer`} className="overflow-x-auto text-sm">
                    <Md>{s.modelAnswer}</Md>
                  </div>
                  <ul className="m-0 list-none p-0 text-sm">
                    {s.rubric.map((r) => (
                      <li key={r.id} className="border-line flex gap-2 border-b py-1.5">
                        <Badge className="h-fit shrink-0">
                          {r.level} · {r.points} pts
                        </Badge>
                        {r.criterion}
                      </li>
                    ))}
                  </ul>
                </details>
              </li>
            ))}
          </ol>
          <details className="border-line bg-surface-1 mt-4 rounded-lg border p-4">
            <summary className={summary}>Full model answer, structure, mistakes and follow-ups</summary>
            <div data-scroll-label="Full model answer" className="overflow-x-auto">
              <Md>{c.modelAnswer}</Md>
            </div>
            {lists.map((l) => {
              const Tag = l.ordered ? "ol" : "ul";
              return (
                <div key={l.title}>
                  <h3>{l.title}</h3>
                  <Tag>
                    {l.items.map((x) => (
                      <li key={x}>{x}</li>
                    ))}
                  </Tag>
                </div>
              );
            })}
          </details>
        </div>
      </div>
    </article>
  );
}
