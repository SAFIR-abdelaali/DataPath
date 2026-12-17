// A learner's work on one case study. Pure: every change returns a new state.
//
// Steps unlock in order. A step is finished once submitted and, for written and design steps,
// once the learner has assessed it against the rubric. The case is submitted when all are finished.
import { gradeCaseStep } from "./grading";
import type { CaseStep, CaseStepAnswer, GradableStep } from "./types";

/** The parts of a step that unlocking and scoring depend on. */
export type StepSpec = GradableStep &
  Pick<CaseStep, "id" | "rubric"> & {
    hints: readonly unknown[];
  };

export interface StepState {
  answer?: CaseStepAnswer | undefined;
  hintsShown: number;
  submitted: boolean;
  /** 0 or 1 for auto-graded steps. */
  autoScore?: number | undefined;
  /** Rubric item ids the learner says their answer meets; undefined until assessed. */
  met?: string[] | undefined;
}

export interface CaseState {
  steps: Record<string, StepState>;
  status: "draft" | "submitted";
}

/** Share of a step's points that each revealed hint costs. */
export const HINT_COST = 0.1;
export const MAX_ANSWER_CHARS = 20_000;

export const emptyCase = (): CaseState => ({ steps: {}, status: "draft" });

export const stepState = (p: CaseState, id: string): StepState =>
  p.steps[id] ?? { hintsShown: 0, submitted: false };

export const needsSelfAssessment = (step: Pick<StepSpec, "type">) =>
  step.type === "written" || step.type === "design";

export const isFinished = (step: StepSpec, p: CaseState) => {
  const s = stepState(p, step.id);
  return s.submitted && (!needsSelfAssessment(step) || s.met !== undefined);
};

/** Index of the first unfinished step; equals the step count when every step is finished. */
export function currentStep(steps: readonly StepSpec[], p: CaseState): number {
  const i = steps.findIndex((s) => !isFinished(s, p));
  return i < 0 ? steps.length : i;
}

export function isAnswered(step: StepSpec, answer: CaseStepAnswer | undefined): boolean {
  if (!answer) return false;
  if (step.type === "choice") return "selected" in answer && answer.selected.length > 0;
  if (step.type === "numeric") return "value" in answer && Number.isFinite(answer.value);
  return "text" in answer && answer.text.trim().length > 0;
}

/** Accepts "0.78", "0,78", "1,200" and "78%" (read as the number written, 78). */
export function parseNumber(input: string): number {
  let s = input.trim().replace(/[%$\s]/g, "");
  if (/^[+-]?\d{1,3}(,\d{3})+(\.\d+)?$/.test(s)) s = s.replaceAll(",", "");
  else s = s.replace(",", ".");
  return /^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(s) ? Number(s) : NaN;
}

export type CaseAction =
  | { type: "answer"; stepId: string; answer: CaseStepAnswer | undefined }
  | { type: "hint"; stepId: string }
  | { type: "submit-step"; stepId: string }
  | { type: "assess"; stepId: string; met: string[] }
  | { type: "submit-case" };

export function caseReducer(steps: readonly StepSpec[], p: CaseState, action: CaseAction): CaseState {
  if (p.status === "submitted") return p;
  const update = (next: Partial<CaseState>) => ({ ...p, ...next });

  if (action.type === "submit-case") {
    return currentStep(steps, p) === steps.length ? update({ status: "submitted" }) : p;
  }

  const index = steps.findIndex((s) => s.id === action.stepId);
  const step = steps[index];
  // a locked step accepts nothing
  if (!step || index > currentStep(steps, p)) return p;
  const mine = stepState(p, step.id);
  const set = (next: Partial<StepState>) =>
    update({ steps: { ...p.steps, [step.id]: { ...mine, ...next } } });

  switch (action.type) {
    case "answer": {
      if (mine.submitted) return p;
      const answer =
        action.answer && "text" in action.answer
          ? { text: action.answer.text.slice(0, MAX_ANSWER_CHARS) }
          : action.answer;
      return set({ answer });
    }
    case "hint":
      return mine.submitted || mine.hintsShown >= step.hints.length
        ? p
        : set({ hintsShown: mine.hintsShown + 1 });
    case "submit-step": {
      if (mine.submitted || !isAnswered(step, mine.answer)) return p;
      const grade = gradeCaseStep(step, mine.answer!);
      return set({ submitted: true, autoScore: grade.autoScore });
    }
    case "assess": {
      if (!mine.submitted || !needsSelfAssessment(step)) return p;
      const known = new Set(step.rubric.map((r) => r.id));
      return set({ met: [...new Set(action.met)].filter((id) => known.has(id)) });
    }
  }
}

export const stepPoints = (step: Pick<StepSpec, "rubric">) => step.rubric.reduce((s, r) => s + r.points, 0);

/** Points earned on a finished step, after the cost of its hints; 0 until finished. */
export function stepScore(step: StepSpec, p: CaseState): number {
  if (!isFinished(step, p)) return 0;
  const s = stepState(p, step.id);
  const max = stepPoints(step);
  const earned = needsSelfAssessment(step)
    ? step.rubric.filter((r) => s.met!.includes(r.id)).reduce((n, r) => n + r.points, 0)
    : (s.autoScore ?? 0) * max;
  return Math.round(Math.max(0, earned - HINT_COST * s.hintsShown * max) * 10) / 10;
}

export function caseScore(steps: readonly StepSpec[], p: CaseState) {
  const score = steps.reduce((n, s) => n + stepScore(s, p), 0);
  return {
    score: Math.round(score * 10) / 10,
    max: steps.reduce((n, s) => n + stepPoints(s), 0),
    finished: steps.filter((s) => isFinished(s, p)).length,
  };
}
