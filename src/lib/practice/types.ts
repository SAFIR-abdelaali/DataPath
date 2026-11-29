// Practice-engine plug-in contracts (ARCHITECTURE.md §10). Pure: no React, no I/O.
import type { Mcq, CaseStudy } from "@content/schema";

export type McqAnswer = { selected: string[] } | { order: string[] };
export interface GradeResult {
  correct: boolean;
  /** Partial credit in [0, 1]. */
  partial: number;
}

export interface QuestionPlugin<A = McqAnswer> {
  type: Mcq["type"];
  isAnswerComplete(q: Mcq, a: A | undefined): boolean;
  grade(q: Mcq, a: A): GradeResult;
}

export type CaseStep = CaseStudy["steps"][number];
export type CaseStepAnswer = { text: string } | { selected: string[] } | { value: number };
export interface CaseStepPlugin {
  type: CaseStep["type"];
  grade(step: CaseStep, a: CaseStepAnswer): { autoScore?: number; needsSelfAssessment: boolean };
}

export interface ScoreInput {
  difficulty: number; // 1–5
  partial: number; // 0–1
  timeMs?: number;
  timeLimitMs?: number; // timed mode only
  streak: number; // consecutive correct answers before this one
}

export interface SrsState {
  ease: number; // ≥ 1.3
  intervalDays: number;
  repetitions: number;
  dueAt: string; // ISO
}
export type ReviewQuality = 0 | 1 | 2 | 3 | 4 | 5;
