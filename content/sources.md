# DataPath Source Registry

Generated from [sources.json](sources.json) by `npm run sources:md`. Do not edit by hand.
Link health is checked by `npm run validate:content -- --links` (401/403/406/429 are reported as bot blocks, not failures).

## How sources are used

- **facts**: may back claims in lessons, MCQs, model profiles and cases. Every claim is cross-checked against a second source or the official docs.
- **topics-only**: interview-prep guides. They tell us *which* concepts come up. We never copy their questions or wording, and the validator forbids citing them.
- *Link only* licenses (all rights reserved, or NonCommercial) mean we link and learn but reuse **no** text, figures or exercises. DataPath may become commercial, so NC-licensed text is treated as link-only too.
- Version-sensitive facts are pinned per module in `module.json > versionNotes`.

## Official documentation

| ID | Source | License | Usage | Accessed | Why trusted |
|---|---|---|---|---|---|
| `src.postgres-docs` | [PostgreSQL Documentation (current)](https://www.postgresql.org/docs/current/) (PostgreSQL Global Development Group) | PostgreSQL License | facts | 2026-11-29 | Primary reference for SQL semantics; our examples target PostgreSQL. |
| `src.postgres-docs-window` | [PostgreSQL Tutorial: Window Functions](https://www.postgresql.org/docs/current/tutorial-window.html) (PostgreSQL Global Development Group) | PostgreSQL License | facts | 2026-11-29 | Official explanation of window semantics and frames. |
| `src.postgres-docs-select` | [PostgreSQL: SELECT](https://www.postgresql.org/docs/current/sql-select.html) (PostgreSQL Global Development Group) | PostgreSQL License | facts | 2026-11-29 | Normative description of query clause processing. |
| `src.postgres-docs-explain` | [PostgreSQL: Using EXPLAIN](https://www.postgresql.org/docs/current/using-explain.html) (PostgreSQL Global Development Group) | PostgreSQL License | facts | 2026-11-29 | Official guide to reading query plans. |
| `src.duckdb-docs` | [DuckDB Documentation](https://duckdb.org/docs/) (DuckDB Foundation) | MIT (docs) | facts | 2026-11-29 | Engine used in the browser; checks dialect differences from PostgreSQL. |
| `src.sqlite-docs` | [SQLite Documentation](https://www.sqlite.org/docs.html) (SQLite) | Public domain | facts | 2026-11-29 | Second reference to cross-check portable SQL behavior. |
| `src.python-docs` | [Python 3 Documentation](https://docs.python.org/3/) (Python Software Foundation) | PSF License | facts | 2026-11-29 | Language and standard library reference. |
| `src.numpy-docs` | [NumPy Documentation](https://numpy.org/doc/stable/) (NumPy Developers) | BSD-3-Clause | facts | 2026-11-29 | Official reference for arrays and broadcasting. |
| `src.pandas-docs` | [pandas User Guide](https://pandas.pydata.org/docs/user_guide/index.html) (pandas development team) | BSD-3-Clause | facts | 2026-11-29 | Official reference for DataFrame semantics. |
| `src.sklearn-docs` | [scikit-learn User Guide](https://scikit-learn.org/stable/user_guide.html) (scikit-learn developers) | BSD-3-Clause | facts | 2026-11-29 | Reference for classical ML algorithms, metrics and model selection. |
| `src.scipy-stats-docs` | [SciPy: Statistical functions (scipy.stats)](https://docs.scipy.org/doc/scipy/reference/stats.html) (SciPy developers) | BSD-3-Clause | facts | 2026-11-29 | Reference implementations of the tests we teach. |
| `src.dbt-docs` | [dbt Developer Hub](https://docs.getdbt.com/) (dbt Labs) | Apache-2.0 (docs repo) | facts | 2026-11-29 | Official docs incl. incremental strategies, snapshots, tests. |
| `src.airflow-docs` | [Apache Airflow Documentation](https://airflow.apache.org/docs/apache-airflow/stable/) (Apache Software Foundation) | Apache-2.0 | facts | 2026-11-29 | Official docs incl. best practices, catchup and backfill. |
| `src.dagster-docs` | [Dagster Documentation](https://docs.dagster.io/) (Dagster Labs) | Apache-2.0 | facts | 2026-11-29 | Official docs for assets and partitions. |
| `src.spark-docs` | [Apache Spark Documentation](https://spark.apache.org/docs/latest/) (Apache Software Foundation) | Apache-2.0 | facts | 2026-11-29 | Official reference incl. tuning and SQL performance guides. |
| `src.kafka-docs` | [Apache Kafka Documentation](https://kafka.apache.org/documentation/) (Apache Software Foundation) | Apache-2.0 | facts | 2026-11-29 | Official design and semantics docs. |
| `src.flink-docs` | [Apache Flink Documentation](https://nightlies.apache.org/flink/flink-docs-stable/) (Apache Software Foundation) | Apache-2.0 | facts | 2026-11-29 | Official docs for windows, watermarks and state. |
| `src.delta-docs` | [Delta Lake Documentation](https://docs.delta.io/latest/index.html) (Linux Foundation (Delta Lake)) | Apache-2.0 | facts | 2026-11-29 | Official docs for the Delta transaction log. |
| `src.iceberg-docs` | [Apache Iceberg Documentation](https://iceberg.apache.org/docs/latest/) (Apache Software Foundation) | Apache-2.0 | facts | 2026-11-29 | Official spec and docs. |
| `src.hudi-docs` | [Apache Hudi Documentation](https://hudi.apache.org/docs/overview) (Apache Software Foundation) | Apache-2.0 | facts | 2026-11-29 | Official docs for COW/MOR tables. |
| `src.parquet-docs` | [Apache Parquet Documentation](https://parquet.apache.org/docs/) (Apache Software Foundation) | Apache-2.0 | facts | 2026-11-29 | Format specification. |
| `src.debezium-docs` | [Debezium Documentation](https://debezium.io/documentation/) (Debezium / Commonhaus) | Apache-2.0 | facts | 2026-11-29 | Reference implementation of log-based CDC. |
| `src.snowflake-docs` | [Snowflake Documentation: Key Concepts & Architecture](https://docs.snowflake.com/en/user-guide/intro-key-concepts) (Snowflake) | Proprietary (link only) | facts | 2026-11-29 | Vendor docs for vendor-specific behavior. |
| `src.bigquery-docs` | [BigQuery Documentation](https://cloud.google.com/bigquery/docs) (Google Cloud) | CC BY 4.0 (text), Apache-2.0 (code samples) | facts | 2026-11-29 | Vendor docs; partitioning and clustering behavior. |
| `src.redshift-docs` | [Amazon Redshift Database Developer Guide](https://docs.aws.amazon.com/redshift/latest/dg/welcome.html) (Amazon Web Services) | Proprietary (link only) | facts | 2026-11-29 | Vendor docs; distribution and sort keys. |
| `src.terraform-docs` | [Terraform Documentation](https://developer.hashicorp.com/terraform/docs) (HashiCorp) | Proprietary (link only) | facts | 2026-11-29 | Official IaC reference. |
| `src.xgboost-docs` | [XGBoost Documentation](https://xgboost.readthedocs.io/en/stable/) (XGBoost developers (DMLC)) | Apache-2.0 | facts | 2026-11-29 | Official docs for the XGBoost library, including the boosted-trees tutorial and parameter reference. |
| `src.lightgbm-docs` | [LightGBM Documentation](https://lightgbm.readthedocs.io/en/stable/) (Microsoft / LightGBM developers) | MIT | facts | 2026-11-29 | Official docs for LightGBM features and parameters. |
| `src.catboost-docs` | [CatBoost Documentation](https://catboost.ai/docs/en/) (Yandex / CatBoost developers) | Apache-2.0 | facts | 2026-11-29 | Official docs for CatBoost algorithms and categorical handling. |
| `src.umap-docs` | [UMAP (umap-learn) Documentation](https://umap-learn.readthedocs.io/en/latest/) (Leland McInnes et al.) | BSD-3-Clause | facts | 2026-11-29 | Official docs of the reference UMAP implementation, including performance comparisons. |
| `src.imblearn-docs` | [imbalanced-learn User Guide](https://imbalanced-learn.org/stable/user_guide.html) (imbalanced-learn developers) | MIT | facts | 2026-11-30 | Primary reference for resampling methods and their pitfalls. |
| `src.statsmodels-docs` | [statsmodels Documentation](https://www.statsmodels.org/stable/index.html) (statsmodels developers) | BSD-3-Clause | facts | 2026-11-30 | Primary reference for statistical models such as negative binomial regression. |
| `src.r-p-adjust` | [R documentation: p.adjust](https://stat.ethz.ch/R-manual/R-devel/library/stats/html/p.adjust.html) (R Core Team) | GPL-2 \| GPL-3 | facts | 2026-11-30 | Primary reference for multiplicity corrections and their dependence conditions. |
| `src.stan-docs` | [Stan Documentation (reference manual and user guide)](https://mc-stan.org/docs/) (Stan Development Team) | CC BY-ND 4.0 (facts only) | facts | 2026-11-30 | Primary reference for MCMC diagnostics and hierarchical modeling. |
| `src.pytorch-docs` | [PyTorch documentation (2.15)](https://docs.pytorch.org/docs/2.15/) (PyTorch Foundation) | BSD-3-Clause (facts only) | facts | 2026-11-30 | Primary reference for layer and optimizer behaviour and defaults. |

## Open textbooks

| ID | Source | License | Usage | Accessed | Why trusted |
|---|---|---|---|---|---|
| `src.openintro-stats` | [OpenIntro Statistics, 4th ed. (Diez, Cetinkaya-Rundel, Barr)](https://www.openintro.org/book/os/) (OpenIntro) | CC BY-SA 3.0 | facts | 2026-11-29 | Peer-used open textbook; license confirmed on openintro.org/license. |
| `src.think-stats-3e` | [Think Stats, 3rd ed. (Allen B. Downey)](https://allendowney.github.io/ThinkStats/) (Green Tea Press) | Text CC BY-NC-SA 4.0; code MIT | facts | 2026-11-29 | Computational statistics text by a long-time educator. NC license: link and learn from it, never copy text. |
| `src.islp` | [An Introduction to Statistical Learning (ISLR/ISLP)](https://www.statlearning.com/) (James, Witten, Hastie, Tibshirani, Taylor) | Free PDF from authors; copyright Springer (link only) | facts | 2026-11-29 | Standard ML text used in university courses. |
| `src.esl` | [The Elements of Statistical Learning](https://hastie.su.domains/ElemStatLearn/) (Hastie, Tibshirani, Friedman) | Free PDF from authors; copyright Springer (link only) | facts | 2026-11-29 | Graduate reference for ML theory. |
| `src.causal-mixtape` | [Causal Inference: The Mixtape (Scott Cunningham)](https://mixtape.scunning.com/) (Scott Cunningham) | Free online; all rights reserved (link only) | facts | 2026-11-29 | Widely used free causal inference text. |
| `src.hernan-robins` | [Causal Inference: What If (Hernan & Robins)](https://miguelhernan.org/whatifbook) (Hernan & Robins) | Free PDF; all rights reserved (link only) | facts | 2026-11-29 | Academic standard for potential outcomes and DAGs. |
| `src.git-book` | [Pro Git (Chacon & Straub)](https://git-scm.com/book/en/v2) (git-scm.com) | CC BY-NC-SA 3.0 | facts | 2026-11-29 | Official Git book. |
| `src.d2l` | [Dive into Deep Learning](https://d2l.ai/) (Zhang, Lipton, Li, Smola) | CC BY-SA 4.0 (text), MIT-0 (code) | facts | 2026-11-29 | Open DL textbook used in 500+ universities. |
| `src.fpp3` | [Forecasting: Principles and Practice, 3rd ed. (Hyndman & Athanasopoulos)](https://otexts.com/fpp3/) (OTexts) | Free online; all rights reserved (link only) | facts | 2026-11-29 | Standard forecasting text by leading researchers. |
| `src.mml-book` | [Mathematics for Machine Learning](https://mml-book.github.io/) (Cambridge University Press (Deisenroth, Faisal, Ong)) | © 2020 the authors; PDF free on the companion site. All rights reserved: facts only, no copying. | facts | 2026-11-30 | Peer-published textbook covering the linear algebra, calculus and optimization behind ML. |
| `src.boyd-cvx` | [Convex Optimization (Boyd and Vandenberghe)](https://web.stanford.edu/~boyd/cvxbook/) (Cambridge University Press) | © Cambridge University Press; free on the authors site by permission. Facts only. | facts | 2026-11-30 | Standard graduate reference on convexity and duality. |
| `src.boyd-vmls` | [Introduction to Applied Linear Algebra: Vectors, Matrices, and Least Squares](https://web.stanford.edu/~boyd/vmls/) (Cambridge University Press (Boyd and Vandenberghe)) | © Cambridge University Press; free on the authors site by permission. Facts only. | facts | 2026-11-30 | Standard introductory linear algebra text with a least-squares focus. |
| `src.slivkins-bandits` | [Slivkins: Introduction to Multi-Armed Bandits](https://arxiv.org/abs/1904.07272) (arXiv) | arXiv license (facts only; nothing copied) | facts | 2026-11-30 | Book-length survey of bandit algorithms and regret. |

## University material

| ID | Source | License | Usage | Accessed | Why trusted |
|---|---|---|---|---|---|
| `src.mit-ocw-18-05` | [MIT OCW 18.05 Introduction to Probability and Statistics](https://ocw.mit.edu/courses/18-05-introduction-to-probability-and-statistics-spring-2022/) (MIT OpenCourseWare) | CC BY-NC-SA 4.0 | facts | 2026-11-29 | University course; cross-check for probability and Bayesian content. |
| `src.missing-semester` | [MIT: The Missing Semester of Your CS Education](https://missing.csail.mit.edu/) (MIT CSAIL) | CC BY-NC-SA 4.0 | facts | 2026-11-29 | University material for shell, git and tooling. |
| `src.google-ml-crash-course` | [Google Machine Learning Crash Course](https://developers.google.com/machine-learning/crash-course) (Google) | CC BY 4.0 (text) | facts | 2026-11-29 | Open course; cross-check for ML fundamentals. |
| `src.cs231n` | [CS231n course notes: Neural Networks Part 3](https://cs231n.github.io/neural-networks-3/) (Stanford CS231n) | No licence shown on the page (facts only) | facts | 2026-11-30 | Widely used course notes on training and sanity checks. |

## References and standards

| ID | Source | License | Usage | Accessed | Why trusted |
|---|---|---|---|---|---|
| `src.python-timecomplexity` | [Python Wiki: TimeComplexity](https://wiki.python.org/moin/TimeComplexity) (Python Software Foundation) | PSF wiki content | facts | 2026-11-29 | Community-maintained but hosted by the PSF; cross-check with CPython docs. |
| `src.nist-handbook` | [NIST/SEMATECH e-Handbook of Statistical Methods](https://www.itl.nist.gov/div898/handbook/) (NIST) | US Government work (public domain) | facts | 2026-11-29 | Government reference for distributions and tests. |
| `src.kohavi-trustworthy` | [Kohavi, Tang, Xu: Trustworthy Online Controlled Experiments (companion site)](https://experimentguide.com/) (Cambridge University Press / authors) | All rights reserved (link only) | facts | 2026-11-29 | Industry-standard experimentation reference; we cite concepts, never text. |
| `src.kimball-techniques` | [Kimball Dimensional Modeling Techniques](https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/) (Kimball Group) | All rights reserved (link only) | facts | 2026-11-29 | The originators' own catalog of techniques (grain, SCDs, fact types). |
| `src.data-vault-standards` | [Data Vault 2.0 Standards (Data Vault Alliance)](https://datavaultalliance.com/) (Data Vault Alliance) | All rights reserved (link only) | facts | 2026-11-29 | Methodology owner's site; cross-check with vendor docs. |
| `src.google-rules-of-ml` | [Rules of Machine Learning (Martin Zinkevich)](https://developers.google.com/machine-learning/guides/rules-of-ml) (Google) | CC BY 4.0 (text) | facts | 2026-11-29 | Practitioner guide for ML systems. |
| `src.asa-pvalues` | [ASA Statement on Statistical Significance and P-Values (announcement with the six principles)](https://www.amstat.org/asa/files/pdfs/P-ValueStatement.pdf) (American Statistical Association) | © American Statistical Association; quotes under 15 words with attribution. | facts | 2026-11-30 | The professional society statement on what p-values do and do not measure. |
| `src.spotify-srm` | [Spotify Confidence glossary: Sample ratio mismatch](https://confidence.spotify.com/glossary/sample-ratio-mismatch) (Spotify) | All rights reserved (facts only) | facts | 2026-11-30 | Maintained by an experimentation platform vendor. |

## Papers

| ID | Source | License | Usage | Accessed | Why trusted |
|---|---|---|---|---|---|
| `src.deng-cuped` | [Deng et al. 2013: Improving the Sensitivity of Online Controlled Experiments by Utilizing Pre-Experiment Data (CUPED)](https://exp-platform.com/Documents/2013-02-CUPED-ImprovingSensitivityOfControlledExperiments.pdf) (Microsoft ExP) | Paper (link only) | facts | 2026-11-29 | Original CUPED paper. |
| `src.srm-paper` | [Fabijan et al. 2019: Diagnosing Sample Ratio Mismatch in Online Controlled Experiments](https://exp-platform.com/Documents/2019_KDDFabijanGupchupFuptaOmhoverVermeerDmitriev.pdf) (Microsoft ExP) | Paper (link only) | facts | 2026-11-29 | Primary source on SRM taxonomy. |
| `src.ng-jordan-2001` | [Ng & Jordan (2001): On Discriminative vs. Generative Classifiers: A comparison of logistic regression and naive Bayes](https://papers.nips.cc/paper_files/paper/2001/hash/7b7a53e239400a13bd6be6c91c4f6c4e-Abstract.html) (NeurIPS (NIPS 2001)) | Paper (link only) | facts | 2026-11-29 | Peer-reviewed original source for the generative-vs-discriminative sample-efficiency result. |
| `src.xgboost-paper` | [Chen & Guestrin (2016): XGBoost: A Scalable Tree Boosting System](https://arxiv.org/abs/1603.02754) (KDD 2016 / arXiv) | arXiv (link only) | facts | 2026-11-29 | Original XGBoost paper: regularized objective, second-order splits, sparsity-aware algorithm. |
| `src.lightgbm-paper` | [Ke et al. (2017): LightGBM: A Highly Efficient Gradient Boosting Decision Tree](https://proceedings.neurips.cc/paper/2017/hash/6449f44a102fde848669bdd9eb6b76fa-Abstract.html) (NeurIPS 2017) | Paper (link only) | facts | 2026-11-29 | Original LightGBM paper: GOSS and EFB. |
| `src.catboost-paper` | [Prokhorenkova et al. (2018): CatBoost: unbiased boosting with categorical features](https://arxiv.org/abs/1706.09516) (NeurIPS 2018 / arXiv) | arXiv (link only) | facts | 2026-11-29 | Original CatBoost paper: ordered boosting and ordered target statistics. |
| `src.umap-paper` | [McInnes, Healy & Melville (2018): UMAP: Uniform Manifold Approximation and Projection for Dimension Reduction](https://arxiv.org/abs/1802.03426) (arXiv) | arXiv (link only) | facts | 2026-11-29 | Original UMAP paper. |
| `src.focal-loss-paper` | [Lin et al. (2017): Focal Loss for Dense Object Detection](https://arxiv.org/abs/1708.02002) (arXiv) | arXiv non-exclusive distribution license (facts only; nothing copied) | facts | 2026-11-30 | The paper that introduced focal loss. |
| `src.smote-paper` | [Chawla et al. (2002): SMOTE: Synthetic Minority Over-sampling Technique](https://arxiv.org/abs/1106.1813) (Journal of Artificial Intelligence Research) | arXiv non-exclusive distribution license (facts only; nothing copied) | facts | 2026-11-30 | The paper that introduced SMOTE. |
| `src.imbalance-harm-paper` | [van den Goorbergh et al. (2022): The harm of class imbalance corrections for risk prediction models](https://arxiv.org/abs/2202.09101) (arXiv) | arXiv non-exclusive distribution license (facts only; nothing copied) | facts | 2026-11-30 | Simulation and case study on resampling and calibration for logistic regression. |
| `src.random-search-paper` | [Bergstra & Bengio (2012): Random Search for Hyper-Parameter Optimization](https://www.jmlr.org/papers/v13/bergstra12a.html) (Journal of Machine Learning Research) | Open access (JMLR); facts only | facts | 2026-11-30 | The standard analysis of random versus grid search. |
| `src.tsne-distill` | [Wattenberg, Viegas & Johnson (2016): How to Use t-SNE Effectively](https://distill.pub/2016/misread-tsne/) (Distill) | CC BY 2.0 | facts | 2026-11-30 | Peer-reviewed interactive article on reading t-SNE plots. |
| `src.pr-roc-paper` | [Saito & Rehmsmeier (2015): The Precision-Recall Plot Is More Informative than the ROC Plot on Imbalanced Datasets](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0118432) (PLOS ONE) | CC BY 4.0 | facts | 2026-11-30 | Peer-reviewed comparison of ROC and precision-recall evaluation. |
| `src.gneiting-paper` | [Gneiting (2011): Making and Evaluating Point Forecasts](https://arxiv.org/abs/0912.0902) (Journal of the American Statistical Association (preprint on arXiv)) | arXiv non-exclusive distribution license (facts only; nothing copied) | facts | 2026-11-30 | Authoritative treatment of which forecast each scoring function rewards. |
| `src.always-valid-paper` | [Johari, Pekelis & Walsh: Always Valid Inference](https://arxiv.org/abs/1512.04922) (arXiv) | arXiv license (facts only; nothing copied) | facts | 2026-11-30 | Foundational paper on continuous monitoring of A/B tests. |
| `src.overlapping-experiments` | [Tang et al. (2010): Overlapping Experiment Infrastructure](https://research.google/pubs/overlapping-experiment-infrastructure-more-better-faster-experimentation/) (Google Research) | ACM (facts only) | facts | 2026-11-30 | Describes experimentation infrastructure at Google. |
| `src.switchback-paper` | [Bojinov, Simchi-Levi & Zhao: Design and Analysis of Switchback Experiments](https://arxiv.org/abs/2009.00148) (arXiv) | arXiv license (facts only; nothing copied) | facts | 2026-11-30 | Formal treatment of switchback designs with carryover. |
| `src.surrogate-index-paper` | [Athey et al.: Estimating Treatment Effects using Multiple Surrogates](https://arxiv.org/abs/1603.09326) (arXiv) | arXiv license (facts only; nothing copied) | facts | 2026-11-30 | The surrogate index and its assumptions. |
| `src.thompson-tutorial` | [Russo et al.: A Tutorial on Thompson Sampling](https://arxiv.org/abs/1707.02038) (arXiv) | arXiv license (facts only; nothing copied) | facts | 2026-11-30 | Standard tutorial by leading authors. |
| `src.hmc-paper` | [Betancourt: A Conceptual Introduction to Hamiltonian Monte Carlo](https://arxiv.org/abs/1701.02434) (arXiv) | arXiv license (facts only; nothing copied) | facts | 2026-11-30 | Widely used explanation by a Stan developer. |
| `src.vi-review` | [Blei, Kucukelbir & McAuliffe: Variational Inference: A Review for Statisticians](https://arxiv.org/abs/1601.00670) (arXiv) | arXiv license (facts only; nothing copied) | facts | 2026-11-30 | Standard review of variational inference. |
| `src.rhat-paper` | [Vehtari et al.: Rank-normalization, folding, and localization: an improved R-hat](https://arxiv.org/abs/1903.08008) (arXiv) | arXiv license (facts only; nothing copied) | facts | 2026-11-30 | Source of current convergence recommendations. |
| `src.dropout-paper` | [Srivastava et al. (2014): Dropout](https://jmlr.org/papers/v15/srivastava14a.html) (JMLR) | JMLR (facts only) | facts | 2026-11-30 | Original dropout paper. |
| `src.adam-paper` | [Kingma & Ba: Adam, a Method for Stochastic Optimization](https://arxiv.org/abs/1412.6980) (arXiv) | arXiv license (facts only; nothing copied) | facts | 2026-11-30 | Original Adam paper. |
| `src.adamw-paper` | [Loshchilov & Hutter: Decoupled Weight Decay Regularization](https://arxiv.org/abs/1711.05101) (arXiv) | arXiv license (facts only; nothing copied) | facts | 2026-11-30 | Original AdamW paper. |
| `src.batchnorm-paper` | [Ioffe & Szegedy: Batch Normalization](https://arxiv.org/abs/1502.03167) (arXiv) | arXiv license (facts only; nothing copied) | facts | 2026-11-30 | Original batch normalization paper. |
| `src.layernorm-paper` | [Ba, Kiros & Hinton: Layer Normalization](https://arxiv.org/abs/1607.06450) (arXiv) | arXiv license (facts only; nothing copied) | facts | 2026-11-30 | Original layer normalization paper. |
| `src.batchnorm-smoothing-paper` | [Santurkar et al.: How Does Batch Normalization Help Optimization?](https://arxiv.org/abs/1805.11604) (arXiv) | arXiv license (facts only; nothing copied) | facts | 2026-11-30 | Influential re-examination of why batch normalization works. |
| `src.he-init-paper` | [He et al.: Delving Deep into Rectifiers](https://arxiv.org/abs/1502.01852) (arXiv) | arXiv license (facts only; nothing copied) | facts | 2026-11-30 | Source of He initialization and PReLU. |
| `src.adaptive-methods-paper` | [Wilson et al.: The Marginal Value of Adaptive Gradient Methods](https://arxiv.org/abs/1705.08292) (arXiv) | arXiv license (facts only; nothing copied) | facts | 2026-11-30 | Study of generalization with adaptive optimizers. |
| `src.gelu-paper` | [Hendrycks & Gimpel: Gaussian Error Linear Units](https://arxiv.org/abs/1606.08415) (arXiv) | arXiv license (facts only; nothing copied) | facts | 2026-11-30 | Original GELU paper. |
| `src.large-minibatch-paper` | [Goyal et al.: Accurate, Large Minibatch SGD](https://arxiv.org/abs/1706.02677) (arXiv) | arXiv license (facts only; nothing copied) | facts | 2026-11-30 | Linear scaling rule and warmup. |
| `src.cyclical-lr-paper` | [Smith: Cyclical Learning Rates](https://arxiv.org/abs/1506.01186) (arXiv) | arXiv license (facts only; nothing copied) | facts | 2026-11-30 | Introduces the learning-rate range test. |
| `src.random-labels-paper` | [Zhang et al.: Understanding Deep Learning Requires Rethinking Generalization](https://arxiv.org/abs/1611.03530) (arXiv) | arXiv license (facts only; nothing copied) | facts | 2026-11-30 | Shows that networks can fit random labels. |
| `src.resnet-paper` | [He et al.: Deep Residual Learning for Image Recognition](https://arxiv.org/abs/1512.03385) (arXiv) | arXiv license (facts only; nothing copied) | facts | 2026-11-30 | Original residual network paper. |
| `src.densenet-paper` | [Huang et al.: Densely Connected Convolutional Networks](https://arxiv.org/abs/1608.06993) (arXiv) | arXiv license (facts only; nothing copied) | facts | 2026-11-30 | Original DenseNet paper. |
| `src.mobilenet-paper` | [Howard et al.: MobileNets](https://arxiv.org/abs/1704.04861) (arXiv) | arXiv license (facts only; nothing copied) | facts | 2026-11-30 | Depthwise separable convolutions for small models. |
| `src.efficientnet-paper` | [Tan & Le: EfficientNet](https://arxiv.org/abs/1905.11946) (arXiv) | arXiv license (facts only; nothing copied) | facts | 2026-11-30 | Compound scaling. |
| `src.vgg-paper` | [Simonyan & Zisserman: Very Deep Convolutional Networks](https://arxiv.org/abs/1409.1556) (arXiv) | arXiv license (facts only; nothing copied) | facts | 2026-11-30 | Original VGG paper. |
| `src.inception-paper` | [Szegedy et al.: Going Deeper with Convolutions](https://arxiv.org/abs/1409.4842) (arXiv) | arXiv license (facts only; nothing copied) | facts | 2026-11-30 | Original Inception paper. |
| `src.word2vec-paper` | [Mikolov et al.: Efficient Estimation of Word Representations](https://arxiv.org/abs/1301.3781) (arXiv) | arXiv license (facts only; nothing copied) | facts | 2026-11-30 | Introduces CBOW and skip-gram. |
| `src.negative-sampling-paper` | [Mikolov et al.: Distributed Representations of Words and Phrases](https://arxiv.org/abs/1310.4546) (arXiv) | arXiv license (facts only; nothing copied) | facts | 2026-11-30 | Negative sampling and subsampling. |
| `src.entity-embeddings-paper` | [Guo & Berkhahn: Entity Embeddings of Categorical Variables](https://arxiv.org/abs/1604.06737) (arXiv) | arXiv license (facts only; nothing copied) | facts | 2026-11-30 | Embeddings for tabular categories. |
| `src.bahdanau-paper` | [Bahdanau, Cho & Bengio: Jointly Learning to Align and Translate](https://arxiv.org/abs/1409.0473) (arXiv) | arXiv license (facts only; nothing copied) | facts | 2026-11-30 | Original additive attention. |
| `src.gru-paper` | [Cho et al.: RNN Encoder-Decoder](https://arxiv.org/abs/1406.1078) (arXiv) | arXiv license (facts only; nothing copied) | facts | 2026-11-30 | Introduces the gated recurrent unit. |
| `src.rnn-difficulty-paper` | [Pascanu et al.: On the Difficulty of Training Recurrent Neural Networks](https://arxiv.org/abs/1211.5063) (arXiv) | arXiv license (facts only; nothing copied) | facts | 2026-11-30 | Vanishing and exploding gradients; clipping. |
| `src.transformer-paper` | [Vaswani et al.: Attention Is All You Need](https://arxiv.org/abs/1706.03762) (arXiv) | arXiv license (facts only; nothing copied) | facts | 2026-11-30 | Original transformer paper. |
| `src.bert-paper` | [Devlin et al.: BERT](https://arxiv.org/abs/1810.04805) (arXiv) | arXiv license (facts only; nothing copied) | facts | 2026-11-30 | Original BERT paper. |
| `src.t5-paper` | [Raffel et al.: Exploring the Limits of Transfer Learning (T5)](https://arxiv.org/abs/1910.10683) (arXiv) | arXiv license (facts only; nothing copied) | facts | 2026-11-30 | Original T5 paper. |
| `src.gpt3-paper` | [Brown et al.: Language Models are Few-Shot Learners](https://arxiv.org/abs/2005.14165) (arXiv) | arXiv license (facts only; nothing copied) | facts | 2026-11-30 | GPT-3 paper. |
| `src.prenorm-paper` | [Xiong et al.: On Layer Normalization in the Transformer Architecture](https://arxiv.org/abs/2002.04745) (arXiv) | arXiv license (facts only; nothing copied) | facts | 2026-11-30 | Pre- against post-normalization. |

## Engineering blogs

| ID | Source | License | Usage | Accessed | Why trusted |
|---|---|---|---|---|---|
| `src.netflix-techblog` | [Netflix Technology Blog (experimentation and data platform posts)](https://netflixtechblog.com/) (Netflix) | All rights reserved (link only) | facts | 2026-11-29 | First-hand practitioner accounts; used for real-world context. |
| `src.uber-eng` | [Uber Engineering Blog](https://www.uber.com/blog/engineering/) (Uber) | All rights reserved (link only) | facts | 2026-11-29 | Practitioner accounts of experimentation and data infra. |
| `src.airbnb-tech` | [The Airbnb Tech Blog](https://medium.com/airbnb-engineering) (Airbnb) | All rights reserved (link only) | facts | 2026-11-29 | Practitioner accounts of metrics, experimentation, Airflow origins. |
| `src.spotify-eng` | [Spotify Engineering](https://engineering.atspotify.com/) (Spotify) | All rights reserved (link only) | facts | 2026-11-29 | Practitioner accounts of experimentation and data platforms. |
| `src.stripe-blog` | [Stripe Engineering Blog](https://stripe.com/blog/engineering) (Stripe) | All rights reserved (link only) | facts | 2026-11-29 | Practitioner accounts on idempotency and data infra. |
| `src.meta-eng` | [Engineering at Meta](https://engineering.fb.com/) (Meta) | All rights reserved (link only) | facts | 2026-11-29 | Practitioner accounts of data and ML infrastructure. |
| `src.ms-srm-article` | [Microsoft Research: Diagnosing Sample Ratio Mismatch in A/B Testing](https://www.microsoft.com/en-us/research/articles/diagnosing-sample-ratio-mismatch-in-a-b-testing/) (Microsoft Research) | All rights reserved (facts only) | facts | 2026-11-30 | Written by an experimentation platform team. |

## Interview-prep guides (topic signal only)

| ID | Source | License | Usage | Accessed | Why trusted |
|---|---|---|---|---|---|
| `src.guide-de-techinterview` | [techinterview.org: data engineering interview posts](https://www.techinterview.org/post/3233476132/data-engineering-interviews-after-the-hadoop-era/) (techinterview.org) | All rights reserved (topic signal only) | topics-only | 2026-11-29 | Signals emphasis on idempotent backfills and SQL as gatekeeper. Not used for facts or questions. |
| `src.guide-de-exponent` | [Exponent: Top data engineering interview questions](https://tryexponent.com/blog/top-data-engineering-interview-questions) (Exponent) | All rights reserved (topic signal only) | topics-only | 2026-11-29 | Topic frequency signal only. |
| `src.guide-ds-datainterview` | [DataInterview: Product data scientist interview prep](https://www.datainterview.com/blog/product-data-scientist-interview-prep) (DataInterview) | All rights reserved (topic signal only) | topics-only | 2026-11-29 | Signals weight of SQL, metrics and A/B tests in product DS loops. |
| `src.guide-ds-interviewquery` | [Interview Query: product analyst interview questions](https://www.interviewquery.com/p/product-analyst-interview-questions) (Interview Query) | All rights reserved (topic signal only) | topics-only | 2026-11-29 | Topic frequency signal only. |
