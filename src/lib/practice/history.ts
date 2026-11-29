// What the learner has done so far, and how one answer changes it. Pure: no storage.
import { MASTERY_START, newSrsState, qualityFromAnswer, scheduleReview, updateMastery } from "./scoring";
import type { QuestionMeta } from "./question";
import type { SrsState } from "./types";

export interface SrsCard extends SrsState {
  lastReviewedAt: string;
}
export interface TagMastery {
  rating: number;
  attempts: number;
  updatedAt: string;
}
export interface QuestionStat {
  seen: number;
  missed: number;
  lastAt: string;
}
export interface PracticeHistory {
  srs: Record<string, SrsCard>;
  mastery: Record<string, TagMastery>;
  stats: Record<string, QuestionStat>;
  /** Module id → when its quiz was first passed. */
  passed: Record<string, string>;
}

export const emptyHistory = (): PracticeHistory => ({ srs: {}, mastery: {}, stats: {}, passed: {} });

/** Applies one graded answer: topic mastery, the review schedule and the question's tally. */
export function applyAnswer(
  history: PracticeHistory,
  question: Pick<QuestionMeta, "id" | "tags" | "difficulty" | "estimatedSeconds">,
  answer: { partial: number; timeMs?: number },
  now: Date,
): PracticeHistory {
  const at = now.toISOString();
  const mastery = { ...history.mastery };
  for (const tag of question.tags) {
    const prev = mastery[tag] ?? { rating: MASTERY_START, attempts: 0, updatedAt: at };
    mastery[tag] = {
      rating: updateMastery(prev.rating, question.difficulty, answer.partial, prev.attempts),
      attempts: prev.attempts + 1,
      updatedAt: at,
    };
  }

  const card = history.srs[question.id];
  const quality = qualityFromAnswer(answer.partial, answer.timeMs, question.estimatedSeconds * 1000);
  // A correct answer before the card is due proves little: keep the schedule, so that answering
  // the same question twice in one sitting does not push it weeks away. A miss always resets.
  const early = !!card && quality >= 3 && card.dueAt > at;
  const next = early ? card : scheduleReview(card ?? newSrsState(now), quality, now);

  const stat = history.stats[question.id] ?? { seen: 0, missed: 0, lastAt: at };
  return {
    ...history,
    mastery,
    srs: { ...history.srs, [question.id]: { ...next, lastReviewedAt: at } },
    stats: {
      ...history.stats,
      [question.id]: {
        seen: stat.seen + 1,
        missed: stat.missed + (answer.partial < 1 ? 1 : 0),
        lastAt: at,
      },
    },
  };
}

export const dueIds = (history: PracticeHistory, now: Date) => {
  const at = now.toISOString();
  return Object.entries(history.srs)
    .filter(([, c]) => c.dueAt <= at)
    .sort(([, a], [, b]) => a.dueAt.localeCompare(b.dueAt))
    .map(([id]) => id);
};

/** Per key, the entry reviewed or updated most recently wins; passes keep the earliest date. */
export function mergeHistory(a: PracticeHistory, b: PracticeHistory): PracticeHistory {
  const newest = <T>(x: Record<string, T>, y: Record<string, T>, stamp: (t: T) => string) => {
    const out = { ...x };
    for (const [key, value] of Object.entries(y)) {
      const mine = out[key];
      if (!mine || stamp(value) > stamp(mine)) out[key] = value;
    }
    return out;
  };
  const passed = { ...a.passed };
  for (const [id, at] of Object.entries(b.passed)) if (!passed[id] || at < passed[id]) passed[id] = at;
  const stats = { ...a.stats };
  for (const [id, s] of Object.entries(b.stats)) {
    const mine = stats[id];
    // both sides count the same answers once synced, so take the larger tally rather than the sum
    stats[id] = mine
      ? {
          seen: Math.max(mine.seen, s.seen),
          missed: Math.max(mine.missed, s.missed),
          lastAt: mine.lastAt > s.lastAt ? mine.lastAt : s.lastAt,
        }
      : s;
  }
  return {
    srs: newest(a.srs, b.srs, (c) => c.lastReviewedAt),
    mastery: newest(a.mastery, b.mastery, (m) => m.updatedAt),
    stats,
    passed,
  };
}
