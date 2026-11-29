# DataPath Source Registry

Machine-readable copy: [sources.json](sources.json). Last full link check: 2026-11-29.

## How sources are used

- **facts**: may back claims in lessons, MCQs and cases (always cross-checked against a second source or the official docs).
- **topics-only**: interview-prep guides. They tell us *which* topics and patterns come up. We never copy their questions or wording, and they never appear in an MCQ `sourceRefs`.
- Licenses marked *link only* (all rights reserved, or NonCommercial) mean we link to them and learn from them, but reuse **no** text, figures or exercises. DataPath may become commercial, so NC-licensed text (Think Stats, Pro Git, MIT OCW, Missing Semester) is treated as link-only too.
- Openly licensed (CC BY, CC BY-SA, Apache-2.0, BSD, public domain) is preferred where two sources say the same thing.

## Link status legend

OK = HTTP 200 on 2026-11-29. BOT-BLOCKED = the site rejects automated requests (403/406/429) but works in a browser; the validator reports these as warnings, not failures.

## Official documentation

| ID | Source | License | Usage | Link | Why trusted |
|---|---|---|---|---|---|
| `src.postgres-docs` | [PostgreSQL Documentation (current)](https://www.postgresql.org/docs/current/) (PostgreSQL Global Development Group) | PostgreSQL License | facts | OK | Primary reference for SQL semantics; our examples target PostgreSQL. |
| `src.postgres-docs-window` | [PostgreSQL Tutorial: Window Functions](https://www.postgresql.org/docs/current/tutorial-window.html) (PostgreSQL Global Development Group) | PostgreSQL License | facts | OK | Official explanation of window semantics and frames. |
| `src.postgres-docs-select` | [PostgreSQL: SELECT](https://www.postgresql.org/docs/current/sql-select.html) (PostgreSQL Global Development Group) | PostgreSQL License | facts | OK | Normative description of query clause processing. |
| `src.postgres-docs-explain` | [PostgreSQL: Using EXPLAIN](https://www.postgresql.org/docs/current/using-explain.html) (PostgreSQL Global Development Group) | PostgreSQL License | facts | OK | Official guide to reading query plans. |
| `src.duckdb-docs` | [DuckDB Documentation](https://duckdb.org/docs/) (DuckDB Foundation) | MIT (docs) | facts | OK | Engine used in the browser; checks dialect differences from PostgreSQL. |
| `src.sqlite-docs` | [SQLite Documentation](https://www.sqlite.org/docs.html) (SQLite) | Public domain | facts | OK | Second reference to cross-check portable SQL behavior. |
| `src.python-docs` | [Python 3 Documentation](https://docs.python.org/3/) (Python Software Foundation) | PSF License | facts | OK | Language and standard library reference. |
| `src.numpy-docs` | [NumPy Documentation](https://numpy.org/doc/stable/) (NumPy Developers) | BSD-3-Clause | facts | OK | Official reference for arrays and broadcasting. |
| `src.pandas-docs` | [pandas User Guide](https://pandas.pydata.org/docs/user_guide/index.html) (pandas development team) | BSD-3-Clause | facts | OK | Official reference for DataFrame semantics. |
| `src.sklearn-docs` | [scikit-learn User Guide](https://scikit-learn.org/stable/user_guide.html) (scikit-learn developers) | BSD-3-Clause | facts | OK | Reference for classical ML algorithms, metrics and model selection. |
| `src.scipy-stats-docs` | [SciPy: Statistical functions (scipy.stats)](https://docs.scipy.org/doc/scipy/reference/stats.html) (SciPy developers) | BSD-3-Clause | facts | OK | Reference implementations of the tests we teach. |
| `src.dbt-docs` | [dbt Developer Hub](https://docs.getdbt.com/) (dbt Labs) | Apache-2.0 (docs repo) | facts | OK | Official docs incl. incremental strategies, snapshots, tests. |
| `src.airflow-docs` | [Apache Airflow Documentation](https://airflow.apache.org/docs/apache-airflow/stable/) (Apache Software Foundation) | Apache-2.0 | facts | OK | Official docs incl. best practices, catchup and backfill. |
| `src.dagster-docs` | [Dagster Documentation](https://docs.dagster.io/) (Dagster Labs) | Apache-2.0 | facts | OK | Official docs for assets and partitions. |
| `src.spark-docs` | [Apache Spark Documentation](https://spark.apache.org/docs/latest/) (Apache Software Foundation) | Apache-2.0 | facts | OK | Official reference incl. tuning and SQL performance guides. |
| `src.kafka-docs` | [Apache Kafka Documentation](https://kafka.apache.org/documentation/) (Apache Software Foundation) | Apache-2.0 | facts | OK | Official design and semantics docs. |
| `src.flink-docs` | [Apache Flink Documentation](https://nightlies.apache.org/flink/flink-docs-stable/) (Apache Software Foundation) | Apache-2.0 | facts | OK | Official docs for windows, watermarks and state. |
| `src.delta-docs` | [Delta Lake Documentation](https://docs.delta.io/latest/index.html) (Linux Foundation (Delta Lake)) | Apache-2.0 | facts | OK | Official docs for the Delta transaction log. |
| `src.iceberg-docs` | [Apache Iceberg Documentation](https://iceberg.apache.org/docs/latest/) (Apache Software Foundation) | Apache-2.0 | facts | OK | Official spec and docs. |
| `src.hudi-docs` | [Apache Hudi Documentation](https://hudi.apache.org/docs/overview) (Apache Software Foundation) | Apache-2.0 | facts | OK | Official docs for COW/MOR tables. |
| `src.parquet-docs` | [Apache Parquet Documentation](https://parquet.apache.org/docs/) (Apache Software Foundation) | Apache-2.0 | facts | OK | Format specification. |
| `src.debezium-docs` | [Debezium Documentation](https://debezium.io/documentation/) (Debezium / Commonhaus) | Apache-2.0 | facts | OK | Reference implementation of log-based CDC. |
| `src.snowflake-docs` | [Snowflake Documentation: Key Concepts & Architecture](https://docs.snowflake.com/en/user-guide/intro-key-concepts) (Snowflake) | Proprietary (link only) | facts | OK | Vendor docs for vendor-specific behavior. |
| `src.bigquery-docs` | [BigQuery Documentation](https://cloud.google.com/bigquery/docs) (Google Cloud) | CC BY 4.0 (text), Apache-2.0 (code samples) | facts | OK | Vendor docs; partitioning and clustering behavior. |
| `src.redshift-docs` | [Amazon Redshift Database Developer Guide](https://docs.aws.amazon.com/redshift/latest/dg/welcome.html) (Amazon Web Services) | Proprietary (link only) | facts | OK | Vendor docs; distribution and sort keys. |
| `src.terraform-docs` | [Terraform Documentation](https://developer.hashicorp.com/terraform/docs) (HashiCorp) | Proprietary (link only) | facts | OK | Official IaC reference. |

## Open textbooks

| ID | Source | License | Usage | Link | Why trusted |
|---|---|---|---|---|---|
| `src.openintro-stats` | [OpenIntro Statistics, 4th ed. (Diez, Cetinkaya-Rundel, Barr)](https://www.openintro.org/book/os/) (OpenIntro) | CC BY-SA 3.0 | facts | OK | Peer-used open textbook; license confirmed on openintro.org/license. |
| `src.think-stats-3e` | [Think Stats, 3rd ed. (Allen B. Downey)](https://allendowney.github.io/ThinkStats/) (Green Tea Press) | Text CC BY-NC-SA 4.0; code MIT | facts | OK | Computational statistics text by a long-time educator. NC license: link and learn from it, never copy text. |
| `src.islp` | [An Introduction to Statistical Learning (ISLR/ISLP)](https://www.statlearning.com/) (James, Witten, Hastie, Tibshirani, Taylor) | Free PDF from authors; copyright Springer (link only) | facts | OK | Standard ML text used in university courses. |
| `src.esl` | [The Elements of Statistical Learning](https://hastie.su.domains/ElemStatLearn/) (Hastie, Tibshirani, Friedman) | Free PDF from authors; copyright Springer (link only) | facts | OK | Graduate reference for ML theory. |
| `src.causal-mixtape` | [Causal Inference: The Mixtape (Scott Cunningham)](https://mixtape.scunning.com/) (Scott Cunningham) | Free online; all rights reserved (link only) | facts | OK | Widely used free causal inference text. |
| `src.hernan-robins` | [Causal Inference: What If (Hernan & Robins)](https://miguelhernan.org/whatifbook) (Hernan & Robins) | Free PDF; all rights reserved (link only) | facts | OK | Academic standard for potential outcomes and DAGs. |
| `src.git-book` | [Pro Git (Chacon & Straub)](https://git-scm.com/book/en/v2) (git-scm.com) | CC BY-NC-SA 3.0 | facts | OK | Official Git book. |
| `src.d2l` | [Dive into Deep Learning](https://d2l.ai/) (Zhang, Lipton, Li, Smola) | CC BY-SA 4.0 (text), MIT-0 (code) | facts | OK | Open DL textbook used in 500+ universities. |
| `src.fpp3` | [Forecasting: Principles and Practice, 3rd ed. (Hyndman & Athanasopoulos)](https://otexts.com/fpp3/) (OTexts) | Free online; all rights reserved (link only) | facts | OK | Standard forecasting text by leading researchers. |

## University material

| ID | Source | License | Usage | Link | Why trusted |
|---|---|---|---|---|---|
| `src.mit-ocw-18-05` | [MIT OCW 18.05 Introduction to Probability and Statistics](https://ocw.mit.edu/courses/18-05-introduction-to-probability-and-statistics-spring-2022/) (MIT OpenCourseWare) | CC BY-NC-SA 4.0 | facts | OK | University course; cross-check for probability and Bayesian content. |
| `src.missing-semester` | [MIT: The Missing Semester of Your CS Education](https://missing.csail.mit.edu/) (MIT CSAIL) | CC BY-NC-SA 4.0 | facts | OK | University material for shell, git and tooling. |
| `src.google-ml-crash-course` | [Google Machine Learning Crash Course](https://developers.google.com/machine-learning/crash-course) (Google) | CC BY 4.0 (text) | facts | OK | Open course; cross-check for ML fundamentals. |

## References and standards

| ID | Source | License | Usage | Link | Why trusted |
|---|---|---|---|---|---|
| `src.python-timecomplexity` | [Python Wiki: TimeComplexity](https://wiki.python.org/moin/TimeComplexity) (Python Software Foundation) | PSF wiki content | facts | OK | Community-maintained but hosted by the PSF; cross-check with CPython docs. |
| `src.nist-handbook` | [NIST/SEMATECH e-Handbook of Statistical Methods](https://www.itl.nist.gov/div898/handbook/) (NIST) | US Government work (public domain) | facts | OK | Government reference for distributions and tests. |
| `src.kohavi-trustworthy` | [Kohavi, Tang, Xu: Trustworthy Online Controlled Experiments (companion site)](https://experimentguide.com/) (Cambridge University Press / authors) | All rights reserved (link only) | facts | OK | Industry-standard experimentation reference; we cite concepts, never text. |
| `src.kimball-techniques` | [Kimball Dimensional Modeling Techniques](https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/) (Kimball Group) | All rights reserved (link only) | facts | OK | The originators' own catalog of techniques (grain, SCDs, fact types). |
| `src.data-vault-standards` | [Data Vault 2.0 Standards (Data Vault Alliance)](https://datavaultalliance.com/) (Data Vault Alliance) | All rights reserved (link only) | facts | BOT-BLOCKED | Methodology owner's site; cross-check with vendor docs. |
| `src.google-rules-of-ml` | [Rules of Machine Learning (Martin Zinkevich)](https://developers.google.com/machine-learning/guides/rules-of-ml) (Google) | CC BY 4.0 (text) | facts | OK | Practitioner guide for ML systems. |

## Papers

| ID | Source | License | Usage | Link | Why trusted |
|---|---|---|---|---|---|
| `src.ng-jordan-2001` | [Ng & Jordan (2001): On Discriminative vs. Generative Classifiers](https://papers.nips.cc/paper_files/paper/2001/hash/7b7a53e239400a13bd6be6c91c4f6c4e-Abstract.html) (NeurIPS) | Paper (link only) | facts | OK | Peer-reviewed original source for the generative-vs-discriminative sample-efficiency result. |
| `src.deng-cuped` | [Deng et al. 2013: Improving the Sensitivity of Online Controlled Experiments by Utilizing Pre-Experiment Data (CUPED)](https://exp-platform.com/Documents/2013-02-CUPED-ImprovingSensitivityOfControlledExperiments.pdf) (Microsoft ExP) | Paper (link only) | facts | OK | Original CUPED paper. |
| `src.srm-paper` | [Fabijan et al. 2019: Diagnosing Sample Ratio Mismatch in Online Controlled Experiments](https://exp-platform.com/Documents/2019_KDDFabijanGupchupFuptaOmhoverVermeerDmitriev.pdf) (Microsoft ExP) | Paper (link only) | facts | OK | Primary source on SRM taxonomy. |

## Engineering blogs

| ID | Source | License | Usage | Link | Why trusted |
|---|---|---|---|---|---|
| `src.netflix-techblog` | [Netflix Technology Blog (experimentation and data platform posts)](https://netflixtechblog.com/) (Netflix) | All rights reserved (link only) | facts | BOT-BLOCKED | First-hand practitioner accounts; used for real-world context. |
| `src.uber-eng` | [Uber Engineering Blog](https://www.uber.com/blog/engineering/) (Uber) | All rights reserved (link only) | facts | BOT-BLOCKED | Practitioner accounts of experimentation and data infra. |
| `src.airbnb-tech` | [The Airbnb Tech Blog](https://medium.com/airbnb-engineering) (Airbnb) | All rights reserved (link only) | facts | BOT-BLOCKED | Practitioner accounts of metrics, experimentation, Airflow origins. |
| `src.spotify-eng` | [Spotify Engineering](https://engineering.atspotify.com/) (Spotify) | All rights reserved (link only) | facts | OK | Practitioner accounts of experimentation and data platforms. |
| `src.stripe-blog` | [Stripe Engineering Blog](https://stripe.com/blog/engineering) (Stripe) | All rights reserved (link only) | facts | OK | Practitioner accounts on idempotency and data infra. |
| `src.meta-eng` | [Engineering at Meta](https://engineering.fb.com/) (Meta) | All rights reserved (link only) | facts | OK | Practitioner accounts of data and ML infrastructure. |

## Interview-prep guides (topic signal only)

| ID | Source | License | Usage | Link | Why trusted |
|---|---|---|---|---|---|
| `src.guide-de-techinterview` | [techinterview.org: data engineering interview posts](https://www.techinterview.org/post/3233476132/data-engineering-interviews-after-the-hadoop-era/) (techinterview.org) | All rights reserved (topic signal only) | topics-only | OK | Signals emphasis on idempotent backfills and SQL as gatekeeper. Not used for facts or questions. |
| `src.guide-de-exponent` | [Exponent: Top data engineering interview questions](https://tryexponent.com/blog/top-data-engineering-interview-questions) (Exponent) | All rights reserved (topic signal only) | topics-only | OK | Topic frequency signal only. |
| `src.guide-ds-datainterview` | [DataInterview: Product data scientist interview prep](https://www.datainterview.com/blog/product-data-scientist-interview-prep) (DataInterview) | All rights reserved (topic signal only) | topics-only | BOT-BLOCKED | Signals weight of SQL, metrics and A/B tests in product DS loops. |
| `src.guide-ds-interviewquery` | [Interview Query: product analyst interview questions](https://www.interviewquery.com/p/product-analyst-interview-questions) (Interview Query) | All rights reserved (topic signal only) | topics-only | BOT-BLOCKED | Topic frequency signal only. |

## Version-dependent facts

Version-sensitive tools (Spark, Airflow, dbt, Kafka, Flink, Delta/Iceberg/Hudi, pandas, scikit-learn) are pinned **per module** in `module.json > versionNotes` with the version and the date checked, because "latest" docs change under us. When writing a module, record the doc version you read.

## Adding a source

1. Add it to `sources.json` with license, `usage` and a one-line trust note.
2. Run `npm run validate:content -- --links`.
3. Regenerate this file (`npm run sources:md`, added with the validator).
