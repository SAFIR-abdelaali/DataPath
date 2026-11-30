"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { RotateCcw, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/primitives";
import { Skeleton } from "@/components/ui/feedback";
import { Html } from "@/components/practice/html";
import {
  caseReducer,
  caseScore,
  currentStep,
  emptyCase,
  stepPoints,
  stepProgress,
  stepScore,
  type CaseAction,
} from "@/lib/practice/case-session";
import type { Debrief, PreparedStep } from "@/lib/practice/case-view";
import { readCases, resetCase, useCases, writeCase } from "@/lib/progress/case-store";
import { recordActivity } from "@/lib/progress/store";
import { StepCard, stepHeadingId } from "./step-card";

const DEBRIEF_ID = "debrief-title";

export function CaseWorkspace({
  caseId,
  steps,
  debrief,
  moduleId,
}: {
  caseId: string;
  steps: PreparedStep[];
  debrief: Debrief;
  /** Credited with the day's activity when a step is submitted. */
  moduleId: string;
}) {
  const { ready, cases } = useCases();
  const [restarting, setRestarting] = useState(false);
  const [round, setRound] = useState(0);
  // the element to move focus to once the next render has drawn it
  const focus = useRef<string | null>(null);

  useEffect(() => {
    if (!focus.current) return;
    const el = document.getElementById(focus.current);
    focus.current = null;
    el?.focus({ preventScroll: true });
    el?.scrollIntoView({ block: "nearest" });
  });

  if (!ready) {
    return (
      <div role="status" aria-label="Loading your saved work" className="grid gap-4">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-72" />
      </div>
    );
  }

  const progress = cases[caseId] ?? emptyCase();
  const current = currentStep(steps, progress);
  const total = caseScore(steps, progress);
  const submitted = progress.status === "submitted";

  function dispatch(action: CaseAction) {
    const before = readCases()[caseId] ?? emptyCase();
    const after = caseReducer(steps, before, action, new Date());
    if (after === before) return;
    if (action.type === "submit-step") {
      recordActivity(moduleId);
      focus.current = stepHeadingId(action.stepId);
    }
    if (action.type === "assess") {
      const next = steps[currentStep(steps, after)];
      focus.current = next ? stepHeadingId(next.id) : "submit-case";
    }
    if (action.type === "submit-case") focus.current = DEBRIEF_ID;
    writeCase(caseId, after);
  }

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
        <h2 className="m-0 text-xl">{submitted ? "Your submission" : "Steps"}</h2>
        <p className="text-ink-secondary m-0 text-sm" role="status">
          {total.finished} of {steps.length} finished ·{" "}
          <span className="font-mono tabular-nums">
            {total.score}/{total.max}
          </span>{" "}
          points
        </p>
        {(total.finished > 0 || Object.keys(progress.steps).length > 0) && (
          <Button variant="ghost" size="sm" className="ml-auto" onClick={() => setRestarting(true)}>
            <RotateCcw size={14} aria-hidden /> Start over
          </Button>
        )}
      </div>
      <p className="text-ink-muted m-0 text-xs">
        Your work is saved in this browser as you go, so you can leave and resume.
      </p>

      <ol className="m-0 grid list-none gap-3 p-0" key={round}>
        {steps.map((step, i) => (
          <StepCard
            key={step.id}
            step={step}
            index={i}
            locked={i > current}
            open={!submitted && i === current - 1}
            progress={stepProgress(progress, step.id)}
            score={stepScore(step, progress)}
            dispatch={dispatch}
          />
        ))}
      </ol>

      {!submitted && current === steps.length && (
        <div className="border-accent bg-accent-soft flex flex-wrap items-center gap-3 rounded-lg border p-4">
          <p className="text-ink m-0 flex-1 text-sm">
            Every step is finished. Submitting locks your work and opens the full debrief.
          </p>
          <Button id="submit-case" onClick={() => dispatch({ type: "submit-case" })}>
            <Send size={16} aria-hidden /> Submit case
          </Button>
        </div>
      )}

      {submitted && (
        <section aria-labelledby={DEBRIEF_ID} className="grid gap-4">
          <h2 id={DEBRIEF_ID} tabIndex={-1} className="m-0 text-2xl outline-none">
            Debrief: {total.score} of {total.max} points
          </h2>
          <table className="m-0 w-full text-sm">
            <thead>
              <tr>
                <th scope="col">Step</th>
                <th scope="col">Hints used</th>
                <th scope="col">Points</th>
              </tr>
            </thead>
            <tbody>
              {steps.map((s, i) => (
                <tr key={s.id}>
                  <th scope="row" className="font-normal">
                    Step {i + 1}
                  </th>
                  <td className="font-mono tabular-nums">{stepProgress(progress, s.id).hintsShown}</td>
                  <td className="font-mono tabular-nums">
                    {stepScore(s, progress)} / {stepPoints(s)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="border-line bg-surface-1 rounded-lg border p-4">
            <h3 className="mt-0 text-base">Model answer</h3>
            <Html html={debrief.modelAnswerHtml} />
          </div>
          {(
            [
              ["How a strong candidate structures it", debrief.structure, "ol"],
              ["Common mistakes", debrief.mistakes, "ul"],
              ["Interviewer follow-ups", debrief.followUps, "ul"],
            ] as const
          ).map(([title, items, Tag]) => (
            <div key={title} className="border-line bg-surface-1 rounded-lg border p-4">
              <h3 className="mt-0 text-base">{title}</h3>
              <Tag className="m-0">
                {items.map((html, i) => (
                  <li key={i}>
                    <Html as="span" html={html} />
                  </li>
                ))}
              </Tag>
            </div>
          ))}
          <p className="m-0 text-sm">
            <Link href="/practice/cases">Pick another case</Link>
          </p>
        </section>
      )}

      <Dialog open={restarting} onOpenChange={setRestarting}>
        <DialogContent
          title="Start this case over?"
          description="Your answers, hints and self-assessments for this case are erased."
          className="max-w-md"
        >
          <div className="mt-4 flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setRestarting(false)}>
              Keep my work
            </Button>
            <Button
              onClick={() => {
                resetCase(caseId);
                setRound((r) => r + 1);
                setRestarting(false);
              }}
            >
              Start over
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
