import { notFound } from "next/navigation";
import type { Metadata } from "next";
import "katex/dist/katex.min.css";
import { getAllCases, getCase } from "@/lib/content";
import { Md } from "@/components/content/mdx";

export const dynamicParams = false;
export function generateStaticParams() {
  return getAllCases().map((c) => ({ case: c.id }));
}
export async function generateMetadata({ params }: { params: Promise<{ case: string }> }): Promise<Metadata> {
  const c = getCase((await params).case);
  return c ? { title: c.title, description: c.role } : {};
}

/** Read-only case view. The split-pane, step-unlocking workspace is built in Prompt 4. */
export default async function CasePage({ params }: { params: Promise<{ case: string }> }) {
  const c = getCase((await params).case);
  if (!c) notFound();
  return (
    <article>
      <p className="muted">
        Case study · {c.track} · level {c.level} · ~{c.estimatedMinutes} min
      </p>
      <h1>{c.title}</h1>
      <p>
        <em>{c.role}</em>
      </p>
      <Md>{c.scenario}</Md>
      {c.exhibits.map((e) => (
        <section key={e.id} className="card">
          <h2>{e.title}</h2>
          <p className="muted">{e.description}</p>
          {e.columns && e.rows && (
            <div className="table-scroll">
              <table>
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
      <h2>Steps</h2>
      <ol>
        {c.steps.map((s) => (
          <li key={s.id} style={{ marginBottom: "1.5rem" }}>
            <p className="muted">{s.type}</p>
            <Md>{s.prompt}</Md>
            {s.options && (
              <ul style={{ listStyle: "none", paddingLeft: 0 }}>
                {s.options.map((o) => (
                  <li key={o.id}>
                    <strong>{o.id.toUpperCase()}.</strong> {o.text}
                  </li>
                ))}
              </ul>
            )}
            <details>
              <summary>Hints</summary>
              <ol>
                {s.hints.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ol>
            </details>
            <details>
              <summary>Model answer and rubric</summary>
              <Md>{s.modelAnswer}</Md>
              <ul>
                {s.rubric.map((r) => (
                  <li key={r.id}>
                    [{r.level}, {r.points} pts] {r.criterion}
                  </li>
                ))}
              </ul>
            </details>
          </li>
        ))}
      </ol>
      <details>
        <summary>Full model answer, structure, mistakes and follow-ups</summary>
        <Md>{c.modelAnswer}</Md>
        <h3>How a strong candidate structures it</h3>
        <ol>
          {c.strongAnswerStructure.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ol>
        <h3>Common mistakes</h3>
        <ul>
          {c.commonMistakes.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
        <h3>Interviewer follow-ups</h3>
        <ul>
          {c.interviewerFollowUps.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
      </details>
    </article>
  );
}
