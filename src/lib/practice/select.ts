// Chooses which questions a session asks. Pure; randomness is injected.
import { shuffle, type QuestionMeta, type Rng, type TrackId } from "./question";

export const MODES = ["learn", "timed", "drill", "module"] as const;
export type Mode = (typeof MODES)[number];

export interface Filter {
  track?: TrackId | undefined;
  area?: string | undefined;
  moduleId?: string | undefined;
  tag?: string | undefined;
}

export const matches = (q: QuestionMeta, f: Filter) =>
  (!f.track || q.track === f.track) &&
  (!f.area || q.area === f.area) &&
  (!f.moduleId || q.moduleId === f.moduleId) &&
  (!f.tag || q.tags.includes(f.tag));

export interface SelectInput {
  mode: Mode;
  pool: QuestionMeta[];
  filter?: Filter;
  /** Ignored for a module quiz, which always asks every question of its module. */
  count: number;
  rng: Rng;
}

export function selectQuestions({ mode, pool, filter = {}, count, rng }: SelectInput): string[] {
  const matching = pool.filter((q) => matches(q, filter));
  const easiestFirst = (qs: QuestionMeta[]) => [...qs].sort((a, b) => a.difficulty - b.difficulty);
  const sample = () => shuffle(matching, rng).slice(0, Math.min(count, matching.length));
  const picked =
    mode === "module" ? easiestFirst(matching) : mode === "learn" ? easiestFirst(sample()) : sample();
  return picked.map((q) => q.id);
}
