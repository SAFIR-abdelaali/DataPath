import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import "katex/dist/katex.min.css";
import {
  getAllModules,
  getModule,
  getModuleContent,
  getLesson,
  getMcqs,
  getCasesForModule,
  getSource,
  moduleHref,
  parseModuleParams,
} from "@/lib/content";
import { Lesson, Md } from "@/components/content/mdx";
import { ModuleProgressTracker } from "@/components/content/module-progress-tracker";
import { LEVEL_NAMES } from "@/lib/utils";

type Params = { track: string; level: string; module: string };

export const dynamicParams = false;
export function generateStaticParams(): Params[] {
  return getAllModules().map((m) => {
    const [, ...rest] = moduleHref(m).split("/").filter(Boolean);
    return { track: m.track, level: rest[0]!, module: rest[1]! };
  });
}

function resolve(p: Params) {
  const parsed = parseModuleParams(p);
  const mod = parsed && getModule(parsed.moduleId);
  return mod && mod.level === parsed.level && mod.track === parsed.track ? mod : undefined;
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const mod = resolve(await params);
  return mod
    ? { title: mod.title, description: mod.summary, alternates: { canonical: moduleHref(mod) } }
    : {};
}

export default async function ModulePage({ params }: { params: Promise<Params> }) {
  const mod = resolve(await params);
  if (!mod) notFound();

  const prereqs = mod.prerequisites.map((id) => getModule(id)).filter((m) => m !== undefined);
  const header = (
    <>
      <p className="muted">
        {mod.track} · Level {mod.level} ({LEVEL_NAMES[mod.level]}) · {mod.estimatedMinutes} min
      </p>
      <h1>{mod.title}</h1>
      <p>{mod.summary}</p>
      {prereqs.length > 0 && (
        <p className="muted">
          Prerequisites:{" "}
          {prereqs.map((p, i) => (
            <span key={p.id}>
              {i > 0 && ", "}
              <Link href={moduleHref(p)}>{p.title}</Link>
            </span>
          ))}
        </p>
      )}
    </>
  );

  if (mod.status === "planned") {
    return (
      <article>
        {header}
        <section className="card">
          <h2>Coming soon</h2>
          <p>This module is planned. You will learn to:</p>
          <ul>
            {mod.objectives.map((o) => (
              <li key={o}>{o}</li>
            ))}
          </ul>
          <p className="muted">Interviewers ask: {mod.interviewPatterns.join(" · ")}</p>
        </section>
      </article>
    );
  }

  const content = getModuleContent(mod.id);
  const lesson = getLesson(mod.id);
  const mcqs = getMcqs(mod.id);
  const cases = getCasesForModule(mod.id);
  if (!content || !lesson) notFound();

  return (
    <article>
      <ModuleProgressTracker moduleId={mod.id} />
      {header}

      <section aria-labelledby="objectives">
        <h2 id="objectives">What you will learn</h2>
        <ul>
          {mod.objectives.map((o) => (
            <li key={o}>{o}</li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="lesson">
        <h2 id="lesson">Lesson</h2>
        <Lesson source={lesson.body} animations={content.animations} />
      </section>

      <section aria-labelledby="definitions">
        <h2 id="definitions">Key definitions</h2>
        <dl>
          {content.definitions.map((d) => (
            <div key={d.term} style={{ marginBottom: "0.75rem" }}>
              <dt>
                <strong>
                  <Md>{d.term}</Md>
                </strong>
              </dt>
              <dd>
                <Md>{d.definition}</Md>
                <p className="muted">In plain words: {d.plain}</p>
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {content.formulas.length > 0 && (
        <section aria-labelledby="formulas">
          <h2 id="formulas">Formulas</h2>
          {content.formulas.map((f) => (
            <div key={f.name} className="card">
              <h3>{f.name}</h3>
              <Md>{`$$\n${f.latex}\n$$`}</Md>
              <ul>
                {f.symbols.map((s) => (
                  <li key={s.symbol}>
                    <Md>{`$${s.symbol}$: ${s.meaning}`}</Md>
                  </li>
                ))}
              </ul>
              <p className="muted">{f.intuition}</p>
            </div>
          ))}
        </section>
      )}

      {content.comparisons.map((c) => (
        <section key={c.title} aria-label={c.title}>
          <h2>{c.title}</h2>
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th scope="col" />
                  {c.dimensions.map((d) => (
                    <th scope="col" key={d}>
                      {d}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {c.items.map((it) => (
                  <tr key={it.name}>
                    <th scope="row">{it.name}</th>
                    {it.values.map((v, i) => (
                      <td key={i}>{v}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Md>{`**Verdict:** ${c.verdict}`}</Md>
        </section>
      ))}

      <section aria-labelledby="examples">
        <h2 id="examples">Worked examples</h2>
        {content.workedExamples.map((w) => (
          <div key={w.title} className="card">
            <h3>{w.title}</h3>
            <Md>{w.problem}</Md>
            <details>
              <summary>Show solution</summary>
              <Md>{w.solution}</Md>
            </details>
          </div>
        ))}
      </section>

      <section aria-labelledby="pitfalls">
        <h2 id="pitfalls">Common interview pitfalls</h2>
        {content.pitfalls.map((p) => (
          <div key={p.title}>
            <h3>{p.title}</h3>
            <Md>{p.explanation}</Md>
            <p className="muted">What it signals: {p.interviewerSignal}</p>
          </div>
        ))}
      </section>

      <section aria-labelledby="practice">
        <h2 id="practice">Practice</h2>
        <p>
          {mcqs.length} questions for this module.{" "}
          <Link href={`/practice/mcq#${mod.id}`}>Go to this module&apos;s questions</Link>
        </p>
        {cases.length > 0 && (
          <ul>
            {cases.map((c) => (
              <li key={c.id}>
                Case study: <Link href={`/practice/cases/${c.id}`}>{c.title}</Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="reading">
        <h2 id="reading">Further reading</h2>
        <ul>
          {content.furtherReading.map((r) => (
            <li key={r.url}>
              <a href={r.url} rel="noopener noreferrer" target="_blank">
                {r.title}
              </a>{" "}
              <span className="muted">({getSource(r.sourceId)?.license ?? "see source"})</span>
            </li>
          ))}
        </ul>
        <p className="muted">Last reviewed {content.lastReviewedAt}.</p>
      </section>
    </article>
  );
}
