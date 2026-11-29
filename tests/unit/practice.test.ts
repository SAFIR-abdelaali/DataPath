import { describe, expect, it } from "vitest";
import type { Mcq } from "@content/schema";
import { gradeMcq, gradeCaseStep } from "@/lib/practice/grading";
import {
  points,
  scheduleReview,
  newSrsState,
  updateMastery,
  masteryFraction,
  qualityFromAnswer,
} from "@/lib/practice/scoring";
import { readiness } from "@/lib/practice/readiness";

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

describe("points", () => {
  it("scales with difficulty and partial credit", () => {
    expect(points({ difficulty: 3, partial: 1, streak: 0 })).toBe(30);
    expect(points({ difficulty: 3, partial: 0.5, streak: 0 })).toBe(15);
  });
  it("applies a capped streak multiplier and a time bonus only when fully correct", () => {
    expect(points({ difficulty: 1, partial: 1, streak: 50 })).toBe(20);
    expect(points({ difficulty: 2, partial: 1, streak: 0, timeMs: 0, timeLimitMs: 60_000 })).toBe(30);
    expect(points({ difficulty: 2, partial: 0.5, streak: 0, timeMs: 0, timeLimitMs: 60_000 })).toBe(10);
  });
});

describe("SM-2 scheduling", () => {
  const now = new Date("2026-01-01T00:00:00Z");
  it("grows intervals 1 → 6 → ×ease on good answers", () => {
    let s = scheduleReview(newSrsState(now), 5, now);
    expect(s.intervalDays).toBe(1);
    s = scheduleReview(s, 5, now);
    expect(s.intervalDays).toBe(6);
    s = scheduleReview(s, 5, now);
    expect(s.intervalDays).toBe(Math.round(6 * s.ease));
  });
  it("resets on failure and never drops ease below 1.3", () => {
    let s = newSrsState(now);
    for (let i = 0; i < 20; i++) s = scheduleReview(s, 0, now);
    expect(s.repetitions).toBe(0);
    expect(s.intervalDays).toBe(1);
    expect(s.ease).toBe(1.3);
  });
  it("maps answers to quality", () => {
    expect(qualityFromAnswer(0)).toBe(1);
    expect(qualityFromAnswer(0.5)).toBe(3);
    expect(qualityFromAnswer(1, 100_000, 30_000)).toBe(4);
    expect(qualityFromAnswer(1, 10_000, 30_000)).toBe(5);
  });
});

describe("mastery and readiness", () => {
  it("rises after a correct answer and falls after a wrong one", () => {
    expect(updateMastery(1000, 3, 1, 0)).toBeGreaterThan(1000);
    expect(updateMastery(1000, 3, 0, 0)).toBeLessThan(1000);
  });
  it("clamps mastery fraction to [0, 1]", () => {
    expect(masteryFraction(500)).toBe(0);
    expect(masteryFraction(2000)).toBe(1);
  });
  it("combines coverage, mastery and recency", () => {
    const modules = [
      { id: "a", level: 0 },
      { id: "b", level: 1 },
    ];
    const full = readiness({
      modules,
      completed: new Set(["a", "b"]),
      tagRatings: new Map([["t", 1600]]),
      trackTags: ["t"],
      daysSinceActive: 0,
    });
    expect(full).toBe(100);
    const stale = readiness({
      modules,
      completed: new Set(["a", "b"]),
      tagRatings: new Map([["t", 1600]]),
      trackTags: ["t"],
      daysSinceActive: 90,
    });
    expect(stale).toBe(70);
    expect(
      readiness({
        modules,
        completed: new Set(),
        tagRatings: new Map(),
        trackTags: ["t"],
        daysSinceActive: 0,
      }),
    ).toBe(0);
  });
});
