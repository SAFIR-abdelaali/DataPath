import type { ReviewQuality, ScoreInput, SrsState } from "./types";

/** Points: 10 × difficulty × partial, plus up to 50% time bonus in timed mode, times a streak multiplier (max 2×). */
export function points({ difficulty, partial, timeMs, timeLimitMs, streak }: ScoreInput): number {
  const base = 10 * difficulty * partial;
  const timeBonus =
    timeLimitMs && timeMs !== undefined && partial === 1 ? 0.5 * Math.max(0, 1 - timeMs / timeLimitMs) : 0;
  const streakMultiplier = Math.min(2, 1 + 0.1 * Math.max(0, streak));
  return Math.round(base * (1 + timeBonus) * streakMultiplier);
}

// ---------- Elo-style topic mastery ----------
export const MASTERY_START = 1000;
/** Question difficulty 1–5 maps to an opponent rating 800–1600. */
export const difficultyRating = (d: number) => 600 + 200 * d;

export function updateMastery(rating: number, difficulty: number, partial: number, attempts: number): number {
  const expected = 1 / (1 + 10 ** ((difficultyRating(difficulty) - rating) / 400));
  const k = attempts < 10 ? 40 : attempts < 30 ? 24 : 16; // learn fast at first, then stabilize
  return rating + k * (partial - expected);
}

/** Map a rating to 0–1 mastery: 800 → 0, 1600 → 1. */
export const masteryFraction = (rating: number) => Math.min(1, Math.max(0, (rating - 800) / 800));

// ---------- SM-2 spaced repetition ----------
const DAY = 86_400_000;
export const newSrsState = (now: Date): SrsState => ({
  ease: 2.5,
  intervalDays: 0,
  repetitions: 0,
  dueAt: now.toISOString(),
});

/** Classic SM-2: quality < 3 resets the card; otherwise intervals go 1, 6, then × ease. */
export function scheduleReview(state: SrsState, quality: ReviewQuality, now: Date): SrsState {
  const ease = Math.max(1.3, state.ease + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02)));
  if (quality < 3) {
    return { ease, repetitions: 0, intervalDays: 1, dueAt: new Date(now.getTime() + DAY).toISOString() };
  }
  const repetitions = state.repetitions + 1;
  const intervalDays = repetitions === 1 ? 1 : repetitions === 2 ? 6 : Math.round(state.intervalDays * ease);
  return {
    ease,
    repetitions,
    intervalDays,
    dueAt: new Date(now.getTime() + intervalDays * DAY).toISOString(),
  };
}

/** Map an answer to an SM-2 quality: wrong → 1, partial → 3, right but slow → 4, right and fast → 5. */
export function qualityFromAnswer(partial: number, timeMs?: number, expectedMs?: number): ReviewQuality {
  if (partial === 0) return 1;
  if (partial < 1) return 3;
  if (timeMs !== undefined && expectedMs !== undefined && timeMs > expectedMs * 1.5) return 4;
  return 5;
}
