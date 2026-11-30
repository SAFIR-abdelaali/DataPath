# Plan: From here to a finished DataPath

Written 2026-11-30, after content batch 3 (commit `454d648`). It audits what exists, lists everything
still missing, and orders the remaining work into phases with acceptance criteria. The phase plans
(03 to 06) stay the detailed references; this file is the single checklist across them.

## 1. Where the project stands

| Area              | Done                               | Total       | Notes                                                                                 |
| ----------------- | ---------------------------------- | ----------- | ------------------------------------------------------------------------------------- |
| Modules written   | 37                                 | 170         | Batches 1–3. All `drafted`; none `in-review` or `published`                           |
| Questions         | 327                                | about 1,390 | At least 8 per module; 133 modules still have none                                    |
| Case studies      | 9                                  | about 25    | All Data Scientist; no Data Engineer case                                             |
| Model profiles    | 30                                 | 50          | The 20 deep learning, time-series, text, recommender and ranking profiles are missing |
| Animation scenes  | 66                                 | 243         | 4 of them are previews for planned modules                                            |
| Animation engines | 9                                  | 12          | `timeline` and `cluster` are not separate engines; `curve` reuses `plot2d`            |
| Sources           | registry in `content/sources.json` |             | About a dozen older sources are unreachable or refuse the link checker                |
| Review passes     | 0                                  | 4           | R1–R4 in plan 05 have not started; 39 `needsReview` entries across modules            |

### Built and working

- **Content system**: Zod schemas, generated curriculum (170 modules, 10 batches, prerequisite DAG),
  validator with cross-file rules, link checker, plan appendices.
- **Site**: landing, three track pages and a roadmap, module pages with lessons, KaTeX, comparison
  tables, model comparison matrices and lazy-loaded animations, "coming soon" pages with previews for
  planned modules, search over modules, definitions and models, dashboard, about, login, `/design`.
- **Design**: dark-first token system with a selected light theme, theme toggle, motion tokens with
  reduced-motion fallbacks, keyboard-scrollable overflow regions.
- **Practice**: six quiz modes, single, multi and ordering questions, corrections for every option,
  points, Elo mastery, SM-2 spaced repetition, readiness, results with topic breakdown, share card and
  image, keyboard shortcuts, flagging, question bank with eight URL filters, case-study engine with
  locked steps, hints, auto and self grading, saved work and debrief.
- **Accounts**: optional Supabase sign-in with guest mode, local-first stores and server-action sync,
  RLS migration. Never run against a real project.
- **Quality**: strict TypeScript, ESLint, Prettier, 97+ unit tests, about 134 Playwright tests
  (desktop and phone) including axe checks in both themes, `scripts/scene-check.mjs` for every scene,
  GitHub Actions CI.

## 2. What is missing

### A. Content (the largest gap)

| Batch                                                        | Modules | Scenes | Cases planned                                              | Profiles to write                             |
| ------------------------------------------------------------ | ------- | ------ | ---------------------------------------------------------- | --------------------------------------------- |
| 4 Inference and experimentation                              | 18      | 30     | checkout A/B test, marketplace pricing test, daily peeking | none                                          |
| 5 Deep learning core                                         | 12      | 20     | training debugging, image model choice                     | mlp, cnn, resnet, rnn, lstm, gru, transformer |
| 6 Advanced DL and applied domains                            | 17      | 21     | RAG evaluation, demand forecast, recsys cold start         | 13 (autoencoder to lambdamart)                |
| 7 Advanced ML, causal, EDA, product, ML systems              | 24      | 34     | DAU drop, loyalty programme effect, fraud system design    | none                                          |
| 8 Data concepts, pipelines, modeling                         | 22      | 29     | orders star schema, backfill plan, CDC replication         | none                                          |
| 9 Warehouses, query engines, Spark, distributed              | 15      | 20     | slow Spark job, lakehouse migration                        | none                                          |
| 10 Orchestration, dbt, streaming, quality, cloud, governance | 25      | 26     | late events, data quality incident, platform design        | none                                          |

Notes:

- `case.ds.checkout-experiment` and `case.ds.dau-drop` already exist; batches 4 and 7 should adopt or
  extend them rather than duplicate them.
- The Data Engineer track has no lesson, question or case yet. Plan 04's 25 DE questions and 2 DE cases
  arrive with batch 8.
- `ds.eda.data-quality-missingness`, a prerequisite of feature engineering, is in batch 7.
- Two validator warnings remain until the `rnn` and `tf-idf` profiles exist (batches 5 and 6).
- Flashcards: the schema supports them; none exist. Optional.

### B. Content quality

1. **Second review** of batches 1–3 (and every later batch): two-source check, recomputed numbers,
   difficulty labels, originality. Clear the `needsReview` entries.
2. **Review passes R1–R4** (plan 05). Nothing can move to `published` until a module's, its questions'
   and its models' `needsReview` lists are empty.
3. **Source hygiene**: replace or re-verify the unreachable sources; register sources for topics that
   currently have none (Bayesian optimization, Hyperband, semi- and self-supervised learning,
   no-free-lunch, k-medoids, factor analysis) or cut those claims.
4. The 27 batch 1 questions `q09`–`q11` and the two early cases still need their second-source check.
5. Trim restated prerequisite material in batch 2 lessons now that batch 3 exists.

### C. Product features not built

| Feature                                                                                                                         | State                                                           | Source of the requirement |
| ------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------- | ------------------------- |
| "Report an error" on modules and case reviews                                                                                   | Flagging exists on questions only                               | Plan 06                   |
| Privacy page and footer link                                                                                                    | Missing                                                         | Plan 06                   |
| SEO: per-module OG images, JSON-LD (`Course`, `LearningResource`), canonical URLs, sitemap `lastModified` from `lastReviewedAt` | Metadata only; sitemap has no dates                             | Plan 06                   |
| Glossary page built from definitions                                                                                            | Missing; search covers definitions                              | CONTENT_SPEC §4           |
| A page per model profile and a full model atlas                                                                                 | Profiles appear only inside lessons; search links to the module | CONTENT_SPEC §4           |
| Flashcards and their review mode                                                                                                | Schema only                                                     | CONTENT_SPEC §2           |
| "Seen or unseen" from remote attempts in the bank                                                                               | Local only                                                      | Plan 04                   |
| Guest flags reaching the server                                                                                                 | Stay in the browser until sign-in                               | Plan 04                   |
| Topic breakdowns with coarser tags                                                                                              | Tags too fine; charts thin                                      | Plan 04                   |

### D. Engineering and quality bars not met

1. **JavaScript budget**: pages ship about 280–310 KB compressed against a 120 KB budget.
2. **Lighthouse**: not run on case pages, the bank, or batch 2–3 module pages; never run on production.
3. **Manual accessibility**: no screen-reader pass (NVDA or VoiceOver), no forced-colors check.
4. **Reduced motion**: scenes show a text description of the static view, not a drawn static view.
5. **Frame rate** of scenes never measured.
6. **`scripts/check-contrast.mjs`** never written (axe covers contrast in tests).
7. **Dependency audit**: 5 production advisories (1 high) involving `katex` and `zod`.
8. **Server sync** (attempts, review cards, mastery, flags, case work) never exercised against Supabase.
9. **Scene check in CI**: `scripts/scene-check.mjs` runs only by hand.
10. **Validator** does not yet enforce the 1,500-word lesson minimum or the question difficulty mix.

### E. Launch (owner steps marked)

- **Owner**: create the Supabase project, run `supabase/migrations/0001_init.sql`, enable magic links,
  add redirect URLs.
- **Owner**: import the GitHub repository into Vercel; set `NEXT_PUBLIC_SITE_URL` and the Supabase
  variables.
- **Owner, paid and optional**: a domain.
- **Owner decision**: error monitoring beyond Vercel logs (Sentry adds an account and a data processor).
- Production smoke test on two devices; Vercel Hobby is non-commercial; free Supabase projects pause
  after 7 idle days.

## 3. Phased plan

Each phase ends with the full gate: `npm run build:curriculum && npm run validate:content && npm run
typecheck && npm run lint && npm test && npm run build && npm run test:e2e`, the scene check on new
scenes, updated `CONTENT_STATUS.md` and plan files, commits per group, push and a green CI run.

### Phase Q1: hardening (small, do next)

1. Fix the dependency advisories (`katex`, `zod`), checking each upgrade against the content renderer
   and schemas.
2. Add the scene check to CI for modules changed in a pull request or push.
3. Teach the validator the lesson word count and the per-module difficulty spread.
4. Draw real static frames for reduced motion in the scene shell (render the scene once with its
   initial state and no animation), keeping the text storyboard.
5. Write `scripts/check-contrast.mjs` or record in DESIGN.md that axe replaces it.

Done when: `npm audit --omit=dev` shows no high advisory, CI runs the scene check, the validator rejects
a short lesson.

### Phase Q2: review pass on batches 1–3

1. One module at a time: open both cited sources, verify every flagged claim, fix or cut it, recompute
   numbers, recheck question difficulty and wrong-option explanations.
2. Register missing sources; retire unreachable ones.
3. Move reviewed modules to `in-review`, then `published` when `needsReview` is empty everywhere.

Done when: no `needsReview` entries remain in batches 1–3 and those 37 modules are `published`.

### Phase C1: batch 4, inference and experimentation (then review pass R1)

18 modules, 30 scenes, cases (adopt `checkout-experiment`, add marketplace pricing and daily peeking).
Then R1 over batches 1–4.

### Phase C2: batch 5, deep learning core

12 modules, 20 scenes, 7 profiles (mlp, cnn, resnet, rnn, lstm, gru, transformer), 2 cases. Clears the
`rnn` warning.

### Phase C3: batch 6, advanced DL and applied domains

17 modules, 21 scenes, 13 profiles, 3 cases. Clears the `tf-idf` warning and completes all 50 profiles.

### Phase C4: batch 7, advanced ML, causal inference, EDA, product, ML systems (then R2)

24 modules, 34 scenes; adopt `dau-drop`, add loyalty programme and fraud system design cases. Build the
`cluster` engine here if scene count justifies it. Then R2 over all Data Scientist modules.

### Phase C5: batch 8, data concepts, pipelines and modeling (then R3)

22 modules (7 foundations, 15 DE), 29 scenes, 3 cases. Adds the 25 DE questions and 2 DE cases owed by
plan 04. Build the `timeline` engine if the DE scenes need it. Then R3.

### Phase C6: batches 9 and 10, the rest of data engineering (then R4)

40 modules, 46 scenes, 5 cases. Then R4 over all DE modules.

### Phase P1: product features (can run alongside C1–C3)

1. Report-an-error on module footers and case debriefs, reusing the flag store and action.
2. Privacy page and footer link.
3. SEO: OG image route per module and track, JSON-LD, canonical URLs, sitemap dates.
4. Glossary page generated from all definitions, linked from search.
5. Model profile pages (`/models/<id>`) and a filterable model atlas using the existing `ModelCompare`.
6. Optional: flashcards authored from definitions, with an SRS review mode reusing the quiz engine.
7. Coarser topic tags for breakdown charts (a tag-to-topic map, not a schema change).

Done when: each item has an e2e test and passes axe in both themes.

### Phase P2: performance

1. Measure per-route bundles; move KaTeX CSS and non-critical client components behind dynamic imports;
   check `motion` and Radix usage on content pages.
2. Target the 120 KB budget for module pages before animations; Lighthouse 90+ mobile on `/`, a track
   page, a module page with scenes, `/practice/mcq`, the bank, a case page and `/dashboard`.
3. Measure scene frame rate on a mid-range phone profile.

### Phase L: launch (plan 06)

1. Owner creates Supabase and Vercel projects (see section 2E).
2. Run the sync paths against the real project: attempts, review cards, mastery, flags, case drafts,
   guest-to-account merge, RLS (one user cannot read another's rows).
3. Manual screen-reader and keyboard walkthrough; forced-colors check.
4. Production smoke test on two devices; record Lighthouse scores in DESIGN.md.

## 4. Suggested order

1. Q1 hardening.
2. C1 (batch 4) with P1 items 1–3 in parallel, then R1 (which includes Q2 for batches 1–3).
3. C2, C3, with P1 items 4–7.
4. C4 and R2; P2 performance.
5. C5 and R3; C6 and R4.
6. L launch. A guest-mode launch can happen any time after P1 items 1–3 and P2, since content keeps
   shipping as data.

## 5. Owner decisions needed

- When to create the Supabase and Vercel projects (free tiers).
- Whether to buy a domain.
- Whether to add Sentry or stay with Vercel logs.
- Whether flashcards are wanted.
- Whether to launch publicly with only the Data Scientist and foundations content, before the Data
  Engineer track exists.
