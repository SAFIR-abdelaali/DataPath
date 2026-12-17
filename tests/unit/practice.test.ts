import { describe, expect, it } from "vitest";
import type { Mcq } from "@content/schema";
import { gradeMcq, gradeCaseStep } from "@/lib/practice/grading";

const base = {
  moduleId: "ds.ml.knn",
  stem: "s",
  explanation: "e",
  difficulty: 2,
  tags: ["t"],
  estimatedSeconds: 30,
  sourceRefs: ["src.islp"],
  needsReview: [],
};
const opt = (id: string, isCorrect: boolean) => ({ id, text: id, isCorrect, explanation: `why ${id}` });

describe("grading", () => {
  it("single: exact match only", () => {
    const q: Mcq = { ...base, id: "x.q01", type: "single", options: [opt("a", false), opt("b", true)] };
    expect(gradeMcq(q, { selected: ["b"] })).toEqual({ correct: true, partial: 1 });
    expect(gradeMcq(q, { selected: ["a"] })).toEqual({ correct: false, partial: 0 });
  });

  it("multi: partial credit penalizes false picks", () => {
    const q: Mcq = {
      ...base,
      id: "x.q02",
      type: "multi",
      options: [opt("a", true), opt("b", true), opt("c", false)],
    };
    expect(gradeMcq(q, { selected: ["a", "b"] })).toEqual({ correct: true, partial: 1 });
    expect(gradeMcq(q, { selected: ["a"] }).partial).toBe(0.5);
    expect(gradeMcq(q, { selected: ["a", "c"] }).partial).toBe(0);
  });

  it("ordering: share of items in place", () => {
    const q: Mcq = {
      ...base,
      id: "x.q03",
      type: "ordering",
      options: [opt("a", true), opt("b", true), opt("c", true), opt("d", true)],
      correctOrder: ["b", "d", "a", "c"],
    };
    expect(gradeMcq(q, { order: ["b", "d", "a", "c"] }).correct).toBe(true);
    expect(gradeMcq(q, { order: ["b", "d", "c", "a"] }).partial).toBe(0.5);
  });

  it("numeric case steps respect tolerance", () => {
    const step = {
      id: "s",
      type: "numeric" as const,
      prompt: "p",
      hints: ["h"],
      numeric: { answer: 0.179, tolerance: 0.002 },
      modelAnswer: "m",
      rubric: [{ id: "r", criterion: "c", points: 1, level: "must" as const }],
    };
    expect(gradeCaseStep(step, { value: 0.18 }).autoScore).toBe(1);
    expect(gradeCaseStep(step, { value: 0.2 }).autoScore).toBe(0);
  });
});
