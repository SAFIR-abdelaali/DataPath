import { describe, expect, it } from "vitest";
import {
  caseReducer,
  caseScore,
  currentStep,
  emptyCase,
  mergeCases,
  parseNumber,
  stepScore,
  type CaseAction,
  type CaseProgress,
  type StepSpec,
} from "@/lib/practice/case-session";
import { bankSearch, matchesBank, parseBankSearch } from "@/lib/practice/bank";
import { applyAnswer, emptyHistory } from "@/lib/practice/history";
import type { QuestionMeta } from "@/lib/practice/question";

const NOW = new Date("2026-03-10T12:00:00.000Z");
const rubric = [
  { id: "r1", criterion: "a", points: 3, level: "must" as const },
  { id: "r2", criterion: "b", points: 2, level: "strong" as const },
];
const steps: StepSpec[] = [
  {
    id: "choice",
    type: "choice",
    options: [
      { id: "a", isCorrect: false },
      { id: "b", isCorrect: true },
    ],
    rubric,
    hints: ["h1", "h2"],
  },
  { id: "numeric", type: "numeric", numeric: { answer: 0.78, tolerance: 0.005 }, rubric, hints: ["h"] },
  { id: "written", type: "written", rubric, hints: ["h"] },
];

const run = (p: CaseProgress, ...actions: CaseAction[]) =>
  actions.reduce((x, a) => caseReducer(steps, x, a, NOW), p);
const solveChoice: CaseAction[] = [
  { type: "answer", stepId: "choice", answer: { selected: ["b"] } },
  { type: "submit-step", stepId: "choice" },
];
const solveNumeric = (value: number): CaseAction[] => [
  { type: "answer", stepId: "numeric", answer: { value } },
  { type: "submit-step", stepId: "numeric" },
];

describe("case session", () => {
  it("keeps later steps locked until the one before is finished", () => {
    const p = run(emptyCase(), ...solveNumeric(0.78));
    expect(p.steps.numeric).toBeUndefined();
    expect(currentStep(steps, run(p, ...solveChoice))).toBe(1);
  });

  it("will not submit an empty answer, nor change a submitted one", () => {
    expect(run(emptyCase(), { type: "submit-step", stepId: "choice" }).steps.choice).toBeUndefined();
    const blank = run(
      emptyCase(),
      ...solveChoice,
      ...solveNumeric(0.78),
      { type: "answer", stepId: "written", answer: { text: "   " } },
      { type: "submit-step", stepId: "written" },
    );
    expect(blank.steps.written!.submitted).toBe(false);
    const done = run(emptyCase(), ...solveChoice);
    expect(run(done, { type: "answer", stepId: "choice", answer: { selected: ["a"] } })).toBe(done);
  });

  it("auto-grades choices and numbers within the tolerance", () => {
    const right = run(emptyCase(), ...solveChoice, ...solveNumeric(0.7849));
    expect(stepScore(steps[0]!, right)).toBe(5);
    expect(stepScore(steps[1]!, right)).toBe(5);
    const wrong = run(emptyCase(), ...solveChoice, ...solveNumeric(0.79));
    expect(stepScore(steps[1]!, wrong)).toBe(0);
  });

  it("charges 10% of a step per hint, never below zero, and not after submitting", () => {
    const hinted = run(
      emptyCase(),
      { type: "hint", stepId: "choice" },
      { type: "hint", stepId: "choice" },
      { type: "hint", stepId: "choice" }, // only two exist
      ...solveChoice,
      { type: "hint", stepId: "choice" },
    );
    expect(hinted.steps.choice!.hintsShown).toBe(2);
    expect(stepScore(steps[0]!, hinted)).toBe(4);
    const missed = run(
      emptyCase(),
      { type: "hint", stepId: "choice" },
      { type: "answer", stepId: "choice", answer: { selected: ["a"] } },
      { type: "submit-step", stepId: "choice" },
    );
    expect(stepScore(steps[0]!, missed)).toBe(0);
  });

  it("finishes a written step only once it is self-assessed", () => {
    let p = run(
      emptyCase(),
      ...solveChoice,
      ...solveNumeric(0.78),
      { type: "answer", stepId: "written", answer: { text: "my plan" } },
      { type: "submit-step", stepId: "written" },
    );
    expect(currentStep(steps, p)).toBe(2);
    expect(run(p, { type: "submit-case" }).status).toBe("draft");
    p = run(p, { type: "assess", stepId: "written", met: ["r2", "r2", "made-up"] });
    expect(p.steps.written!.met).toEqual(["r2"]);
    expect(caseScore(steps, p)).toEqual({ score: 12, max: 15, finished: 3 });
    const submitted = run(p, { type: "submit-case" });
    expect(submitted.status).toBe("submitted");
    expect(run(submitted, { type: "assess", stepId: "written", met: ["r1"] })).toBe(submitted);
  });

  it("clears an answer and stamps every change", () => {
    const p = run(emptyCase(), { type: "answer", stepId: "choice", answer: { selected: ["a"] } });
    expect(p.updatedAt).toBe(NOW.toISOString());
    const cleared = run(p, { type: "answer", stepId: "choice", answer: undefined });
    expect(cleared.steps.choice!.answer).toBeUndefined();
  });

  it("merges accounts and devices by the newest copy of each case", () => {
    const at = (updatedAt: string): CaseProgress => ({ ...emptyCase(), updatedAt });
    const merged = mergeCases(
      { a: at("2026-01-02"), b: at("2026-01-01") },
      { a: at("2026-01-01"), b: at("2026-01-03"), c: at("2026-01-01") },
    );
    expect(Object.fromEntries(Object.entries(merged).map(([k, v]) => [k, v.updatedAt]))).toEqual({
      a: "2026-01-02",
      b: "2026-01-03",
      c: "2026-01-01",
    });
  });

  it("reads numbers the way people type them", () => {
    expect(parseNumber(" 0.78 ")).toBe(0.78);
    expect(parseNumber("0,78")).toBe(0.78);
    expect(parseNumber("38,400")).toBe(38400);
    expect(parseNumber("17.1%")).toBe(17.1);
    expect(parseNumber("-.5")).toBe(-0.5);
    for (const bad of ["", "abc", "1/2", "1.2.3", "0x10", "Infinity"]) expect(parseNumber(bad)).toBeNaN();
  });
});

describe("question bank filters", () => {
  const q: QuestionMeta = {
    id: "q1",
    moduleId: "ds.ml.knn",
    track: "data-scientist",
    area: "ds-ml",
    level: 1,
    type: "single",
    difficulty: 3,
    tags: ["knn"],
    estimatedSeconds: 30,
  };

  it("round-trips through the URL and ignores unknown keys", () => {
    const search = bankSearch({ module: "ds.ml.knn", seen: "unseen", level: "1" });
    expect(parseBankSearch(search)).toEqual({ level: "1", module: "ds.ml.knn", seen: "unseen" });
    expect(parseBankSearch("?utm=x")).toEqual({});
    expect(bankSearch({})).toBe("");
  });

  it("combines every filter, including seen", () => {
    const seen = applyAnswer(emptyHistory(), q, { partial: 1 }, NOW);
    expect(matchesBank(q, { track: "data-scientist", tag: "knn", difficulty: "3" }, emptyHistory())).toBe(
      true,
    );
    expect(matchesBank(q, { difficulty: "2" }, emptyHistory())).toBe(false);
    expect(matchesBank(q, { seen: "unseen" }, emptyHistory())).toBe(true);
    expect(matchesBank(q, { seen: "unseen" }, seen)).toBe(false);
    expect(matchesBank(q, { seen: "seen" }, seen)).toBe(true);
  });
});
