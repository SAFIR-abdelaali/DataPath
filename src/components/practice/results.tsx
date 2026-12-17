"use client";
import { useEffect, useRef } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Check, ChevronDown, CircleSlash, RotateCcw, Share2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CountUp, Reveal } from "@/components/ui/motion-extras";
import { summarize, topicBreakdown, type SessionState } from "@/lib/practice/session";
import { MODE_LABEL, shareQuery, type ShareResult } from "@/lib/practice/share";
import type { PracticeModule } from "@/lib/content/practice";
import { cn } from "@/lib/utils";
import { Correction } from "./correction";
import { Html, plainText } from "./html";
import { clock } from "./session-view";

async function share(result: ShareResult) {
  const url = `${location.origin}/practice/share?${shareQuery(result)}`;
  try {
    if (navigator.share) {
      await navigator.share({ title: "My DataPath result", url });
      return;
    }
    await navigator.clipboard.writeText(url);
    toast.success("Link copied");
  } catch (error) {
    // closing the share sheet is not a failure
    if ((error as Error).name !== "AbortError") toast.error("Could not share. The link is in the console.");
    console.info(url);
  }
}

export function Results({
  state,
  modules,
  onRetry,
  onAgain,
}: {
  state: SessionState;
  modules: Map<string, PracticeModule>;
  onRetry: (ids: string[]) => void;
  onAgain: () => void;
}) {
  const summary = summarize(state);
  const { by, topics } = topicBreakdown(state);
  const score = Math.round(summary.accuracy * 100);
  const tracks = [...new Set(state.questions.map((q) => q.track))];
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    heading.current?.focus();
    window.scrollTo({ top: 0 });
  }, []);

  return (
    <div className="mx-auto grid max-w-3xl gap-5">
      <h1 ref={heading} tabIndex={-1} className="m-0 text-3xl outline-none">
        {MODE_LABEL[state.mode]} results
      </h1>
      <p role="status" className="sr-only">
        You scored {score} percent: {summary.correct} of {summary.asked} correct.
      </p>

      {summary.asked === 0 ? (
        <p className="text-ink-secondary">The session ended before any question was answered.</p>
      ) : (
        <Reveal className="border-line bg-surface-1 flex flex-wrap items-center gap-x-8 gap-y-4 rounded-lg border p-5">
          <dl className="m-0 grid flex-1 grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-3">
            {[
              { term: "Score", value: <CountUp value={score} />, of: "%" },
              { term: "Correct", value: <CountUp value={summary.correct} />, of: ` / ${summary.asked}` },
              { term: "Time", value: clock(summary.durationMs) },
            ].map((s) => (
              <div key={s.term}>
                <dt className="text-ink-muted font-mono text-[11px] tracking-widest uppercase">{s.term}</dt>
                <dd className="font-display text-ink m-0 text-2xl font-semibold">
                  {s.value}
                  {s.of && <span className="text-ink-muted text-lg">{s.of}</span>}
                </dd>
              </div>
            ))}
          </dl>
        </Reveal>
      )}

      <div className="flex flex-wrap gap-2">
        {summary.missed.length > 0 && (
          <Button onClick={() => onRetry(summary.missed)}>
            <RotateCcw size={16} aria-hidden /> Retry {summary.missed.length} missed
          </Button>
        )}
        <Button variant={summary.missed.length ? "secondary" : "primary"} onClick={onAgain}>
          New session
        </Button>
        {summary.asked > 0 && (
          <Button
            variant="ghost"
            onClick={() =>
              void share({
                score,
                correct: summary.correct,
                total: summary.asked,
                mode: state.mode,
                track: tracks.length === 1 ? tracks[0]! : "all",
              })
            }
          >
            <Share2 size={16} aria-hidden /> Share result
          </Button>
        )}
      </div>
      {topics.length > 0 && (
        <section aria-labelledby="topics-h">
          <h3 id="topics-h">{by === "module" ? "Score by module" : "Score by topic"}</h3>
          <table className="m-0 w-full text-sm">
            <thead>
              <tr>
                <th scope="col">{by === "module" ? "Module" : "Topic"}</th>
                <th scope="col">Score</th>
              </tr>
            </thead>
            <tbody>
              {topics.map((t) => (
                <tr key={t.key}>
                  <th scope="row" className="font-normal">
                    {by === "module" ? (modules.get(t.key)?.title ?? t.key) : t.key.replace(/-/g, " ")}
                  </th>
                  <td className="font-mono tabular-nums">
                    {Math.round(t.score * 10) / 10} of {t.total}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      {state.responses.length > 0 && (
        <section aria-labelledby="review-h">
          <h3 id="review-h">Review every question</h3>
          <ol className="m-0 grid list-none gap-2 p-0">
            {state.responses.map((r, i) => {
              const q = state.questions.find((x) => x.id === r.questionId)!;
              const verdict = r.correct
                ? { Icon: Check, label: "Correct", cls: "text-good-ink" }
                : r.answer
                  ? r.partial > 0
                    ? { Icon: CircleSlash, label: "Partly correct", cls: "text-ink" }
                    : { Icon: X, label: "Not correct", cls: "text-critical-ink" }
                  : { Icon: CircleSlash, label: "Not answered", cls: "text-ink-muted" };
              return (
                <li key={r.questionId}>
                  <details
                    className="border-line bg-surface-1 group rounded-lg border"
                    open={i === state.responses.findIndex((x) => !x.correct)}
                  >
                    <summary className="flex cursor-pointer list-none items-start gap-3 p-3 [&::-webkit-details-marker]:hidden">
                      <verdict.Icon
                        size={18}
                        strokeWidth={2.5}
                        className={cn("mt-0.5 shrink-0", verdict.cls)}
                        aria-hidden
                      />
                      <span className="min-w-0 flex-1 text-sm">
                        <span className={cn("block text-xs font-semibold", verdict.cls)}>
                          {i + 1}. {verdict.label}
                        </span>
                        <span className="text-ink line-clamp-2">{plainText(q.stemHtml)}</span>
                      </span>
                      <ChevronDown
                        size={16}
                        className="text-ink-muted mt-1 shrink-0 group-open:rotate-180"
                        aria-hidden
                      />
                    </summary>
                    <div className="border-line border-t p-3">
                      <Html html={q.stemHtml} className="text-ink mb-3" />
                      <Correction question={q} answer={r.answer} />
                      {modules.get(q.moduleId) && (
                        <p className="m-0 mt-3 text-sm">
                          <Link href={`${modules.get(q.moduleId)!.href}#lesson`}>
                            Read the lesson: {modules.get(q.moduleId)!.title}
                          </Link>
                        </p>
                      )}
                    </div>
                  </details>
                </li>
              );
            })}
          </ol>
        </section>
      )}
    </div>
  );
}
