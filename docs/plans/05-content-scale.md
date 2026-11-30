# Plan: Scale content to the full curriculum (Prompt 5)

Inputs: CONTENT_PIPELINE.md (authoring workflow and QA checklist), CONTENT_SPEC.md, and
[generated/content-batches.md](generated/content-batches.md) (every module, by batch, with
prerequisites and animations). Batches are defined in `scripts/build-curriculum.mjs`.

## Batch order (owner priority: DS models and statistics first)

| #   | Batch                                                             | Modules   | Animations | Cases planned                                                                               | Model profiles still to write                                                                                                                  |
| --- | ----------------------------------------------------------------- | --------- | ---------- | ------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Classical ML models                                               | 9 (done)  | 15         | 2 (done)                                                                                    | none                                                                                                                                           |
| 2   | ML foundations and the rest of classical ML                       | 14 (done) | 21         | 4 (done)                                                                                    | none (written ahead)                                                                                                                           |
| 3   | Math and statistics foundations                                   | 14 (done) | 27         | `case.ds.screening-test-results` (done)                                                     | none                                                                                                                                           |
| 4   | Inference and experimentation                                     | 18 (done) | 30         | `case.ds.checkout-ab-test`, `case.ds.marketplace-pricing-test`, `case.ds.daily-peeking`     | none                                                                                                                                           |
| 5   | Deep learning core                                                | 12        | 20         | `case.ds.training-debugging`, `case.ds.image-model-choice`                                  | mlp, cnn, resnet, rnn, lstm, gru, transformer                                                                                                  |
| 6   | Advanced DL and applied domains                                   | 17        | 21         | `case.ds.rag-evaluation`, `case.ds.demand-forecast`, `case.ds.recsys-cold-start`            | autoencoder, vae, gan, vit, llm, diffusion-model, gnn, arima, exponential-smoothing, tf-idf, lda-topic-model, matrix-factorization, lambdamart |
| 7   | Advanced ML, causal, EDA, product, ML systems                     | 24        | 34         | `case.ds.dau-drop`, `case.ds.loyalty-program-effect`, `case.ds.fraud-system-design`         | none                                                                                                                                           |
| 8   | Data concepts, pipelines, modeling                                | 22        | 29         | `case.de.orders-star-schema`, `case.de.backfill-plan`, `case.de.cdc-replication`            | none                                                                                                                                           |
| 9   | Warehouses, query engines, Spark, distributed systems             | 15        | 20         | `case.de.slow-spark-job`, `case.de.lakehouse-migration`                                     | none                                                                                                                                           |
| 10  | Orchestration, dbt, streaming, quality, cloud, design, governance | 25        | 26         | `case.de.late-events-streaming`, `case.de.data-quality-incident`, `case.de.platform-design` | none                                                                                                                                           |

The counts in this table come from the generated appendix. Re-run `npm run plans:build` whenever the curriculum changes.

## Progress

| Batch | Written    | State                                                                                                 |
| ----- | ---------- | ----------------------------------------------------------------------------------------------------- |
| 1     | 2026-11-29 | Drafted                                                                                               |
| 2     | 2026-11-30 | Drafted: 14 modules, 112 questions, 21 scenes, 4 cases. Second review pending (see CONTENT_STATUS.md) |
| 3     | 2026-11-30 | Drafted: 14 modules, 116 questions, 26 new scenes, 1 case. Second review pending                      |
| 4     | 2026-11-30 | Drafted: 18 modules, 144 questions, 30 scenes, 5 new cases. Review pass R1 pending                    |
| 5     | 2026-11-30 | Lessons drafted: 12 modules, 96 questions. Scenes and cases deferred                                  |
| 6     | 2026-11-30 | Lessons drafted: 17 modules, 136 questions. Scenes and cases deferred                                 |
| 7     | 2026-11-30 | Lessons drafted: 24 modules, 192 questions. Scenes and cases deferred                                 |
| 8     | 2026-11-30 | Lessons drafted: 22 modules, 176 questions. Scenes and cases deferred                                 |
| 9     | 2026-11-30 | Lessons drafted: 15 modules, 120 questions. Scenes and cases deferred                                 |
| 10    |            | Not started                                                                                           |

Batch 2 has four cases instead of the two planned, so that every level 2 module is covered. Their ids
differ from the earlier list: `case.ds.delivery-promises` and `case.ds.customer-segments` are new.

Batch 3's case was planned as `case.fnd.screening-test-results`. CONTENT_SPEC.md allows only `case.ds`
and `case.de` ids, so it is `case.ds.screening-test-results` on the Data Scientist track. It covers
all four level 2 modules of the batch and Bayes' rule.

Batch 4 keeps the existing `case.ds.checkout-experiment` in place of the planned
`case.ds.checkout-ab-test`, and adds `marketplace-pricing-test` and `daily-peeking` as planned plus
`discount-analysis`, `store-ranking` and `support-handle-time`, so that every level 2+ module is
covered.

## Per-module protocol (from CONTENT_PIPELINE.md, condensed)

1. **Research**: at least two `facts` sources, adding sources with license and trust notes, and verifying URLs with the validator's link check. Record tool versions in `versionNotes`.
2. **module.json**: 4+ definitions (precise plus plain), formulas with every symbol explained, comparison tables for every "X vs Y", worked examples with recomputed numbers, 2+ pitfalls, an AnimationSpec per animation id, further reading.
3. **lesson.mdx**: 1,500–4,000 words. Structure: hook, intuition, mechanism, math, failure modes, comparisons, interview angle, summary. Embed every `<Animation id>` and use `<ModelCompare>` where models are compared.
4. **mcqs.json**: 8+ questions spanning 3+ difficulty levels; every option explained.
5. **Model profiles** for every id in `models[]`.
6. **Scenes**: since the P3 engines exist, every batch also builds its scenes (`src/animations/scenes/<id>.tsx`) and marks them `built`.
7. `npm run build:curriculum && npm run validate:content && npm run plans:build`, then commit per module group (2–5 modules) with `content(<area>): ...`.

## Per-batch definition of done

- All modules in the batch are `drafted` with zero validator errors.
- The batch's cases are written, and every level 2+ module in it is covered by at least one case.
- The batch's scenes are built, or explicitly deferred in CONTENT_STATUS.md with a reason.
- CONTENT_STATUS.md is updated (done, drafted or needs review, with sources).
- `npm run validate:links` has been run, and new broken links are fixed.

## Review passes: the skeptical senior interviewer

A dedicated pass that re-reads every module in a track, looking for:

- technical errors, and claims without two sources
- ambiguous MCQs (more than one defensible answer), giveaway distractors, wrong difficulty ratings
- gaps against `interviewPatterns` (every listed pattern must be answerable from the module)
- stale version facts
- comparison verdicts that overreach

Findings are fixed in place, and modules move from `drafted` to `in-review` to `published` only when `needsReview` is empty.

| Pass | After batch | Covers                                                                               |
| ---- | ----------- | ------------------------------------------------------------------------------------ |
| R1   | 4           | Batches 1–4: classical ML, foundations math and stats, inference and experimentation |
| R2   | 7           | All remaining DS modules                                                             |
| R3   | 8           | Foundations data concepts and the first DE batch                                     |
| R4   | 10          | All DE modules                                                                       |

## Effort and cadence

Roughly 60–90 minutes of focused work per module, including research, writing, questions and a scene, and less for level 0–1 modules. A batch is 1–3 working sessions. Commit after every module group so progress is never lost and reviews stay small.

## Finish items (end of Prompt 5; tracked in 06-launch.md)

SEO metadata and sitemap polish, a "report an error" button on every question, a Lighthouse and accessibility audit, and a Vercel launch checklist.
