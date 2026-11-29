// Chooses which questions a session asks. Pure; randomness is injected.
import { dueIds, type PracticeHistory } from "./history";
import { shuffle, type QuestionMeta, type Rng, type TrackId } from "./question";
import { MASTERY_START, masteryFraction } from "./scoring";

export const MODES = ["learn", "timed", "drill", "mixed", "weak-spots", "module"] as const;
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

/** Share of a weak-spot session reserved for the questions missed most often. */
export const MOST_MISSED_SHARE = 0.3;

export interface SelectInput {
  mode: Mode;
  pool: QuestionMeta[];
  filter?: Filter;
  /** Ignored for a module quiz, which always asks every question of its module. */
  count: number;
  history: PracticeHistory;
  completed: ReadonlySet<string>;
  now: Date;
  rng: Rng;
}
export interface Selection {
  ids: string[];
  /** Explains a fallback to the learner, when one happened. */
  note?: string;
}

/** How much a question's topics need work: the mean of (1 − mastery) over its tags. */
export function weakness(q: QuestionMeta, history: PracticeHistory): number {
  const gaps = q.tags.map((t) => 1 - masteryFraction(history.mastery[t]?.rating ?? MASTERY_START));
  return gaps.reduce((s, g) => s + g, 0) / gaps.length;
}

/** Draws without replacement, each pick proportional to its weight. */
export function weightedSample<T>(items: T[], weight: (t: T) => number, count: number, rng: Rng): T[] {
  // Efraimidis-Spirakis: rank by u^(1/w) and take the largest keys
  return items
    .map((item) => ({ item, key: rng() ** (1 / Math.max(weight(item), 1e-6)) }))
    .sort((a, b) => b.key - a.key)
    .slice(0, count)
    .map((x) => x.item);
}

export function selectQuestions(input: SelectInput): Selection {
  const { mode, history, completed, now, rng, filter = {} } = input;
  const pool = input.pool.filter((q) => matches(q, filter));
  const count = Math.min(input.count, pool.length);
  const ids = (qs: QuestionMeta[]) => qs.map((q) => q.id);
  const easiestFirst = (qs: QuestionMeta[]) => [...qs].sort((a, b) => a.difficulty - b.difficulty);

  switch (mode) {
    case "module":
      return { ids: ids(easiestFirst(pool)) };

    case "learn": {
      const due = new Set(dueIds(history, now));
      const rank = (q: QuestionMeta) => (!history.stats[q.id] ? 0 : due.has(q.id) ? 1 : 2);
      const picked = shuffle(pool, rng)
        .sort((a, b) => rank(a) - rank(b))
        .slice(0, count);
      return { ids: ids(easiestFirst(picked)) };
    }

    case "timed":
    case "drill":
      return { ids: ids(shuffle(pool, rng).slice(0, count)) };

    case "mixed": {
      const due = dueIds(history, now);
      const dueSet = new Set(due);
      const byId = new Map(pool.map((q) => [q.id, q]));
      const scope = pool.filter((q) => completed.has(q.moduleId) || dueSet.has(q.id));
      const from = scope.length ? scope : pool;
      const first = due.flatMap((id) => byId.get(id) ?? []).slice(0, count);
      const taken = new Set(ids(first));
      const rest = shuffle(
        from.filter((q) => !taken.has(q.id)),
        rng,
      ).slice(0, count - first.length);
      return {
        ids: ids(shuffle([...first, ...rest], rng)),
        ...(scope.length
          ? {}
          : { note: "No completed modules yet, so this draws from every published lesson." }),
      };
    }

    case "weak-spots": {
      const missed = pool
        .filter((q) => (history.stats[q.id]?.missed ?? 0) > 0)
        .sort((a, b) => history.stats[b.id]!.missed - history.stats[a.id]!.missed);
      const guaranteed = missed.slice(0, Math.ceil(count * MOST_MISSED_SHARE));
      const taken = new Set(ids(guaranteed));
      const others = weightedSample(
        pool.filter((q) => !taken.has(q.id)),
        (q) => weakness(q, history) ** 2,
        count - guaranteed.length,
        rng,
      );
      const answered = pool.some((q) => history.stats[q.id]);
      return {
        ids: ids(shuffle([...guaranteed, ...others], rng)),
        ...(answered ? {} : { note: "Answer a few questions first. Until then this is a random mix." }),
      };
    }
  }
}
