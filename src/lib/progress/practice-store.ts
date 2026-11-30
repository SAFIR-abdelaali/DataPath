"use client";
// Practice history, attempts and flags, kept in this browser only.
import { applyAnswer, emptyHistory, type PracticeHistory } from "@/lib/practice/history";
import type { PracticeQuestion } from "@/lib/practice/question";
import type { Mode } from "@/lib/practice/select";
import type { Response } from "@/lib/practice/session";
import type { McqAnswer } from "@/lib/practice/types";
import { recordActivity, write } from "./store";

export const PRACTICE_KEY = "datapath:v1:practice";
export const ATTEMPTS_KEY = "datapath:v1:attempts";
export const FLAGS_KEY = "datapath:v1:flags";
const KEEP_ATTEMPTS = 100;

export interface StoredAttempt {
  id: string;
  mode: Mode;
  track?: PracticeQuestion["track"] | undefined;
  startedAt: string;
  finishedAt: string;
  maxScore: number;
  responses: {
    id: string;
    questionId: string;
    selected: McqAnswer;
    correct: boolean;
    partial: number;
    timeMs: number;
    points: number;
  }[];
}

export type FlagReason = "wrong-answer" | "unclear" | "typo" | "outdated" | "other";
export interface StoredFlag {
  itemId: string;
  reason: FlagReason;
  note?: string | undefined;
  at: string;
}

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export const readHistory = (): PracticeHistory => ({
  ...emptyHistory(),
  ...read<Partial<PracticeHistory>>(PRACTICE_KEY, {}),
});
export const readAttempts = () => read<StoredAttempt[]>(ATTEMPTS_KEY, []);

/** Called as each answer is graded, so leaving a session half way loses nothing. */
export function recordAnswer(question: PracticeQuestion, response: Response, now = new Date()) {
  recordActivity(question.moduleId, now);
  write(PRACTICE_KEY, applyAnswer(readHistory(), question, response, now));
}

export function saveAttempt(attempt: StoredAttempt) {
  if (!attempt.responses.length) return;
  const all = [...readAttempts().filter((a) => a.id !== attempt.id), attempt];
  write(ATTEMPTS_KEY, all.slice(-KEEP_ATTEMPTS));
}

export function markPassed(moduleId: string, now = new Date()) {
  const history = readHistory();
  if (history.passed[moduleId]) return;
  write(PRACTICE_KEY, { ...history, passed: { ...history.passed, [moduleId]: now.toISOString() } });
}

export function clearPassed(moduleId: string) {
  const history = readHistory();
  if (!history.passed[moduleId]) return;
  const passed = { ...history.passed };
  delete passed[moduleId];
  write(PRACTICE_KEY, { ...history, passed });
}

export function flagQuestion(itemId: string, reason: FlagReason, note?: string) {
  const flags = read<StoredFlag[]>(FLAGS_KEY, []);
  write(FLAGS_KEY, [...flags, { itemId, reason, note: note || undefined, at: new Date().toISOString() }]);
}
