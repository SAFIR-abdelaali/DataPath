import Link from "next/link";
import type { Metadata } from "next";
import { getAllModules, getMcqs, isAuthored, moduleHref } from "@/lib/content";
import { Md } from "@/components/content/mdx";

export const metadata: Metadata = {
  title: "Question bank",
  description: "Every DataPath multiple-choice question with full explanations.",
};

/** Static question bank. The interactive engine (modes, scoring, SRS) replaces this in Prompt 4. */
export default function McqBankPage() {
  const modules = getAllModules().filter(isAuthored);
  return (
    <>
      <h1>Question bank</h1>
      <p className="muted">
        Answer in your head, then open the explanation. Every option has its own explanation.
      </p>
      {modules.map((m) => (
        <section key={m.id} id={m.id} aria-labelledby={`h-${m.id}`}>
          <h2 id={`h-${m.id}`}>
            <Link href={moduleHref(m)}>{m.title}</Link>
          </h2>
          <ol>
            {getMcqs(m.id).map((q) => (
              <li key={q.id} id={q.id} style={{ marginBottom: "1.25rem" }}>
                <p className="muted">
                  {q.type} · difficulty {q.difficulty}/5 · ~{q.estimatedSeconds}s
                </p>
                <Md>{q.stem}</Md>
                <ul style={{ listStyle: "none", paddingLeft: 0 }}>
                  {q.options.map((o) => (
                    <li key={o.id}>
                      <strong>{o.id.toUpperCase()}.</strong> <Md>{o.text}</Md>
                    </li>
                  ))}
                </ul>
                <details>
                  <summary>Show answer and explanations</summary>
                  {q.type === "ordering" && q.correctOrder && (
                    <p>Correct order: {q.correctOrder.map((x) => x.toUpperCase()).join(" → ")}</p>
                  )}
                  <ul>
                    {q.options.map((o) => (
                      <li key={o.id}>
                        <strong>
                          {o.id.toUpperCase()}{" "}
                          {q.type !== "ordering" && (o.isCorrect ? "(correct)" : "(incorrect)")}:
                        </strong>{" "}
                        <Md>{o.explanation}</Md>
                      </li>
                    ))}
                  </ul>
                  <Md>{q.explanation}</Md>
                </details>
              </li>
            ))}
          </ol>
        </section>
      ))}
    </>
  );
}
