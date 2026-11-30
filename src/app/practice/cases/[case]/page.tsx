import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import "katex/dist/katex.min.css";
import { getAllCases, getCase, getTrack } from "@/lib/content";
import { prepareCase } from "@/lib/content/practice";
import { Md } from "@/components/content/mdx";
import { LevelBadge } from "@/components/ui/badges";
import { FocusableOverflow } from "@/components/ui/focusable-overflow";
import { ExhibitChart } from "@/components/charts/exhibit-chart";
import { CaseLayout } from "@/components/cases/case-layout";
import { CaseWorkspace } from "@/components/cases/case-workspace";
import type { CaseStudy } from "@content/schema";

export const dynamicParams = false;
export function generateStaticParams() {
  return getAllCases().map((c) => ({ case: c.id }));
}
export async function generateMetadata({ params }: { params: Promise<{ case: string }> }): Promise<Metadata> {
  const c = getCase((await params).case);
  return c ? { title: c.title, description: c.role } : {};
}

type Exhibit = CaseStudy["exhibits"][number];

/** A chart exhibit reads its first column as the x axis and the numeric columns after it as series. */
function chartData(e: Exhibit) {
  const [x, ...rest] = e.columns ?? [];
  if (e.kind !== "chart" || !x || !e.rows?.length) return null;
  return {
    title: e.title,
    x: x.name,
    labels: e.rows.map((r) => String(r[0])),
    series: rest.map((c, i) => ({ name: c.name, values: e.rows!.map((r) => Number(r[i + 1])) })),
  };
}

function ExhibitView({ exhibit: e }: { exhibit: Exhibit }) {
  const chart = chartData(e);
  return (
    <section className="border-line bg-surface-1 my-4 rounded-lg border p-4">
      <h2 className="mt-0 text-base">{e.title}</h2>
      <p className="text-ink-muted text-sm">{e.description}</p>
      {chart ? (
        <ExhibitChart data={chart} />
      ) : (
        e.columns &&
        e.rows && (
          <div className="overflow-x-auto" role="region" aria-label={`${e.title} data`} tabIndex={0}>
            <table className="m-0 w-full text-sm">
              <thead>
                <tr>
                  {e.columns.map((col) => (
                    <th scope="col" key={col.name} title={col.description}>
                      {col.name.replace(/_/g, " ")}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {e.rows.map((r, i) => (
                  <tr key={i}>
                    {r.map((v, j) => (
                      <td key={j}>{v === null ? "none" : String(v)}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      )}
    </section>
  );
}

export default async function CasePage({ params }: { params: Promise<{ case: string }> }) {
  const c = getCase((await params).case);
  if (!c) notFound();
  const { steps, debrief } = prepareCase(c);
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
      <CaseLayout
        scenario={
          <>
            <p className="text-ink border-accent border-l-2 pl-3 font-medium">{c.role}</p>
            <Md>{c.scenario}</Md>
            {c.exhibits.map((e) => (
              <ExhibitView key={e.id} exhibit={e} />
            ))}
          </>
        }
        workspace={<CaseWorkspace steps={steps} debrief={debrief} caseId={c.id} moduleId={c.moduleIds[0]!} />}
      />
    </article>
  );
}
