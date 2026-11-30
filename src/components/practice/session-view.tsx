"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight, Check, CircleSlash, Clock, ExternalLink, Flag, Keyboard, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badges";
import { Dialog, DialogContent } from "@/components/ui/primitives";
import { StreakFlame } from "@/components/ui/gamification";
import {
  canSubmit,
  currentQuestion,
  effectiveAnswer,
  sessionReducer,
  type Response,
  type SessionAction,
  type SessionState,
} from "@/lib/practice/session";
import type { PracticeQuestion } from "@/lib/practice/question";
import { MODE_LABEL } from "@/lib/practice/share";
import type { PracticeModule } from "@/lib/content/practice";
import { recordAnswer } from "@/lib/progress/practice-store";
import { spring } from "@/styles/motion";
import { cn } from "@/lib/utils";
import { Correction } from "./correction";
import { FlagDialog } from "./flag-dialog";
import { Html } from "./html";
import { OrderingList } from "./ordering-list";
import { ShortcutsDialog, useShortcutsEnabled } from "./shortcuts";

export const clock = (ms: number) => {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

const WARNINGS = [60, 30, 10];

/** Counts down to the deadline and calls `onExpire` once. */
function Timer({ deadline, onExpire }: { deadline: number; onExpire: () => void }) {
  const [now, setNow] = useState(() => Date.now());
  const expire = useRef(onExpire);
  useEffect(() => {
    expire.current = onExpire;
  });
  useEffect(() => {
    const id = window.setInterval(() => {
      const t = Date.now();
      setNow(t);
      if (t >= deadline) {
        window.clearInterval(id);
        expire.current();
      }
    }, 250);
    return () => window.clearInterval(id);
  }, [deadline]);
  const left = deadline - now;
  const seconds = Math.ceil(left / 1000);
  const warning = WARNINGS.filter((w) => seconds <= w).at(-1);
  return (
    <>
      <span
        role="timer"
        aria-label="Time left"
        className={cn(
          "border-line inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 font-mono text-sm tabular-nums",
          warning ? "border-warning text-ink bg-surface-3 font-semibold" : "text-ink",
        )}
      >
        <Clock size={14} className={warning ? "text-warning" : "text-ink-muted"} aria-hidden />
        {clock(left)}
        {warning && <span className="font-sans text-xs">left</span>}
      </span>
      {/* announced only when a threshold is crossed, not every second */}
      <span role="status" className="sr-only">
        {warning ? `Under ${warning} seconds left.` : ""}
      </span>
    </>
  );
}

function Banner({ response, streak }: { response: Response; streak: number }) {
  const reduced = useReducedMotion() ?? false;
  const kind = response.correct ? "right" : response.partial > 0 ? "partial" : "wrong";
  const { Icon, label, box, icon } = {
    right: { Icon: Check, label: "Correct", box: "border-good", icon: "bg-good" },
    partial: { Icon: CircleSlash, label: "Partly correct", box: "border-warning", icon: "bg-warning" },
    wrong: { Icon: X, label: "Not correct", box: "border-critical", icon: "bg-critical" },
  }[kind];
  return (
    <motion.div
      initial={reduced ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn("bg-surface-1 flex items-center gap-3 rounded-lg border-2 p-3", box)}
    >
      <motion.span
        aria-hidden
        initial={reduced ? false : { scale: 0.3, rotate: kind === "wrong" ? 0 : -30 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={spring.snappy}
        className={cn("grid size-10 shrink-0 place-items-center rounded-full text-black", icon)}
      >
        <Icon size={22} strokeWidth={3} />
      </motion.span>
      <p className="font-display m-0 text-xl font-semibold">{label}</p>
      <p className="text-ink-secondary m-0 ml-auto text-right text-sm">
        <span className="text-ink font-mono font-semibold">+{response.points}</span> points
        {streak > 1 && <span className="block text-xs">{streak} correct in a row</span>}
      </p>
    </motion.div>
  );
}

function Choices({
  question,
  selected,
  onChoose,
  labelledBy,
}: {
  question: PracticeQuestion;
  selected: string[];
  onChoose: (id: string) => void;
  labelledBy: string;
}) {
  const multi = question.type === "multi";
  return (
    <fieldset className="m-0 min-w-0 border-0 p-0" aria-labelledby={labelledBy}>
      {multi && <p className="text-ink-muted mt-0 mb-2 text-xs">Select all that apply.</p>}
      <div className="grid gap-2">
        {question.options.map((o, i) => {
          const on = selected.includes(o.id);
          return (
            <label
              key={o.id}
              className={cn(
                "flex min-w-0 cursor-pointer items-start gap-3 rounded-md border p-3 transition-colors",
                "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[var(--focus)]",
                on ? "border-accent bg-accent-soft" : "border-line bg-surface-1 hover:bg-surface-3",
              )}
            >
              <input
                type={multi ? "checkbox" : "radio"}
                name="answer"
                value={o.id}
                checked={on}
                onChange={() => onChoose(o.id)}
                className="mt-1 shrink-0 accent-[var(--accent)]"
              />
              <Html as="span" html={o.html} className="text-ink min-w-0 flex-1 text-sm" />
              <kbd aria-hidden className="text-ink-muted hidden font-mono text-[11px] sm:inline">
                {i + 1}
              </kbd>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

export function SessionView({
  initial,
  modules,
  onDone,
}: {
  initial: SessionState;
  modules: Map<string, PracticeModule>;
  onDone: (state: SessionState) => void;
}) {
  const [state, setState] = useState(initial);
  const latest = useRef(initial);
  const [flagging, setFlagging] = useState(false);
  const [help, setHelp] = useState(false);
  const [quitting, setQuitting] = useState(false);
  const shortcuts = useShortcutsEnabled();
  const heading = useRef<HTMLHeadingElement>(null);
  const verdict = useRef<HTMLHeadingElement>(null);

  // Side effects live here, in event handlers, so each answer is recorded exactly once.
  function dispatch(action: SessionAction) {
    const before = latest.current;
    const after = sessionReducer(before, action);
    if (after === before) return;
    latest.current = after;
    for (const response of after.responses.slice(before.responses.length)) {
      const question = after.questions.find((q) => q.id === response.questionId)!;
      if (response.answer) recordAnswer(question, response);
    }
    if (after.phase === "done") onDone(after);
    else setState(after);
  }

  const question = currentQuestion(state)!;
  const lesson = modules.get(question.moduleId);
  const feedback = state.phase === "feedback" ? state.responses.at(-1) : undefined;
  const last = state.index + 1 === state.questions.length;
  const stemId = `stem-${question.id}`;
  const timed = state.mode === "timed";

  // move focus to what just appeared, so keyboard and screen-reader users follow along
  useEffect(() => {
    const target = state.phase === "feedback" ? verdict.current : heading.current;
    target?.focus({ preventScroll: true });
    target?.scrollIntoView({ block: "nearest" });
  }, [state.index, state.phase]);

  const onKey = useRef<(e: KeyboardEvent) => void>(() => {});
  useEffect(() => {
    onKey.current = (e) => {
      if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
      if (flagging || help || quitting) return;
      const target = e.target instanceof HTMLElement ? e.target : document.body;
      if (target.closest("textarea, select, input[type=text], input[type=search], [contenteditable=true]"))
        return;
      if (e.key === "Enter") {
        // controls keep their own Enter; elsewhere it submits or moves on
        if (target.closest("button, a, input, summary")) return;
        e.preventDefault();
        dispatch(
          latest.current.phase === "feedback"
            ? { type: "next", now: Date.now() }
            : { type: "submit", now: Date.now() },
        );
        return;
      }
      if (!shortcuts) return;
      const digit = /^[1-8]$/.test(e.key) ? Number(e.key) - 1 : -1;
      const option = digit >= 0 ? currentQuestion(latest.current)?.options[digit] : undefined;
      if (option) dispatch({ type: "choose", optionId: option.id });
      else if (e.key.toLowerCase() === "n") dispatch({ type: "next", now: Date.now() });
      else if (e.key.toLowerCase() === "f") setFlagging(true);
      else if (e.key === "?") setHelp(true);
      else return;
      e.preventDefault();
    };
  });
  useEffect(() => {
    const listen = (e: KeyboardEvent) => onKey.current(e);
    window.addEventListener("keydown", listen);
    return () => window.removeEventListener("keydown", listen);
  }, []);

  const draft = effectiveAnswer(state);

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="sr-only">Practice session</h1>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <p className="text-ink-secondary m-0 text-sm">
          <span className="text-ink font-medium">{MODE_LABEL[state.mode]}</span> · {state.index + 1} of{" "}
          {state.questions.length}
        </p>
        <div className="ml-auto flex flex-wrap items-center gap-2">
          {!timed && state.streak > 1 && <StreakFlame days={state.streak} unit="in a row" />}
          {state.deadline !== null && (
            <Timer
              deadline={state.deadline}
              onExpire={() => dispatch({ type: "finish", now: Date.now(), timedOut: true })}
            />
          )}
          <Button variant="ghost" size="icon" aria-label="Keyboard shortcuts" onClick={() => setHelp(true)}>
            <Keyboard size={16} aria-hidden />
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setQuitting(true)}>
            End session
          </Button>
        </div>
      </div>
      <div
        role="progressbar"
        aria-label="Session progress"
        aria-valuemin={0}
        aria-valuemax={state.questions.length}
        aria-valuenow={state.responses.length}
        className="bg-surface-3 mt-2 h-1.5 overflow-hidden rounded-full"
      >
        <div
          className="bg-accent h-full origin-left rounded-full transition-transform duration-300 motion-reduce:transition-none"
          style={{ transform: `scaleX(${state.responses.length / state.questions.length})` }}
        />
      </div>

      <article className="mt-5">
        <div className="flex flex-wrap items-center gap-2">
          <h2
            ref={heading}
            tabIndex={-1}
            className="text-ink-muted m-0 font-mono text-xs font-normal outline-none"
          >
            Question {state.index + 1}
          </h2>
          <Badge>Difficulty {question.difficulty}/5</Badge>
          {lesson && <Badge>{lesson.title}</Badge>}
        </div>
        <Html id={stemId} html={question.stemHtml} className="text-ink mt-2 mb-4 text-lg" />

        {feedback ? (
          <div className="grid gap-3">
            <h3 ref={verdict} tabIndex={-1} className="sr-only">
              {feedback.correct ? "Correct" : feedback.partial > 0 ? "Partly correct" : "Not correct"}.{" "}
              {feedback.points} points.
            </h3>
            <Banner response={feedback} streak={state.streak} />
            <Correction question={question} answer={feedback.answer} />
            <div className="border-line bg-surface-0/90 sticky bottom-0 flex flex-wrap items-center gap-2 border-t py-3 backdrop-blur">
              <Button onClick={() => dispatch({ type: "next", now: Date.now() })}>
                {last ? "See results" : "Next question"} <ArrowRight size={16} aria-hidden />
              </Button>
              {lesson && (
                <Button asChild variant="secondary">
                  <Link href={`${lesson.href}#lesson`} target="_blank" className="no-underline">
                    Read the lesson <ExternalLink size={14} aria-hidden />
                    <span className="sr-only">(opens in a new tab)</span>
                  </Link>
                </Button>
              )}
              <Button variant="ghost" className="ml-auto" onClick={() => setFlagging(true)}>
                <Flag size={14} aria-hidden /> Flag this question
              </Button>
            </div>
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              dispatch({ type: "submit", now: Date.now() });
            }}
          >
            {question.type === "ordering" ? (
              <OrderingList
                key={question.id}
                options={question.options}
                order={draft && "order" in draft ? draft.order : []}
                onChange={(order) => dispatch({ type: "reorder", order })}
                labelledBy={stemId}
              />
            ) : (
              <Choices
                question={question}
                selected={draft && "selected" in draft ? draft.selected : []}
                onChoose={(optionId) => dispatch({ type: "choose", optionId })}
                labelledBy={stemId}
              />
            )}
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <Button type="submit" disabled={!canSubmit(state)}>
                {timed ? (last ? "Submit and finish" : "Submit and continue") : "Submit answer"}
              </Button>
              {timed && (
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => dispatch({ type: "skip", now: Date.now() })}
                >
                  Skip
                </Button>
              )}
              <Button type="button" variant="ghost" className="ml-auto" onClick={() => setFlagging(true)}>
                <Flag size={14} aria-hidden /> Flag this question
              </Button>
            </div>
            {timed && (
              <p className="text-ink-muted text-xs">Corrections appear together when the session ends.</p>
            )}
          </form>
        )}
      </article>

      <FlagDialog key={question.id} questionId={question.id} open={flagging} onOpenChange={setFlagging} />
      <ShortcutsDialog open={help} onOpenChange={setHelp} />
      <Dialog open={quitting} onOpenChange={setQuitting}>
        <DialogContent
          title="End this session?"
          description={
            timed
              ? "Questions you have not answered count against your score."
              : "Your results cover the questions answered so far."
          }
          className="max-w-md"
        >
          <div className="mt-4 flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setQuitting(false)}>
              Keep going
            </Button>
            <Button onClick={() => dispatch({ type: "finish", now: Date.now(), timedOut: timed })}>
              End session
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
