// A case step prepared for the workspace: the grading fields plus text rendered at build time.
import type { StepSpec } from "./case-session";
import type { PracticeOption } from "./question";

export interface PreparedStep extends StepSpec {
  promptHtml: string;
  hints: string[];
  options: PracticeOption[];
  modelAnswerHtml: string;
}

export interface Debrief {
  modelAnswerHtml: string;
  structure: string[];
  mistakes: string[];
  followUps: string[];
}

export const LEVEL_LABEL = { must: "Must have", strong: "Strong", exceptional: "Exceptional" } as const;
