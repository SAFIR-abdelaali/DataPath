# DataPath Content Status

Last updated: 2026-11-29. Source of truth for per-module status is each `content/modules/<id>/module.json`;
this file adds the human view: what is done, what is pending, and open review items.

## Totals

| | Count |
|---|---|
| Modules in curriculum | 170 |
| Modules drafted | 6 |
| MCQs | 48 |
| Model profiles | 10 of 50 referenced |
| Case studies | 0 (pending, see below) |
| Sources | 63 |

## Batch 1: Classical ML models (in progress)

| Module | Status | MCQs | Model profiles | Animations specified | Key sources |
|---|---|---|---|---|---|
| `ds.ml.linear-regression` | drafted | 8 | linear-regression | least-squares-residuals, projection-geometry | ISLP, ESL, OpenIntro, scikit-learn |
| `ds.ml.logistic-regression` | drafted | 8 | logistic-regression | sigmoid-boundary | ISLP, ESL, scikit-learn 1.9.1, Ng & Jordan 2001 |
| `ds.ml.knn` | drafted | 8 | knn | knn-vote, curse-of-dimensionality | ISLP, ESL, scikit-learn |
| `ds.ml.decision-trees` | drafted | 8 | decision-tree | tree-splits, tree-depth-overfit | ISLP, ESL, scikit-learn 1.9.1 |
| `ds.ml.random-forests` | drafted | 8 | random-forest | bagging-vote | ISLP, ESL, scikit-learn 1.9.1 |
| `ds.ml.gradient-boosting` | drafted | 8 | gradient-boosting, adaboost, xgboost, lightgbm, catboost | boosting-residuals, shrinkage-steps | ESL, XGBoost 3.4 / LightGBM 4.7 / CatBoost 1.2.10 docs and papers |
| `ds.ml.naive-bayes` | planned | | naive-bayes | | |
| `ds.ml.svm` | planned | | svm | | |
| `ds.ml.choosing-a-model` | planned | | (uses all profiles) | | |

## Pending case studies (Level 2+ modules already drafted)

- `case.ds.tabular-model-choice` (planned): pick and defend a model for a churn dataset across trees, forests and boosting; numeric and choice steps. Covers `ds.ml.decision-trees`, `ds.ml.random-forests`, `ds.ml.gradient-boosting`.

## Open review items

None. (The Naive Bayes vs logistic regression sample-efficiency claim is now cited to Ng & Jordan 2001.)

## Next up

1. Finish batch 1: Naive Bayes, SVM, Choosing a Model (the comparison atlas), and the tabular model-choice case study.
2. Batch 2: regularization, bias-variance, loss functions, evaluation, validation, clustering, dimensionality reduction.
3. Batch 3: statistics foundations and inference (distributions, CLT, hypothesis testing, test catalog, Bayesian).
4. Batch 4: deep learning core (MLP, backprop, optimizers, CNN, RNN, attention, transformers).
