# DataPath Content Status

Last updated: 2026-11-30. Per-module status lives in each `content/modules/<id>/module.json`;
this file is the human view of what is done, pending and under review.

## Totals

|                       | Count               |
| --------------------- | ------------------- |
| Modules in curriculum | 170                 |
| Modules drafted       | 170                 |
| MCQs                  | 1391                |
| Model profiles        | 50 of 50 referenced |
| Case studies          | 14                  |
| Sources               | 359                 |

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

## Batch 4: Inference and experimentation (drafted 2026-11-30)

| Module                        | Status  | MCQs | Sources (ids without `src.`)                                                       |
| ----------------------------- | ------- | ---- | ---------------------------------------------------------------------------------- |
| `ds.inf.estimation`           | drafted | 8    | mit-ocw-18-05, openintro-stats, nist-handbook, esl                                 |
| `ds.inf.likelihood-mle-map`   | drafted | 8    | mit-ocw-18-05, d2l, esl, islp                                                      |
| `ds.inf.tests-catalog`        | drafted | 8    | scipy-stats-docs, nist-handbook, openintro-stats, statsmodels-docs                 |
| `ds.inf.multiple-testing`     | drafted | 8    | r-p-adjust, statsmodels-docs, nist-handbook                                        |
| `ds.inf.resampling`           | drafted | 8    | scipy-stats-docs, islp, openintro-stats, esl                                       |
| `ds.inf.regression-inference` | drafted | 8    | islp, openintro-stats, statsmodels-docs, causal-mixtape                            |
| `ds.inf.paradoxes`            | drafted | 8    | causal-mixtape, openintro-stats, mit-ocw-18-05, hernan-robins                      |
| `ds.inf.bayesian`             | drafted | 8    | mit-ocw-18-05, thompson-tutorial, d2l, openintro-stats                             |
| `ds.inf.bayesian-computation` | drafted | 8    | stan-docs, hmc-paper, vi-review, rhat-paper                                        |
| `ds.exp.ab-fundamentals`      | drafted | 8    | kohavi-trustworthy, openintro-stats, ms-srm-article, google-rules-of-ml            |
| `ds.exp.power-sample-size`    | drafted | 8    | openintro-stats, nist-handbook, kohavi-trustworthy, statsmodels-docs               |
| `ds.exp.analysis-pitfalls`    | drafted | 8    | ms-srm-article, spotify-srm, srm-paper, always-valid-paper                         |
| `ds.exp.metrics-guardrails`   | drafted | 8    | deng-cuped, google-rules-of-ml, kohavi-trustworthy, ms-srm-article                 |
| `ds.exp.variance-reduction`   | drafted | 8    | deng-cuped, openintro-stats, kohavi-trustworthy, statsmodels-docs                  |
| `ds.exp.sequential-testing`   | drafted | 8    | always-valid-paper, nist-handbook, kohavi-trustworthy, statsmodels-docs            |
| `ds.exp.interference`         | drafted | 8    | switchback-paper, hernan-robins, kohavi-trustworthy, openintro-stats               |
| `ds.exp.bandits`              | drafted | 8    | slivkins-bandits, thompson-tutorial, kohavi-trustworthy, d2l                       |
| `ds.exp.platform-at-scale`    | drafted | 8    | overlapping-experiments, surrogate-index-paper, ms-srm-article, kohavi-trustworthy |

No batch 4 module has model profiles. Worked numbers, including the five-look false positive rate
and the constant boundary of 2.41, are reproduced in `tests/unit/animation-inference.test.ts`.

## Batch 5: Deep learning core (lessons drafted 2026-11-30)

| Module                       | Status  | MCQs | Sources (ids without `src.`)                                                                                  |
| ---------------------------- | ------- | ---- | ------------------------------------------------------------------------------------------------------------- |
| `ds.dl.perceptron-mlp`       | drafted | 8    | d2l, pytorch-docs, esl                                                                                        |
| `ds.dl.backprop`             | drafted | 8    | d2l, pytorch-docs, cs231n                                                                                     |
| `ds.dl.activations-init`     | drafted | 8    | pytorch-docs, he-init-paper, gelu-paper, d2l                                                                  |
| `ds.dl.optimizers`           | drafted | 8    | pytorch-docs, adam-paper, adamw-paper, adaptive-methods-paper, large-minibatch-paper, cyclical-lr-paper       |
| `ds.dl.regularization`       | drafted | 8    | pytorch-docs, dropout-paper, batchnorm-paper, layernorm-paper, batchnorm-smoothing-paper, random-labels-paper |
| `ds.dl.training-diagnostics` | drafted | 8    | cs231n, cyclical-lr-paper, rnn-difficulty-paper, pytorch-docs, d2l                                            |
| `ds.dl.cnn`                  | drafted | 8    | d2l, pytorch-docs, mobilenet-paper                                                                            |
| `ds.dl.cnn-architectures`    | drafted | 8    | resnet-paper, densenet-paper, mobilenet-paper, efficientnet-paper, vgg-paper, inception-paper                 |
| `ds.dl.rnn-lstm-gru`         | drafted | 8    | pytorch-docs, rnn-difficulty-paper, gru-paper, d2l, transformer-paper                                         |
| `ds.dl.embeddings`           | drafted | 8    | word2vec-paper, negative-sampling-paper, entity-embeddings-paper, d2l                                         |
| `ds.dl.attention`            | drafted | 8    | transformer-paper, bahdanau-paper, d2l                                                                        |
| `ds.dl.transformers`         | drafted | 8    | transformer-paper, bert-paper, t5-paper, gpt3-paper, prenorm-paper, d2l                                       |

Scenes (20) and case studies for this batch are deferred until every module is written (owner
request, 2026-11-30); until then each animation shows its static storyboard. Seven model profiles were written. Most papers were read only as abstracts; each module's `needsReview` says what was not checked.

## Batch 6: Advanced deep learning and applied domains (lessons drafted 2026-11-30)

| Module                         | Status  | MCQs | Sources (ids without `src.`)                                                                             |
| ------------------------------ | ------- | ---- | -------------------------------------------------------------------------------------------------------- |
| `ds.dl.transfer-learning`      | drafted | 8    | feature-transfer-paper, lora-paper, ewc-paper, d2l                                                       |
| `ds.dl.autoencoders-vae`       | drafted | 8    | vae-paper, d2l, esl                                                                                      |
| `ds.dl.gans`                   | drafted | 8    | gan-paper, wgan-paper, d2l                                                                               |
| `ds.dl.vision-tasks`           | drafted | 8    | faster-rcnn-paper, yolo-paper, vit-paper, d2l                                                            |
| `ds.dl.choosing-architecture`  | drafted | 8    | d2l, vit-paper, google-rules-of-ml, sklearn-docs                                                         |
| `ds.dl.self-supervised`        | drafted | 8    | simclr-paper, clip-paper, mae-paper, bert-paper                                                          |
| `ds.dl.llms`                   | drafted | 8    | gpt3-paper, instructgpt-paper, dpo-paper, scaling-laws-paper, chinchilla-paper, rag-paper, nucleus-paper |
| `ds.dl.diffusion`              | drafted | 8    | ddpm-paper, cfg-paper, latent-diffusion-paper                                                            |
| `ds.dl.gnns`                   | drafted | 8    | gcn-paper, graphsage-paper, gat-paper, oversmoothing-paper                                               |
| `ds.dl.reinforcement-learning` | drafted | 8    | dqn-paper, ppo-paper, slivkins-bandits, d2l                                                              |
| `ds.dl.efficiency`             | drafted | 8    | distillation-paper, quantization-paper, lottery-ticket-paper, moe-paper, lora-paper                      |
| `ds.app.time-series`           | drafted | 8    | fpp3, statsmodels-docs                                                                                   |
| `ds.app.forecasting-models`    | drafted | 8    | fpp3, statsmodels-docs, deepar-paper, nbeats-paper                                                       |
| `ds.app.nlp`                   | drafted | 8    | sklearn-docs, word2vec-paper, bert-paper, islp                                                           |
| `ds.app.recsys`                | drafted | 8    | bpr-paper, youtube-recsys-paper, two-tower-paper, d2l                                                    |
| `ds.app.search-ranking`        | drafted | 8    | lambdamart-report, unbiased-ltr-paper, sklearn-docs                                                      |
| `ds.app.recsys-at-scale`       | drafted | 8    | youtube-recsys-paper, two-tower-paper, unbiased-ltr-paper, slivkins-bandits                              |

Scenes (21) and case studies for this batch are deferred until every module is written (owner
request, 2026-11-30); until then each animation shows its static storyboard. Thirteen model profiles were written, completing all fifty. Most papers were read only as abstracts; each module's `needsReview` says what was not checked.

## Batch 7: Advanced ML, causal inference, EDA, product and ML systems (lessons drafted 2026-11-30)

| Module                            | Status  | MCQs | Sources (ids without `src.`)                                              |
| --------------------------------- | ------- | ---- | ------------------------------------------------------------------------- |
| `ds.eda.role-lifecycle`           | drafted | 8    | google-rules-of-ml, google-mlops, kohavi-trustworthy                      |
| `ds.eda.eda-concepts`             | drafted | 8    | nist-handbook, datasaurus, think-stats-3e, dataviz-wilke                  |
| `ds.eda.data-quality-missingness` | drafted | 8    | sklearn-docs, statsmodels-docs, islp                                      |
| `ds.eda.visualization-principles` | drafted | 8    | dataviz-wilke, nist-handbook                                              |
| `ds.eda.bias-leakage`             | drafted | 8    | hernan-robins, causal-mixtape, sklearn-docs, ml-test-score                |
| `ds.causal.foundations`           | drafted | 8    | hernan-robins, causal-mixtape, kohavi-trustworthy                         |
| `ds.causal.quasi-experiments`     | drafted | 8    | causal-mixtape, hernan-robins, switchback-paper                           |
| `ds.causal.matching-weighting`    | drafted | 8    | hernan-robins, causal-mixtape, double-ml-paper                            |
| `ds.causal.hte-uplift`            | drafted | 8    | meta-learners-paper, causal-forest-paper, double-ml-paper                 |
| `ds.ml.ensembles-stacking`        | drafted | 8    | sklearn-docs, esl, islp                                                   |
| `ds.ml.probabilistic-models`      | drafted | 8    | sklearn-docs, esl, islp                                                   |
| `ds.ml.anomaly-detection`         | drafted | 8    | sklearn-docs, esl                                                         |
| `ds.ml.interpretability`          | drafted | 8    | shap-paper, lime-paper, sklearn-docs, interpretable-ml-book               |
| `ds.ml.model-failure-modes`       | drafted | 8    | ml-tech-debt, ml-test-score, google-mlops, sklearn-docs                   |
| `ds.ml.gaussian-processes`        | drafted | 8    | gpml, sklearn-docs, esl                                                   |
| `ds.ml.learning-theory`           | drafted | 8    | double-descent-paper, deep-double-descent-paper, random-labels-paper, esl |
| `ds.prod.metrics-basics`          | drafted | 8    | heart-paper, kohavi-trustworthy, google-rules-of-ml                       |
| `ds.prod.metric-design`           | drafted | 8    | heart-paper, kohavi-trustworthy, google-rules-of-ml                       |
| `ds.prod.root-cause`              | drafted | 8    | kohavi-trustworthy, ms-srm-article, nist-handbook                         |
| `ds.prod.strategy-cases`          | drafted | 8    | kohavi-trustworthy, heart-paper, surrogate-index-paper                    |
| `ds.mlsd.lifecycle`               | drafted | 8    | google-mlops, ml-test-score, ml-tech-debt, mlflow-docs, feast-docs        |
| `ds.mlsd.deploy-monitor`          | drafted | 8    | google-mlops, ml-test-score, mlflow-docs, kohavi-trustworthy              |
| `ds.mlsd.framework`               | drafted | 8    | google-rules-of-ml, google-mlops, ml-test-score                           |
| `ds.mlsd.case-systems`            | drafted | 8    | ad-click-paper, youtube-recsys-paper, ml-tech-debt, google-mlops          |

Scenes (34) and case studies for this batch are deferred until every module is written (owner
request, 2026-11-30); until then each animation shows its static storyboard. Most statistics and engineering guidance rests on established knowledge, and several cited books were not opened; each module's `needsReview` says what was not checked.

## Batch 8: Data concepts, pipelines and modeling (lessons drafted 2026-11-30)

| Module                          | Status  | MCQs | Sources (ids without `src.`)                                                                                                                     |
| ------------------------------- | ------- | ---- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `fnd.data.types-measurement`    | drafted | 8    | openintro-stats, postgres-docs, parquet-format                                                                                                   |
| `fnd.data.lifecycle`            | drafted | 8    | google-mlops, databricks-medallion, dbt-structure                                                                                                |
| `fnd.data.relational-model`     | drafted | 8    | postgres-constraints, postgres-table-expressions, postgres-docs-select                                                                           |
| `fnd.data.joins-aggregation`    | drafted | 8    | postgres-table-expressions, postgres-subqueries, postgres-comparisons, postgres-aggregates                                                       |
| `fnd.data.window-concepts`      | drafted | 8    | postgres-expressions, postgres-window-functions, postgres-docs-window                                                                            |
| `fnd.data.normalization`        | drafted | 8    | postgres-constraints, kimball-4step, openintro-stats                                                                                             |
| `fnd.data.oltp-olap`            | drafted | 8    | parquet-format, postgres-docs, kimball-grain                                                                                                     |
| `de.pipe.role-lifecycle`        | drafted | 8    | google-mlops, databricks-medallion, sre-slo, dbt-structure                                                                                       |
| `de.pipe.pipeline-anatomy`      | drafted | 8    | airflow-dag-run, aws-retries, databricks-medallion, debezium-features                                                                            |
| `de.pipe.etl-vs-elt`            | drafted | 8    | dbt-structure, databricks-medallion, dbt-docs, ms-etl                                                                                            |
| `de.pipe.file-formats`          | drafted | 8    | parquet-format, parquet-compression, orc-docs, avro-spec, zstd-readme, snappy-readme, spark-parquet                                              |
| `de.pipe.serialization-schemas` | drafted | 8    | avro-spec, protobuf-guide, confluent-schema-evolution                                                                                            |
| `de.pipe.incremental-loads`     | drafted | 8    | dbt-incremental, postgres-merge, delta-merge, debezium-features                                                                                  |
| `de.pipe.idempotency-backfills` | drafted | 8    | airflow-dag-run, delta-merge, postgres-merge, dbt-incremental                                                                                    |
| `de.pipe.cdc`                   | drafted | 8    | debezium-postgres, debezium-features, postgres-logical-decoding, mysql-binlog, debezium-outbox                                                   |
| `de.pipe.reliability`           | drafted | 8    | aws-retries, sre-slo, sre-postmortem, ms-circuit-breaker                                                                                         |
| `de.dm.dimensional-basics`      | drafted | 8    | kimball-4step, kimball-grain, kimball-star, kimball-surrogate-key, kimball-snowflake-dim, kimball-degenerate, kimball-junk, kimball-role-playing |
| `de.dm.scd`                     | drafted | 8    | kimball-scd0, kimball-scd1, kimball-scd2, kimball-scd3, kimball-scd4, kimball-scd6, kimball-scd7, kimball-surrogate-key                          |
| `de.dm.advanced-facts`          | drafted | 8    | kimball-transaction-fact, kimball-periodic-snapshot, kimball-accumulating-snapshot, kimball-factless, kimball-additive                           |
| `de.dm.obt-wide-tables`         | drafted | 8    | kimball-star, kimball-snowflake-dim, bigquery-nested, parquet-format                                                                             |
| `de.dm.data-vault`              | drafted | 8    | databricks-data-vault, wikipedia-data-vault, automatedv-hashing, databricks-vault-blog                                                           |
| `de.dm.modeling-at-scale`       | drafted | 8    | kimball-bus, kimball-conformed, wikipedia-semantic-layer, dbt-structure                                                                          |

Scenes (29) and case studies for this batch are deferred until every module is written (owner
request, 2026-11-30); until then each animation shows its static storyboard. 22 modules; scenes and case studies deferred until all modules are written. Hash-key details follow one tool's documentation (see needsReview).

## Batch 9: Warehouses, query engines, Spark and distributed systems (lessons drafted 2026-11-30)

| Module                          | Status  | MCQs | Sources (ids without `src.`)                                                                                                                                    |
| ------------------------------- | ------- | ---- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `de.dist.fundamentals`          | drafted | 8    | wiki-cap, wiki-pacelc, wiki-replication, cassandra-dynamo, postgres-warm-standby, bigtable-schema, spanner-schema                                               |
| `de.dist.consistency-consensus` | drafted | 8    | jepsen-linearizable, jepsen-sequential, jepsen-causal, wiki-eventual, cassandra-dynamo, wiki-raft, raft-site, wiki-lamport, wiki-vector-clock, spanner-truetime |
| `de.dist.storage-engines`       | drafted | 8    | postgres-btree, rocksdb-overview, rocksdb-compaction, cassandra-storage, parquet-format                                                                         |
| `de.sqlx.query-optimization`    | drafted | 8    | postgres-planner, postgres-docs-explain, postgres-partitioning, catalyst-blog                                                                                   |
| `de.sqlx.query-engines`         | drafted | 8    | trino-concepts, duckdb-why, codegen-blog, snowflake-concepts, bigquery-intro                                                                                    |
| `de.sqlx.warehouse-performance` | drafted | 8    | snowflake-query-profile, snowflake-matviews, snowflake-result-cache, bigquery-costs                                                                             |
| `de.wh.warehouse-concepts`      | drafted | 8    | snowflake-concepts, bigquery-intro, bigquery-storage, redshift-architecture                                                                                     |
| `de.wh.partitioning-clustering` | drafted | 8    | bigquery-partitioned, bigquery-clustered, snowflake-micropartitions, postgres-partitioning, delta-optimize                                                      |
| `de.wh.lakehouse-formats`       | drafted | 8    | delta-log-blog, delta-concurrency, iceberg-spec, hudi-table-types, parquet-format                                                                               |
| `de.wh.storage-compute`         | drafted | 8    | delta-utility, delta-optimize, iceberg-maintenance, iceberg-catalog-props, delta-log-blog                                                                       |
| `de.spark.distributed-basics`   | drafted | 8    | mapreduce-paper, hadoop-mapreduce, spark-rdd, spark-cluster                                                                                                     |
| `de.spark.fundamentals`         | drafted | 8    | spark-cluster, spark-rdd, spark-tuning, spark-config                                                                                                            |
| `de.spark.shuffles-partitions`  | drafted | 8    | spark-rdd, spark-sql-tuning, spark-coalesce, spark-config                                                                                                       |
| `de.spark.performance-tuning`   | drafted | 8    | spark-sql-tuning, spark-tuning, spark-config, spark-scheduling                                                                                                  |
| `de.spark.internals`            | drafted | 8    | catalyst-blog, codegen-blog, spark-sql-tuning, spark-scheduling, spark-rdd                                                                                      |

Scenes (20) and case studies for this batch are deferred until every module is written (owner
request, 2026-11-30); until then each animation shows its static storyboard. 15 modules; scenes and case studies deferred until all modules are written. Gaps are recorded in needsReview.

## Batch 10: Orchestration, dbt, streaming, quality, cloud, design and governance (lessons drafted 2026-11-30)

| Module                         | Status  | MCQs | Sources (ids without `src.`)                                                                                                                                                |
| ------------------------------ | ------- | ---- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `de.orch.scheduling-basics`    | drafted | 8    | crontab, airflow-dags, airflow-dag-run, airflow-tasks, airflow-best-practices                                                                                               |
| `de.orch.airflow`              | drafted | 8    | airflow-overview, airflow-dags, airflow-tasks, airflow-sensors, airflow-xcoms, airflow-dag-run, airflow-executors, airflow-pools, airflow-best-practices, airflow-deferring |
| `de.orch.dagster-assets`       | drafted | 8    | dagster-assets, dagster-partitions, dagster-backfills, dagster-automation, airflow-assets, prefect-docs                                                                     |
| `de.orch.at-scale`             | drafted | 8    | airflow-scheduler, airflow-executors, airflow-pools, airflow-assets, airflow-best-practices, airflow-mapping, airflow-deferring                                             |
| `de.dbt.basics`                | drafted | 8    | dbt-models, dbt-materializations, dbt-structure, dbt-sources, dbt-seeds, dbt-jinja, dbt-threads                                                                             |
| `de.dbt.testing-incremental`   | drafted | 8    | dbt-data-tests, dbt-unit-tests, dbt-snapshots, dbt-incremental, dbt-incremental-strategy, dbt-microbatch                                                                    |
| `de.dbt.at-scale`              | drafted | 8    | dbt-selectors, dbt-defer, dbt-ci, dbt-contracts, dbt-versions, dbt-access, dbt-project-deps, dbt-exposures                                                                  |
| `de.stream.batch-vs-streaming` | drafted | 8    | flink-time, spark-streaming, flink-state                                                                                                                                    |
| `de.stream.kafka`              | drafted | 8    | kafka-design, confluent-delivery, confluent-consumer                                                                                                                        |
| `de.stream.processing`         | drafted | 8    | flink-time, flink-windows, flink-state, spark-streaming                                                                                                                     |
| `de.stream.delivery-semantics` | drafted | 8    | kafka-design, confluent-delivery, spark-streaming, flink-state                                                                                                              |
| `de.stream.architecture`       | drafted | 8    | wiki-lambda, kafka-design, flink-state, flink-time, delta-log-blog                                                                                                          |
| `de.dq.basics`                 | drafted | 8    | wiki-data-quality, gx-overview, dbt-data-tests, dbt-source-freshness, sre-slo                                                                                               |
| `de.dq.testing-contracts`      | drafted | 8    | odcs, gx-overview, dbt-data-tests, dbt-contracts, confluent-schema-evolution                                                                                                |
| `de.dq.observability`          | drafted | 8    | openlineage, openmetadata-lineage, dbt-source-freshness, sre-slo, sre-postmortem                                                                                            |
| `de.cloud.fundamentals`        | drafted | 8    | s3-intro, iam-best-practices, docker-overview, k8s-jobs                                                                                                                     |
| `de.cloud.iac-cicd`            | drafted | 8    | terraform-intro, terraform-state, iam-best-practices, dbt-ci                                                                                                                |
| `de.cloud.containers`          | drafted | 8    | docker-overview, k8s-jobs, k8s-resources, k8s-operator, spark-k8s                                                                                                           |
| `de.sd.framework`              | drafted | 8    | sre-slo, kimball-4step, databricks-medallion, confluent-delivery                                                                                                            |
| `de.sd.classic-designs`        | drafted | 8    | kafka-design, debezium-postgres, delta-merge, flink-time, wikipedia-semantic-layer, databricks-medallion                                                                    |
| `de.sd.ml-data`                | drafted | 8    | feast-pit, openlineage, flink-time, kimball-scd2                                                                                                                            |
| `de.sd.platform-architecture`  | drafted | 8    | data-mesh, sre-slo, iam-best-practices, odcs                                                                                                                                |
| `de.gov.security-privacy`      | drafted | 8    | gdpr-art4, gdpr-art5, gcp-pseudonymization, postgres-rls, iam-best-practices                                                                                                |
| `de.gov.governance-catalog`    | drafted | 8    | openmetadata-lineage, openlineage, gdpr-art17, gdpr-art5, delta-utility, iceberg-maintenance, kafka-design                                                                  |
| `de.gov.de-strategy`           | drafted | 8    | sre-slo, data-mesh, bigquery-costs, sre-postmortem                                                                                                                          |

Scenes (26) and case studies for this batch are deferred until every module is written (owner
request, 2026-11-30); until then each animation shows its static storyboard. Statements of general practice that no opened page supports are listed in each module's needsReview.

## Case studies

| Case                               | Level | Covers                                                                                   |
| ---------------------------------- | ----- | ---------------------------------------------------------------------------------------- |
| `case.ds.churn-model-choice`       | 2     | choosing-a-model, gradient-boosting, random-forests, decision-trees, logistic-regression |
| `case.ds.ticket-router`            | 2     | naive-bayes, svm, choosing-a-model, knn                                                  |
| `case.ds.checkout-experiment`      | 2     | A/B fundamentals, sample size, sample ratio mismatch, guardrails                         |
| `case.ds.dau-drop`                 | 2     | root-cause analysis, metric design, data quality (lessons not yet written)               |
| `case.ds.fraud-model-evaluation`   | 2     | classification metrics, imbalance and calibration, loss functions, validation            |
| `case.ds.leaky-validation`         | 2     | validation and tuning, feature engineering, bias-variance, regularization                |
| `case.ds.delivery-promises`        | 2     | regression metrics, loss functions, GLMs                                                 |
| `case.ds.customer-segments`        | 2     | clustering, dimensionality reduction, discriminant analysis                              |
| `case.ds.screening-test-results`   | 2     | Bayes' rule, confidence intervals, hypothesis testing, correlation, information theory   |
| `case.ds.marketplace-pricing-test` | 3     | interference, variance reduction                                                         |
| `case.ds.daily-peeking`            | 3     | sequential testing, multiple testing, bandits, experiment platforms                      |
| `case.ds.discount-analysis`        | 2     | regression inference, paradoxes, resampling                                              |
| `case.ds.store-ranking`            | 3     | likelihood and MAP, Bayesian methods, Bayesian computation                               |
| `case.ds.support-handle-time`      | 2     | choosing a test, resampling                                                              |

## Animations

96 scenes built: 15 for batch 1, 21 for batch 2, 27 for batch 3 (one of them an earlier preview,
gradient descent), 30 for batch 4 and 3 previews of concept animations whose modules are planned
(pipeline stages, join types, shuffle partitions). Preview storyboards live in
`src/animations/showcase-specs.ts` until their modules are written, then move into `module.json`.

`node scripts/scene-check.mjs` drives every control of every scene on written modules. On 2026-11-30
after batch 4 it covered 93 scenes on 55 modules at desktop and phone widths with no errors, sideways
overflow or serious accessibility violations. The
batch 4 contact sheets were also read by eye; weak default views and a table that hid its result
column on phones were fixed.

## Fixed

- 2026-11-29: unescaped dollar amounts rendered as math in `ds.ml.linear-regression` and
  `case.ds.churn-model-choice`. The validator now rejects broken math.

## Open review items

- Batch 4 (18 modules, 144 questions, 5 new cases) has not had a second reviewer. Each module's
  `needsReview` lists what was not checked against an opened page. For several sources only an abstract
  or part of the text was read: the always-valid inference, switchback, surrogate index and overlapping
  experiment papers, the bandit book and the Thompson sampling tutorial. The experimentation book by
  Kohavi, Tang and Xu was not opened.
- The five batch 4 cases use invented scenarios, and their claims are marked `needsReview`.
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
- Data engineering questions are written. Data engineering case studies are not.

## Remaining work

All 170 modules are written (2026-11-30). Every module is still `drafted`.

1. Build the deferred scenes: 147 of 243 animations show a static storyboard.
2. Write the deferred case studies for batches 5 to 10, including data engineering cases (14 exist).
3. Review passes R1 to R4: second-source checks and the 161 `needsReview` entries. Several lessons in
   batches 8 to 10 explain general practice that no opened page supports; those entries say so.
4. Some lessons from batches 1 and 3 run between 1,100 and 1,500 words, below the content standard.
