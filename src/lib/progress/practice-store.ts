"use client";
// Practice history, attempts and flags. Local first (guests keep everything in this browser);
// signed-in learners are synced through server actions. Nothing here waits on the network.
import {
  flagContent,
  loadPracticeState,
  recordAttempt,
  savePracticeState,
  type RemotePracticeState,
} from "@/app/actions/progress";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import {
  applyAnswer,
  emptyHistory,
  mergeHistory,
  type PracticeHistory,
  type QuestionStat,
} from "@/lib/practice/history";
import type { PracticeQuestion } from "@/lib/practice/question";
import type { Mode } from "@/lib/practice/select";
import type { Response } from "@/lib/practice/session";
import type { McqAnswer } from "@/lib/practice/types";
import { claimLocalData, recordActivity, write } from "./store";

export const PRACTICE_KEY = "datapath:v1:practice";
export const ATTEMPTS_KEY = "datapath:v1:attempts";
export const FLAGS_KEY = "datapath:v1:flags";
const KEEP_ATTEMPTS = 100;
const CHUNK = 500;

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
  synced: boolean;
}

export type FlagReason = "wrong-answer" | "unclear" | "typo" | "outdated" | "other";
export interface StoredFlag {
  itemId: string;
  reason: FlagReason;
  note?: string | undefined;
  at: string;
  synced: boolean;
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

export function saveAttempt(attempt: Omit<StoredAttempt, "synced">) {
  if (!attempt.responses.length) return;
  const all = [...readAttempts().filter((a) => a.id !== attempt.id), { ...attempt, synced: false }];
  write(ATTEMPTS_KEY, all.slice(-KEEP_ATTEMPTS));
  void syncPractice();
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
  write(FLAGS_KEY, [
    ...flags,
    { itemId, reason, note: note || undefined, at: new Date().toISOString(), synced: false },
  ]);
  void syncPractice();
}

function fromRemote(remote: RemotePracticeState): PracticeHistory {
  const stats: Record<string, QuestionStat> = {};
  for (const r of remote.responses) {
    const s = stats[r.questionId] ?? { seen: 0, missed: 0, lastAt: r.at };
    stats[r.questionId] = {
      seen: s.seen + 1,
      missed: s.missed + (r.partial < 1 ? 1 : 0),
      lastAt: s.lastAt > r.at ? s.lastAt : r.at,
    };
  }
  return {
    srs: Object.fromEntries(remote.srs.map(({ itemId, ...card }) => [itemId, card])),
    mastery: Object.fromEntries(remote.mastery.map(({ tag, ...m }) => [tag, m])),
    stats,
    passed: {},
  };
}

let running: Promise<void> | null = null;
let again = false;

/** Merges with the account (newest wins per item) and uploads what it has not seen. */
export function syncPractice(): Promise<void> {
  if (!isSupabaseConfigured) return Promise.resolve();
  if (running) {
    again = true;
    return running;
  }
  running = sync()
    .catch(() => undefined) // offline: everything stays local and is retried next time
    .finally(() => {
      running = null;
      if (again) {
        again = false;
        void syncPractice();
      }
    });
  return running;
}

async function sync() {
  const remote = await loadPracticeState();
  if (!remote.ok) return;
  claimLocalData(remote.data.userId);
  const theirs = fromRemote(remote.data);
  const merged = mergeHistory(readHistory(), theirs);
  write(PRACTICE_KEY, merged);

  const srs = Object.entries(merged.srs)
    .filter(([id, c]) => c.lastReviewedAt > (theirs.srs[id]?.lastReviewedAt ?? ""))
    .map(([itemId, c]) => ({ itemId, ...c }));
  const mastery = Object.entries(merged.mastery)
    .filter(([tag, m]) => m.updatedAt > (theirs.mastery[tag]?.updatedAt ?? ""))
    .map(([tag, m]) => ({ tag, ...m }));
  for (let i = 0; i < Math.max(srs.length, mastery.length); i += CHUNK) {
    await savePracticeState({ srs: srs.slice(i, i + CHUNK), mastery: mastery.slice(i, i + CHUNK) });
  }

  for (const attempt of readAttempts().filter((a) => !a.synced)) {
    // the action's schema drops the local-only `synced` flag
    if (!(await recordAttempt(attempt)).ok) continue;
    write(
      ATTEMPTS_KEY,
      readAttempts().map((a) => (a.id === attempt.id ? { ...a, synced: true } : a)),
    );
  }
  for (const flag of read<StoredFlag[]>(FLAGS_KEY, []).filter((f) => !f.synced)) {
    const sent = await flagContent({ itemId: flag.itemId, reason: flag.reason, note: flag.note });
    if (!sent.ok) continue;
    write(
      FLAGS_KEY,
      read<StoredFlag[]>(FLAGS_KEY, []).map((f) =>
        f.at === flag.at && f.itemId === flag.itemId ? { ...f, synced: true } : f,
      ),
    );
  }
}
