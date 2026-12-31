---
title: "Apache Ossie 0.3: expression.sql for Portable Metrics"
description: "Apache Ossie 0.3 moves metrics to portable expression.sql, dataset-scoped metrics and nonportable_dialects. See how to model one metric for every warehouse."
showHeroDescription: false
author: "Evan Paul"
date: 2026-12-28
lastmod: 2026-12-31
heroImage: "/images/ossie-expression-sql/cover-generated.webp"
heroImageAlt: "Editorial illustration: a purple expression document branches to four dialect tiles, with an expression.sql label."
head:
  - - meta
    - name: keywords
      content: "expression.sql, Apache Ossie 0.3, portable metrics, nonportable_dialects, dataset-scoped metrics, Apache Ossie, semantic layer, Dosi"
  - - meta
    - property: og:title
      content: "Apache Ossie 0.3: expression.sql for Portable Metrics"
  - - meta
    - property: og:description
      content: "Apache Ossie 0.3 moves metrics to portable expression.sql, dataset-scoped metrics and nonportable_dialects. See how to model one metric for every warehouse."
  - - meta
    - property: og:type
      content: article
  - - meta
    - property: og:url
      content: https://datus.ai/blog/ossie-expression-sql/
  - - meta
    - property: og:image
      content: https://datus.ai/logo_dark.svg
  - - meta
    - name: twitter:card
      content: summary_large_image
  - - link
    - rel: canonical
      href: https://datus.ai/blog/ossie-expression-sql/
---

# Apache Ossie 0.3: expression.sql for Portable Metrics

A metric that runs on DuckDB and BigQuery should not need two definitions that happen to agree. Apache Ossie 0.3 puts the portable calculation in one place — the `sql` field of an expression object — and labels per-warehouse text for what it is: a nonportable variant. DOSI 0.2.5 reads that format and evaluates the portable expression for the target warehouse. The change matters less for its YAML shape than for what the engine can now see: a formula, not just a string for one dialect.

The practical question is not whether every expression can be portable. Some cannot. It is whether you can tell which ones are, and whether the formulas that must compose with other metrics sit on the portable side of the line. This guide covers the expression object, a complete `orders.revenue` model, dataset-scoped metrics, the limits of the parser, and how to move a model to the format.

## TL;DR

- **Apache Ossie 0.3 makes portable SQL the primary path and moves SQLite-style exceptions into a named dialect list.** DOSI 0.2.5 reads `0.3.0.dev0` models. `expression.sql` is the `sql` field inside an `expression` object, not a file.
- `expression.sql` holds Apache Ossie SQL, also called `OSSIE_SQL_2026`, which Dosi translates for each warehouse. `nonportable_dialects` — the renamed `dialects` list — holds SQL sent as written to one warehouse.
- Dataset-scoped metrics let an aggregate live under the dataset it reads. A model-level metric can consume one as `AGG(orders.revenue)`; a model-level metric is read as `AGG(revenue)`.
- `AGG(...) FILTER (WHERE ...)` is supported. Metric expressions can also compare, filter and rank metric values, including window functions such as `RANK() OVER (ORDER BY AGG(revenue) DESC)`.
- In Datus mode, `expression.sql` can contain Dosi-specific metric expressions. A formula that Dosi runs across warehouses may not be readable by another Apache Ossie implementation.
- The expression language still has boundaries. Use `dosi validate --no-migrate` before the format upgrade, and use the two migration commands for dialect entries and older DATUS declarations.

Read [the expression documentation](https://dosi.datus.ai/semantics/#1-expressions) alongside this guide. The central idea is simple: `expression.sql` should hold the calculation. A dialect entry is for the part that truly belongs to one warehouse.

## 1. What Apache Ossie 0.3 changes

Before Apache Ossie 0.3, an expression could carry a list called `dialects`: a Snowflake string, a BigQuery string, a PostgreSQL string and so on. Each entry was raw SQL for one warehouse. The `sql` key could sit beside that list, but the list was where warehouse-specific knowledge lived. Version 0.3.0.dev0 makes the split explicit: the list is renamed `nonportable_dialects`, while `sql` is the portable Apache Ossie SQL that Dosi translates for the warehouse.

The distinction matters because the engine can parse a portable expression. It can see the aggregate, the arithmetic between aggregates, and the metrics that the formula reads. That makes a formula reusable: another metric can read it, a filter can narrow it, and an attribution call can take it apart. A raw dialect string is simply sent to the warehouse as written.

Portability has two layers, and they are easy to mix up in a migration. Tooling can move the same YAML text between formats; that is interchange. Evaluating the expression in `expression.sql` requires an engine that implements the portable language and can compile it for the target warehouse. A file can therefore pass a schema check without every Apache Ossie consumer being able to evaluate the formula inside it. Ask what the consumer will do with the expression, not only whether it can open the file.

## 2. What expression.sql is — and is not

`expression.sql` is a path through a model object, not a file that sits beside `model.yaml`. An expression is a mapping; `sql` is one of its keys. A field or metric writes its calculation as `expression: { sql: ... }`, or in block form:

```yaml
- name: revenue
  expression:
    sql: SUM(amount)
```

The other form is a list of dialect entries. Each entry pairs a `dialect` with an `expression` string:

```yaml
expression:
  nonportable_dialects:
    - dialect: SNOWFLAKE
      expression: SUM(amount)
```

An expression may have `sql`, a non-empty `nonportable_dialects` list, or both. Normally the portable string is read first: then an `OSSIE_SQL_2026` entry, then the target warehouse's entry, then `ANSI_SQL`. A dialect entry is never translated. A query that reads an expression where it has no SQL for that warehouse gets a `no_sql_dialect` error. A model with a dialect-only field still loads; the failure occurs when a query reads that expression elsewhere. That late failure is useful for a deliberate warehouse-only exception, but a bad surprise for a formula meant to be shared.

One exception is important in Datus mode: an exported model can carry a metric's `DOSI` entry, and that entry is read before the portable `sql` field when both are present. Do not treat the read order as a way to hide a dialect fallback: the portable form will not rescue a query whose dialect list has no entry for the target.

| Name in the expression object | What it is | How Dosi reads it |
| --- | --- | --- |
| `sql` | portable Apache Ossie SQL (`OSSIE_SQL_2026`) | parsed and translated; first in the normal read order |
| `nonportable_dialects` | list of `{dialect, expression}` entries | raw SQL for that dialect; sent as written |
| `dialects` | the former name of the same list | read and renamed on load; do not write it beside `nonportable_dialects` |
| an `ANSI_SQL` entry | a fallback entry in the dialect list | sent as written; read after the target dialect |
| a Datus-mode `DOSI` entry | a metric expression kept by export | read before portable `sql` in Datus mode |

## 3. A concrete orders.revenue model

Here is a small but complete `0.3.0.dev0` model. It uses a dataset-scoped `revenue` metric on `orders`, a second dataset metric for the number of completed orders, and a model-level average that reads both. The sources name tables in a schema called `main`; replace them with your own catalog and schema.

```yaml
version: "0.3.0.dev0"
name: orders_model
description: Orders, customers, and revenue.

datasets:
  - name: orders
    source: main.orders
    primary_key: [order_id]
    fields:
      - name: order_id
        expression: { sql: order_id }
      - name: customer_id
        expression: { sql: customer_id }
      - name: order_date
        expression: { sql: order_date }
        dimension: { is_time: true }
    metrics:
      - name: revenue
        description: Amount billed on completed orders.
        expression:
          sql: SUM(source.amount) FILTER (WHERE source.status = 'completed')
      - name: order_count
        description: Number of completed orders.
        expression:
          sql: COUNT(*) FILTER (WHERE source.status = 'completed')
  - name: customers
    source: main.customers
    primary_key: [customer_id]
    fields:
      - name: customer_id
        expression: { sql: customer_id }
      - name: region
        expression: { sql: region }

relationships:
  - name: orders_to_customers
    from: orders
    to: customers
    from_columns: [customer_id]
    to_columns: [customer_id]

metrics:
  - name: average_order_value
    description: Revenue per completed order.
    expression:
      sql: AGG(orders.revenue) / NULLIF(AGG(orders.order_count), 0)
```

The example uses `source.amount` and `source.status` inside the dataset metrics because the calculation needs those columns but the model does not expose them for grouping, filtering or detail queries. If another query needs `amount` on its own, add it as a field; otherwise leave it private. `source` is the qualifier for a physical column, and a field named `source` would shadow it. The [semantic model guide](/blog/what-is-semantic-model/) covers datasets, fields and relationships if that vocabulary is new.

The average is not a second copy of the revenue formula. It is arithmetic over two aggregate values whose sources are named, so changing `orders.revenue` changes `average_order_value` as well. Both numerator and denominator count only completed orders. If another dataset also declares a `revenue` metric, its reference is `refunds.revenue`, not an ambiguous `revenue`. A model-level metric without a dataset name is written `AGG(revenue)`: qualification is required for metrics declared on a particular dataset. When one query asks for both `orders.revenue` and `refunds.revenue`, their output columns need distinct names; alias one, for example `AGG(refunds.revenue) AS refunded`.

## 4. Where a calculation belongs

Apache Ossie 0.3 lets a dataset declare metrics as well as fields. That makes the aggregate's source explicit: `SUM(source.amount)` under `orders` cannot accidentally mean another dataset's amount, and `COUNT(*)` has a clear table whose rows it counts. It also gives names a scope: `orders.revenue` and `refunds.revenue` can coexist, and each definition sits next to the fields it reads.

The general split is simple. A base aggregate over a dataset's own fields belongs in that dataset. A calculation over metrics — a ratio, a difference, a comparison with another period — belongs at model level, where it reads them with `AGG(...)`. A derived dataset's metric outputs are referenced from outside it with `AGG(dataset.metric)`. This is different from writing `SUM(orders.amount)` in a model-level metric: `AGG` refers to a defined metric, with its description and its conditions, rather than restating a column calculation in a second place.

Dataset scoping is optional. A one-dataset model can keep every metric at the model level, and a model-level metric that writes `SUM(orders.amount)` remains a normal aggregate. Use the scoped form when an aggregate belongs to one dataset or when several datasets carry same-named measures. The [Apache Ossie overview](https://dosi.datus.ai/what-is-osi/) shows the dataset-scoped form beside a model-level calculation.

## 5. Metric expressions: ratios, filters and windows

A metric's `expression.sql` can read other metrics. `AGG(revenue)` reads a model metric; `AGG(orders.revenue)` reads a metric declared by the `orders` dataset. Arithmetic over these values is ordinary expression syntax. This is how a ratio, a filtered total or a prior-period comparison can be written once and reused by another metric.

The same section of the language lets a metric ask for a filtered value. `AGG(revenue) FILTER (WHERE orders.channel = 'app')` applies the condition to the rows that the metric reads. A `FILTER` can also name `metric_time` for the metric's own date. Unlike a `CASE` that returns zero, a filtered aggregate returns NULL when a group has no matching row; wrap it in `COALESCE` only when zero is the intended answer. This is a difference between two legitimate calculations, not a spelling choice.

Metric expressions can also compare values with the other rows in the result. `RANK() OVER (ORDER BY AGG(revenue) DESC)` ranks groups by a metric; `AVG(ROLLING(AGG(revenue), 3))` averages a rolling three-bucket window. These read metric values, not raw table rows. The planner evaluates the aggregate first and then the window, so a rank remains correct when the query changes its time grain. Time functions and window functions can be nested to a documented depth; arbitrary nesting, such as `SUM(AGG(revenue))`, is refused.

For a change that should be reusable, put the expression at model level. For a single calculation that is not a model definition, define it in the query instead. The query language accepts an expression with a name:

```bash
dosi query --model model.yaml --group-by metric_time:month \
  --metrics "revenue, AGG(revenue) / AGG(order_count) AS aov"
```

The request can also represent the expression as `{"expr": "...", "as": "aov"}`. A query can use `aov` in `having` or an order key, but the result marks that column as not governed by the model: it was not approved as a definition. If the calculation proves useful, put the same expression in the model's `expression.sql`. That also matters for agents: the CLI, Python Engine and REST API still accept parameter bindings, while the agent-facing query and attribution tools no longer accept `params`. For new calculations, the current guidance favours a query-time expression.

A filtered sum is one common special case: `SUM(amount) / NULLIF(COUNT(*), 0)` is still arithmetic over aggregate values, so it can be compiled, translated and decomposed. In a dialect entry it remains text for one warehouse and cannot be used by every feature that reads a metric's definition. In DOSI 0.2.5, a dialect entry that combines aggregates from one dataset at one grain can be queried directly. Reuse by a derived metric or attribution still requires the portable expression.

## 6. Where Apache Ossie SQL stops

Portable is a narrower claim than "SQL". `expression.sql` is parsed as one scalar expression in Apache Ossie SQL, not as a SELECT statement. Multiple projections, a trailing alias or a statement terminator are parse errors. The parser then enforces a vocabulary smaller than any warehouse's dialect.

Some violations are parse errors, and the message supplies the portable spelling. Others are aggregate or feature rules. A field written that way fails the whole model; a metric fails only itself, so the other metrics remain queryable. These are common forms that arrive when warehouse SQL is pasted into a model:

| Form copied from warehouse SQL | What happens in `expression.sql` | Write instead |
| --- | --- | --- |
| `amount::INTEGER` | the `::` cast is rejected | `CAST(amount AS INTEGER)` |
| `order_date + INTERVAL '7 days'` | `INTERVAL` is rejected | `DATEADD(day, 7, order_date)` |
| `status IN ()` | an empty `IN` list is unparseable | list at least one value, or drop the condition |
| `METRIC('revenue')` | `METRIC` is reserved and unparseable | `AGG(orders.revenue)` |
| `flag IS TRUE` | not portable Ossie SQL | `flag = TRUE` |
| `(SELECT ...)` inside a metric | subqueries are rejected | precompute a dataset or a metric that reads it |

A metric expression must contain an aggregate. A bare column outside an aggregate is not a metric expression. `SUM(AGG(revenue))` is refused because `AGG(revenue)` is already a value; use a window function when the task is to compare it with other rows. A clause inside an aggregate's parentheses — `ORDER BY`, `IGNORE NULLS`, `LIMIT` — is not part of the portable expression syntax, and `ARRAY_AGG` and `ANY_VALUE` are not supported aggregates.

Names are part of the syntax too. A name with characters other than ASCII letters, digits and `_` goes in double quotes, as in `"新品收入" > 0`. This is one place where an upgrade can touch text that worked before: names left bare in older DATUS extension expressions are quoted during the 0.3 rewrite.

## 7. The modeling skill for agents and people

The [DOSI 0.2.5 release](https://dosi.datus.ai/release-notes/#025) bundles the `dosi-modeling` skill. With the default installer, its guide is in `~/.local/share/dosi/skills/dosi-modeling/SKILL.md`. Give your agent the guide and the rule you want to preserve. Here, a cancelled order must contribute neither revenue nor an order to the average.

Save the complete model from section 3 as `model.yaml`. Check the engine and document versions separately with `dosi info`, then inspect the SQL.

```bash
dosi info
dosi validate --model model.yaml --no-migrate --dialect duckdb
dosi query --model model.yaml --metrics average_order_value --dialect duckdb
```

Look for `dosi 0.2.5` and `osi spec 0.3.0.dev0`. The last command compiles SQL without running it. The filter `orders.status = 'completed'` should cover both the sum and the count. Try a sanity check with two completed orders worth 100 and 60 and a cancelled order worth 1,000. The average should be **80**. A model can pass validation while counting the cancelled order in the denominator.

## 8. Moving a model to the 0.3 expression format

Dosi's format upgrade is automatic but deliberately distinct from translating expressions. Opening a 0.2.0.dev0 model, ontology or mapping file upgrades it in place to version 0.3.0.dev0. `custom_extensions` becomes `nonportable_extensions`, and the dialect list becomes `nonportable_dialects`. It leaves the SQL in place: a dialect entry is not turned into a portable expression automatically. Text supplied to Python or REST is upgraded in memory rather than on disk.

Because the rewrite is in place, git is the safety net. Commit the model and its related files before you start. To inspect without writing, run:

```bash
dosi validate --no-migrate --model model.yaml
```

That flag validates the historical document in memory and leaves the file, backups and locks untouched. It cannot be combined with `--apply`. Make `--no-migrate` the command you run before the first write. Once the check passes, let a normal load upgrade the file, read the diff and commit it separately. Compare a handful of important before-and-after results on an ended time range.

Two separate tools do the expression migration. `dosi migrate-dialect-expressions` rewrites eligible field and metric dialect entries into `expression.sql` and reports those that must remain dialect-specific. `dosi migrate-metric-expressions` turns older DATUS declarations such as `derive`, `window`, `lod` and `fill_nulls_with` into metric expressions. Neither is part of the automatic format upgrade. Both preview by default; add `--write` to replace the file after reviewing the report.

## 9. When portable expressions are worth it

None of this makes dialect-only SQL illegitimate. If every query from a model goes to one PostgreSQL warehouse and the team is comfortable owning PostgreSQL expressions, `nonportable_dialects` is a supported form. A model whose expression has only a dialect entry still loads, and a query on that warehouse reads it. Apache Ossie 0.3 also leaves the portable language smaller than the warehouse's; some functions are refused, and an expression that relies on a vendor function may need to stay native. A model that mixes portable and nonportable expressions is normal, not a halfway house.

The pay-off is concrete when at least one condition holds: more than one warehouse runs the same metric, including a DuckDB development path and a cloud production path; the team plans a migration; a model-generating agent needs a model language with a built-in guide; or a metric must feed another metric, an attribution breakdown, a filter or a level of detail. In those cases, a formula the engine can see is worth more than a warehouse string that only one engine accepts. For a comparison of the execution layer with a dbt-centric runtime, see the [Dosi vs MetricFlow comparison](/blog/dosi-vs-metricflow/). The [first native Apache Ossie engine](/blog/first-native-apache-ossie-engine/) article explains why an interchange standard needs a runtime at all. Neither is a reason to rewrite a model that is working on one warehouse.

## Conclusion

Apache Ossie 0.3 gives portable metrics a place to stand. The `sql` inside an expression object is the formula the engine can parse, translate and decompose; `nonportable_dialects` is the labelled exception. DOSI 0.2.5 reads `0.3.0.dev0`, supports dataset-scoped metrics through `AGG(dataset.metric)`, and documents the modeling skill that explains the expression language to people and agents. The discipline is to decide, expression by expression, which side of that line a formula belongs on. For a single-warehouse model, native SQL can be the right answer. For a metric that has to cross warehouses or feed an agent, write the portable formula once and let validation show where the portability ends.

## Frequently asked questions

### Is expression.sql a separate file?

No. `expression.sql` is shorthand for the `sql` key inside an `expression` object in the model YAML or JSON. A metric or field writes `expression: { sql: "..." }`, or the equivalent block. There is no file by that name and no second artifact to deploy. The dot notation appears in the docs because it identifies one value in a nested object, not because the SQL lives outside the model.

### Can another Apache Ossie implementation read every expression I write in Dosi?

No. Dosi supports metric expressions such as `AGG(revenue)`, `FILTER`, `TIME_SHIFT` and `ROLLING` in Datus mode. Their meaning is documented by Dosi, and an implementation that reads only the portable core can leave such a metric out. In Datus mode, a metric's `DOSI` entry can also take precedence over its portable `sql` when a model is exported. Treat the portable subset, not the presence of a `sql` key alone, as the interoperability guarantee.

### Does expression.sql support FILTER (WHERE ...) on aggregates?

Yes. `SUM(amount) FILTER (WHERE status = 'completed')` is a filtered aggregate in the expression language. When a group has no matching row, the result is NULL; use `COALESCE` if zero is the number you intend. In a query, a condition can also use `metric_time` for the metric's own date.

### Can a metric expression use window functions?

Yes. For example, `RANK() OVER (ORDER BY AGG(revenue) DESC)` ranks groups, and `AVG(ROLLING(AGG(revenue), 3))` averages a rolling window of metric values. These read values after aggregation, not raw rows. Time functions and windows can be nested within documented limits; an expression such as `SUM(AGG(revenue))` is not allowed because the value is already aggregated.

### How do I move dialect entries and older declarations into expressions?

Use the two migration commands: `dosi migrate-dialect-expressions` for eligible dialect entries, and `dosi migrate-metric-expressions` for older DATUS declarations. Both preview by default and require `--write` to change the file. The automatic format upgrade only updates structure and renames; it does not turn your SQL into portable expressions.

### Do I have to make every expression portable?

No. A dialect-only expression is still valid, and a single-warehouse model can rely on it. Portability pays when the same metric must run on several warehouses, feed a derived metric or attribution, or be written by an agent from a model guide. Apache Ossie 0.3 lets one model mix portable `sql` and `nonportable_dialects`, so move the formulas that benefit and leave the genuinely warehouse-specific ones labelled. Remember that `sql` normally wins when both are present, so a dialect entry is not a fallback.

## Related articles

- [What Is a Semantic Model? Definition, Components & Example](/blog/what-is-semantic-model/) — the datasets, fields and relationships an expression sits inside.
- [First Native Apache Ossie Engine](/blog/first-native-apache-ossie-engine/) — what an execution engine adds to the Ossie interchange format.
- [Apache Ossie Converters: YAML to dbt, Cube and More](/blog/apache-ossie-converters/) — moving a model between formats, not translating a metric's SQL.
- [Dosi vs MetricFlow: OSI-Native vs dbt-Centric Runtime](/blog/dosi-vs-metricflow/) — the execution-layer comparison behind the portability choice.
- [Semantic vs Syntactic Interoperability: Difference & Why It Matters](/blog/semantic-vs-syntactic-interoperability/) — why shared syntax is only the first layer of shared meaning.
