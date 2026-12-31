---
title: "Semantic Layer Query Planner: How Dosi Writes Native SQL"
description: "A semantic layer query planner decides how a metric becomes SQL. See how Dosi chooses joins, grain, filters, windows and the SQL each warehouse receives."
showHeroDescription: false
author: "Evan Paul"
date: 2026-12-28
lastmod: 2026-12-31
heroImage: "/images/semantic-layer-query-planner/cover-generated.webp"
heroImageAlt: "Editorial illustration: a purple query node branches into four SQL dialect panels on a charcoal background, representing Dosi's query planner."
head:
  - - meta
    - name: keywords
      content: "semantic layer query planner, Dosi query planner, semantic layer SQL compiler, dialect-aware SQL, join planning, fan-out protection"
  - - meta
    - property: og:title
      content: "Semantic Layer Query Planner: How Dosi Writes Native SQL"
  - - meta
    - property: og:description
      content: "A semantic layer query planner decides how a metric becomes SQL. See how Dosi chooses joins, grain, filters, windows and the SQL each warehouse receives."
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

A semantic model can be valid YAML, pass schema validation, and still leave every important question about execution open. Which dataset does an aggregate read when a query groups by a customer attribute? Does a filter apply before or after a window? What happens when two relationship paths reach the same dimension? Those are not formatting questions, and the file does not answer them. A [semantic layer](/blog/what-is-semantic-layer/) becomes useful at the point a planner answers them and returns rows.

DOSI 0.2.5 plans metric queries, detail queries, `explain`, and attribution with one query planner. Its defining choice is where it starts: from the requested metrics and the model's declared relationships, then writing the SQL that the target warehouse needs. This article looks at the decisions between a metric definition and a result set. It is about the planner, not about how to write a particular expression; the documentation on metric expressions covers that separate subject.

## TL;DR

- A semantic layer query planner turns a metric request into a query plan: the dataset each aggregate reads, the relationship paths it follows, its grouping and filtering, and the SQL sent to the warehouse.
- DOSI 0.2.5 uses one planner for metric and detail queries, `explain`, and attribution. It writes SQL for each warehouse from its documented behavior rather than translating a finished query from another dialect.
- Relationships are the only source of joins. The planner follows one unambiguous path, respects dataset grain, and keeps duplicate-sensitive aggregates where adding a join cannot multiply their rows.
- `where_sql` filters input rows before aggregation; `having` filters computed results. The distinction changes answers for ranks and shares, and a level-of-detail value has its own input scope.
- DOSI 0.2.5 supports window functions over metric values and query-time metric expressions. When a calculation cannot be honored, the planner explains the problem and usually names the change that fixes it.

## 1. What a semantic layer query planner decides

A semantic layer query planner is the part of an execution engine that turns a named metric request into a query plan. The model supplies the definition; the planner chooses the operations that satisfy it. Before any SQL text exists, it must decide which dataset each aggregate evaluates on, which relationship edges connect that dataset to the grouping fields, how the result is grouped and labeled, and whether a condition belongs before aggregation or after it.

That division of labour is easy to miss because the model contains SQL-looking expressions. An Apache Ossie metric is, at its simplest, a name and an aggregate expression; a relationship is a mapping of columns. The [Apache Ossie specification](https://ossie.apache.org/) describes what those declarations mean without prescribing how an engine must execute them. Dosi publishes the rules it follows in its [query documentation](https://dosi.datus.ai/semantics/). The planner applies those rules to a particular query and warehouse.

The main decisions are:

| Plan decision | What it settles |
| --- | --- |
| Evaluation dataset | Which dataset an aggregate reads |
| Join path | Which relationship edges connect datasets |
| Grouping | Which keys define a result row |
| Filter position | Whether a condition runs before or after aggregation |
| Window calculation | Which buckets a rolling frame, offset, rank or share reads |
| Dialect rendering | Which native SQL expresses the chosen meaning on this warehouse |

A planner is therefore not a formatter. A formatter starts from a finished SQL string and swaps function names or clause spellings. A planner starts from the metric request, the model and the target warehouse, then builds the relational structure that the SQL will express. This is the difference between [an interchange format and an execution engine](/blog/why-osi-needs-execution-engine/): the specification records meaning, and the engine decides what that meaning requires on one platform. Two engines can read the same metric and legitimately produce different SQL text; the planner's job is to make both texts mean the same thing.

## 2. Planning from the model, not from a finished SQL string

A familiar approach is to render a model into a portable SQL string and then rewrite that string for the target dialect. It works while two warehouses agree on the meaning of the same statement. It becomes fragile when the same-looking statement has different behavior on two engines, or when the target has no faithful implementation of one function. By the time the rewrite happens, the query shape is already fixed.

Dosi starts from the other end. It builds a logical plan for the metric request, including the joins, grouping and filters it requires, and then chooses a SQL form for the target warehouse. The planned behavior for a warehouse comes from tests and documented checks on that warehouse. For some connectors, including Snowflake, Inceptor and MongoDB, the behavior follows the vendor's documentation and has not been tested live; those cases are marked as such rather than treated as measured. A result that the planner cannot compute the way the definition asks for is normally refused before execution. The local capability list belongs to the connector page, not to a general promise that every dialect supports every query.

| Question | A translator | Dosi's planner |
| --- | --- | --- |
| What is the source of the query? | A rendered SQL string | A metric request plus the model's rules |
| When are joins chosen? | Often already present in the source SQL | After resolving the relationship graph and the required datasets |
| How is a dialect difference handled? | Rewrite the expression for the target | Choose a form that has the required meaning on that warehouse |
| What happens to an impossible calculation? | May fail at run time, or mean something else | Normally refused with an explanation before execution |
| How is coverage known? | Implied by the syntax | Listed per connector and per capability |

This is not automatically the better choice for every team. A single warehouse, a small set of stable queries, and a team comfortable owning that SQL can use a single-dialect compiler or the warehouse's own semantic views. Warehouse-native planning matters most when one model serves several engines, or when a subtle semantic difference would otherwise surface as two plausible numbers. It is a correctness argument, not a latency claim. For a runtime comparison with another engine, see [Dosi vs MetricFlow](/blog/dosi-vs-metricflow/).

## 3. Joins come from the relationship graph

The planner never joins two columns because they share a name. Relationships are the only source of joins. Each edge is followed from its many side to its one side, and rows on the many side survive an unmatched lookup as a NULL in the dimension fields. This is why an order with no matching store still appears in a grouped total.

Reachability is strict. The normal relationship forms compare the declared key columns for equality. Versioned datasets go further: declaring a `validity` period on a dataset and an `as_of` date on a relationship lets the planner add a time condition to the join. An order then matches the customer version whose period includes the order date instead of every version of that customer. The planner also declines to guess. A target dataset is reachable only when exactly one simple path exists, with at most six hops. Several candidate paths produce an error that lists them and asks the query to choose.

This is very different from letting a language model guess a join from column names. The graph makes the choice inspectable: a reader can ask why `orders` reached `customers`, and the answer is a sequence of declared edges. It also means model quality sets a ceiling on planner quality. A missing relationship cannot be invented; a wrong relationship will be followed faithfully. That makes the relationship declaration, not a prompt or a similarity score, the place where joins are designed.

## 4. Fan-out protection: choose where each aggregate runs

A join that multiplies rows is a quiet way to get a wrong metric. A sum over a fact table joined to a one-to-many dimension may run without error and return a number nobody questions. The planner's answer is to choose each aggregate's evaluation dataset before writing SQL. A measure belongs to the dataset its columns live in. A duplicate-sensitive aggregate such as `SUM`, `AVG` or `COUNT` must stay there if the join required by the grouping would otherwise repeat its rows.

Other aggregates have more freedom. `COUNT(DISTINCT ...)`, `MIN`, `MAX`, `MAX_BY` and `MIN_BY` may also be evaluated from a dataset that reaches their home, because a duplicate from a join cannot change those values. When measures cannot share one evaluation dataset, the planner aggregates each measure separately at its own grain and merges the branches on the group-by columns. A query with no group-by returns one row.

This explains why a semantic planner does not fix fan-out by adding `DISTINCT` to the final SQL. If a duplicate-sensitive measure has no safe place to run, the planner stops and names the conflict. It distinguishes two causes: a path may exist but would duplicate rows, or no declared path may connect the measure to the grouping at all. The message names the problem; the fix belongs in the model or the question, not in a rewrite of the generated query.

One more choice is easy to overlook. Rows whose group-by key is NULL form a group of their own, and NULL groups from separate branches merge into one row. An order with no matching store appears under a NULL store bucket, not under a label such as "unknown". That choice is part of the documented behavior too; implementations that made opposite choices would disagree on the same model.

## 5. Grain, grouping and the two filter positions

Grain is the meaning of one row. The planner preserves it at the time bucket, at each measure's evaluation, and at the point where a condition is applied. A grain can be a unit such as minute, hour, day, week, month, quarter or year, or a count such as 15 minutes or four hours. Weeks start on Monday, a time range includes its start and excludes its end, and a grouping applies only to a time field.

Want to see only regions with more than $5 million in revenue? In [DOSI 0.2.5](https://dosi.datus.ai/release-notes/#025), select `revenue`, group by `customers.region` and use `--having "revenue > 5000000"`. On the [DuckDB orders sample](/blog/apache-ossie-dosi-quickstart/), that leaves east and north. Putting the same test in `--where` fails because revenue has yet to be calculated.

The difference also matters for rankings. With stores and their regions in the results, a region filter in `where_sql` (CLI `--where`) limits the stores **before** ranking. The same region filter in `having` (CLI `--having`) keeps the stores’ **national ranks** and hides the other regions.

A level-of-detail value has a separate input scope. A fixed calculation — a customer's lifetime spend, for example — reads the rows of the dataset it is defined over, not just the rows left by the query's time range or `where_sql`. A condition on those input rows must be written on their own columns; the query filter is not a way to narrow them. If the value should follow the query's period instead, a total that excludes the grouping is the relevant tool. This boundary is easy to miss because the query and the value appear in the same `SELECT`.

## 6. Windows, level of detail and parameter bindings

DOSI 0.2.5 can use window functions over metric values in a metric expression. For example, `RANK() OVER (ORDER BY AGG(revenue) DESC)` ranks groups or time buckets, and `AVG(ROLLING(AGG(revenue), 3))` averages a rolling three-bucket window. These are definitions, not SQL pasted into a query. The planner computes the aggregate values at the requested grain and then evaluates the window, so a rank computed inside a metric keeps its meaning when another query changes the period. Time functions and window functions may nest, within documented limits.

A level-of-detail calculation answers the same "what grain?" question for a fixed entity rather than a time window. A fixed field can compute a value per customer before the query groups customers by region. The query's grouping controls the displayed rows; the declaration controls the calculation's grain. That distinction matters when the same customer appears in several groups, and it is why the planner must not simply push the outer grouping into the inner aggregate. [Getting the level of detail right](/blog/dosi-datus-agent-level-of-detail/) covers that difference in detail.

Parameters remain useful for reusable metric definitions. A parameter is a typed slot in a metric declaration, with a type and an allowed range, rather than text pasted into SQL. The CLI, the Python engine and the REST API accept parameter bindings. The agent-facing query and attribution tools no longer accept them. For a one-off calculation, the current guidance is to use a query-time metric expression; if it proves useful, the same expression can be saved as a model metric.

## 7. When the planner cannot honor a calculation

A planner is useful only if its failures are legible. A few problems are model errors: an ambiguous path, a filter in the wrong clause, or a reference to another dataset. Others concern the target: a function has no compatible implementation there, or the model has no SQL for the warehouse at all. Some checks are conclusive before execution; others are not. An unknown scalar function can be passed through to the warehouse, which may reject it at run time. A numeric behavior that has not been measured can produce a warning rather than an error. The planner does not promise to catch every possible database error.

The common messages are collected here instead of scattered through the article:

| Message | What happened | What to do |
| --- | --- | --- |
| `no_join_path` | No declared relationship reaches both the measure and the grouping fields | Add the relationship or change the question |
| `ambiguous_join_path` | More than one simple path fits | Name the path in the question |
| `fan_out_risk` | The available path would repeat rows for a duplicate-sensitive aggregate | Fix the relationship grain or change the grouping |
| `grain_too_fine` | The question needs finer detail than a relationship declares | Adjust the relationship or group at an allowed grain |
| `metric_in_where` | A condition on a metric was placed in `where_sql` | Move that condition to `having` |
| `unsupported_filter` | The filter shape cannot be given one meaning | Rewrite it as a supported field condition |
| `dialect_unsupported_feature` | This warehouse cannot express the requested calculation as defined | Check the connector page or choose a supported dialect |
| `no_sql_dialect` | The expression has no SQL for this warehouse | Add a portable expression or a matching dialect entry |

Some errors are more useful than others. An ambiguous path message lists the candidate routes; a condition on a metric points to the correct clause; a fan-out message identifies the affected measure. That is what makes a semantic layer useful to an agent as well as to a human: the reply says which part of the model or the request needs attention. Other mistakes still return a normal database error, so the plan is a guide to semantic failures, not a replacement for query testing.

## 8. Inspect a plan before waiting for a number

`dosi explain` takes the same query flags as `dosi query` but stops at the logical plan. It shows the join path, the evaluation dataset for each measure, the grain and the filter position. The [CLI reference](https://dosi.datus.ai/cli/) documents the flags. A typical invocation is:

```bash
dosi explain --model models/orders/model.yaml \
  --metrics net_revenue --group-by customers.region \
  --dialect starrocks
```

`--dialect` plans the query for that dialect. `--connection` uses the dialect of a named connection without requiring a live query. The output names each join and its type, so a declaration such as a left join can be compared with the plan. A successful plan is plain text. On a failure, the message describes the conflict and usually suggests the alternative.

Read the plan in the order the decisions were made. Confirm first that the relationship path matches the business question. Then confirm the evaluation dataset of each measure and the group-by grain. Check the filter position, especially for a rank or share. Only then look at the SQL itself. The plan is shorter than the query and states what the query is supposed to mean.

A plan is not proof that the data is what the model says. A relationship declared many-to-one can still be many-to-many in the warehouse; the planner will then produce a correct query for the declared, wrong model. `dosi validate` checks the model's structure and expressions, while `dosi fact probe` can check key, null and relationship claims against the warehouse. `dosi workload check` compares existing SQL with the model. These answer different questions: what the definition means, what the data contains, and whether an existing query produces the same rows. A wider checklist is in [semantic layer requirements](/blog/semantic-layer-requirements/).

## 9. When a warehouse-native semantic layer is the better fit

The planner is a reason to use Dosi, not a reason to discard every other approach. A warehouse-native semantic layer such as Snowflake semantic views or Databricks metric views can be the better choice when tight integration with one platform matters more than a model that travels between engines. A single-dialect tool can also be enough for a small, stable environment. Dosi is most useful when the same metric must be available through several consumers, and when its joins, grain and filter rules need to be visible.

The planner's job is narrower than "make every query correct". It turns a definition into a concrete execution plan and states the assumptions behind that plan. Testing the source data, reviewing the business model and comparing outputs remain separate tasks. Keeping those responsibilities visible is what makes a semantic layer more than another place to write SQL.

## Conclusion

Dosi's planner makes the decisions between a metric definition and a result set explicit: which relationship path, which evaluation dataset, which grain, which filter position, which window calculation, and which warehouse behavior. It plans from the model rather than rewriting an existing SQL string. That helps when the same definition must work against more than one engine, and it gives a reviewer a compact plan to inspect before trusting the number. When a calculation cannot be honored, the best outcome is a clear explanation and a correction in the model or the question—not a plausible number with no visible reason.

## Frequently asked questions

### What is a semantic layer query planner?

A semantic layer query planner turns a metric request into an executable query plan. It chooses where each aggregate is evaluated, which declared relationships connect the datasets, what grain the result groups at, where filters apply and which native SQL the target warehouse receives. The semantic model states the definition; the planner decides how that definition is executed. In Apache Ossie the core specification leaves these execution details to engines, so a planner's rules are what keep one model's results consistent across consumers and warehouses.

### Does Dosi translate one SQL dialect into another?

No. Dosi builds a logical plan for the request and writes SQL for the target warehouse. A translator starts with an already rendered SQL string and rewrites its spelling; Dosi decides the joins and grain first. For some connectors the behavior described in the planner follows vendor documentation rather than live tests, and the connector page records those cases.

### How does Dosi prevent join fan-out?

It chooses each aggregate's evaluation dataset before generating SQL. A measure belongs to the dataset its columns live in, and duplicate-sensitive aggregates such as `SUM`, `AVG` and `COUNT` stay there when the required join would otherwise repeat their rows. When measures need different datasets, the plan evaluates them separately and merges the branches on the group-by keys. When no safe evaluation exists, it reports a duplicate-row risk instead of returning a query that would double-count.

### Which warehouses does the Dosi planner support?

Dosi covers DuckDB, PostgreSQL, MySQL, StarRocks, ClickHouse, Trino, BigQuery, Databricks, SQL Server, Oracle, Hive and several other systems. Its connector pages list the behavior that is tested for each configurable dialect. Snowflake, Inceptor and MongoDB are supported according to their vendors' documentation and have not been tested live, so check their connector pages before relying on a subtle behavior. Coverage changes between releases; the release notes and connector page for your installed version are the authority.

### What happens when a warehouse cannot compute a calculation as defined?

The planner normally stops before running the query and explains that the warehouse cannot produce the requested result in the form the model requires. A missing function, a type rule or an unsupported filter shape can be the cause. The connector page lists what is written and refused there. The same model may compile for another warehouse, so this is a capability statement rather than a claim that the metric itself is invalid.


### What should I check before trusting the generated SQL?

Read the plan's relationship path, evaluation dataset, grain and filter position. Confirm the model's business definitions with their owners. Use `dosi validate` for the model and expressions, and check the warehouse facts on the tables that matter. Compare a result with a query or report you already trust. The planner makes the definition executable; it does not certify that the definition is right for the question.

## Related articles

- [What Is a Semantic Layer?](/blog/what-is-semantic-layer/) — the definition, architecture and a worked net revenue example.
- [Why OSI Needs an Execution Engine](/blog/why-osi-needs-execution-engine/) — the difference between an interchange format and a runtime.
- [Dosi vs MetricFlow](/blog/dosi-vs-metricflow/) — an earlier comparison of the two execution approaches.
- [Getting the Level of Detail Right](/blog/dosi-datus-agent-level-of-detail/) — calculation grain versus query grain.
- [Semantic Layer Requirements](/blog/semantic-layer-requirements/) — a checklist for validating a semantic layer against data.
