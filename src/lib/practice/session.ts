// The quiz session state machine. Pure: every action carries its own timestamp.
//
//   answering ──submit──▶ feedback ──next──▶ answering … ──▶ done          (learn-style modes)
//   answering ──submit / skip──▶ answering … ──▶ done                      (timed mode)
//   any ──finish──▶ done                                                    (quit or time up)
import { gradeMcq, questionPlugins } from "./grading";
import type { PracticeQuestion } from "./question";
import { points } from "./scoring";
import type { Mode } from "./select";
import type { McqAnswer } from "./types";

export interface Response {
  questionId: string;
  /** null when the learner skipped it or ran out of time. */
  answer: McqAnswer | null;
  correct: boolean;
  partial: number;
  timeMs: number;
  points: number;
}

export interface SessionState {
  mode: Mode;
  /** Questions in the order asked, options already shuffled. */
  questions: PracticeQuestion[];
  index: number;
  phase: "answering" | "feedback" | "done";
  /** The unsubmitted answer. For ordering, null means "left as presented". */
  draft: McqAnswer | null;
  responses: Response[];
  /** Consecutive fully correct answers. */
  streak: number;
  startedAt: number;
  questionStartedAt: number;
  finishedAt: number | null;
  /** Multiplies each question's time allowance in timed mode (1, 1.5 or 2). */
  timeFactor: number;
  /** When the countdown ends; null outside timed mode. */
  deadline: number | null;
}

export type SessionAction =
  | { type: "choose"; optionId: string }
  | { type: "reorder"; order: string[] }
  | { type: "submit"; now: number }
  | { type: "skip"; now: number }
  | { type: "next"; now: number }
  | { type: "finish"; now: number; timedOut?: boolean };

export function startSession(
  mode: Mode,
  questions: PracticeQuestion[],
  now: number,
  timeFactor = 1,
): SessionState {
  const limit = questions.reduce((s, q) => s + q.estimatedSeconds * 1000 * timeFactor, 0);
  return {
    mode,
    questions,
    index: 0,
    phase: questions.length ? "answering" : "done",
    draft: null,
    responses: [],
    streak: 0,
    startedAt: now,
    questionStartedAt: now,
    finishedAt: null,
    timeFactor,
    deadline: mode === "timed" ? now + limit : null,
  };
}

export const currentQuestion = (s: SessionState): PracticeQuestion | undefined => s.questions[s.index];

/** The draft as it would be graded (an untouched ordering is the presented order). */
export function effectiveAnswer(s: SessionState): McqAnswer | undefined {
  const q = currentQuestion(s);
  if (q?.type === "ordering") return s.draft ?? { order: q.options.map((o) => o.id) };
  return s.draft ?? undefined;
}

export function canSubmit(s: SessionState): boolean {
  const q = currentQuestion(s);
  return !!q && s.phase === "answering" && questionPlugins[q.type].isAnswerComplete(q, effectiveAnswer(s));
}

const unanswered = (q: PracticeQuestion, timeMs: number): Response => ({
  questionId: q.id,
  answer: null,
  correct: false,
  partial: 0,
  timeMs,
  points: 0,
});

function advance(s: SessionState, now: number): SessionState {
  if (s.index + 1 >= s.questions.length) return { ...s, phase: "done", draft: null, finishedAt: now };
  return { ...s, index: s.index + 1, phase: "answering", draft: null, questionStartedAt: now };
}

export function sessionReducer(s: SessionState, a: SessionAction): SessionState {
  if (s.phase === "done") return s;
  const q = currentQuestion(s)!;

  switch (a.type) {
    case "choose": {
      if (s.phase !== "answering" || q.type === "ordering") return s;
      if (!q.options.some((o) => o.id === a.optionId)) return s;
      const picked = s.draft && "selected" in s.draft ? s.draft.selected : [];
      const selected =
        q.type === "single"
          ? [a.optionId]
          : picked.includes(a.optionId)
            ? picked.filter((id) => id !== a.optionId)
            : [...picked, a.optionId];
      return { ...s, draft: { selected } };
    }

    case "reorder":
      return s.phase === "answering" && q.type === "ordering" ? { ...s, draft: { order: a.order } } : s;

    case "submit": {
      if (!canSubmit(s)) return s;
      const answer = effectiveAnswer(s)!;
      const grade = gradeMcq(q, answer);
      const timeMs = Math.max(0, a.now - s.questionStartedAt);
      const response: Response = {
        questionId: q.id,
        answer,
        ...grade,
        timeMs,
        points: points({
          difficulty: q.difficulty,
          partial: grade.partial,
          streak: s.streak,
          ...(s.mode === "timed" ? { timeMs, timeLimitMs: q.estimatedSeconds * 1000 * s.timeFactor } : {}),
        }),
      };
      const next: SessionState = {
        ...s,
        responses: [...s.responses, response],
        streak: grade.correct ? s.streak + 1 : 0,
      };
      return s.mode === "timed" ? advance(next, a.now) : { ...next, phase: "feedback" };
    }

    case "skip": {
      if (s.phase !== "answering") return s;
      const response = unanswered(q, Math.max(0, a.now - s.questionStartedAt));
      return advance({ ...s, responses: [...s.responses, response], streak: 0 }, a.now);
    }

    case "next":
      return s.phase === "feedback" ? advance(s, a.now) : s;

    case "finish": {
      // when the clock runs out, everything not yet answered counts against the score
      const rest = a.timedOut ? s.questions.slice(s.responses.length).map((x) => unanswered(x, 0)) : [];
      return {
        ...s,
        responses: [...s.responses, ...rest],
        phase: "done",
        draft: null,
        finishedAt: a.now,
      };
    }
  }
}

// ---------- summary ----------
export const PASS_MARK = 0.7;

export interface TopicResult {
  key: string;
  score: number;
  total: number;
}

export function summarize(s: SessionState) {
  const asked = s.responses.length;
  const credit = s.responses.reduce((n, r) => n + r.partial, 0);
  return {
    asked,
    correct: s.responses.filter((r) => r.correct).length,
    answered: s.responses.filter((r) => r.answer).length,
    /** Mean credit over the questions asked, 0 to 1. */
    accuracy: asked ? credit / asked : 0,
    points: s.responses.reduce((n, r) => n + r.points, 0),
    maxBasePoints: s.responses.reduce(
      (n, r) => n + 10 * (s.questions.find((q) => q.id === r.questionId)?.difficulty ?? 0),
      0,
    ),
    durationMs: (s.finishedAt ?? s.startedAt) - s.startedAt,
    missed: s.responses.filter((r) => !r.correct).map((r) => r.questionId),
  };
}

/** A module quiz passes only when every question was asked and the mean credit reaches the mark. */
export function passedModuleQuiz(s: SessionState): boolean {
  return (
    s.mode === "module" && s.responses.length === s.questions.length && summarize(s).accuracy >= PASS_MARK
  );
}

/**
 * Results per topic, weakest first: by module when the session spans several, otherwise by tag.
 */
export function topicBreakdown(s: SessionState): { by: "module" | "tag"; topics: TopicResult[] } {
  const asked = s.responses.map((r) => ({ r, q: s.questions.find((q) => q.id === r.questionId)! }));
  const by = new Set(asked.map(({ q }) => q.moduleId)).size > 1 ? "module" : "tag";
  const totals = new Map<string, TopicResult>();
  for (const { r, q } of asked) {
    for (const key of by === "module" ? [q.moduleId] : q.tags) {
      const t = totals.get(key) ?? { key, score: 0, total: 0 };
      totals.set(key, { key, score: t.score + r.partial, total: t.total + 1 });
    }
  }
  const topics = [...totals.values()].sort(
    (a, b) => a.score / a.total - b.score / b.total || b.total - a.total || a.key.localeCompare(b.key),
  );
  return { by, topics };
}
