import Link from "next/link";
import type { Metadata } from "next";
import { Check, X } from "lucide-react";
import "katex/dist/katex.min.css";
import { getAllModules, getMcqs, isAuthored, moduleHref } from "@/lib/content";
import { Md } from "@/components/content/mdx";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badges";
import { FocusableOverflow } from "@/components/ui/focusable-overflow";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Question bank",
  description: "Every DataPath multiple-choice question with full explanations.",
};

const TYPE_LABEL = {
  single: "Single answer",
  multi: "Select all that apply",
  ordering: "Put in order",
} as const;

/** Every question on one page, for reading. Filters arrive with the bank browser (plan P4-C). */
export default function McqBankPage() {
  const modules = getAllModules().filter(isAuthored);
  return (
    <>
      <PageHeader eyebrow="Practice" title="Question bank">
        Every question with every explanation, for reading. To be scored,{" "}
        <Link href="/practice/mcq">start a practice session</Link>.
      </PageHeader>
      <nav aria-label="Jump to module" className="mb-4">
        <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
          {modules.map((m) => (
            <li key={m.id}>
              <a
                href={`#${m.id}`}
                className="border-line text-ink-secondary hover:text-ink inline-block rounded-full border px-3 py-1 text-xs no-underline"
              >
                {m.title}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <FocusableOverflow targetId="question-bank" />
      <div id="question-bank" className="max-w-4xl">
        {modules.map((m) => (
          <section key={m.id} id={m.id} aria-labelledby={`h-${m.id}`}>
            <h2 id={`h-${m.id}`}>
              <Link href={moduleHref(m)}>{m.title}</Link>
            </h2>
            <ol className="m-0 grid list-none gap-4 p-0">
              {getMcqs(m.id).map((q, i) => (
                <li key={q.id} id={q.id} className="border-line bg-surface-1 min-w-0 rounded-lg border p-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-ink-muted font-mono text-xs">Q{i + 1}</span>
                    <Badge>{TYPE_LABEL[q.type]}</Badge>
                    <Badge>Difficulty {q.difficulty}/5</Badge>
                    <span className="text-ink-muted font-mono text-xs">~{q.estimatedSeconds}s</span>
                  </div>
                  <div data-scroll-label={`Question ${i + 1}`} className="overflow-x-auto">
                    <Md>{q.stem}</Md>
                  </div>
                  <ul className="m-0 grid list-none gap-2 p-0">
                    {q.options.map((o) => (
                      <li key={o.id} className="border-line flex gap-3 rounded-md border px-3 py-1">
                        <span className="text-ink-muted mt-2 font-mono text-xs uppercase">{o.id}</span>
                        <div
                          data-scroll-label={`Option ${o.id.toUpperCase()}`}
                          className="min-w-0 overflow-x-auto text-sm"
                        >
                          <Md>{o.text}</Md>
                        </div>
                      </li>
                    ))}
                  </ul>
                  <details className="border-line mt-3 border-t pt-3">
                    <summary className="text-accent cursor-pointer text-sm font-medium">
                      Show answer and explanations
                    </summary>
                    {q.type === "ordering" && q.correctOrder && (
                      <p className="font-medium">
                        Correct order: {q.correctOrder.map((x) => x.toUpperCase()).join(" → ")}
                      </p>
                    )}
                    <ul className="m-0 mt-2 grid list-none gap-2 p-0">
                      {q.options.map((o) => {
                        const graded = q.type !== "ordering";
                        return (
                          <li
                            key={o.id}
                            className={cn(
                              "rounded-md border border-l-4 px-3 py-1 text-sm",
                              !graded && "border-line",
                              graded &&
                                (o.isCorrect ? "border-line border-l-good" : "border-line border-l-critical"),
                            )}
                          >
                            <p className="text-ink m-0 mt-1 flex items-center gap-1.5 font-medium">
                              {graded &&
                                (o.isCorrect ? (
                                  <Check size={14} className="text-good" aria-hidden />
                                ) : (
                                  <X size={14} className="text-critical" aria-hidden />
                                ))}
                              {o.id.toUpperCase()} {graded && (o.isCorrect ? "(correct)" : "(incorrect)")}
                            </p>
                            <div
                              data-scroll-label={`Explanation for option ${o.id.toUpperCase()}`}
                              className="text-ink-secondary overflow-x-auto"
                            >
                              <Md>{o.explanation}</Md>
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                    <div
                      data-scroll-label={`Explanation for question ${i + 1}`}
                      className="overflow-x-auto text-sm"
                    >
                      <Md>{q.explanation}</Md>
                    </div>
                  </details>
                </li>
              ))}
            </ol>
          </section>
        ))}
      </div>
    </>
  );
}
