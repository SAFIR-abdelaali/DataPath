import { describe, expect, it } from "vitest";
import { applyAnswer, dueIds, emptyHistory, mergeHistory } from "@/lib/practice/history";
import { present, seededRng, type PracticeQuestion, type QuestionMeta } from "@/lib/practice/question";
import { selectQuestions, weakness, weightedSample, type SelectInput } from "@/lib/practice/select";
import {
  canSubmit,
  effectiveAnswer,
  passedModuleQuiz,
  sessionReducer,
  startSession,
  summarize,
  topicBreakdown,
  type SessionAction,
  type SessionState,
} from "@/lib/practice/session";
import { parseShare, shareQuery } from "@/lib/practice/share";

const DAY = 86_400_000;
const NOW = new Date("2026-03-10T12:00:00.000Z");
const later = (days: number) => new Date(NOW.getTime() + days * DAY);

function meta(id: string, over: Partial<QuestionMeta> = {}): QuestionMeta {
  return {
    id,
    moduleId: "ds.ml.knn",
    track: "data-scientist",
    area: "ds-ml",
    level: 1,
    type: "single",
    difficulty: 2,
    tags: ["knn"],
    estimatedSeconds: 30,
    ...over,
  };
}

function question(id: string, over: Partial<PracticeQuestion> = {}): PracticeQuestion {
  const type = over.type ?? "single";
  const correct = type === "multi" ? ["a", "b"] : ["a"];
  return {
    ...meta(id),
    stemHtml: "stem",
    explanationHtml: "why",
    options: ["a", "b", "c"].map((o) => ({
      id: o,
      isCorrect: correct.includes(o),
      html: o,
      explanationHtml: "",
    })),
    ...over,
  };
}

const run = (state: SessionState, ...actions: SessionAction[]) => actions.reduce(sessionReducer, state);
const choose = (optionId: string): SessionAction => ({ type: "choose", optionId });
const submit = (now: number): SessionAction => ({ type: "submit", now });
const next = (now: number): SessionAction => ({ type: "next", now });

describe("session state machine", () => {
  it("shows feedback after each answer in learn mode, then finishes", () => {
    let s = startSession("learn", [question("q1"), question("q2")], 0);
    expect(canSubmit(s)).toBe(false);
    s = run(s, submit(500));
    expect(s.responses).toHaveLength(0); // nothing chosen yet
    s = run(s, choose("a"), submit(1000));
    expect(s.phase).toBe("feedback");
    expect(s.responses[0]).toMatchObject({ correct: true, partial: 1, timeMs: 1000, points: 20 });
    s = run(s, choose("b")); // ignored while feedback is showing
    expect(s.draft).toEqual({ selected: ["a"] });
    s = run(s, next(1500), choose("c"), submit(2000), next(2500));
    expect(s.phase).toBe("done");
    expect(s.finishedAt).toBe(2500);
    expect(summarize(s)).toMatchObject({ asked: 2, correct: 1, accuracy: 0.5, points: 20, missed: ["q2"] });
  });

  it("single choice replaces the pick; multi toggles it", () => {
    const single = run(startSession("learn", [question("q")], 0), choose("a"), choose("b"));
    expect(single.draft).toEqual({ selected: ["b"] });
    const multi = startSession("learn", [question("q", { type: "multi" })], 0);
    expect(run(multi, choose("a"), choose("c"), choose("a")).draft).toEqual({ selected: ["c"] });
    expect(run(multi, choose("z")).draft).toBeNull();
  });

  it("grades an untouched ordering as presented", () => {
    const q = question("q", { type: "ordering", correctOrder: ["c", "b", "a"] });
    let s = startSession("learn", [q], 0);
    expect(effectiveAnswer(s)).toEqual({ order: ["a", "b", "c"] });
    expect(canSubmit(s)).toBe(true);
    s = run(s, { type: "reorder", order: ["c", "b", "a"] }, submit(10));
    expect(s.responses[0]!.correct).toBe(true);
  });

  it("builds a streak multiplier and breaks it on a miss", () => {
    const qs = [question("q1"), question("q2"), question("q3"), question("q4")];
    const s = run(
      startSession("learn", qs, 0),
      choose("a"),
      submit(1),
      next(2),
      choose("a"),
      submit(3),
      next(4),
      choose("b"),
      submit(5),
      next(6),
      choose("a"),
      submit(7),
    );
    expect(s.responses.map((r) => r.points)).toEqual([20, 22, 0, 20]);
  });

  it("advances without feedback in timed mode and pays a time bonus", () => {
    let s = startSession("timed", [question("q1"), question("q2")], 1000, 2);
    expect(s.deadline).toBe(1000 + 2 * 60_000);
    s = run(s, choose("a"), submit(1000 + 15_000));
    expect(s.phase).toBe("answering");
    expect(s.index).toBe(1);
    // 15 s of a 60 s allowance leaves 75% of the 50% bonus
    expect(s.responses[0]!.points).toBe(Math.round(20 * 1.375));
    s = run(s, { type: "skip", now: 20_000 });
    expect(s.phase).toBe("done");
    expect(s.responses[1]).toMatchObject({ answer: null, partial: 0, points: 0 });
  });

  it("counts everything unanswered when the clock runs out", () => {
    const s = run(
      startSession("timed", [question("q1"), question("q2"), question("q3")], 0),
      choose("a"),
      submit(5),
      {
        type: "finish",
        now: 99_000,
        timedOut: true,
      },
    );
    expect(summarize(s)).toMatchObject({ asked: 3, answered: 1, correct: 1 });
    expect(run(s, choose("a"), submit(100_000))).toBe(s); // a finished session never changes
  });

  it("ending early keeps only what was answered", () => {
    const s = run(startSession("learn", [question("q1"), question("q2")], 0), choose("a"), submit(5), {
      type: "finish",
      now: 9,
    });
    expect(summarize(s)).toMatchObject({ asked: 1, accuracy: 1 });
  });

  it("passes a module quiz only when all questions are asked and 70% credit is reached", () => {
    const qs = Array.from({ length: 4 }, (_, i) => question(`q${i}`));
    const answer = (picks: string[]) =>
      picks.reduce((s, p, i) => run(s, choose(p), submit(i), next(i)), startSession("module", qs, 0));
    expect(passedModuleQuiz(answer(["a", "a", "a", "b"]))).toBe(true);
    expect(passedModuleQuiz(answer(["a", "a", "b", "b"]))).toBe(false);
    const early = run(startSession("module", qs, 0), choose("a"), submit(1), { type: "finish", now: 2 });
    expect(passedModuleQuiz(early)).toBe(false);
  });

  it("breaks results down by module across modules, by tag within one", () => {
    const qs = [question("q1", { tags: ["x"] }), question("q2", { tags: ["x", "y"] })];
    const one = run(startSession("learn", qs, 0), choose("a"), submit(1), next(2), choose("b"), submit(3));
    expect(topicBreakdown(one)).toEqual({
      by: "tag",
      topics: [
        { key: "y", score: 0, total: 1 },
        { key: "x", score: 1, total: 2 },
      ],
    });
    const two = run(
      startSession("learn", [question("q1"), question("q2", { moduleId: "ds.ml.svm" })], 0),
      choose("a"),
      submit(1),
      next(2),
      choose("a"),
      submit(3),
    );
    expect(topicBreakdown(two).by).toBe("module");
  });
});

describe("presentation", () => {
  it("never presents an ordering question already solved", () => {
    const q = question("q", { type: "ordering", correctOrder: ["a", "b", "c"] });
    for (let seed = 0; seed < 200; seed++) {
      const order = present(q, seededRng(seed)).options.map((o) => o.id);
      expect(order).not.toEqual(["a", "b", "c"]);
      expect([...order].sort()).toEqual(["a", "b", "c"]);
    }
  });
});

describe("history", () => {
  const q = meta("q1", { tags: ["knn", "scaling"] });

  it("updates every tag, schedules the card and tallies misses", () => {
    const h = applyAnswer(emptyHistory(), q, { partial: 0 }, NOW);
    expect(Object.keys(h.mastery)).toEqual(["knn", "scaling"]);
    expect(h.mastery.knn!.rating).toBeLessThan(1000);
    expect(h.srs.q1).toMatchObject({ intervalDays: 1, repetitions: 0 });
    expect(h.stats.q1).toMatchObject({ seen: 1, missed: 1 });
    expect(dueIds(h, NOW)).toEqual([]);
    expect(dueIds(h, later(1))).toEqual(["q1"]);
  });

  it("does not push a card further when answered again before it is due", () => {
    const first = applyAnswer(emptyHistory(), q, { partial: 1 }, NOW);
    const again = applyAnswer(first, q, { partial: 1 }, NOW);
    expect(again.srs.q1!.intervalDays).toBe(1);
    expect(again.srs.q1!.repetitions).toBe(1);
    const dueNow = applyAnswer(again, q, { partial: 1 }, later(2));
    expect(dueNow.srs.q1!.intervalDays).toBe(6);
    const missedEarly = applyAnswer(dueNow, q, { partial: 0 }, later(3));
    expect(missedEarly.srs.q1!.intervalDays).toBe(1);
  });

  it("merges two histories, newest first, without double counting", () => {
    const a = applyAnswer(emptyHistory(), q, { partial: 0 }, NOW);
    const b = applyAnswer(a, q, { partial: 1 }, later(2));
    const other = applyAnswer(emptyHistory(), meta("q2", { tags: ["svm"] }), { partial: 1 }, NOW);
    const merged = mergeHistory({ ...a, passed: { m: later(1).toISOString() } }, mergeHistory(b, other));
    expect(merged.stats.q1).toMatchObject({ seen: 2, missed: 1 });
    expect(merged.srs.q1).toEqual(b.srs.q1);
    expect(merged.mastery.knn).toEqual(b.mastery.knn);
    expect(Object.keys(merged.srs).sort()).toEqual(["q1", "q2"]);
    expect(mergeHistory(merged, merged)).toEqual(merged);
  });
});

describe("question selection", () => {
  const pool = Array.from({ length: 20 }, (_, i) =>
    meta(`q${i}`, {
      moduleId: i < 10 ? "ds.ml.knn" : "ds.ml.svm",
      tags: [i < 10 ? "knn" : "svm"],
      difficulty: (i % 5) + 1,
    }),
  );
  const select = (over: Partial<SelectInput>) =>
    selectQuestions({
      mode: "drill",
      pool,
      count: 5,
      history: emptyHistory(),
      completed: new Set(),
      now: NOW,
      rng: seededRng(1),
      ...over,
    });
  const answered = (ids: string[], partial: number, at = NOW) =>
    ids.reduce(
      (h, id) =>
        applyAnswer(
          h,
          pool.find((q) => q.id === id)!,
          { partial },
          at,
        ),
      emptyHistory(),
    );

  it("honors filters and the count, without repeats", () => {
    const { ids } = select({ filter: { moduleId: "ds.ml.svm" }, count: 50 });
    expect(new Set(ids).size).toBe(10);
    expect(select({ count: 5 }).ids).toHaveLength(5);
    expect(select({ filter: { tag: "nothing" } }).ids).toEqual([]);
  });

  it("module quizzes ask everything, easiest first", () => {
    const { ids } = select({ mode: "module", filter: { moduleId: "ds.ml.knn" }, count: 3 });
    expect(ids).toHaveLength(10);
    const levels = ids.map((id) => pool.find((q) => q.id === id)!.difficulty);
    expect(levels).toEqual([...levels].sort((a, b) => a - b));
  });

  it("learn mode asks unseen questions first", () => {
    const seen = pool.slice(0, 17).map((q) => q.id);
    const { ids } = select({ mode: "learn", count: 3, history: answered(seen, 1) });
    expect(ids.sort()).toEqual(["q17", "q18", "q19"]);
  });

  it("mixed review takes due cards first and says when it falls back", () => {
    const history = answered(["q3", "q14"], 0);
    const result = select({
      mode: "mixed",
      count: 4,
      history,
      now: later(2),
      completed: new Set(["ds.ml.knn"]),
    });
    expect(result.ids).toEqual(expect.arrayContaining(["q3", "q14"]));
    expect(result.note).toBeUndefined();
    // everything else comes from completed modules
    expect(result.ids.filter((id) => id !== "q14").every((id) => Number(id.slice(1)) < 10)).toBe(true);
    expect(select({ mode: "mixed" }).note).toMatch(/No completed modules/);
  });

  it("weak spots guarantees the most-missed questions and favors weak topics", () => {
    let history = answered(["q0", "q1", "q2", "q3"], 1);
    for (let i = 0; i < 3; i++) history = applyAnswer(history, pool[15]!, { partial: 0 }, NOW);
    expect(weakness(pool[12]!, history)).toBeGreaterThan(weakness(pool[5]!, history));
    let svm = 0;
    for (let seed = 0; seed < 100; seed++) {
      const { ids } = select({ mode: "weak-spots", history, rng: seededRng(seed) });
      expect(ids).toContain("q15");
      expect(new Set(ids).size).toBe(5);
      svm += ids.filter((id) => Number(id.slice(1)) >= 10).length;
    }
    expect(svm).toBeGreaterThan(300); // over 60% of 500 picks, against 50% by chance
    expect(select({ mode: "weak-spots" }).note).toMatch(/random mix/);
  });

  it("weighted sampling respects the weights", () => {
    const rng = seededRng(7);
    let heavy = 0;
    for (let i = 0; i < 500; i++)
      if (weightedSample(["a", "b"], (x) => (x === "a" ? 9 : 1), 1, rng)[0] === "a") heavy++;
    expect(heavy).toBeGreaterThan(420);
  });
});

describe("shared results", () => {
  const result = { score: 75, correct: 6, total: 8, points: 140, mode: "timed", track: "all" } as const;

  it("round-trips through the URL", () => {
    expect(parseShare(Object.fromEntries(new URLSearchParams(shareQuery(result))))).toEqual(result);
  });

  it("rejects impossible or unknown values", () => {
    expect(parseShare({ ...result, score: "101" } as never)).toBeNull();
    expect(parseShare({ ...result, correct: "9" } as never)).toBeNull();
    expect(parseShare({ ...result, mode: "cheat" } as never)).toBeNull();
    expect(parseShare({})).toBeNull();
  });
});
