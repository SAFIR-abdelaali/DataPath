import type { Mcq } from "@content/schema";
import type {
  CaseStep,
  CaseStepAnswer,
  CaseStepPlugin,
  Gradable,
  GradableStep,
  GradeResult,
  McqAnswer,
  QuestionPlugin,
} from "./types";

const sameSet = (a: string[], b: string[]) => a.length === b.length && a.every((x) => b.includes(x));

export const singlePlugin: QuestionPlugin = {
  type: "single",
  isAnswerComplete: (_q, a) => !!a && "selected" in a && a.selected.length === 1,
  grade(q, a) {
    const correct = q.options.find((o) => o.isCorrect)?.id;
    const ok = "selected" in a && a.selected.length === 1 && a.selected[0] === correct;
    return { correct: ok, partial: ok ? 1 : 0 };
  },
};

/** Multi-select: full credit only for the exact set; partial = (hits - false picks) / #correct, floored at 0. */
export const multiPlugin: QuestionPlugin = {
  type: "multi",
  isAnswerComplete: (_q, a) => !!a && "selected" in a && a.selected.length > 0,
  grade(q, a) {
    if (!("selected" in a)) return { correct: false, partial: 0 };
    const correctIds = q.options.filter((o) => o.isCorrect).map((o) => o.id);
    const hits = a.selected.filter((s) => correctIds.includes(s)).length;
    const falsePicks = a.selected.length - hits;
    const ok = sameSet(a.selected, correctIds);
    return { correct: ok, partial: ok ? 1 : Math.max(0, (hits - falsePicks) / correctIds.length) };
  },
};

/** Ordering: partial credit = share of items in the correct position. */
export const orderingPlugin: QuestionPlugin = {
  type: "ordering",
  isAnswerComplete: (q, a) => !!a && "order" in a && a.order.length === q.options.length,
  grade(q, a) {
    if (!("order" in a) || !q.correctOrder) return { correct: false, partial: 0 };
    const inPlace = q.correctOrder.filter((id, i) => a.order[i] === id).length;
    const ok = inPlace === q.correctOrder.length;
    return { correct: ok, partial: inPlace / q.correctOrder.length };
  },
};

export const questionPlugins: Record<Mcq["type"], QuestionPlugin> = {
  single: singlePlugin,
  multi: multiPlugin,
  ordering: orderingPlugin,
};

export function gradeMcq(q: Gradable, a: McqAnswer): GradeResult {
  return questionPlugins[q.type].grade(q, a);
}

export const caseStepPlugins: Record<CaseStep["type"], CaseStepPlugin> = {
  choice: {
    type: "choice",
    grade(step, a) {
      const correct = step.options?.filter((o) => o.isCorrect).map((o) => o.id) ?? [];
      const ok = "selected" in a && sameSet(a.selected, correct);
      return { autoScore: ok ? 1 : 0, needsSelfAssessment: false };
    },
  },
  numeric: {
    type: "numeric",
    grade(step, a) {
      if (!step.numeric || !("value" in a) || !Number.isFinite(a.value))
        return { autoScore: 0, needsSelfAssessment: false };
      return {
        autoScore: Math.abs(a.value - step.numeric.answer) <= step.numeric.tolerance ? 1 : 0,
        needsSelfAssessment: false,
      };
    },
  },
  written: { type: "written", grade: () => ({ needsSelfAssessment: true }) },
  design: { type: "design", grade: () => ({ needsSelfAssessment: true }) },
};

export function gradeCaseStep(step: GradableStep, a: CaseStepAnswer) {
  return caseStepPlugins[step.type].grade(step, a);
}
