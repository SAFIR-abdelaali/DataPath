# DataPath Content Status

Last updated: 2026-11-30. Per-module status lives in each `content/modules/<id>/module.json`;
this file is the human view of what is done, pending and under review.

## Totals

|                       | Count                                                                                                                 |
| --------------------- | --------------------------------------------------------------------------------------------------------------------- |
| Modules in curriculum | 170                                                                                                                   |
| Modules drafted       | 9                                                                                                                     |
| MCQs                  | 99                                                                                                                    |
| Model profiles        | 30 of 50 referenced (all classical ML done; the 20 deep learning and applied profiles are written with their modules) |
| Case studies          | 4                                                                                                                     |
| Sources               | 65                                                                                                                    |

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

Profiles written ahead of their modules (so the atlas is complete): ridge-regression, lasso-regression,
elastic-net, poisson-regression, lda, qda, gaussian-process, k-means, hierarchical-clustering, dbscan,
gaussian-mixture, hidden-markov-model, pca, tsne, umap, isolation-forest, local-outlier-factor,
one-class-svm. Their modules (regularization, GLMs, discriminant analysis, clustering, dimensionality
reduction, probabilistic models, anomaly detection, Gaussian processes) are still `planned`.

## Case studies

| Case                          | Level | Covers                                                                                   |
| ----------------------------- | ----- | ---------------------------------------------------------------------------------------- |
| `case.ds.churn-model-choice`  | 2     | choosing-a-model, gradient-boosting, random-forests, decision-trees, logistic-regression |
| `case.ds.ticket-router`       | 2     | naive-bayes, svm, choosing-a-model, knn                                                  |
| `case.ds.checkout-experiment` | 2     | A/B testing, sample size, sample ratio mismatch, guardrails (lessons not yet written)    |
| `case.ds.dau-drop`            | 2     | root-cause analysis, metric design, data quality (lessons not yet written)               |

## Animations

20 scenes built: the 15 for batch 1, plus previews of 5 concept animations (pipeline stages, gradient
descent, bias-variance, join types, shuffle partitions). Previews appear on their planned modules; their
storyboards live in `src/animations/showcase-specs.ts` until those modules are written, then move into
`module.json`.

## Fixed

- 2026-11-29: unescaped dollar amounts rendered as math in `ds.ml.linear-regression` and
  `case.ds.churn-model-choice`. The validator now rejects broken math.

## Open review items

- 27 questions added on 2026-11-30 (`q09` to `q11` in each published module) have not had the
  second-source review in CONTENT_PIPELINE.md.
- `case.ds.checkout-experiment` and `case.ds.dau-drop` carry a `needsReview` entry. Only the sample
  size rule of thumb and the strict sample-ratio threshold were spot-checked, by web search.
- Not yet written: Data Engineer questions and cases (they wait for the DE lessons in batch 8).

## Next content batches (resume after the Prompt 2 architecture work)

1. Batch 2: bias-variance, regularization, loss functions, GLMs, discriminant analysis, evaluation (classification, regression), validation and tuning, imbalance and calibration, feature engineering, clustering, dimensionality reduction.
2. Batch 3: statistics foundations and inference (distributions, CLT, hypothesis testing, test catalog, MLE/MAP, Bayesian, paradoxes).
3. Batch 4: deep learning core (MLP, backprop, activations, optimizers, regularization, CNN, RNN/LSTM, attention, transformers), with the remaining 20 model profiles.
