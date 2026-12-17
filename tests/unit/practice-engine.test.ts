import { describe, expect, it } from "vitest";
import { present, seededRng, type PracticeQuestion, type QuestionMeta } from "@/lib/practice/question";
import { selectQuestions, type SelectInput } from "@/lib/practice/select";
import {
  canSubmit,
  effectiveAnswer,
  sessionReducer,
  startSession,
  summarize,
  topicBreakdown,
  type SessionAction,
  type SessionState,
} from "@/lib/practice/session";
import { parseShare, shareQuery } from "@/lib/practice/share";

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
    expect(s.responses[0]).toMatchObject({ correct: true, partial: 1, timeMs: 1000 });
    s = run(s, choose("b")); // ignored while feedback is showing
    expect(s.draft).toEqual({ selected: ["a"] });
    s = run(s, next(1500), choose("c"), submit(2000), next(2500));
    expect(s.phase).toBe("done");
    expect(s.finishedAt).toBe(2500);
    expect(summarize(s)).toMatchObject({ asked: 2, correct: 1, accuracy: 0.5, missed: ["q2"] });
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

  it("advances without feedback in timed mode", () => {
    let s = startSession("timed", [question("q1"), question("q2")], 1000, 2);
    expect(s.deadline).toBe(1000 + 2 * 60_000);
    s = run(s, choose("a"), submit(1000 + 15_000));
    expect(s.phase).toBe("answering");
    expect(s.index).toBe(1);
    s = run(s, { type: "skip", now: 20_000 });
    expect(s.phase).toBe("done");
    expect(s.responses[1]).toMatchObject({ answer: null, partial: 0 });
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

describe("question selection", () => {
  const pool = Array.from({ length: 20 }, (_, i) =>
    meta(`q${i}`, {
      moduleId: i < 10 ? "ds.ml.knn" : "ds.ml.svm",
      tags: [i < 10 ? "knn" : "svm"],
      difficulty: (i % 5) + 1,
    }),
  );
  const select = (over: Partial<SelectInput>) =>
    selectQuestions({ mode: "drill", pool, count: 5, rng: seededRng(1), ...over });
  const difficulties = (ids: string[]) => ids.map((id) => pool.find((q) => q.id === id)!.difficulty);
  const ascending = (values: number[]) => [...values].sort((a, b) => a - b);

  it("honors filters and the count, without repeats", () => {
    const ids = select({ filter: { moduleId: "ds.ml.svm" }, count: 50 });
    expect(new Set(ids).size).toBe(10);
    expect(select({ count: 5 })).toHaveLength(5);
    expect(select({ filter: { tag: "nothing" } })).toEqual([]);
  });

  it("module quizzes ask everything, easiest first", () => {
    const ids = select({ mode: "module", filter: { moduleId: "ds.ml.knn" }, count: 3 });
    expect(ids).toHaveLength(10);
    expect(difficulties(ids)).toEqual(ascending(difficulties(ids)));
  });

  it("learn mode samples the pool and asks the easiest first", () => {
    const ids = select({ mode: "learn", count: 6 });
    expect(new Set(ids).size).toBe(6);
    expect(difficulties(ids)).toEqual(ascending(difficulties(ids)));
  });
});

describe("shared results", () => {
  const result = { score: 75, correct: 6, total: 8, mode: "timed", track: "all" } as const;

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
