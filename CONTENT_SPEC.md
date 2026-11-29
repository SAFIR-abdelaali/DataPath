# DataPath Content Specification

Version: 1.0 (2026-11-29). This file is the contract between content authors, the validator
(`scripts/validate-content.ts`) and the app. If the app and this spec disagree, the spec wins and the
app gets fixed.

## 1. Content model at a glance

```
Track ──< Area ──< Module ──┬── Lesson (MDX)
                            ├──< WorkedExample / Pitfall   (inside module.json)
                            ├──< MCQ
                            ├──< CaseStudy  (Level 2+; may span several modules)
                            ├──< Flashcard
                            └──> Source (by id, registry in content/sources.json)
Module ──> Module   (prerequisites; must form a DAG)
```

There are exactly three tracks: `foundations` (shared), `data-scientist`, `data-engineer`.
Each track is a ladder of levels:

| Level | Name | Target learner | Exit signal |
|---|---|---|---|
| 0 | Absolute beginner | Never written SQL/Python for work | Can read and run simple queries and scripts |
| 1 | Junior | Can do guided tasks | Passes a junior phone screen |
| 2 | Mid | Owns features/pipelines/analyses end to end | Passes a mid-level onsite |
| 3 | Senior | Designs systems and experiments, mentors | Passes a senior loop incl. design rounds |
| 4 | Staff / expert | Sets technical direction across teams | Handles open-ended staff-level design and strategy |

## 2. File layout

```
content/
  curriculum.json            # the full map: tracks, areas, every module, prerequisite graph
  sources.json               # machine-readable source registry (Source[])
  sources.md                 # human-readable registry with licenses and trust notes
  modules/
    <module-id>/
      module.json            # Module content: objectives, worked examples, pitfalls, reading, sources
      lesson.mdx             # the concept lesson (original prose, MDX components allowed)
      mcqs.json              # MCQ[] (8+ per module)
      flashcards.json        # Flashcard[] (optional)
  cases/
    <case-id>.json           # CaseStudy (Level 2+)
```

## 3. ID conventions

- Module: `<track-prefix>.<area>.<slug>` where prefix is `fnd`, `ds` or `de`. Example `fnd.sql.window-functions`.
- MCQ: `<module-id>.q<NN>`, e.g. `fnd.sql.window-functions.q03`. IDs never get reused after deletion.
- Case study: `case.<track-prefix>.<slug>`, e.g. `case.ds.checkout-button-test`.
- Flashcard: `<module-id>.fc<NN>`.
- Source: `src.<short-slug>`, e.g. `src.postgres-docs-window`.
- All IDs: lowercase, `[a-z0-9.-]`, globally unique.

## 4. Zod schemas (authoritative)

These are copied verbatim into `src/content/schema.ts` in the app and imported by the validator.

```ts
import { z } from "zod";

// ---------- shared ----------
export const Id = z.string().regex(/^[a-z0-9][a-z0-9.-]*$/);
export const TrackId = z.enum(["foundations", "data-scientist", "data-engineer"]);
export const Level = z.number().int().min(0).max(4);
export const Difficulty = z.number().int().min(1).max(5);
export const IsoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
export const Markdown = z.string().min(1); // GitHub-flavored markdown, no raw HTML
export const ContentStatus = z.enum(["planned", "drafted", "in-review", "published"]);

/** A claim the author could not verify against 2+ sources. Blocks "published". */
export const NeedsReview = z.object({
  claim: z.string(),
  reason: z.string(),
  raisedAt: IsoDate,
});

/** Anything version-dependent records what was checked and when. */
export const VersionNote = z.object({
  tool: z.string(),           // "PostgreSQL", "Apache Spark", "dbt-core"
  version: z.string(),        // "17", "4.0", "1.10"
  checkedAt: IsoDate,
  note: z.string().optional(),
});

export const CodeBlock = z.object({
  language: z.enum(["sql", "python", "bash", "yaml", "json", "scala", "text"]),
  source: z.string(),
  dialect: z.enum(["postgres", "duckdb", "ansi", "spark-sql", "bigquery", "snowflake"]).optional(),
  runnable: z.boolean().default(false), // can the in-browser runtime execute it?
});

// ---------- Source ----------
export const SourceType = z.enum([
  "official-docs", "open-textbook", "university", "engineering-blog",
  "paper", "standard", "reference", "interview-guide",
]);
export const Source = z.object({
  id: Id,
  title: z.string(),
  url: z.string().url(),
  publisher: z.string(),
  type: SourceType,
  license: z.string(),         // "CC BY-SA 3.0", "Apache-2.0 (docs)", "All rights reserved (link only)"
  accessedAt: IsoDate,
  trust: z.string(),           // why we trust it
  /** interview-guide sources may only inform topic selection, never content. */
  usage: z.enum(["facts", "topics-only"]),
});

// ---------- Track ----------
export const LevelInfo = z.object({
  level: Level,
  name: z.string(),
  description: z.string(),
  exitCriteria: z.array(z.string()).min(1),
});
export const Area = z.object({ id: z.string(), title: z.string(), description: z.string() });
export const Track = z.object({
  id: TrackId,
  title: z.string(),
  tagline: z.string(),
  description: z.string(),
  levels: z.array(LevelInfo),
  areas: z.array(Area).min(1),
});

// ---------- Module (curriculum entry, lives in curriculum.json) ----------
export const CurriculumModule = z.object({
  id: Id,
  track: TrackId,
  area: z.string(),
  level: Level,
  title: z.string(),
  summary: z.string(),
  prerequisites: z.array(Id),           // module ids; must exist; graph must be acyclic
  objectives: z.array(z.string()).min(2),
  interviewPatterns: z.array(z.string()).min(1), // what interviewers actually probe
  estimatedMinutes: z.number().int().positive(),
  caseStudy: z.boolean(),               // true => needs >= 1 case (required when level >= 2)
  slice: z.boolean().default(false),    // part of the first vertical slice
  status: ContentStatus,
});

// ---------- Module content (content/modules/<id>/module.json) ----------
export const WorkedExample = z.object({
  title: z.string(),
  problem: Markdown,
  code: CodeBlock.optional(),
  solution: Markdown,                   // step-by-step reasoning, not just the answer
});
export const Pitfall = z.object({
  title: z.string(),                    // "Filtering a LEFT JOIN in WHERE"
  explanation: Markdown,
  interviewerSignal: z.string(),        // what it tells the interviewer when you fall in
});
export const ReadingLink = z.object({ title: z.string(), url: z.string().url(), sourceId: Id });
export const ModuleContent = z.object({
  moduleId: Id,
  objectives: z.array(z.string()).min(2),
  workedExamples: z.array(WorkedExample).min(1),
  pitfalls: z.array(Pitfall).min(2),
  furtherReading: z.array(ReadingLink).min(1),
  sources: z.array(Id).min(2),          // >= 2 sources so claims are cross-checked
  versionNotes: z.array(VersionNote).default([]),
  needsReview: z.array(NeedsReview).default([]),
  lastReviewedAt: IsoDate,
});

/** lesson.mdx frontmatter. Body is original MDX prose. */
export const LessonFrontmatter = z.object({
  moduleId: Id,
  title: z.string(),
  readingMinutes: z.number().int().positive(),
  updatedAt: IsoDate,
});

// ---------- MCQ ----------
export const McqType = z.enum(["single", "multi", "ordering", "spot-the-bug", "predict-output"]);
export const McqOption = z.object({
  id: z.string().regex(/^[a-h]$/),
  text: Markdown,
  isCorrect: z.boolean(),
  /** For the correct option: why it is right. For a wrong option: why it is wrong. */
  explanation: Markdown,
});
export const Mcq = z
  .object({
    id: Id,
    moduleId: Id,
    type: McqType,
    stem: Markdown,
    code: CodeBlock.optional(),         // required for spot-the-bug and predict-output
    options: z.array(McqOption).min(2).max(8),
    correctOrder: z.array(z.string()).optional(), // ordering only: option ids in correct order
    explanation: Markdown,              // the full worked explanation of the right answer
    difficulty: Difficulty,
    tags: z.array(z.string()).min(1),
    estimatedSeconds: z.number().int().min(15).max(600),
    sourceRefs: z.array(Id).min(1),
    needsReview: z.array(NeedsReview).default([]),
  })
  .superRefine((q, ctx) => {
    const correct = q.options.filter((o) => o.isCorrect).length;
    const err = (message: string) => ctx.addIssue({ code: "custom", message });
    if (["single", "spot-the-bug", "predict-output"].includes(q.type) && correct !== 1)
      err(`${q.type} needs exactly one correct option`);
    if (q.type === "multi" && correct < 2) err("multi needs at least two correct options");
    if (q.type === "ordering") {
      const ids = q.options.map((o) => o.id).sort().join();
      if (!q.correctOrder || [...q.correctOrder].sort().join() !== ids)
        err("ordering needs correctOrder as a permutation of all option ids");
    }
    if (["spot-the-bug", "predict-output"].includes(q.type) && !q.code) err(`${q.type} needs code`);
    if (new Set(q.options.map((o) => o.id)).size !== q.options.length) err("duplicate option ids");
  });

// ---------- Case study ----------
export const Column = z.object({ name: z.string(), type: z.string(), description: z.string() });
export const Dataset = z.object({
  id: z.string(),                       // becomes the table name in the in-browser DB
  description: z.string(),
  columns: z.array(Column).min(1),
  rows: z.array(z.array(z.union([z.string(), z.number(), z.boolean(), z.null()]))), // small, <= 200 rows
});
export const RubricItem = z.object({
  id: z.string(),
  criterion: z.string(),                // observable behavior, e.g. "States the randomization unit"
  points: z.number().int().positive(),
  level: z.enum(["must", "strong", "exceptional"]),
});
export const CaseStepType = z.enum(["written", "sql", "python", "choice", "design"]);
export const CaseStep = z.object({
  id: z.string(),
  type: CaseStepType,
  prompt: Markdown,
  hints: z.array(z.string()).min(1),    // progressive: first hint is gentlest
  /** sql/python: expected output to diff against. */
  expected: z
    .object({
      columns: z.array(z.string()),
      rows: z.array(z.array(z.union([z.string(), z.number(), z.boolean(), z.null()]))),
      orderMatters: z.boolean(),
      tolerance: z.number().nonnegative().default(1e-6),
    })
    .optional(),
  /** choice: options with per-option explanation, same shape as MCQ options. */
  options: z.array(McqOption).optional(),
  modelAnswer: Markdown,
  rubric: z.array(RubricItem).min(1),
});
export const CaseStudy = z.object({
  id: Id,
  track: TrackId,
  level: Level.refine((l) => l >= 2, "case studies start at level 2"),
  moduleIds: z.array(Id).min(1),
  title: z.string(),
  role: z.string(),                     // "You are a data scientist on the checkout team"
  scenario: Markdown,
  datasets: z.array(Dataset).default([]),
  steps: z.array(CaseStep).min(2),
  modelAnswer: Markdown,                // the whole-case narrative answer
  strongAnswerStructure: z.array(z.string()).min(3), // how a strong candidate structures it
  commonMistakes: z.array(z.string()).min(2),
  interviewerFollowUps: z.array(z.string()).min(2),
  estimatedMinutes: z.number().int().positive(),
  sourceRefs: z.array(Id).min(1),
  needsReview: z.array(NeedsReview).default([]),
});

// ---------- Flashcard ----------
export const Flashcard = z.object({
  id: Id,
  moduleId: Id,
  front: Markdown,
  back: Markdown,
  tags: z.array(z.string()),
  sourceRefs: z.array(Id).min(1),
});

export type Source = z.infer<typeof Source>;
export type Track = z.infer<typeof Track>;
export type CurriculumModule = z.infer<typeof CurriculumModule>;
export type ModuleContent = z.infer<typeof ModuleContent>;
export type Mcq = z.infer<typeof Mcq>;
export type CaseStudy = z.infer<typeof CaseStudy>;
export type Flashcard = z.infer<typeof Flashcard>;
```

### Cross-file rules (enforced by the validator, not Zod)

1. Every `prerequisites`, `moduleId`, `moduleIds`, `sourceRefs`, `sources`, `furtherReading.sourceId` resolves.
2. The prerequisite graph is acyclic, and a prerequisite's level is never higher than the module's level.
3. Non-foundation modules may depend only on their own track or on `foundations`.
4. A module with status `drafted` or later has `module.json`, `lesson.mdx` and `mcqs.json` with 8+ MCQs.
5. A module with `caseStudy: true` is referenced by at least one case study once status is `drafted`+.
6. `published` requires an empty `needsReview` on the module and on all its MCQs and cases.
7. No two MCQ stems are duplicates or near-duplicates (normalized text similarity >= 0.9).
8. Every MCQ option has a non-empty explanation, and wrong-option explanations differ from each other.
9. All URLs return a 2xx/3xx (checked with `--links`, skipped offline).
10. Sources with `usage: "topics-only"` (interview-prep guides) never appear in an MCQ's `sourceRefs`.

## 5. JSON examples

### Source
```json
{
  "id": "src.postgres-docs-window",
  "title": "PostgreSQL Documentation: Window Functions (Tutorial, 3.5)",
  "url": "https://www.postgresql.org/docs/current/tutorial-window.html",
  "publisher": "PostgreSQL Global Development Group",
  "type": "official-docs",
  "license": "PostgreSQL License (docs)",
  "accessedAt": "2026-11-29",
  "trust": "Primary reference for the dialect our in-browser SQL engine emulates.",
  "usage": "facts"
}
```

### Curriculum module
```json
{
  "id": "fnd.sql.window-functions",
  "track": "foundations",
  "area": "sql",
  "level": 2,
  "title": "Window Functions",
  "summary": "Rank, compare and accumulate across rows without collapsing them.",
  "prerequisites": ["fnd.sql.aggregation", "fnd.sql.subqueries-ctes"],
  "objectives": ["Choose between ROW_NUMBER, RANK and DENSE_RANK", "Write running totals with explicit frames"],
  "interviewPatterns": ["Top-N per group", "Latest record per user with deterministic tie-break"],
  "estimatedMinutes": 75,
  "caseStudy": true,
  "slice": true,
  "status": "planned"
}
```

### MCQ (single)
```json
{
  "id": "fnd.sql.window-functions.q01",
  "moduleId": "fnd.sql.window-functions",
  "type": "single",
  "stem": "Scores per student are 90, 90, 85. Which function returns 1, 1, 2?",
  "options": [
    { "id": "a", "text": "`ROW_NUMBER()`", "isCorrect": false, "explanation": "ROW_NUMBER never repeats a value; ties get 1 and 2 in arbitrary order." },
    { "id": "b", "text": "`RANK()`", "isCorrect": false, "explanation": "RANK leaves a gap after ties, so the third row gets 3." },
    { "id": "c", "text": "`DENSE_RANK()`", "isCorrect": true, "explanation": "DENSE_RANK gives ties the same rank and does not skip the next one." },
    { "id": "d", "text": "`NTILE(2)`", "isCorrect": false, "explanation": "NTILE splits rows into buckets by position; it ignores ties." }
  ],
  "explanation": "Ties share a rank under both RANK and DENSE_RANK; only DENSE_RANK continues with the next integer.",
  "difficulty": 2,
  "tags": ["sql", "window-functions", "ranking"],
  "estimatedSeconds": 45,
  "sourceRefs": ["src.postgres-docs-window", "src.postgres-docs-window-funcs"]
}
```

### MCQ (ordering)
```json
{
  "id": "fnd.sql.select-filter.q07",
  "moduleId": "fnd.sql.select-filter",
  "type": "ordering",
  "stem": "Put these clauses in the order the database logically evaluates them.",
  "options": [
    { "id": "a", "text": "SELECT", "isCorrect": true, "explanation": "Projection happens after filtering and grouping, which is why WHERE cannot use a SELECT alias." },
    { "id": "b", "text": "FROM", "isCorrect": true, "explanation": "The row source must exist before anything can be filtered." },
    { "id": "c", "text": "ORDER BY", "isCorrect": true, "explanation": "Sorting runs on the projected result, so ORDER BY may use SELECT aliases." },
    { "id": "d", "text": "WHERE", "isCorrect": true, "explanation": "Row filtering runs right after the row source is built." }
  ],
  "correctOrder": ["b", "d", "a", "c"],
  "explanation": "Logical order: FROM, WHERE, GROUP BY, HAVING, SELECT, ORDER BY, LIMIT.",
  "difficulty": 2,
  "tags": ["sql", "query-semantics"],
  "estimatedSeconds": 60,
  "sourceRefs": ["src.postgres-docs-select"]
}
```
For `ordering`, every option has `isCorrect: true` and its explanation says why it sits where it sits.

### Case study (abridged)
```json
{
  "id": "case.ds.checkout-button-test",
  "track": "data-scientist",
  "level": 2,
  "moduleIds": ["ds.exp.analysis-pitfalls", "ds.exp.power-sample-size"],
  "title": "The One-Click Checkout Test",
  "role": "You are the data scientist supporting the payments team.",
  "scenario": "A one-click checkout button ran for 14 days at a 50/50 split...",
  "datasets": [{
    "id": "assignments",
    "description": "One row per user exposed to the test.",
    "columns": [
      { "name": "user_id", "type": "INTEGER", "description": "User key" },
      { "name": "variant", "type": "TEXT", "description": "control or treatment" },
      { "name": "converted", "type": "BOOLEAN", "description": "Placed an order in the window" }
    ],
    "rows": [[1, "control", false], [2, "treatment", true]]
  }],
  "steps": [{
    "id": "s1",
    "type": "sql",
    "prompt": "Count users per variant. Is the split what you expect?",
    "hints": ["Group by variant.", "Compare the counts to a 50/50 split."],
    "expected": { "columns": ["variant", "users"], "rows": [["control", 1], ["treatment", 1]], "orderMatters": false, "tolerance": 0 },
    "modelAnswer": "`SELECT variant, COUNT(*) AS users FROM assignments GROUP BY variant;` then run a chi-square goodness-of-fit test for sample ratio mismatch.",
    "rubric": [{ "id": "r1", "criterion": "Checks for sample ratio mismatch before reading the metric", "points": 3, "level": "must" }]
  }],
  "modelAnswer": "Validate the split, then the metric, then the decision...",
  "strongAnswerStructure": ["Restate the decision being made", "Validate the experiment", "Estimate the effect with uncertainty", "Recommend with risks"],
  "commonMistakes": ["Reading the p-value before checking SRM", "Ignoring the guardrail metric"],
  "interviewerFollowUps": ["What if the effect is only significant on mobile?", "How would you size a re-test?"],
  "estimatedMinutes": 35,
  "sourceRefs": ["src.openintro-stats"]
}
```

### Flashcard
```json
{
  "id": "fnd.sql.null-semantics.fc01",
  "moduleId": "fnd.sql.null-semantics",
  "front": "What does `NULL = NULL` evaluate to in SQL?",
  "back": "`NULL` (unknown), not true. Use `IS NULL` or `IS NOT DISTINCT FROM`.",
  "tags": ["sql", "null"],
  "sourceRefs": ["src.postgres-docs-comparison"]
}
```

## 6. Writing rules (summary; full checklist in CONTENT_PIPELINE.md)

- Everything is original prose, original questions, original datasets. Sources inform; they are never copied.
  Quotes: under 15 words, in quotation marks, attributed.
- Each technical claim is checked against 2+ sources or the official docs. If not, it goes in `needsReview`.
- Wrong-option explanations name the specific misconception, not just "this is incorrect".
- SQL examples target PostgreSQL semantics and must run in DuckDB-WASM or PGlite unless `runnable: false`.
- Difficulty: 1 = recall, 2 = apply one idea, 3 = combine ideas, 4 = subtle edge case, 5 = senior-level judgment.
