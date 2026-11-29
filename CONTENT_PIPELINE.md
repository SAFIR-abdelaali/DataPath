# DataPath Content Pipeline

How content gets added and reviewed at scale. Schemas: [content/schema.ts](content/schema.ts).
Rules: [CONTENT_SPEC.md](CONTENT_SPEC.md).

## Commands

| Command                               | What it does                                                                                          |
| ------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `npm run build:curriculum`            | Regenerates `content/curriculum.json` from `scripts/build-curriculum.mjs` (validates the graph first) |
| `npm run validate:content`            | Checks curriculum freshness, schemas and every cross-file rule                                        |
| `npm run validate:content -- --links` | Also checks every URL (slow, needs network)                                                           |

## Changing the curriculum

1. Edit the tables in `scripts/build-curriculum.mjs` (add, rename or move a module, edit prerequisites, animations, models).
2. Run `npm run build:curriculum`. It refuses to write if there is a cycle, an unknown or higher-level prerequisite, a cross-track edge, a duplicate id, or an animation owned by two modules.
3. Never edit `curriculum.json` by hand. Module status comes from each `module.json`.

## Authoring a module (one PR or commit per module group)

1. **Research.** Read at least two `facts` sources from `content/sources.json` (add sources if needed, with license and trust note). Read interview-prep guides only to check which concepts are asked. Note versions for anything version-dependent.
2. **Outline.** From the curriculum entry: objectives, interview patterns, animations, models.
3. **Write `module.json`.** Definitions (4+, precise plus plain), formulas with every symbol explained, comparison tables for every "X vs Y", worked examples with real numbers, pitfalls, one AnimationSpec per animation id, further reading, sources. Status starts at `"drafted"`.
4. **Write `lesson.mdx`.** 1,500–4,000 words of original prose. Structure: hook question → intuition → mechanism → math (KaTeX) → how it fails → how it compares → interview angle → summary. Embed `<Animation id="..." />` where the picture does the teaching, and `<ModelCompare ids={["a","b"]} />` for model matrices.
5. **Write model profiles** for every id in the module's `models[]`.
6. **Write 8+ MCQs.** Mix: about 2 definition (difficulty 1–2), 3 application or comparison (2–3), 2 edge case or assumption violation (3–4), 1 judgment (4–5). Every option gets an explanation that names the misconception.
7. **Case studies** (Level 2+): written, choice, numeric and design steps with rubrics. One case may cover several modules.
8. Run `npm run build:curriculum && npm run validate:content` until it passes. Commit.
9. Update `CONTENT_STATUS.md`.

## Review workflow

`drafted` → `in-review` (a second pass by a reviewer who did not write it) → `published` (only when `needsReview` is empty everywhere in the module).

## QA checklist (reviewer signs off on each)

**Accuracy**

- [ ] Every non-trivial claim matches 2+ listed sources or the official docs
- [ ] Formulas checked symbol by symbol; worked-example numbers recomputed
- [ ] Version-dependent statements have a `versionNotes` entry
- [ ] Anything uncertain is in `needsReview`, not stated as fact

**Difficulty calibration**

- [ ] Difficulty labels follow the 1–5 rubric in CONTENT_SPEC.md §4
- [ ] The module's MCQ set spans at least three difficulty levels
- [ ] Prerequisites cover everything the lesson assumes

**Clarity**

- [ ] Each definition stands alone and is precise; the plain version needs no jargon
- [ ] Exactly one defensible correct answer (or set) per MCQ; no "all of the above"
- [ ] Wrong-option explanations name the misconception, not just "incorrect"
- [ ] Each animation teaches one idea; the storyboard can be built without asking the author

**Originality**

- [ ] No sentence, question, dataset or figure copied or closely paraphrased from a source
- [ ] Quotes under 15 words, quoted and attributed; none from NC or all-rights-reserved text beyond that
- [ ] No questions taken from interview-prep sites; those sources only shaped topic choice
- [ ] Examples, numbers and scenarios are invented for DataPath

## Calibration notes

- Interviewers probe _why_ and _when_, so every model module answers "when would you not use this?"
- Prefer one excellent worked example over three thin ones.
- If a comparison rating (model profile `ratings`) depends heavily on context, say so in the lesson and keep the rating moderate.
