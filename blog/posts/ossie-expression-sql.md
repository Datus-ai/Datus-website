---
title: "Apache Ossie 0.3: expression.sql for Portable Metrics"
description: "Apache Ossie 0.3 moves metrics to portable expression.sql, dataset-scoped metrics and nonportable_dialects. See how to model one metric for every warehouse."
showHeroDescription: false
author: "Evan Paul"
date: 2026-12-28
lastmod: 2026-12-28
heroImage: "/images/ossie-expression-sql/cover-generated.webp"
heroImageAlt: "Editorial illustration: a purple expression document branches to four dialect tiles, with an expression.sql label."
head:
  - - meta
    - name: keywords
      content: "expression.sql, Apache Ossie 0.3, portable metrics, nonportable_dialects, dataset-scoped metrics, Apache Ossie, semantic layer, Dosi"
  - - link
    - rel: canonical
      href: https://datus.ai/blog/ossie-expression-sql/
---

# Apache Ossie 0.3: expression.sql for Portable Metrics

## TL;DR

- **Apache Ossie 0.3 makes portable SQL the primary path and moves the rest into a named exception list.** Dosi 0.2.3 reads `0.3.0.dev0` models. `expression.sql` is the `sql` field inside an `expression` object, not a file.
- `expression.sql` holds Apache Ossie SQL, the language the spec calls `OSSIE_SQL_2026`, which Dosi translates for each warehouse. `nonportable_dialects` — the renamed `dialects` list — holds SQL sent as written to one warehouse.
- Dataset-scoped metrics let an aggregate live under the dataset it reads. A model-level metric consumes one as `AGG(orders.revenue)`.
- A ratio written only as a dialect entry stays warehouse text. If a derived metric or an attribution call must use it, write its arithmetic in `expression.sql`.
- The parser has boundaries: no `::` cast, `INTERVAL`, empty `IN ()`, clauses inside aggregate parentheses, `METRIC`, subqueries, or aggregate `FILTER (WHERE ...)`. Use `CAST`, `DATEADD`, `AGG(dataset.metric)` and a `CASE` conditional aggregate.
- `dosi info --authoring-contract` prints the rules for model-generating agents. Upgrading from `0.2.0.dev0` rewrites files in place, so commit first and check with `dosi validate --no-migrate`. For a single warehouse, dialect-only SQL remains a valid choice.

A metric that runs on DuckDB and BigQuery should not need two definitions that happen to agree. Apache Ossie 0.3.0.dev0 puts the portable calculation in one place — the `sql` field of an expression object — and labels per-warehouse text for what it is: a nonportable variant. Dosi 0.2.3, Datus's implementation of the specification, reads that format and translates the portable SQL for the target warehouse. The change matters less for its YAML shape than for what the engine can now see: a formula, not just a string for one dialect.

The practical question is not whether every expression can be portable. Some cannot. It is whether you can tell which ones are, and whether the formulas that must compose with other metrics sit on the portable side of the line. This guide walks through the expression object, a complete `orders.revenue` example, dataset-scoped metrics, the limits of the parser, the authoring contract for agents, and the upgrade path from a `0.2.0.dev0` model.

## 1. What Apache Ossie 0.3 changes

Before Apache Ossie 0.3, an expression could carry a list called `dialects`: a Snowflake string, a BigQuery string, a PostgreSQL string and so on. Each entry was raw SQL for one warehouse. The `sql` key could sit beside that list, but the list was where warehouse-specific knowledge lived, and Dosi's reader picked the entry for the target warehouse. Version 0.3.0.dev0 makes the split explicit: the list is renamed `nonportable_dialects`, and Dosi 0.2.3's new planner treats `sql` and the Datus extension expressions as portable Apache Ossie SQL, translating them for the warehouse. A model built around per-dialect strings therefore has a different center of gravity from one built around a single formula and a few labelled exceptions.

The expression object has a portable `sql` string written in Apache Ossie SQL, and an optional `nonportable_dialects` list. The spec's name for the portable expression language is `OSSIE_SQL_2026`. Dosi reads either the new list name or the old `dialects` name, renames the old one when it loads a model file, and rejects an expression that uses both. The <a href="https://dosi.datus.ai/release-notes/">Dosi 0.2.3 release notes</a> state the shift plainly: write portable expressions in `expression.sql`, and write dialect entries under `nonportable_dialects`.

Read order is what makes the distinction real. For an expression, Dosi 0.2.3 reads `expression.sql` first, then an `OSSIE_SQL_2026` entry, then an entry for the warehouse the query targets, then the `ANSI_SQL` entry. A dialect entry is never translated, and an entry for another warehouse is never read for this one: the query fails with `no_sql_dialect`. A model with a dialect-only field still loads; the error occurs when a query actually reads the expression somewhere it has no SQL. That is a useful late failure for a deliberate escape hatch, and a bad surprise if the expression was meant to be shared.

| Name in the expression object | What it is | How Dosi 0.2.3 reads it |
| --- | --- | --- |
| `sql` | portable Apache Ossie SQL (`OSSIE_SQL_2026`) | parsed and translated; first in the read order |
| `nonportable_dialects` | list of `{dialect, expression}` entries | raw SQL for that dialect; sent as written |
| `dialects` | the former name of the same list | read and renamed on load; do not write it beside `nonportable_dialects` |
| an `ANSI_SQL` entry | a fallback entry in the dialect list | sent as written; read after the target dialect |

Two nearby posts cover adjacent ground. [Apache Ossie converters](/blog/apache-ossie-converters/) move a whole model between formats; [semantic vs syntactic interoperability](/blog/semantic-vs-syntactic-interoperability/) explains why a shared schema is only the first layer. Neither addresses the SQL inside an expression. A converter can carry a dialect entry into an Ossie file; it cannot turn that entry into a portable formula.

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

An expression may have `sql`, a non-empty `nonportable_dialects` list, or both. When it has both, the read order above means the portable string wins. The dialect list is not a fallback for a portable function a warehouse cannot run; it is read only when the portable form is absent. Plan accordingly. If a target warehouse needs something Dosi cannot compile from Ossie SQL, make that expression nonportable-only. Adding a dialect entry beside a portable `sql` will not change which text Dosi reads. An expression with only `nonportable_dialects` is still valid: the model loads, and a query on a warehouse with no matching entry fails with `no_sql_dialect`.

The naming has a matching rule. `nonportable_dialects` is the name the upstream validator expects. `dialects` is accepted for compatibility and renamed when a loaded file is rewritten; never write both keys in one expression, because it fails to load. For a field, the portable `sql` reads only its own dataset's columns — unqualified, or qualified by the field's dataset, its source table's name, or `source`. Reading another dataset's column is the job of a metric, and the field fails validation with `unsupported_ossie_feature` rather than getting an implicit join.

## 3. A concrete orders.revenue model

Here is a small but complete `0.3.0.dev0` model. It uses a dataset-scoped `revenue` metric on `orders`, a second dataset metric for order count, and a model-level average that reads both. The sources name tables in a schema called `main`; replace them with your own catalog and schema.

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
      - name: amount
        expression: { sql: amount }
      - name: status
        expression: { sql: status }
    metrics:
      - name: revenue
        description: Amount on completed orders.
        expression:
          sql: SUM(CASE WHEN status = 'completed' THEN amount ELSE 0 END)
      - name: order_count
        description: Number of orders.
        expression:
          sql: COUNT(*)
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
    description: Revenue per order.
    expression:
      sql: AGG(orders.revenue) / NULLIF(AGG(orders.order_count), 0)
```

The metric that matters here is `orders.revenue`. It is declared inside `orders`, so `status` and `amount` are that dataset's fields; its own definition does not write `orders.amount`. If a calculation needs the physical column behind a field, the docs reserve `source.column` for that. Querying `orders.revenue` returns a column named `revenue`, and a model-level metric consumes the definition as `AGG(orders.revenue)`.

The average is not a second copy of the revenue formula. It is a formula over two aggregate values whose sources are named, so changing `orders.revenue` changes `average_order_value` as well. If another dataset also declares a `revenue` metric, its reference is `refunds.revenue`, not an ambiguous `revenue`. When one query asks for both `orders.revenue` and `refunds.revenue`, their output columns need distinct names; alias one, for example `AGG(refunds.revenue) AS refunded`.

Two naming rules matter here. Within a dataset, an exposed field and a metric must have distinct names, so a field called `revenue` and a metric called `revenue` would collide. And `source` is the qualifier for a physical column; declaring a field named `source` shadows it. The [semantic model guide](/blog/what-is-semantic-model/) covers datasets, fields and relationships in more depth if that vocabulary is new.

## 4. Why dataset-scoped metrics are more than naming

Putting a metric on a dataset does two things. First, it makes the aggregate's source explicit: `SUM(amount)` under `orders` cannot accidentally mean another dataset's amount, and `COUNT(*)` has a clear table whose rows it counts. A model-level expression over several datasets has to keep each aggregate's source straight, including `COUNT(*)`. Second, it gives names a scope: `orders.revenue` and `refunds.revenue` can coexist, and each definition sits next to the fields it reads.

The 0.3 path for a model-level calculation is `AGG(dataset.metric)`. The argument is a dataset metric reference, not a bare metric name. `AGG(orders.revenue)` evaluates that dataset metric at its own grain. In an expression over several datasets, each aggregate keeps its own source. This is different from writing `SUM(orders.amount)` in a model-level metric: `AGG` references a defined metric, with its description and its conditions, rather than restating a column calculation in a second place. An invalid argument gets the structured code `invalid_metric_reference` and a hint to write `AGG(dataset.metric)`.

Dataset scoping is optional. A one-dataset model can keep every metric at the model level, and a model-level metric that writes `SUM(orders.amount)` remains a normal aggregate. Use the scoped form when an aggregate belongs to one dataset or when several datasets carry same-named measures. The [Apache Ossie overview](https://dosi.datus.ai/what-is-osi/) shows the dataset-scoped form beside a model-level `average_order_value`. A dataset metric is still an aggregate expression, not a second extension system: the docs say that querying one that declares a Datus level of detail, a window or `params` yields an error in both engine modes, and a calculation over other metrics, such as one using `TIME_SHIFT`, belongs in a model-level metric over `AGG(orders.revenue)`.

Put a calculation that reads other metrics at the model level, over `AGG(orders.revenue)`, and keep the dataset definition as the aggregate over its own fields. That split also makes a dependency visible: a change to `orders.revenue` is a change to every model-level metric that reads it.

## 5. Why a ratio should move to expression.sql

Consider the quotient `SUM(amount) / NULLIF(COUNT(*), 0)`. Written in `expression.sql`, it is arithmetic over two aggregate calls. Dosi can see both aggregates, classify the metric, and compile each part for the target warehouse. The same definition can be read by a derived metric, a filter or an attribution request. Written as an `ANSI_SQL` or dialect entry, the formula is text for one warehouse. The reader sends it as written and does not translate it.

In 0.2.3 the boundary is explicit. The release notes say that `ANSI_SQL` and dialect entries go to the warehouse as written, and that a metric's entry there must be a single aggregate call; their example says to write `SUM(a) / 100` in `expression.sql`. That is the practical reason a ratio can be unusable to derived metrics or attribution while it is merely a piece of warehouse SQL: those features need a formula and its measures, not an opaque string. The <a href="https://dosi.datus.ai/semantics/#1-expressions">semantics contract</a> says to use `expression.sql` when a metric must feed a filter, compose, window, level of detail or `AGG(dataset.metric)`, or when it is attributed.

The same reasoning applies to a `CASE`. A conditional aggregate such as `SUM(CASE WHEN status = 'completed' THEN amount ELSE 0 END)` is still an aggregate call, and the portable parser can classify it. Once the numerator is portable, the denominator belongs there too: one portable aggregate beside one vendor-specific string does not make a portable ratio. Keep the whole formula on one side of the line. A genuinely vendor-only function belongs in its own nonportable expression, where the limits are visible, rather than inside a ratio that other metrics expect to decompose.

## 6. Where Apache Ossie SQL stops

Portable is a narrower claim than "SQL". `expression.sql` is parsed as one scalar expression in Apache Ossie SQL, not as a SELECT statement. Multiple projections, a trailing alias or a statement terminator are parse errors. That restriction is also the engine's injection barrier: user text never reaches SQL by string concatenation. The parser then enforces a vocabulary smaller than any warehouse's dialect.

Some violations are parser errors with the code `unparseable_expression`, and the message supplies the portable spelling. Others are aggregate rules and fail with `unsupported_aggregate` or `unsupported_ossie_feature`. A field written that way fails the whole model; a metric fails only itself, so the other metrics remain queryable. The table lists forms that commonly arrive when warehouse SQL is pasted into a model.

| Form copied from warehouse SQL | What happens in `expression.sql` | Write instead |
| --- | --- | --- |
| `amount::INTEGER` | the `::` cast is rejected | `CAST(amount AS INTEGER)` |
| `order_date + INTERVAL '7 days'` | `INTERVAL` is rejected | `DATEADD(day, 7, order_date)` |
| `status IN ()` | an empty `IN` list is unparseable | list at least one value, or drop the condition |
| `SUM(amount) FILTER (WHERE status = 'completed')` | aggregate `FILTER` is not supported | `SUM(CASE WHEN status = 'completed' THEN amount ELSE 0 END)` |
| `COUNT(DISTINCT a, b)` | multi-column distinct is rejected | `COUNT(DISTINCT CONCAT(a, '|', b))` |
| `METRIC('revenue')` | `METRIC` is reserved and unparseable | `AGG(orders.revenue)` |
| `flag IS TRUE` | not portable Ossie SQL | `flag = TRUE` |
| `(SELECT ...)` inside a metric | subqueries are rejected | precompute a dataset or a metric that reads it |

Three more rejections are worth committing to memory. A metric expression must contain at least one aggregate; a bare column outside an aggregate fails with `bare_column_in_metric`. Window functions, subqueries, nested aggregates and a metric's name used as a column are rejected in a metric expression. And a clause inside an aggregate's parentheses — `ORDER BY`, `IGNORE NULLS`, `LIMIT` — is unparseable: the parentheses take the aggregate's arguments, not an embedded query. `ARRAY_AGG` and `ANY_VALUE` are not among the supported aggregates, and a call of a function Dosi does not know with `DISTINCT` or `FILTER` fails with `unsupported_aggregate`.

Unknown scalar functions travel differently. A function Dosi does not recognize is sent to the warehouse as written, so `INSTR` stays `INSTR` and PostgreSQL, which has no such function, reports an error. The functions Apache Ossie defines have one meaning across warehouses, and some differ from a warehouse's function of the same name: `LIKE` is case-sensitive, `TRIM` removes six ASCII whitespace characters, `SUBSTRING` follows SQL:2003, and `CAST(x AS INTEGER)` is 64-bit. A warehouse that cannot compute a portable function as written fails with `dialect_unsupported_feature`; `TRY_CAST` is one of the documented examples. The claim is that the engine defines the result, not that it copies every dialect's semantics.

Names are part of the syntax too. A name with characters other than ASCII letters, digits and `_` goes in double quotes, as in `"新品收入" > 0`. An aggregate such as `AVG("新品收入")` reads the quoted field. This is one of the places where an upgrade can touch text that worked before: names left bare in older Datus extension expressions are quoted during the 0.3 rewrite.

## 7. The authoring contract for agents and people

Agents are a common source of semantic models, and they are literal readers. Ask one to "write SQL for this metric" and it will reproduce the dialect it saw in the warehouse. Dosi 0.2.3 adds a way to give a generating agent the target language instead. `dosi info --authoring-contract` prints the contract: how to write each Datus extension and the Apache Ossie SQL expression language, with its rules, the functions it calls, and the warehouses that cannot run each function. `--format json` returns the same contract with a digest. Python's `render_datus_authoring_spec()` returns the same YAML.

The release notes describe the contract as asking for `expression.sql`. That is the right instruction for a model generator because the contract and the validator now share a target. Its `expression_language` section names the language `OSSIE_SQL_2026` and says it is read as Ossie SQL. Give an agent the contract before it starts, then run `dosi validate` on the model it returns. A clean parse is not the end of review: the model still needs business definitions, relationship cardinality and a comparison against results you already trust.

Validation can also be aimed at a warehouse. With `--dialect` or `--connection`, `dosi validate` checks expressions for that target and warns `no_sql_for_target` when a field or metric has no usable SQL there; `dosi explain` takes the same flags. That is the mechanical complement to the contract. The contract tells an author what syntax to write; validation says whether this model has something the named warehouse can run.

## 8. Upgrading a 0.2.0.dev0 model without surprises

The mechanical migration is wider than the expression object. Opening a 0.2.0.dev0 model, ontology or mapping file with Dosi 0.2.3 upgrades it in place to version 0.3.0.dev0. `custom_extensions` becomes `nonportable_extensions`, and the dialect list becomes `nonportable_dialects`. Datus extension expressions such as `derive.expr`, `derive.where` and `lod.expr` are written as Ossie SQL reads them, and names that need quotes get them. The rewrite is atomic and leaves no backup or lock file; it needs write access to the model directory. Text supplied to Python or REST is upgraded in memory rather than on disk.

Because the rewrite is in place, git is the safety net. Commit the model, any ontology or mapping files, and the surrounding project before you start. To inspect without writing, run:

```bash
dosi validate --no-migrate --model model.yaml
```

That flag validates a historical document in memory and leaves the file, backups and locks untouched. It cannot be combined with `--apply`, and only `validate` has it. Any other command, `dosi list metrics` included, loads the model normally and can upgrade it. Make `--no-migrate` the command you run before the first write.

Once that check passes, let a normal load upgrade the file with `dosi validate --model model.yaml`, read the diff and commit it separately. The upgrade does not move dialect entries into `expression.sql`; it renames the list and leaves the SQL. Deciding what becomes portable is a separate edit, made expression by expression.

Then compare numbers. Dosi 0.2.3 ships a new query planner, and its release notes list behavior changes that can alter results: for example, `SUBSTRING` follows SQL:2003, `LIKE` is case-sensitive, `TRIM` removes ASCII whitespace, and time-ordered windows use only buckets with data. Save five to ten representative before-results, including a ratio, a rank and a fixed value, on an ended time range. Run them again after the upgrade, and work out whether a difference comes from the format migration, from an expression you deliberately moved, or from the planner. Update every application that shares the files at the same time; an older process may not read the new layout.

## 9. When portable expressions are worth it

None of this makes dialect-only SQL illegitimate. If every query from a model goes to one PostgreSQL warehouse and the team is comfortable owning PostgreSQL expressions, `nonportable_dialects` is a supported form. A model whose expression has only a dialect entry still loads, and a query on that warehouse reads it. Apache Ossie 0.3 also leaves the portable language smaller than the warehouse's; some functions are refused, and an expression that relies on a vendor function may need to stay native. A model that mixes portable and nonportable expressions is normal, not a halfway house.

The pay-off is concrete when at least one condition holds: more than one warehouse runs the same metric, including a DuckDB development path and a cloud production path; the team plans a migration; a model-generating agent needs a language with a written contract; or a metric must feed another metric, an attribution breakdown, a filter or a level of detail. In those cases, a formula the engine can see is worth more than a warehouse string that only one engine accepts. For a comparison of the execution layer with a dbt-centric runtime, see the [Dosi vs MetricFlow comparison](/blog/dosi-vs-metricflow/). The [first native Apache Ossie engine](/blog/first-native-apache-ossie-engine/) article explains why an interchange standard needs a runtime at all. Neither is a reason to rewrite a model that is working on one warehouse.

## Conclusion

Apache Ossie 0.3 gives portable metrics a place to stand. The `sql` inside an expression object is the formula the engine can parse, translate and decompose; `nonportable_dialects` is the labelled exception. Dosi 0.2.3 reads `0.3.0.dev0`, supports dataset-scoped metrics through `AGG(dataset.metric)`, and exposes its expression language through `dosi info --authoring-contract`. The discipline is to decide, expression by expression, which side of that line a formula belongs on. For a single-warehouse model, native SQL can be the right answer. For a metric that has to cross warehouses or feed an agent, write the portable formula once and let validation show where the portability ends.

## Frequently asked questions

### Is expression.sql a separate file?

No. `expression.sql` is shorthand for the `sql` key inside an `expression` object in the model YAML or JSON. A metric or field writes `expression: { sql: "..." }`, or the equivalent block. There is no file by that name and no second artifact to deploy. The dot notation appears in the docs because it identifies one value in a nested object, not because the SQL lives outside the model.

### What replaces dialects in Apache Ossie 0.3?

`nonportable_dialects` is the current name for an expression's list of per-dialect SQL entries. Each entry pairs a `dialect` with an `expression`. Dosi 0.2.3 still reads the old `dialects` key and renames it when it loads a model file, but an expression that writes both names fails to load. The upstream validator expects the new name. Write portable SQL in `sql`; use `nonportable_dialects` for SQL that is valid only for one warehouse.

### Does expression.sql support FILTER (WHERE ...) on aggregates?

No, in the Dosi 0.2.3 reader. An aggregate `FILTER (WHERE condition)` is not part of the portable Ossie SQL it accepts. Write a conditional aggregate instead, such as `SUM(CASE WHEN status = 'completed' THEN amount ELSE 0 END)`. The docs describe this as the replacement for a filtered total. The same text has to be readable by every warehouse, which is why a portable filtered total is expressed inside the aggregate rather than as a clause attached to it.

### Why can't attribution use a metric written only as a dialect entry?

Attribution splits a metric's change over its formula and, by groups, over its dimensions. That requires the engine to see the aggregate measures and the arithmetic between them. A dialect entry or `ANSI_SQL` entry is opaque text: Dosi sends it as written to the matching warehouse and does not translate it. Put the formula in `expression.sql` if another metric, a filter, a window or an attribution call must read it. In 0.2.3, a metric's dialect entry is limited to a single aggregate call.

### Does Dosi 0.2.3 upgrade my 0.2.0.dev0 model automatically?

Yes. Opening a 0.2.0.dev0 model, ontology or mapping file upgrades it in place to 0.3.0.dev0, renaming `dialects` to `nonportable_dialects` and `custom_extensions` to `nonportable_extensions`. There is no backup, so commit first. To check without changing anything, run `dosi validate --no-migrate --model model.yaml`. Then run validation normally, review the diff, and compare saved before-and-after results. Text passed through Python or REST is upgraded in memory.

### Do I have to make every expression portable?

No. A dialect-only expression is still valid, and a single-warehouse model can rely on it. Portability pays when the same metric must run on several warehouses, feed a derived metric or attribution, or be generated by an agent from a written contract. Apache Ossie 0.3 lets one model mix portable `sql` and `nonportable_dialects`, so move the formulas that benefit and leave the genuinely warehouse-specific ones labelled. Remember that `sql` wins when both are present, so a dialect entry is not a fallback.

## Related articles

- [What Is a Semantic Model? Definition, Components & Example](/blog/what-is-semantic-model/) — the datasets, fields and relationships an expression sits inside.
- [First Native Apache Ossie Engine](/blog/first-native-apache-ossie-engine/) — what an execution engine adds to the Ossie interchange format.
- [Apache Ossie Converters: YAML to dbt, Cube and More](/blog/apache-ossie-converters/) — moving a model between formats, not translating a metric's SQL.
- [Dosi vs MetricFlow: OSI-Native vs dbt-Centric Runtime](/blog/dosi-vs-metricflow/) — the execution-layer comparison behind the portability choice.
- [Semantic vs Syntactic Interoperability: Difference & Why It Matters](/blog/semantic-vs-syntactic-interoperability/) — why shared syntax is only the first layer of shared meaning.
