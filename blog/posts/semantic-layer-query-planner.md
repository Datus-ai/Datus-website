---
title: "Semantic Layer Query Planner: How Dosi Writes Native SQL"
description: "A semantic layer query planner decides how a metric becomes SQL. Inside Dosi 0.2.3's new planner: dialect-aware compilation, join plans and early errors."
showHeroDescription: false
author: "Evan Paul"
date: 2026-12-28
lastmod: 2026-12-28
heroImage: "/images/semantic-layer-query-planner/cover-generated.webp"
heroImageAlt: "Editorial illustration: a purple query node branches into four SQL dialect panels on a charcoal background, representing Dosi's query planner."
head:
  - - meta
    - name: keywords
      content: "semantic layer query planner, Dosi query planner, semantic layer SQL compiler, dialect-aware SQL, join planning, fan-out protection, Dosi 0.2.3"
  - - meta
    - property: og:title
      content: "Semantic Layer Query Planner: How Dosi Writes Native SQL"
  - - meta
    - property: og:description
      content: "A semantic layer query planner decides how a metric becomes SQL. Inside Dosi 0.2.3's new planner: dialect-aware compilation, join plans and early errors."
  - - meta
    - property: og:type
      content: article
  - - meta
    - property: og:url
      content: https://datus.ai/blog/semantic-layer-query-planner/
  - - meta
    - property: og:image
      content: https://datus.ai/logo_dark.svg
  - - meta
    - name: twitter:card
      content: summary_large_image
  - - link
    - rel: canonical
      href: https://datus.ai/blog/semantic-layer-query-planner/
---

# Semantic Layer Query Planner: How Dosi Writes Native SQL

A semantic model can be valid YAML, pass schema validation, and still leave every important question about execution open. Which dataset does `SUM(orders.amount)` read when a query groups by a customer attribute? Does a filter apply before or after a window? What happens when two relationship paths reach the same dimension? Those are not formatting questions, and the file does not answer them. A [semantic layer](/blog/what-is-semantic-layer/) becomes useful at the point a planner answers them and returns rows.

Dosi 0.2.3, released on 2026-12-10, makes a new query planner the default for metric queries, detail queries, explain and attribution. The release note's key sentence is less about speed than method: the planner "writes each warehouse's SQL itself, from what Dosi has measured on that warehouse, instead of translating one SQL into another." This article is a deep dive into what that means. It is not a release recap; it is about where a metric definition stops being documentation and starts making decisions.

## TL;DR

- A semantic layer query planner is the component that turns a metric request into an executable query: the dataset each aggregate reads, the relationship path it joins, the grain it groups at, where filters apply and the SQL the target warehouse receives.
- Dosi 0.2.3 makes a new planner the default for metric and detail queries, `explain`, and attribution. It writes each warehouse's SQL itself from measured behavior, rather than translating one SQL into another.
- Correctness is decided in the plan. Relationships are followed strictly many-to-one, only one simple join path is allowed, duplicate-sensitive measures stay on their home dataset, and separate aggregation branches merge on the group-by keys.
- The semantics contract fixes the details: a week starts on Monday, time ranges are half-open, `where_sql` filters input rows while `having` filters result rows, and windows only read buckets where their base has data.
- When a warehouse cannot compute the metric as defined, the planner returns a stable error such as `dialect_unsupported_feature` before anything runs. In 0.2.3, several connectors and a few window and level-of-detail shapes still require the frozen legacy planner.

## 1. What a semantic layer query planner decides

A semantic layer query planner is the part of an execution engine that turns a named metric request into a query plan. The model supplies the contract; the planner chooses the operations that satisfy it. Before any SQL text exists, it must decide which dataset each aggregate evaluates on, which relationship edges connect that dataset to the grouping fields, how the result is grouped and labeled, and whether a condition belongs before aggregation or after it.

That division of labour is easy to miss because the model contains SQL-looking expressions. An Apache Ossie metric is, at its simplest, a name and an aggregate expression; a relationship is a mapping of columns. The [Apache Ossie specification](https://ossie.apache.org/) describes what those declarations mean without prescribing how an engine must execute them. Dosi, the semantic-layer engine from Datus, fills that gap with its [semantics contract](https://dosi.datus.ai/semantics/), a normative document that says, for example, how a measure moves between datasets and which join paths are legal. The planner is the program that implements those rules for a particular query and warehouse.

The decisions form a sequence, and each one removes an ambiguity the YAML does not settle. A simplified view:

| Plan decision | What it settles | Contract rule that fixes it |
| --- | --- | --- |
| Evaluation base | Which dataset an aggregate reads | S-FAN-1, S-FAN-2 |
| Join path | Which relationship edges connect datasets | S-JOIN-1 to S-JOIN-3 |
| Grouping | Which keys define a result row | S-FAN-3, S-TIME-1, S-TIME-2 |
| Filter position | Whether a condition runs before or after aggregation | S-FILTER-1, S-FILTER-4 |
| Window computation | Which buckets a frame or offset reads | S-WIN-1 |
| Dialect rendering | Which native SQL expresses the chosen semantics | Per-connector capability list |

A planner is therefore not a formatter. A formatter starts from a finished SQL string and swaps function names or clause spellings. A planner starts from the metric request, the model and the target warehouse, then constructs the relational structure that the SQL will express. This is the difference between [an interchange format and an execution engine](/blog/why-osi-needs-execution-engine/): the specification records meaning, and the engine decides what that meaning requires on one platform. Two engines can read the same metric and legitimately produce different SQL text; the planner's job is to make both texts mean the same thing.

## 2. From translated SQL to warehouse-native planning

The release note describes the previous approach as translating one SQL into another. That is a familiar architecture. Express a model in a portable SQL-like form, render it once, and then rewrite the result for the target dialect. It works while the dialects agree on semantics and adapts cheaply when only spelling differs. Its weak point is the opposite case: two warehouses accept a statement of the same shape but give it different meanings, or one warehouse has no faithful implementation of a function at all. The rewrite has already committed to a shape before those questions are asked.

Dosi 0.2.3 changes the starting point. The planner begins with the logical plan and with what the engine has measured about the target warehouse, then writes SQL for that warehouse. "Measured" matters here: a function or join form is usable only where the engine knows how to produce the contract's result. If it cannot, the query fails. The coverage list in the release note is therefore not a marketing appendix; it is the set of warehouses for which the planner has a measured rendering path. The [release notes](https://dosi.datus.ai/release-notes/) name more than a dozen systems, including DuckDB and SQLite files through it, PostgreSQL, MySQL, StarRocks, ClickHouse, Trino, BigQuery and Databricks.

The distinction is easiest to see in a comparison:

| Question | Translation model | Warehouse-native planning |
| --- | --- | --- |
| What is the source of the query? | A rendered SQL string | A logical metric request plus model rules |
| When are joins chosen? | Often already written in the source SQL | After resolving the relationship graph and required datasets |
| How is a dialect difference handled? | Rewrite the expression for the target | Choose a form the engine knows produces the contractual result |
| What happens to an impossible calculation? | May fail at run time, or silently mean something else | Named error before execution, where the ability was measured |
| How is coverage known? | Implied by the portable syntax | Enumerated per connector and per capability |

The newer approach is not automatically better in every deployment. A team with one warehouse and a small, stable set of queries can get a long way with a single-dialect compiler or with the warehouse's own semantic views. The case for planning natively from measured rules is strongest when one model must serve several engines, and when a subtle semantic difference would otherwise surface as two plausible numbers. This is a correctness argument, not a performance claim: the 0.2.3 note does not present latency benchmarks for the planner, and this article does not either. For the runtime-level comparison with another implementation, see [Dosi vs MetricFlow](/blog/dosi-vs-metricflow/).

## 3. Dialect knowledge is semantic behavior

The warehouse differences that matter most are not keyword spellings. They are the edges where the same-looking expression has different behavior. Dosi 0.2.3 reads expressions in `expression.sql`, `where_sql`, `context_filter` and the DATUS extensions as Apache Ossie SQL. A PostgreSQL-style `::` cast, an `INTERVAL`, or `x IS TRUE` now fails with a message that gives the Ossie spelling. Dialect entries are not translated: an entry for another warehouse fails with `no_sql_dialect`, and comparing a string field with a number or a date field fails with `implicit_cast`. Those rules make the planner input portable, which is what the new default can rely on.

The same principle applies to functions with no faithful implementation. The release notes say `TRY_CAST` is refused with `dialect_unsupported_feature` on twelve warehouses, among them PostgreSQL, MySQL, Oracle and Hive, where the previous planner wrote a plain `CAST`. `CURRENT_DATE`, `CURRENT_TIME` and `CURRENT_TIMESTAMP` are read in the query's time zone and fail on the twelve warehouses where Dosi cannot do that, such as MySQL, Oracle, Trino and ClickHouse. A plain cast or a server-clock date would run; it would also change what the metric means. Refusing the expression is the more useful outcome.

That is what "from what Dosi has measured on that warehouse" changes in practice. The planner needs to know not only whether a function exists but whether the warehouse has a form that returns the value the contract specifies. Each connector page lists what is written and refused there. It follows that the same model can compile successfully for one dialect and fail for another, and that a successful compile is not evidence that every query shape is supported everywhere. If you maintain a cross-warehouse model, treat that per-connector list as part of the model's compatibility surface, not as an implementation footnote.

## 4. Joins come from the relationship graph

The planner never chooses a join because two columns share a name. Relationships are the only source of joins. Each edge is followed strictly many-to-one, from the many side to the one side, so walking a path never multiplies the origin's rows. The join condition is the AND of the relationship's column pairs, and the default is a left join: rows on the many side survive even when no dimension row matches, with NULL dimension fields. Those choices are stated in S-JOIN-1 of the semantics contract, and they explain why an unmatched order still appears in a grouped total.

Reachability is equally strict. A target dataset is reachable only when exactly one simple path exists. Zero paths produce `no_join_path`; several produce `ambiguous_join_path` with each candidate path spelled out. The maximum path length is six hops, and self-relationships and cyclic walks are never followed. If an orders table has both a billing-customer relationship and a shipping-customer relationship to customers, "revenue by customer region" has two candidate paths, and the planner asks the query to say which one it means rather than picking the shorter or the first. A prefix in the query, or the suggested retry in the error, resolves it.

This is a very different process from letting a language model guess a join from column names. The graph makes the decision inspectable: a reader can ask why `orders` reached `customers`, and the answer is a sequence of declared edges. It also means model quality sets a ceiling on planner quality. A missing relationship produces `no_join_path`, not a silently invented join; a wrong relationship produces a query that follows the wrong graph faithfully. The planner enforces the map, but the map must still be right. That is why the node that fixes joins is the relationship declaration, not a prompt or a similarity score.

## 5. Fan-out protection: measure at home

A join that multiplies rows is the quietest way to get a wrong metric. A sum over a fact table joined to a one-to-many dimension may run without error and return a number nobody questions. The planner's answer is to choose each aggregate's evaluation base before writing any SQL. The contract defines a measure's home as the dataset its columns live on, and the required set of a query as every dataset referenced by group-by fields and filters. Candidate bases are datasets that can reach both the home and the entire required set (S-FAN-1).

The rest of the rule is deliberately conservative. `SUM`, `AVG` and `COUNT` are duplicate-sensitive, so they evaluate only at their home. `COUNT(DISTINCT ...)`, `MIN`, `MAX`, `MAX_BY` and `MIN_BY` may also evaluate from any dataset that reaches their home. Where the home is a candidate, the measure evaluates there (S-FAN-2). This is why `COUNT(DISTINCT dim.k)` counts the same entities whether it appears alone or beside a fact measure: the aggregate is tied to the row set it names. A measure may move only when its home cannot reach the required set, and then the move follows the joins the grouping actually needs.

When two measures cannot share an evaluation base, the plan splits into branches. Measures on different bases aggregate separately at their own grain, then merge on the group-by columns: any group present in a branch becomes one result row, and a query with no group-by returns one row (S-FAN-3). This is also why a fan-out problem is a planning problem rather than something to patch with a `DISTINCT` in the final SQL. If a duplicate-sensitive measure has no candidate base but some dataset can reach both its home and the group-by fields, the planner raises `fan_out_risk` with a retry hint. If no dataset reaches both, the answer is `no_join_path`. The engine, the contract says, never silently emits a double-counting query.

There is one more detail with outsized practical effect. Rows whose group-by key is NULL form a group of their own, and NULL groups from separate branches merge into one result row (S-FAN-5). An order with no matching store therefore appears under a NULL store bucket, not under a written default such as "unknown". That is a semantic choice, and it belongs in the contract because every implementation could otherwise make a different one. The planner's fan-out rules are the correctness core of the whole system: once a measure is evaluated on the wrong row set, no amount of dialect care repairs the answer.

## 6. Grain, grouping and filter position

Grain is the meaning of one row, and the planner has to preserve it at three points: the time bucket, the measure's evaluation and the position of a filter. The time rules are concrete. A grain is a unit such as minute, hour, day, week, month, quarter or year, or a count of a unit such as 15 minutes or four hours; it applies only to a time field and truncates the value to the start of its bucket. Weeks start on Monday on every warehouse. A time range is half-open, `[start, end)`, and is applied before aggregation. These choices are why `DATE_TRUNC('15 minute', ts)` lands `10:14:59` at `10:00:00` and a January-to-February range does not count a boundary day twice by accident.

Filters are where two queries that look identical can ask different questions. The contract separates `--where` (`where_sql`), which filters input rows before anything is aggregated in every branch, from `--having` (`having`), which filters result rows after every metric, window level and compose has been computed (S-FILTER-1). For most metrics the position makes no difference. For a rank or a share, it changes the population. Filtering `stores.market = 'North'` in `where_sql` ranks North's stores only against North; the same condition in `having` keeps their rank among all markets (S-FILTER-4). A planner that treated the two clauses as interchangeable would return a correct-looking number for a different question.

The contract refuses filter shapes it cannot give one meaning. Subqueries, window functions and bind parameters in a filter fail with `unsupported_filter`; an inline aggregate fails with `aggregate_in_where`; naming a metric in `where_sql` fails with `metric_in_where`, which tells the caller to move it to `having` (S-FILTER-3). A condition on a grouped field is legal in both positions, which is exactly why the tool cannot silently choose for the author: the two positions mean different populations for rank- and share-like values. This is also the place to check a model's grain declarations. Relationships between time keys that use different storage formats are now joined on the times they hold, and keys with different `time_granularity` values compile with `join_grain_mismatch`; a query along that relationship fails with `grain_too_fine`.

## 7. Windows, level of detail and parameter values

Three modeling features make a metric more than a plain aggregate: a window reads other periods, a level of detail computes at another grain, and a parameter changes a value at query time. Each needs a planning rule, not a SQL template, because each changes where in the query the value is computed. A raw window function inside a metric expression is rejected with `window_in_metric`. A window metric is a derived value: when the query's dimensions or time grain change, the engine recomputes the base aggregate at the new grain and re-evaluates the window. It never re-aggregates window outputs, which would be a different calculation.

The frame rules are equally specific. A time-ordered window is computed only over buckets where its base has data, and a frame of n buckets looks back n calendar buckets and holds those with data (S-WIN-1). That is why an empty month does not count in a moving average, a change the 0.2.3 release notes call out explicitly. Level-of-detail fields work at the other end of the grain question: a fixed field computes per entity, such as each customer's lifetime spend, before the query groups that value by acquisition channel. The query's grouping is the display; the LOD declaration is the calculation's grain. For how those two grains differ in practice, see [getting the level of detail right](/blog/dosi-datus-agent-level-of-detail/).

Parameters look like a small feature and are a useful test of the planner's discipline. A parameter fills a typed hole in the metric declaration, with a declared type and domain; it is never interpolated into SQL text. A binding outside the domain does not compile, and because the value is a typed slot, the usual injection surface for dynamic SQL disappears. The planner binds parameters before it renders the statement, so the same analysis applies whether the caller uses the CLI, Python or an API. This is the sense in which a parameter is a dial on the declared definition rather than a string stitched into the query. It is also one more place where the logical plan, not text replacement, is the right unit of design.

## 8. The contract, the error codes and the limits of proof

The planner is only as trustworthy as the contract it implements, so the interesting documentation is normative rather than descriptive. Dosi's [semantics contract](https://dosi.datus.ai/semantics/) labels every rule with an identifier such as `S-JOIN-2` or `S-FILTER-4` and says it is versioned with the engine: behavioral changes are breaking changes. That makes each promise testable. A test can assert that zero paths give `no_join_path`, that a window frame skips empty buckets or that a filter's position changes a rank. The public contract separates the part of the system that can be reviewed from the part that must be trusted.

The error surface is part of that review. Codes such as `no_join_path`, `ambiguous_join_path`, `fan_out_risk`, `metric_in_where`, `unsupported_filter`, `implicit_cast`, `no_sql_dialect` and `dialect_unsupported_feature` are stable handles on specific failures, not stack traces. Several of the contract's errors name a fix: `ambiguous_join_path` lists candidate paths, `metric_in_where` says to move the condition to `having`, and `fan_out_risk` carries a retry hint. For an automated caller, this is the difference between a message a tool can act on and a prose error it has to parse. The failure codes are the API of a planner that takes semantics seriously.

None of this proves that your particular model is true. A relationship that declares a many-to-one cardinality can still be many-to-many in the data; the planner will faithfully produce the wrong total. Dosi 0.2.3 also added an experimental way to check the model against the warehouse: `dosi fact probe` asks whether primary keys are unique, foreign keys find their row, and key columns are never NULL, and `dosi validate --facts` reports what the data disproves. The engine can also read SQL back into a metric query with `dosi workload check`; the release note says it offers an answer only after compiling it and reading its SQL back. Those checks are the right complement to a correct planner, not optional extras. Treating native SQL as correct because the planner wrote it would give the compiler more credit than it can take. A practical validation checklist is in [semantic layer requirements](/blog/semantic-layer-requirements/).

The 0.2.3 release note is candid that some results change under the new contracts. A nonzero `fill_nulls_with` now shows only for a group with no rows. Time-ordered windows and value windows use only buckets with data. `SUBSTRING` follows SQL:2003, `LIKE` is case-sensitive, and `TRIM` removes ASCII whitespace. The average of a value of no declared type is a double, and PostgreSQL no longer truncates such a division. Values follow the output column's type, and a detail query's rows always come in one complete order. These are not planner trivia. They are the kind of change a finance metric notices. Save results for a few representative queries before upgrading, compare them after, and read the plan when the numbers differ.

## 9. Reading the plan with dosi explain

You can inspect the planning decisions without generating or running SQL. `dosi explain` takes the same query specification flags as `dosi query` but stops at the logical plan. It is the tool for the questions this article has described: which join path the query follows, which branch each measure is assigned to, how grain is handled and where a filter sits. The [CLI reference](https://dosi.datus.ai/cli/) describes it as useful before you pick a dialect. A typical invocation is:

```
dosi explain --model semantic_models/orders/model.yaml \
  --metrics net_revenue --group-by customers.region \
  --dialect starrocks
```

The dialect flags are worth understanding. `--dialect` plans the query as `dosi query` compiles it for that dialect; `--connection` does the same for the dialect of a named profile, read from its type without connecting. When both are given they must agree. Without either, the plan is for no dialect, and a plan that reads a field or metric with no SQL for the target fails with `no_sql_dialect`, just as the query would. The output is text, and it includes each join's kind, left or inner, so a `join_type` declaration in the model can be checked against what the planner actually did. `--format json` applies only to the error path; a successful plan is text-only.

Read the plan in the order the decisions were made. First confirm that the relationship path is the one your business question needs; an `ambiguous_join_path` or a surprising path is easier to catch here than in a result set. Then check that each measure is on the base you expected and that fan-out-sensitive measures were not moved onto a branch that would multiply rows. Next confirm the group-by grain and the filter positions, especially when a rank or share is involved. Only then look at the SQL. The plan is what the SQL is supposed to mean, and it is shorter than the query.

## 10. Coverage, the legacy path and when not to use the new planner

The new planner is the default in 0.2.3, not a universal replacement on its first day. The release note lists more than a dozen covered systems. It also lists cases that still fail under the new planner, mostly with `not_implemented`, and that the previous planner still answers: any query on Snowflake, Inceptor or MongoDB, or on a Spark Thrift Server connection; a few window shapes and level-of-detail combinations; a calculated field that reads a level-of-detail value and holds a window; and the deprecated `attribute` tool, for which `attribute-metrics` and `attribute-dimensions` are the replacements. For those cases, 0.2.3 provides `DOSI_PLANNER=legacy`.

The environment variable has a strict timing rule: set it before the process first compiles a model. That means per command on the CLI, when starting `dosi-server`, and before the first `Engine(...)` call in Python. It is not a per-query switch. The old planner is also frozen, with no new capability and no fixes, so the escape hatch is for compatibility, not a second supported road forward. If the old planner is answering a query your application depends on, the useful work is to understand whether the gap is a connector or a query shape and to track the connector's page in later releases.

The fair conclusion is that no single planner is the right answer for every stack. A warehouse-native semantic layer such as Snowflake semantic views or Databricks metric views can be the better choice when deep platform integration matters more than a portable model. The legacy planner remains correct for the shapes it still supports. What the 0.2.3 change adds is a third option: a planner that derives native SQL from the same portable definitions and states, in public rules and stable errors, where it is not able to do so.

## 11. What to verify on upgrade

An upgrade that changes query semantics should be verified like one. Save the results of a small set of business-critical metrics under the old planner, including at least one grouped query, one filtered query, one ratio and one time-window metric. Then move to 0.2.3 and run the same requests with the new planner. Compare the values, and investigate differences before attributing them to rounding. The release notes explicitly name several behavior changes that can alter results under the same definition, including exact decimal arithmetic and time-ordered windows that ignore empty buckets.

Validation is a separate layer. `dosi validate` checks the model's structure, names, relationships and metric compilation, and with `--dialect` it checks the expressions for that warehouse. That finds a missing SQL rendering or an unparseable expression before a dashboard does; it does not prove the declared keys match the data. Pair it with a facts check where a primary key, foreign key or non-null assumption is load-bearing, and with a read-back such as `dosi workload check` for the queries you care about. The planner, the validator and the data check answer different questions: what the metric means, whether the model can express it, and whether the data satisfies the assumptions it makes.

A useful way to think about the workflow is to keep the plan in the review record. Run `dosi explain` for a new or changed metric, store the expected join path and grain next to the metric definition, and let the SQL follow from that. When the planner changes, or the connector changes, the plan gives reviewers a compact artifact to compare. This is more work than pasting a query into a dashboard, but it is the part of semantic-layer governance that survives a warehouse migration. The planner is what turns a metric definition into rows; the plan is where its meaning can be inspected.

## Conclusion

Dosi 0.2.3's planner is more than a new way to render SQL. It makes the decisions between a metric definition and a result set explicit: which relationship path, which evaluation base, which grain, which filter position, which window frame and which warehouse capability. That is what it means to write warehouse-native SQL from measured rules rather than translate one dialect into another. The planner does not remove the need to test the model, read the results back or check the plan. It gives those tasks a stable contract to test against. When a metric can no longer be computed as written, the right outcome is a named error before execution, not a query that returns a more familiar number.

## Frequently asked questions

### What is a semantic layer query planner?
A semantic layer query planner turns a metric request into an executable query plan. It chooses where each aggregate is evaluated, which declared relationships connect the datasets, what grain the result groups at, where filters apply and which native SQL the target warehouse receives. The semantic model states the definition; the planner decides how that definition is executed. In Apache Ossie the core specification leaves these execution semantics to engines, so a planner's rules are what make one model's result consistent across consumers and warehouses.

### Does Dosi still translate one SQL dialect into another?
No. The 0.2.3 release note says the new planner "writes each warehouse's SQL itself, from what Dosi has measured on that warehouse, instead of translating one SQL into another". Translation is a reasonable approach for a small single-dialect deployment, but it commits to a query shape before it asks whether the target can preserve that shape's meaning. Native planning resolves the known differences and refuses when no faithful implementation exists.

### How does Dosi prevent join fan-out?
It chooses each aggregate's evaluation base before generating SQL. A measure's home is the dataset its columns live on, and duplicate-sensitive aggregates such as SUM, AVG and COUNT evaluate only there; they stay at home when it can reach the required grouping and filter fields. When measures need different bases, the plan evaluates them in separate branches and merges the branches on the group-by keys. If that is impossible for a duplicate-sensitive measure, the planner raises `fan_out_risk` instead of emitting a query that double-counts.

### Which warehouses did the 0.2.3 planner cover?
The release note lists more than a dozen: DuckDB (and SQLite files through it), PostgreSQL, Greenplum, GaussDB, GaussDB(DWS), Hologres, Redshift, MySQL, TiDB, StarRocks, Doris, ClickHouse, Trino, Athena, Hive, Oracle, SQL Server, BigQuery, SAP HANA and Databricks. Queries on Snowflake, Inceptor and MongoDB, on a Spark Thrift Server connection, and a few window and level-of-detail shapes still required the legacy planner in 0.2.3. Coverage changes between releases, so check the release note and connector page for your version.

### What does dialect_unsupported_feature mean?
It means the target warehouse cannot compute the requested calculation the way the semantics contract defines it, so the planner refuses before anything runs. The 0.2.3 release note gives `TRY_CAST` as an example: it is refused on twelve warehouses where the previous planner emitted a plain CAST. The error is a capability statement, not a SQL syntax error: another warehouse may compile the same model, and a different metric may compile on this one. Each connector page lists what is written and refused there.

### Can I still use the legacy planner?
As of Dosi 0.2.3, setting `DOSI_PLANNER=legacy` keeps the old planner, but the variable must be set before the process first compiles a model; it cannot be changed per query. The old planner is frozen with no new capability or fixes. Check your installed version before relying on the escape hatch.

## Related articles

- [What Is a Semantic Layer?](/blog/what-is-semantic-layer/) — the definition, architecture and a worked net revenue example.
- [Why OSI Needs an Execution Engine](/blog/why-osi-needs-execution-engine/) — the difference between an interchange format and a runtime.
- [Dosi vs MetricFlow](/blog/dosi-vs-metricflow/) — an earlier comparison of the two execution approaches.
- [Getting the Level of Detail Right](/blog/dosi-datus-agent-level-of-detail/) — calculation grain versus query grain.
- [Semantic Layer Requirements](/blog/semantic-layer-requirements/) — a checklist for validating a semantic layer against data.
