"use client";
import { useId, useState } from "react";
import { Check, ChevronDown, Lightbulb, Lock, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badges";
import { Correction } from "@/components/practice/correction";
import { Html } from "@/components/practice/html";
import {
  HINT_COST,
  isAnswered,
  isFinished,
  needsSelfAssessment,
  parseNumber,
  stepPoints,
  stepScore,
  type CaseAction,
  type StepProgress,
} from "@/lib/practice/case-session";
import { LEVEL_LABEL, type PreparedStep } from "@/lib/practice/case-view";
import { cn } from "@/lib/utils";

const TYPE_LABEL = {
  choice: "Choose the best approach",
  numeric: "Calculate",
  written: "Written answer",
  design: "Design trade-off",
} as const;

export const stepHeadingId = (id: string) => `step-${id}-title`;

const field = "border-line bg-surface-0 text-ink rounded-md border p-2";

function Hints({
  step,
  progress,
  dispatch,
}: {
  step: PreparedStep;
  progress: StepProgress;
  dispatch: (a: CaseAction) => void;
}) {
  const shown = progress.hintsShown;
  return (
    <div>
      {shown > 0 && (
        <ol className="m-0 mb-2 grid list-none gap-2 p-0" aria-label="Revealed hints">
          {step.hints.slice(0, shown).map((h, i) => (
            <li key={i} className="border-line bg-surface-2 flex gap-2 rounded-md border px-3 py-2 text-sm">
              <Lightbulb size={16} className="text-warning mt-1 shrink-0" aria-hidden />
              <span className="sr-only">Hint {i + 1}: </span>
              <Html html={h} />
            </li>
          ))}
        </ol>
      )}
      {!progress.submitted && shown < step.hints.length && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => dispatch({ type: "hint", stepId: step.id })}
        >
          <Lightbulb size={14} aria-hidden /> Reveal hint {shown + 1} of {step.hints.length} (costs{" "}
          {HINT_COST * 100}% of this step)
        </Button>
      )}
    </div>
  );
}

/** The unanswered step: its input, hints and submit button. */
function AnswerForm({
  step,
  progress,
  dispatch,
}: {
  step: PreparedStep;
  progress: StepProgress;
  dispatch: (a: CaseAction) => void;
}) {
  const stored = progress.answer;
  const id = useId();
  // typed text stays local, so the cursor never jumps; every change is also saved
  const [text, setText] = useState(stored && "text" in stored ? stored.text : "");
  const [number, setNumber] = useState(stored && "value" in stored ? String(stored.value) : "");
  const selected = stored && "selected" in stored ? stored.selected : [];
  const multi = step.options.filter((o) => o.isCorrect).length > 1;
  const unreadable = number.trim() !== "" && !Number.isFinite(parseNumber(number));

  return (
    <form
      className="grid gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        dispatch({ type: "submit-step", stepId: step.id });
      }}
    >
      {step.type === "choice" && (
        <fieldset className="m-0 grid min-w-0 gap-2 border-0 p-0" aria-labelledby={stepHeadingId(step.id)}>
          {multi && <p className="text-ink-muted m-0 text-xs">Select all that apply.</p>}
          {step.options.map((o) => {
            const on = selected.includes(o.id);
            return (
              <label
                key={o.id}
                className={cn(
                  "flex cursor-pointer items-start gap-3 rounded-md border p-3 transition-colors",
                  "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[var(--focus)]",
                  on ? "border-accent bg-accent-soft" : "border-line hover:bg-surface-3",
                )}
              >
                <input
                  type={multi ? "checkbox" : "radio"}
                  name={id}
                  value={o.id}
                  checked={on}
                  className="mt-1 shrink-0 accent-[var(--accent)]"
                  onChange={() => {
                    const next = !multi
                      ? [o.id]
                      : on
                        ? selected.filter((x) => x !== o.id)
                        : [...selected, o.id];
                    dispatch({ type: "answer", stepId: step.id, answer: { selected: next } });
                  }}
                />
                <Html as="span" html={o.html} className="text-ink min-w-0 text-sm" />
              </label>
            );
          })}
        </fieldset>
      )}

      {step.type === "numeric" && (
        <div className="grid gap-1">
          <label htmlFor={id} className="text-ink text-sm font-medium">
            Your answer{step.numeric?.unit ? ` (${step.numeric.unit})` : ""}
          </label>
          <input
            id={id}
            type="text"
            inputMode="decimal"
            autoComplete="off"
            value={number}
            aria-invalid={unreadable}
            aria-describedby={unreadable ? `${id}-error` : undefined}
            className={cn(field, "h-10 w-48 font-mono")}
            onChange={(e) => {
              setNumber(e.target.value);
              const value = parseNumber(e.target.value);
              dispatch({
                type: "answer",
                stepId: step.id,
                answer: Number.isFinite(value) ? { value } : undefined,
              });
            }}
          />
          {unreadable && (
            <p id={`${id}-error`} className="text-critical-ink m-0 text-xs">
              Enter a number, for example 0.78 or 1,200.
            </p>
          )}
        </div>
      )}

      {needsSelfAssessment(step) && (
        <div className="grid gap-1">
          <label htmlFor={id} className="text-ink text-sm font-medium">
            Your answer
          </label>
          <textarea
            id={id}
            rows={step.type === "design" ? 10 : 7}
            maxLength={20000}
            value={text}
            className={cn(field, "w-full text-sm leading-relaxed")}
            onChange={(e) => {
              setText(e.target.value);
              dispatch({ type: "answer", stepId: step.id, answer: { text: e.target.value } });
            }}
          />
          <p className="text-ink-muted m-0 text-xs">
            Saved as you type. Next you compare it with a model answer and tick what you covered.
          </p>
        </div>
      )}

      <Hints step={step} progress={progress} dispatch={dispatch} />
      <div>
        <Button type="submit" disabled={!isAnswered(step, progress.answer)}>
          {needsSelfAssessment(step) ? "Submit and compare" : "Submit answer"}
        </Button>
      </div>
    </form>
  );
}

/** The learner ticks the rubric items their answer meets. */
function SelfAssessment({ step, dispatch }: { step: PreparedStep; dispatch: (a: CaseAction) => void }) {
  const [met, setMet] = useState<string[]>([]);
  return (
    <form
      className="grid gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        dispatch({ type: "assess", stepId: step.id, met });
      }}
    >
      <fieldset className="m-0 grid gap-2 border-0 p-0">
        <legend className="text-ink mb-1 p-0 text-sm font-semibold">
          Tick what your answer actually covers
        </legend>
        {step.rubric.map((r) => (
          <label
            key={r.id}
            className="border-line flex cursor-pointer items-start gap-3 rounded-md border p-3"
          >
            <input
              type="checkbox"
              checked={met.includes(r.id)}
              onChange={(e) => setMet((m) => (e.target.checked ? [...m, r.id] : m.filter((x) => x !== r.id)))}
              className="mt-1 shrink-0 accent-[var(--accent)]"
            />
            <span className="min-w-0 flex-1 text-sm">{r.criterion}</span>
            <Badge className="shrink-0">
              {LEVEL_LABEL[r.level]} · {r.points} pts
            </Badge>
          </label>
        ))}
      </fieldset>
      <div>
        <Button type="submit">Save self-assessment</Button>
      </div>
    </form>
  );
}

/** What a submitted step shows: the verdict or comparison, and the model answer. */
function Review({
  step,
  progress,
  dispatch,
}: {
  step: PreparedStep;
  progress: StepProgress;
  dispatch: (a: CaseAction) => void;
}) {
  const answer = progress.answer;
  const right = progress.autoScore === 1;
  const verdict = (
    <p
      className={cn(
        "m-0 flex items-center gap-2 rounded-md border-2 px-3 py-2 text-sm font-semibold",
        right ? "border-good" : "border-critical",
      )}
    >
      {right ? (
        <Check size={18} className="text-good" aria-hidden />
      ) : (
        <X size={18} className="text-critical" aria-hidden />
      )}
      {right ? "Correct" : "Not correct"}
    </p>
  );
  const model = (
    <div className="border-line bg-surface-2 rounded-md border px-3 py-2">
      <p className="text-ink m-0 text-xs font-semibold">Model answer</p>
      <Html html={step.modelAnswerHtml} className="text-ink-secondary text-sm" />
    </div>
  );

  if (step.type === "choice") {
    return (
      <div className="grid gap-3">
        {verdict}
        <Correction
          heading="Model answer"
          answer={answer && "selected" in answer ? answer : null}
          question={{
            type: step.options.filter((o) => o.isCorrect).length > 1 ? "multi" : "single",
            options: step.options,
            explanationHtml: step.modelAnswerHtml,
          }}
        />
      </div>
    );
  }
  if (step.type === "numeric") {
    return (
      <div className="grid gap-3">
        {verdict}
        <p className="m-0 text-sm">
          You answered{" "}
          <strong className="font-mono">{answer && "value" in answer ? answer.value : "—"}</strong>. Accepted:{" "}
          <strong className="font-mono">{step.numeric?.answer}</strong>
          {step.numeric && step.numeric.tolerance > 0 && ` ± ${step.numeric.tolerance}`}
          {step.numeric?.unit && ` ${step.numeric.unit}`}.
        </p>
        {model}
      </div>
    );
  }

  const text = answer && "text" in answer ? answer.text : "";
  return (
    <div className="grid gap-3">
      <div className="border-line rounded-md border px-3 py-2">
        <p className="text-ink m-0 text-xs font-semibold">Your answer</p>
        <p className="m-0 mt-1 text-sm break-words whitespace-pre-wrap">{text}</p>
      </div>
      {model}
      {progress.met === undefined ? (
        <SelfAssessment step={step} dispatch={dispatch} />
      ) : (
        <ul className="m-0 grid list-none gap-1 p-0" aria-label="Your self-assessment">
          {step.rubric.map((r) => {
            const met = progress.met!.includes(r.id);
            return (
              <li key={r.id} className="border-line flex items-start gap-2 border-b py-1.5 text-sm">
                {met ? (
                  <Check size={16} className="text-good mt-0.5 shrink-0" aria-hidden />
                ) : (
                  <X size={16} className="text-ink-muted mt-0.5 shrink-0" aria-hidden />
                )}
                <span className="min-w-0 flex-1">
                  <span className="sr-only">{met ? "Covered: " : "Not covered: "}</span>
                  {r.criterion}
                </span>
                <span className="text-ink-muted shrink-0 font-mono text-xs">
                  {met ? r.points : 0}/{r.points}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export function StepCard({
  step,
  index,
  locked,
  open,
  progress,
  score,
  dispatch,
}: {
  step: PreparedStep;
  index: number;
  locked: boolean;
  /** Finished steps collapse, except the one just finished. */
  open: boolean;
  progress: StepProgress;
  score: ReturnType<typeof stepScore>;
  dispatch: (a: CaseAction) => void;
}) {
  const title = (
    <h3
      id={stepHeadingId(step.id)}
      tabIndex={-1}
      className="m-0 flex flex-wrap items-center gap-2 text-base outline-none"
    >
      Step {index + 1}{" "}
      <span className="text-ink-muted font-sans text-sm font-normal">{TYPE_LABEL[step.type]}</span>
    </h3>
  );

  if (locked) {
    return (
      <li className="border-line text-ink-muted flex items-center gap-3 rounded-lg border border-dashed p-4">
        <Lock size={16} aria-hidden />
        <div>
          {title}
          <p className="m-0 text-sm">Locked. Finish step {index} to open it.</p>
        </div>
      </li>
    );
  }

  const done = isFinished(step, { steps: { [step.id]: progress }, status: "draft", updatedAt: "" });
  const body = (
    <div className="grid gap-3">
      <Html html={step.promptHtml} className="text-ink" />
      {progress.submitted ? (
        <>
          <Review step={step} progress={progress} dispatch={dispatch} />
          <Hints step={step} progress={progress} dispatch={dispatch} />
        </>
      ) : (
        <AnswerForm step={step} progress={progress} dispatch={dispatch} />
      )}
    </div>
  );

  return (
    <li className="border-line bg-surface-1 min-w-0 rounded-lg border">
      {done ? (
        <details className="group" open={open}>
          <summary className="flex cursor-pointer list-none items-center gap-3 p-4 [&::-webkit-details-marker]:hidden">
            <Check size={18} className="text-good shrink-0" aria-hidden />
            <div className="min-w-0 flex-1">{title}</div>
            <span className="text-ink-secondary font-mono text-xs tabular-nums">
              {score}/{stepPoints(step)} pts
            </span>
            <ChevronDown size={16} className="text-ink-muted group-open:rotate-180" aria-hidden />
          </summary>
          <div className="px-4 pb-4">{body}</div>
        </details>
      ) : (
        <div className="grid gap-3 p-4">
          <div className="flex items-center justify-between gap-3">
            {title}
            <span className="text-ink-muted font-mono text-xs">{stepPoints(step)} pts</span>
          </div>
          {body}
        </div>
      )}
    </li>
  );
}
