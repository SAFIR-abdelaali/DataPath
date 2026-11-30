# DataPath Content Status

Last updated: 2026-11-30. Per-module status lives in each `content/modules/<id>/module.json`;
this file is the human view of what is done, pending and under review.

## Totals

|                       | Count                                                                                                                 |
| --------------------- | --------------------------------------------------------------------------------------------------------------------- |
| Modules in curriculum | 170                                                                                                                   |
| Modules drafted       | 37                                                                                                                    |
| MCQs                  | 327                                                                                                                   |
| Model profiles        | 30 of 50 referenced (all classical ML done; the 20 deep learning and applied profiles are written with their modules) |
| Case studies          | 9                                                                                                                     |
| Sources               | 78                                                                                                                    |

## Batch 1: Classical ML models (complete)

| Module                      | Status  | MCQs | Model profiles                                           | Key sources                                                     |
| --------------------------- | ------- | ---- | -------------------------------------------------------- | --------------------------------------------------------------- |
| `ds.ml.linear-regression`   | drafted | 11   | linear-regression                                        | ISLP, ESL, OpenIntro, scikit-learn                              |
| `ds.ml.logistic-regression` | drafted | 11   | logistic-regression                                      | ISLP, ESL, scikit-learn 1.9.1, Ng & Jordan 2001                 |
| `ds.ml.knn`                 | drafted | 11   | knn                                                      | ISLP, ESL, scikit-learn                                         |
| `ds.ml.naive-bayes`         | drafted | 11   | naive-bayes                                              | scikit-learn 1.9.1, ISLP, Ng & Jordan 2001                      |
| `ds.ml.svm`                 | drafted | 11   | svm                                                      | ISLP, ESL, scikit-learn 1.9.1                                   |
| `ds.ml.decision-trees`      | drafted | 11   | decision-tree                                            | ISLP, ESL, scikit-learn 1.9.1                                   |
| `ds.ml.random-forests`      | drafted | 11   | random-forest                                            | ISLP, ESL, scikit-learn 1.9.1                                   |
| `ds.ml.gradient-boosting`   | drafted | 11   | gradient-boosting, adaboost, xgboost, lightgbm, catboost | ESL; XGBoost 3.4, LightGBM 4.7, CatBoost 1.2.10 docs and papers |
| `ds.ml.choosing-a-model`    | drafted | 11   | (atlas over all profiles)                                | ISLP, ESL, scikit-learn, Rules of ML                            |

## Batch 2: ML foundations and the rest of classical ML (drafted 2026-11-30)

| Module                           | Status  | MCQs | Model profiles                                             | Sources (ids without `src.`)                                   |
| -------------------------------- | ------- | ---- | ---------------------------------------------------------- | -------------------------------------------------------------- |
| `ds.ml.learning-paradigms`       | drafted | 8    | none                                                       | islp, esl, google-ml-crash-course, ng-jordan-2001              |
| `ds.ml.generalization`           | drafted | 8    | none                                                       | islp, esl, google-ml-crash-course, sklearn-docs                |
| `ds.ml.bias-variance`            | drafted | 8    | none                                                       | islp, esl, sklearn-docs                                        |
| `ds.ml.regularization`           | drafted | 8    | ridge-regression, lasso-regression, elastic-net            | islp, esl, sklearn-docs                                        |
| `ds.ml.loss-functions`           | drafted | 8    | none                                                       | esl, sklearn-docs, gneiting-paper, focal-loss-paper            |
| `ds.ml.discriminant-analysis`    | drafted | 8    | lda, qda                                                   | islp, esl, sklearn-docs                                        |
| `ds.ml.glms`                     | drafted | 8    | poisson-regression                                         | islp, sklearn-docs, statsmodels-docs                           |
| `ds.ml.eval-classification`      | drafted | 8    | none                                                       | sklearn-docs, pr-roc-paper, islp                               |
| `ds.ml.eval-regression`          | drafted | 8    | none                                                       | fpp3, sklearn-docs, gneiting-paper, islp                       |
| `ds.ml.validation-tuning`        | drafted | 8    | none                                                       | sklearn-docs, islp, random-search-paper, fpp3                  |
| `ds.ml.imbalance-calibration`    | drafted | 8    | none                                                       | sklearn-docs, imblearn-docs, smote-paper, imbalance-harm-paper |
| `ds.ml.feature-engineering`      | drafted | 8    | none                                                       | sklearn-docs, google-rules-of-ml, catboost-docs, esl           |
| `ds.ml.clustering`               | drafted | 8    | k-means, hierarchical-clustering, dbscan, gaussian-mixture | sklearn-docs, islp, esl                                        |
| `ds.ml.dimensionality-reduction` | drafted | 8    | pca, tsne, umap                                            | islp, esl, sklearn-docs, tsne-distill, umap-docs               |

Each module has a lesson of at least 1,500 words, definitions, formulas, comparison tables, worked
examples, pitfalls and its animations.

Profiles written ahead of modules that are still `planned`: gaussian-process, hidden-markov-model,
isolation-forest, local-outlier-factor, one-class-svm.

## Batch 3: Math and statistics foundations (drafted 2026-11-30)

| Module                              | Status  | MCQs | Sources (ids without `src.`)                                    |
| ----------------------------------- | ------- | ---- | --------------------------------------------------------------- |
| `fnd.math.linear-algebra-intuition` | drafted | 8    | d2l, mml-book                                                   |
| `fnd.math.calculus-intuition`       | drafted | 8    | d2l, mml-book                                                   |
| `fnd.stats.descriptive`             | drafted | 8    | nist-handbook, numpy-docs, think-stats-3e, openintro-stats      |
| `fnd.stats.probability-basics`      | drafted | 8    | mit-ocw-18-05, openintro-stats                                  |
| `fnd.stats.random-variables`        | drafted | 8    | mit-ocw-18-05, openintro-stats, scipy-stats-docs                |
| `fnd.stats.distributions`           | drafted | 8    | scipy-stats-docs, mit-ocw-18-05, nist-handbook                  |
| `fnd.stats.conditional-bayes`       | drafted | 8    | mit-ocw-18-05, openintro-stats                                  |
| `fnd.stats.sampling-clt`            | drafted | 8    | mit-ocw-18-05, openintro-stats, nist-handbook                   |
| `fnd.math.linear-algebra-ml`        | drafted | 8    | d2l, mml-book, boyd-vmls                                        |
| `fnd.math.optimization`             | drafted | 8    | d2l, boyd-cvx, mml-book                                         |
| `fnd.math.information-theory`       | drafted | 9    | d2l, scipy-stats-docs                                           |
| `fnd.stats.joint-multivariate`      | drafted | 9    | mit-ocw-18-05, scipy-stats-docs, openintro-stats                |
| `fnd.stats.hypothesis-testing`      | drafted | 9    | mit-ocw-18-05, nist-handbook, asa-pvalues, openintro-stats      |
| `fnd.stats.confidence-intervals`    | drafted | 9    | nist-handbook, mit-ocw-18-05, statsmodels-docs, openintro-stats |

No batch 3 module has model profiles. Worked numbers that a scene also computes are reproduced in
`tests/unit/animation-math.test.ts` and `animation-stats.test.ts`.

## Case studies

| Case                             | Level | Covers                                                                                   |
| -------------------------------- | ----- | ---------------------------------------------------------------------------------------- |
| `case.ds.churn-model-choice`     | 2     | choosing-a-model, gradient-boosting, random-forests, decision-trees, logistic-regression |
| `case.ds.ticket-router`          | 2     | naive-bayes, svm, choosing-a-model, knn                                                  |
| `case.ds.checkout-experiment`    | 2     | A/B testing, sample size, sample ratio mismatch, guardrails (lessons not yet written)    |
| `case.ds.dau-drop`               | 2     | root-cause analysis, metric design, data quality (lessons not yet written)               |
| `case.ds.fraud-model-evaluation` | 2     | classification metrics, imbalance and calibration, loss functions, validation            |
| `case.ds.leaky-validation`       | 2     | validation and tuning, feature engineering, bias-variance, regularization                |
| `case.ds.delivery-promises`      | 2     | regression metrics, loss functions, GLMs                                                 |
| `case.ds.customer-segments`      | 2     | clustering, dimensionality reduction, discriminant analysis                              |
| `case.ds.screening-test-results` | 2     | Bayes' rule, confidence intervals, hypothesis testing, correlation, information theory   |

## Animations

66 scenes built: 15 for batch 1, 21 for batch 2, 27 for batch 3 (one of them an earlier preview,
gradient descent) and 3 previews of concept animations whose modules are planned (pipeline stages,
join types, shuffle partitions). Preview storyboards live in `src/animations/showcase-specs.ts` until
their modules are written, then move into `module.json`.

`node scripts/scene-check.mjs` drives every control of every scene on written modules. On 2026-11-30
after batch 3 it covered 63 scenes on 37 modules at desktop and phone widths with no errors,
sideways overflow or serious accessibility violations. The batch 3 contact sheets were also read by
eye; unround or overlapping axis labels found there were fixed.

## Fixed

- 2026-11-29: unescaped dollar amounts rendered as math in `ds.ml.linear-regression` and
  `case.ds.churn-model-choice`. The validator now rejects broken math.

## Open review items

- Batch 3 (14 modules, 116 questions, 1 case) has not had a second reviewer. Sources opened on
  2026-11-30: NIST handbook pages, MIT 18.05 readings (extracted to text and searched, not read
  through), SciPy 1.18.0, NumPy 2.5 and statsmodels 0.15.0 pages, Dive into Deep Learning pages
  (partly through a summarizing fetch) and the ASA announcement of its p-value statement.
- Not opened for batch 3: the text of OpenIntro Statistics, Think Stats, Mathematics for Machine
  Learning and the two Boyd and Vandenberghe books (only their landing or licence pages). Claims that
  rest on them are listed in each module's `needsReview`.
- Two further primary sources refused automated access and are not registered: the Greenland et al.
  guide to misreading p-values and confidence intervals, and MacKay's information theory book.
- NIST pages show no licence line. Two NIST URLs (an older box plot address and the percentile page)
  redirect to the NIST home page; content cites pages that loaded.
- Link check after batch 3: no broken links. `src.d2l` (https://d2l.ai/) timed out in the checker
  although its pages opened the same day; the other unreachable or refusing sources are older ones.
- Batch 2 (14 modules, 112 questions, 4 cases) has not had a second reviewer. Each module's
  `needsReview` lists claims that were not checked against an opened source: mainly textbook
  statements from ISLP and ESL, and topics no registered source covers (Bayesian optimization,
  Hyperband, semi- and self-supervised learning, no free lunch, k-medoids, factor analysis).
- Facts that were checked against opened pages: scikit-learn 1.9.1 defaults and formulas,
  imbalanced-learn 0.14.2, statsmodels 0.15.0, and the focal loss, SMOTE (abstract only), random
  search, t-SNE, precision-recall, forecast scoring and imbalance-correction papers.
- 27 questions added on 2026-11-30 (`q09` to `q11` in each batch 1 module) have not had the
  second-source review in CONTENT_PIPELINE.md.
- `case.ds.checkout-experiment` and `case.ds.dau-drop` carry a `needsReview` entry. Only the sample
  size rule of thumb and the strict sample-ratio threshold were spot-checked, by web search.
- Some batch 2 modules have prerequisites that are not written yet (data quality). Their statistics,
  linear algebra and information theory prerequisites arrived with batch 3; the short restatements in
  those lessons can be trimmed at review.
- Link check on 2026-11-30: all batch 2 sources resolve. Twelve older sources were unreachable or
  refused automated requests.
- Not yet written: Data Engineer questions and cases (they wait for the DE lessons in batch 8).

## Next content batches

1. Batch 4: inference and experimentation (18 modules, 30 animations, 3 cases), followed by review
   pass R1 over batches 1–4.
2. Batch 5: deep learning core (12 modules, 7 model profiles).
