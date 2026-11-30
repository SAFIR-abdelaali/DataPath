# Plan: Practice engine (Prompt 4)

Inputs: ARCHITECTURE.md §9–10, CONTENT_SPEC.md, DESIGN.md (from P3). It builds on the pure core already in
`src/lib/practice` (grading plug-ins, points, Elo mastery, SM-2, readiness; 12 unit tests).

## Scope adjustments (owner decisions, 2026-11-29)

| Prompt 4 asked for                            | Plan                                                                                                                                           |
| --------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| Spot-the-bug and predict-the-output questions | Dropped (concepts only). Question types are **single, multi, ordering**.                                                                       |
| SQL and Python case steps run in the browser  | Dropped. Case steps are **written, choice, numeric, design**. Numeric steps auto-grade within a tolerance.                                     |
| 25 MCQs and 2 cases per track                 | DS: written during P4 against batch 2 modules. DE: written when batch 8 (DE pipelines and modeling) lands, because DE modules don't exist yet. |

## Status (2026-11-30)

P4-A was approved by the owner. P4-B and P4-C are built, except the Data Engineer content.

Choices made while building:

- Questions and case text are rendered to HTML at build time, so the browser ships no Markdown library.
- A sixth mode, "Module quiz", asks every question of a module and completes it at 70%.
- Options are shuffled in sessions. A correct early review does not move a card's due date.
- The lesson link goes to the module's lesson, not to a section: questions carry no section anchor.
- Timed mode offers 1.5 and 2 times the standard allowance (WCAG 2.2.1); single-key shortcuts can be
  switched off (WCAG 2.1.4).
- Case answers are plain text. Markdown is not previewed.
- AI feedback was removed on the owner's instruction.
- The question bank shows 20 questions at a time with a "show more" button instead of a virtualized
  list, which is simpler and reads better with assistive technology.
- The 27 new questions went into the nine published modules, because the batch 2 modules are not written.
  The two new cases cover experiment analysis and metric investigation.

Open items:

1. The last full browser run on 2026-11-30 had 131 passing and 2 failing, both in the test helper that
   reorders an ordering question. The helper was then changed and **not re-run**; the owner chose to skip
   tests.
2. No Lighthouse run and no screenshots for the case pages or the new bank page.
3. Accounts and server sync were removed on 2026-11-30 (owner decision: no login). Progress is local only.
4. Data Engineer questions (25) and cases (2) wait for batch 8.
5. The new content needs the review listed in CONTENT_STATUS.md.
6. Flags stay in the browser; the dialog links to a prefilled GitHub issue.
7. Question tags are fine-grained, so topic breakdowns are thin until the bank grows.
8. No manual screen-reader pass.

## Phase P4-A: MCQ engine (ship first, then pause for review)

Files: `src/lib/practice/session.ts` (pure state machine), `src/components/practice/*`, `src/app/practice/mcq/page.tsx`.

1. **Session state machine (pure, unit-tested)**: `idle → answering → feedback (learn mode) → … → results`. The state is `{ mode, queue, index, answers, startedAt, timeLimit? }`.
2. **Modes**
   - **Learn**: instant feedback after each question.
   - **Timed interview sim**: one countdown for the set, all feedback at the end, time bonus on.
   - **Topic drill**: filter by tag, area or module.
   - **Mixed review**: random across completed modules, weighted toward questions due in SRS.
   - **Weak spots**: draw the tags with the lowest mastery first, weighting each by `1 − masteryFraction`, with the 30% most-missed questions guaranteed in.
3. **Question renderers**
   - single: radio group
   - multi: checkbox group with a "select all that apply" hint
   - ordering: a drag list with keyboard reordering (Alt+↑/↓) and an accessible live announcement
4. **Feedback**: an animated correct or incorrect state (icon, label and color, never color alone). The right answer's explanation and _every wrong option's_ explanation. A link to the lesson section. A "Flag this question" button (the `flagContent` action, or localStorage queue for guests).
5. **Scoring**: the existing `points()` (difficulty × 10, time bonus, streak multiplier capped at 2×), Elo `updateMastery` per tag, and `readiness()` per track.
6. **Results screen**: an animated score reveal (counter); a topic breakdown chart (horizontal bars, dataviz procedure, table view); a review list with each correction; "retry missed only"; a shareable card through an `opengraph-image` route that takes score and track as search params, cached.
7. **Spaced repetition**: every answered question updates an SM-2 card through `qualityFromAnswer`. "Due today" count on the dashboard; mixed review pulls due cards first.
8. **Persistence**: `ProgressStore` gains `recordAttempt`, `getSrs`, `setSrs`, `getMastery`, `setMastery`. It is local-first, with server-action sync for signed-in users (the `quiz_attempts`, `question_responses`, `srs_cards` and `topic_mastery` tables already exist). Guests merge into their account on first sign-in.
9. **Keyboard**: 1–8 picks an option, Enter submits, N goes to the next question, F flags, ? shows the shortcut help. Focus moves to the feedback heading after submitting.

**Gate**: run the MCQ flow end to end in the built-in browser (learn mode and timed mode, desktop and mobile, both themes), take screenshots, and **stop for the owner's review before starting P4-B**.

## Phase P4-B: case-study engine

Files: `src/lib/practice/case-session.ts`, `src/components/cases/*`, `src/app/practice/cases/[case]/page.tsx`.

1. **Layout**: split pane, with the scenario and exhibits on the left and the workspace on the right. Tabs on mobile. Exhibits render as tables or charts (dataviz rules).
2. **Steps unlock in order.** Each step offers progressive hints (each reveal is recorded and costs 10% of that step's points).
   - choice: auto-graded, with per-option explanations
   - numeric: auto-graded within the tolerance, showing the unit
   - written and design: a free-text editor (markdown, autosaved), then a **self-assessment** against the rubric checklist after the model answer is revealed
3. **After submitting**: the model answer, rubric, common mistakes, "how a strong candidate structures this answer" and the interviewer follow-ups.
4. **Mid-case save and resume**: `case_submissions` (status `draft` or `submitted`) plus a localStorage mirror.
5. ~~AI feedback~~: removed by owner decision on 2026-11-30. Answers are self-assessed only.

## Phase P4-C: question bank, tests and content

1. **Question bank browser** (`/practice/mcq/bank`): filters for track, level, area or topic, difficulty, type, and seen or unseen (from local and remote attempts). Filters sit in one row and are synced to the URL query. A virtualized list.
2. **Tests**
   - Unit: session state machine, weak-spot weighting, hint penalties, numeric tolerance, merge of guest data into an account.
   - Playwright: a full learn-mode quiz, a full timed quiz, a full case study (choice, numeric, written with self-assessment, submit, review), keyboard-only completion of a quiz, and reduced motion.
3. **Content**: 25 new DS MCQs and 2 DS cases on batch 2 modules (evaluation, validation, regularization), plus 25 DE MCQs and 2 DE cases when batch 8 ships. Run `npm run validate:content`.
4. **Accessibility**: fully operable by keyboard and screen reader, a live region for results, and no color-only feedback.

## Done when

- The MCQ flow was reviewed by the owner from screenshots, and the case engine is complete.
- All unit and e2e tests pass. Lighthouse holds at 90+ on `/practice/mcq`.
- CONTENT_STATUS.md lists the new questions and cases.
