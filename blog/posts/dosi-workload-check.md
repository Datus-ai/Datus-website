---
title: "Dosi Workload Check: Can Your Semantic Model Match Your SQL?"
description: "Use Dosi workload check to test whether a semantic model reproduces existing SQL. See verdicts, generated YAML and how to verify answers against data."
showHeroDescription: false
author: "Evan Paul"
date: 2026-12-28
lastmod: 2026-12-28
heroImage: "/images/dosi-workload-check/cover-generated.webp"
heroImageAlt: "Editorial illustration: two query result cards line up behind a purple check mark, representing Dosi workload check matching a semantic model to existing SQL."
head:
  - - meta
    - name: keywords
      content: "dosi workload check, semantic model validation, semantic layer SQL validation, SQL migration, Dosi semantic layer"
  - - link
    - rel: canonical
      href: https://datus.ai/blog/dosi-workload-check/
---

# Dosi Workload Check: Can Your Semantic Model Match Your SQL?

Every semantic-layer migration starts with a corpus of SQL that already works. A dashboard totals sales by region, a finance report filters to weekends, a ranking table sorts categories by revenue. The semantic model can look sound in review and still disagree with one of those queries, usually through a join, a grain, a null rule or a window that looked equivalent on the page but not in the data. Proving that the model reproduces each result is a separate job from writing the model.

**Dosi workload check** is a command built for that job. It reads the SQL you already have, statement by statement, and reports whether the semantic model can answer the same computation, what model YAML would make it answerable, or why the statement is outside what it reads. This tutorial walks through the command on a small retail model, from the first grouped sum to a rank and a null-sensitive filter, and shows how to verify the result against rows.

## TL;DR

- **Dosi workload check** is an experimental Dosi CLI command that reads existing SQL and reports whether your semantic model can reproduce the same result, with the equivalent `dosi query` or `dosi select`.
- Every statement gets one of four verdicts: `answerable`, `needs_metric`, `needs_model` or `unsupported`. The middle two come with model YAML for the metric, field, relationship or dataset that is missing.
- It is not a text diff. Dosi normalizes the statement and the model into one metric algebra and compares what they compute, after compiling the answer and reading its generated SQL back.
- Without `--execute` the check is structural. With `--execute` it runs the original statement and the generated query on a connection, compares rows, and exits 1 when a pair differs.
- The command is experimental and has real limits. It does not read `UNION`, fanout joins, every subquery shape or every window form, so `unsupported` usually means "not read yet", not "the model cannot express this".

## 1. What Dosi workload check actually compares

A [semantic layer](/blog/what-is-semantic-layer/) turns declared datasets, relationships and metric expressions into SQL. That makes the model easier to reuse, but it also creates a new question for a migration: when a metric replaces a hand-written query, does it return the same rows? A model can be internally consistent, pass validation and still disagree with the report it is meant to replace. Workload check is a test of that agreement for a specific corpus of SQL.

The input is a model and one or more SQL files. For each statement, the command says which of four verdicts applies:

| Verdict | What it means | What the output gives you |
| --- | --- | --- |
| `answerable` | The aggregate is a metric of the model, and the grouping, filters, order and limit fit a query | The equivalent `dosi query` or `dosi select` |
| `needs_metric` | Tables, columns and joins are modeled, but the aggregate is not a metric yet | The metric as model YAML, and the query that uses it after you add it |
| `needs_model` | A column, grouping expression, join or table is not declared | The field, relationship or dataset as model YAML |
| `unsupported` | The statement is outside what Dosi reads today | A reason code and an explanation |

The first three verdicts are about your model and your SQL. The last row is about the reader. That distinction matters: a statement that ends `unsupported` is not evidence that the model is wrong, and a statement that ends `needs_model` is not a failure of the model either. It is a list of the additions the migration still needs.

It also helps to be clear about what the command is not. It is not a text comparison, a SQL linter or a similarity score. Dosi brings the statement and the model's metric expressions into a common form in its metric algebra and compares what they compute. A join written with `ON`, `USING`, a comma and a `WHERE`, a derived table, a CTE, `IN (SELECT …)` or a correlated `EXISTS` counts as the same relationship. A metric is found whether it is written as one expression or as a derive over other metrics. `STRFTIME(d, '%Y-%m')` and `DATE_TRUNC('month', d)` are the same month grain. A `GROUP BY` with no aggregate returns distinct keys and lands on `dosi select` with `distinct`.

The comparison is deliberately strict. A query is reported only after Dosi compiles the answer and reads the SQL it wrote back the way the statement was written; if that readback produces something else, the statement is not offered as answerable. The engine's own tests also check two invariants: adding the suggested additions to the model and running the check again gives `answerable`, and the query returns the statement's rows at the stated equivalence. That is a stronger claim than "these two SQL strings look alike", and a narrower claim than "the model is correct in every respect".

## 2. Before you run it: model, SQL corpus and dialect

The command needs three inputs: a model, a body of SQL and the dialect that SQL is written in. The model is passed the same way as for other Dosi commands, with `--model`. The SQL can be files or directories; a directory is searched for `.sql` files, and a script with several statements is checked statement by statement. In the output, the second statement of `script.sql` appears as `script.sql#2`. `INSERT … SELECT`, `CREATE TABLE … AS` and `CREATE VIEW … AS` are read as the query they write.

The dialect is the SQL's own dialect, not the dialect you intend to migrate to. `--dialect` names the SQL you are feeding in. Its default is the `--connection`'s dialect, then the default `true` connection's, then `duckdb`. Set it explicitly when the corpus comes from one warehouse and the shell's default connection points at another. The docs also note a hard boundary: on a dialect for which this Dosi build writes no SQL, every statement is `unsupported` with the detail `not_implemented`.

The command also reads back generated SQL only where Dosi can parse that dialect's forms. DuckDB, PostgreSQL, Redshift, GaussDB, Hologres and SQL Server are read back broadly, with a few window forms excepted on SQL Server. MySQL, TiDB, Doris, StarRocks, Trino, ClickHouse, Hive and Oracle do not read all those forms yet, so a larger share of statements comes back `unsupported` there. That is a property of the current reader, not of your modeling choices.

A minimal run looks like this:

```bash
dosi --model model.yaml workload check queries/ --dialect duckdb
```

The command needs no switch: it runs on Dosi's default planner. It debuted in Dosi 0.2.2 as an experimental feature; the [0.2.3 release notes](https://dosi.datus.ai/release-notes/) record the move to the default planner and the wider readback. `--format json` is available when you want `{summary, additions, statements}` for a script rather than a human report. The [CLI reference for `dosi workload check`](https://dosi.datus.ai/cli/#dosi-workload-check) is the canonical list of options and output fields.

## 3. Step 1: Run the check on a grouping query

Assume a small retail model in which `sales` sums `order_items.amount`, `stores.region` is a field and the relationship from `order_items` to `stores` is declared. The query below asks for sales by store region:

```sql
-- queries/sales_by_region.sql
SELECT s.region, SUM(oi.amount) AS sales
FROM order_items oi
JOIN stores s ON s.store_id = oi.store_id
GROUP BY s.region;
```

Run the check with the command above. A result for this shape looks like:

```
answerable queries/sales_by_region.sql
dosi query --metrics sales --group-by stores.region --where 'stores.store_id IS NOT NULL'

1 statement: 1 answerable, 0 needs_metric, 0 needs_model, 0 unsupported
```

The verdict is useful, but the line under it is the real answer. `dosi query` is the command that reproduces the statement through the model. Here the model already has the `sales` metric; grouping by `stores.region` supplies the statement's grouping. The `--where` clause is not decoration. An inner join drops order items without a matching store, while a relationship alone does not, so Dosi adds `stores.store_id IS NOT NULL` to state the same row set. Section 8 shows how a facts file can remove that condition when the warehouse guarantees the key.

If the statement has no aggregate, the check aims at the detail plane instead. A `SELECT DISTINCT region` or a `GROUP BY` with no aggregate can return distinct keys through `dosi select`, and the report prints that query. Both planes are useful to a migration: an aggregate answers a KPI, and a detail query feeds a list or a dashboard table. The check's two output forms exist because the semantic layer has two ways to answer.

Pay attention to the `--where` and `--group-by` spellings in the printed command. They are part of the equivalence, not a best-effort suggestion. Copy the whole command, including the null guard, when you move the query into a test or a downstream tool.

## 4. Step 2: Turn a needs_metric verdict into a metric

Now change the question. A report wants weekend sales by region, with the weekend flag coming from a `dates` table. The SQL keeps only weekend rows before summing, then turns an empty sum into zero:

```sql
-- queries/weekend_sales.sql
SELECT s.region,
       SUM(CASE WHEN d.is_weekend = 1 THEN oi.amount ELSE 0 END) AS weekend_sales
FROM order_items oi
JOIN stores s ON s.store_id = oi.store_id
JOIN dates d ON d.date_key = oi.order_date
GROUP BY s.region;
```

The tables, columns and relationships are in the model, but no metric expresses this filtered sum. The check reports `needs_metric`, names the metric to add and prints its YAML:

```
needs_metric queries/weekend_sales.sql
add metric weekend_sales, over sales

additions to the model
# metric weekend_sales, used by 1 statement(s)
- name: weekend_sales
  expression:
    sql: COALESCE(SUM(CASE WHEN dates.is_weekend = 1 THEN order_items.amount END), 0)
```

This is the part that makes the command more than a report card. `needs_metric` means the model has the raw material but not the aggregate; `needs_model` means something more basic is absent, such as a column the query groups by, a relationship it joins through, or a whole dataset. The second case prints a field, relationship or dataset entry to add. In the JSON output each addition carries a `kind`, a `name`, its `yaml`, and optional `dataset`, `based_on` and `used_by` fields. The top-level `additions` list holds each addition once, with every statement that needs it, so a metric used by several queries is not duplicated.

After copying the addition into the model, run the check again. The docs say the engine's tests check that this second pass reaches `answerable`. The case also illustrates the difference between "same" and "same once you agree about NULL". Here the original statement returns 0 for a region with no weekend sales because of `ELSE 0`; a filtered metric over the rows can return `NULL`. The report flags that as `null_zero` equivalence, meaning the values are equal once NULL and 0 are read as one. That is a legitimate match, but it is not the strongest kind, and you should know which one you accepted before changing a dashboard's behavior.

The generated expression is worth reading before you commit it. It is model YAML, not a black-box fix: you can rename the metric, review the SQL, and decide whether `COALESCE(..., 0)` is how your team wants "no sales" represented. Workload check proposes the addition that makes the statement equivalent; naming and certification remain review decisions.

## 5. Step 3: Cover windows and period-over-period logic

The shapes that usually decide whether a migration is plausible are not simple sums. They are ranks, running totals, period comparisons and averages at a level of detail. The `category_rank.sql` example shows the pattern: group by category, sum the amount, and rank the groups in the same statement.

```sql
-- queries/category_rank.sql
SELECT p.category,
       SUM(oi.amount) AS sales,
       RANK() OVER (ORDER BY SUM(oi.amount) DESC) AS sales_rank
FROM order_items oi
JOIN products p ON p.product_id = oi.product_id
GROUP BY p.category;
```

The result is another `needs_metric`, this time for a window metric:

```
needs_metric queries/category_rank.sql
add metric sales_rank, over sales
dosi query --metrics sales,sales_rank --group-by products.category --where 'products.product_id IS NOT NULL'

additions to the model
# metric sales_rank, used by 1 statement(s)
- name: sales_rank
  nonportable_extensions:
  - vendor_name: DATUS
    data:
      v: '1.12'
      window:
        rank:
          function: rank
          order:
            by: value
            direction: desc
            nulls: last
          base: sales
```

The addition is not a copy of the query. It is a `sales_rank` metric with a window declaration over `sales`; the generator has translated "rank the category groups by their sales in descending order, with nulls last" into the model's own vocabulary. Once the metric is in the model, the equivalent query asks for `sales` and `sales_rank` together by category, with the guard condition that reproduces the inner joins. The window extension is marked as a nonportable DATUS extension and carries a version (`v: '1.12'`), so the addition uses the model's extension format rather than a bespoke metric expression.

Dosi 0.2.2 introduced the check; 0.2.3 widened the shapes it reads back. According to the 0.2.3 release notes, that version reads windows, period-over-period joins, fixed fields, formatted dates and parameter values back into the metric query that produces them. That list matters when you choose a pilot. A window over aggregated rows, a rank, a running or rolling frame, a `FIRST_VALUE`, or `CORR` can be read as a window metric over the query's grouping. An aggregate joined to itself a period away is an offset window, and the difference, change or ratio over the two is the offset's calculation. An aggregated subquery joined back to its rows by key is the fixed field of the model. These are the shapes that most often stop hand-written SQL from mapping cleanly to metrics, so support for them is a meaningful change from the 0.2.2 announcement.

Support is still conditional on the form. A window shape the model's windows do not state, or a frame after the current row, comes back as `window_function` rather than as a generated metric. The verdict follows the gap: a metric the model lacks is `needs_metric`, a field, relationship or dataset it lacks is `needs_model`, and a window the reader does not cover is `unsupported`. Since 0.2.3 Python callers can run the same check through `Engine.check_sql`, so the workflow below can move into a script or a test suite without going through the CLI.

## 6. Step 4: Read the equivalence and the proof behind it

`answerable` is necessary but not sufficient to know what you just accepted. A statement in the JSON output carries an equivalence report with two parts. The `keys` field says how the groups line up: `same`, `empty_groups` (the query has groups the statement does not, and every value in them is NULL or 0), or `subset` (the statement's groups are some of the query's). The `values` field says how the measures compare: `same`, or `null_zero` when they are equal only after NULL and 0 are read as one, as with `SUM(CASE … ELSE 0 END)` against a filtered metric.

That distinction is the difference between a migration you can make silently and one that changes a dashboard. A `null_zero` match is not a rounding error or a hidden caveat; it is an explicit statement that one side may show `NULL` where the other shows 0. Dosi also warns about division: where a group's denominator is 0, one side can read `NULL` and the other `NaN` or a division error, and the `detail` field says when that can happen. A `subset` or `empty_groups` key means the group set differs in a specific, described way. Read those fields before you tell a report owner the query has been replaced.

The report is also designed to be inspected. `proof` lists the rewrite laws Dosi applied and the facts they used, each with where it came from, so a surprising guard condition can be traced to a join rule rather than to mystery. `needs_facts` lists facts that would simplify the query, each with a `probe_sql` that returns a row exactly when the fact does not hold, in the SQL of your `--dialect`. That is an offer of evidence, not a hidden assumption. The [semantics contract](https://dosi.datus.ai/semantics/) explains the algebra these rewrites are checked against.

The promised equivalence is never stronger than the readback comparison says it is. If the generated SQL reads back with different groups, an inner join that keeps fewer of them or a limit, the keys are not `same`; if it reads 0 where the statement returns NULL, the values are `null_zero`. A statement whose readback produces other aggregates, rows or columns is not reported as a query at all; its verdict is `unsupported` with `not_confirmed` and a detail describing the difference. That is why the output can be trusted as a test result rather than a hint.

## 7. Step 5: Check the rows with --execute

Everything above is structural. Dosi compares the algebra and the readback without needing warehouse credentials. When you want to compare actual results, add `--execute`. It runs each statement and its generated query on the connection and compares the rows. `--connection` and `--db` choose where that happens, with the same meanings they have for `dosi query`. The exit code is 1 when a pair differs, which makes the check usable as a CI gate once a corpus has stabilized.

```bash
dosi --model model.yaml workload check queries/ --dialect duckdb \
  --db warehouse.duckdb --execute
```

For each statement the executed result is `rows_equal`, `rows_differ`, `error` or `not_run`. A row difference is a finding: the structural claim said these compute the same thing, so a mismatch sends you to the data, a dialect edge, a floating-point or ordering assumption, or a bug. `error` is also a finding, but of a different kind: the generated query failed to run while the original may have succeeded. `not_run` simply says execution did not happen for that statement, perhaps because the statement was unsupported or because no connection was available.

Do not let a green `--execute` replace the structural check in your head. Row equality is evidence about one snapshot on one warehouse; a structural `same` is a claim about the computation across data, subject to the equivalence fields above. The strongest workflow uses both: structural first to see whether the model says the right thing, then execution to confirm that the warehouse agrees. The command reports the two separately so you can tell which question you asked.

## 8. Step 6: Supply the facts the model cannot state

A model can declare a `primary_key`, unique keys and many-to-one relationships, but it has no natural place for some things the warehouse knows: that a column is never NULL, that a foreign key is enforced, that one key determines another field, that a date table is a calendar, or that a table has a row in every month. Those are data facts, and the optional `--facts <file>` argument takes a file of them. That is the same file `dosi fact` reads. Workload check uses the entries that hold, keys included, and ignores the rest.

Facts change what an equivalent query has to say. With an enforced foreign key and a NOT NULL key column, an inner join does not need an extra condition; with a nullable key, the condition narrows to "the key is present". The guard `stores.store_id IS NOT NULL` in the earlier output exists because, without facts, an inner join drops unmatched rows while a relationship does not. A facts file can therefore remove conditions the model cannot prove on its own and make the generated query simpler without changing what it computes. The docs also describe `not_null` enabling an average or a count of groups to be read as a ratio of metrics, `determines` letting a grouping key that another field fixes drop out of the grain, `calendar` naming a date dimension, and `dense` letting `LAG` and `LEAD` become the period before and after. Without `dense`, a statement that needs it is refused with a probe that checks the claim.

A typical sequence is to ask the warehouse first, then pass its answers to the check:

```bash
dosi --model model.yaml fact probe --connection prod --facts dosi/facts.yaml
dosi --model model.yaml workload check queries/ --dialect postgres \
  --facts dosi/facts.yaml
```

Facts are not a way to make an unsupported statement pass. They tell the reader what the data guarantees; they do not teach it a new SQL shape. If a statement is `unsupported` because of a window form or a `UNION`, a facts file will not change that. Use facts only where a guarantee about keys or nulls is genuinely what is missing. The [facts documentation](https://dosi.datus.ai/facts/) covers the file format and the `dosi fact probe` workflow.

## 9. What the check does not read yet

The experimental label is not boilerplate. The command's JSON may gain fields, and its coverage is a list, not a promise that all SQL is understood. The docs are unusually specific about what is outside the reader today. An aggregate over values that are not a metric's or a fixed field's is `aggregate_over_aggregate`. Subqueries joined on anything other than their keys or a period apart, and tables joined to subqueries that are already joined, are `join_of_aggregates`. A window the model's windows do not state is `window_function`. `UNION` is `set_operation`; a join that can multiply rows is `fanout_join`; `NOT IN`, `NOT EXISTS` and tests against rows with no known key are `subquery_test`; scalar subqueries and deduplication have their own codes.

A second group is refused because answering would return other rows, even though the statement may be valid SQL. That includes an aggregate of a joined table's column computed over the main table's rows (`aggregate_off_main`), a division between aggregates on a dialect where integers truncate (`integer_division`), SQL Server's own `AVG` of an integer without a cast (`not_in_model_language`), and clauses a query has no place for such as `QUALIFY`, `OFFSET`, and `* EXCLUDE`, `* REPLACE` or `* RENAME` (`unread_clause`). `not_confirmed` is the readback failure described earlier.

Read these codes as directions, not verdicts on your modeling. `UNION` is not a computation Dosi can express through one metric, so checking each branch separately and combining the results is the honest fallback; if the union expresses something the model genuinely cannot state, the right outcome is to leave that query outside the migration gate for now. A fanout join is a signal to fix the relationship's grain in the model, not to hide the query. A scalar subquery usually has an equivalent join or window, but that rewrite is yours to make. The full reason list in the CLI reference is worth scanning before a first run, because it tells you which of your queries are even candidates for a verdict.

The dialect coverage deserves the same reading. Dosi writes SQL for many warehouses, but "writes SQL" is broader than "reads generated SQL back". On MySQL, TiDB, Doris, StarRocks, Trino, ClickHouse, Hive and Oracle fewer forms read back, so more statements come back `unsupported`. If your corpus is T-SQL with unusual window framing, a few of those forms are also excluded. Run the check on the dialect the SQL is actually written in, and count the `unsupported` rows before you draw a conclusion about the model.

## 10. Where workload check fits in a migration

The natural way to use the command is as a migration checklist that runs. Collect the SQL that matters first: the dashboard queries with owners, the scheduled finance reports, the exports a team still trusts. Put them in a corpus directory, run the check, and triage the four verdicts. Add the generated metrics and fields in reviewable increments, re-run the check after each addition, and turn on `--execute` for the statements where the connection can answer. Over time the `unsupported` set should shrink because the reader improves, the `needs_*` set should shrink because the model grows, and the `answerable` set becomes the evidence that the migration preserved semantics.

This is a narrower exercise than a semantic-layer requirements checklist. [Semantic Layer Requirements: A Real Running Data Example](/blog/semantic-layer-requirements/) is about what a model needs before it can serve anyone; workload check assumes that foundation exists and tests one property of it, equivalence to a named corpus. It also differs from [How Datus Turns AI-Generated SQL into Trusted Data](/blog/sql-was-never-the-hard-part/), which is about the agent workflow for generating, reviewing and reconciling new SQL. Workload check starts at the other end: SQL already exists and is treated as the reference, and the model has to prove it can reproduce it.

There is a fair reason not to reach for it. If your team has no legacy SQL corpus, or if your metric definitions already live in dbt models and your queries come from the dbt Semantic Layer, there may be nothing meaningful to compare. The [Dosi vs MetricFlow comparison](/blog/dosi-vs-metricflow/) describes that dbt-centric path; in that setup dbt tests and reconciliation against the existing semantic layer are the more natural gates. Workload check answers a narrow question about SQL the organization already trusts, not a general question about whether a semantic layer is worth building. Dosi is the engine in the Datus stack, and the check is available from its CLI and, since 0.2.3, as `Engine.check_sql` in Python.

Finally, equivalence is not approval. A statement that passes says the model reproduces that computation; it does not say the computation is the right business rule, that the metric has an owner, or that a downstream agent should be allowed to act on it. [How AI Agents Validate Business Rules Before Acting](/blog/validate-business-rules-ai-agents/) deals with that later question. Workload check belongs earlier, in the technical review that tells you whether the model's meaning survives contact with the SQL your reports already run.

## Conclusion

Dosi workload check turns a semantic-model migration from a matter of opinion into a series of testable statements. It reads the SQL you have, normalizes it against the model, and reports a verdict backed by a compiled query and a readback, with the model YAML needed to close the gap. Use it to grow a model from a real query corpus, read the equivalence fields rather than only the verdict, and add `--execute` when a row comparison is worth making. The command is experimental and its reader has gaps; within those gaps, it is a precise answer to a question that reviews and checklists cannot answer for you.

## Frequently asked questions

### What is Dosi workload check?

Dosi workload check is an experimental Dosi CLI command that reads existing SQL and tests whether a semantic model reproduces its result. For each statement it returns `answerable`, `needs_metric`, `needs_model` or `unsupported`. An answerable statement comes with the equivalent `dosi query` or `dosi select`; the two `needs_` verdicts come with model YAML to add. It compares computations, not text, and compiles the suggested query before reporting it.

### Does a passing workload check prove my semantic model is correct?

No. It proves that the checked statements are equivalent to the model queries under the reported equivalence, a narrower claim than correctness. It does not prove the model is complete, that a metric is the right business definition, or that an owner approved it. `--execute` adds a row comparison on one connection and snapshot. A passing check is evidence for a migration, not certification.

### What do needs_metric and needs_model mean?

`needs_metric` means the tables, columns and joins exist in the model, but the aggregate the query computes is not yet a metric; the output includes the metric YAML to add. `needs_model` means something more basic is missing, such as a declared column, grouping expression, join or table. In both cases, adding the suggested YAML and running the check again should produce an `answerable` verdict.

### Do I need --execute to use Dosi workload check?

No. Without `--execute`, the check is structural: it compares the statement and the model through the metric algebra, then compiles the answer and reads the written SQL back. `--execute` additionally runs each statement and its generated query on a connection, compares rows and exits 1 when a pair differs. Use the structural result to decide whether the model computes the right thing, and execution to confirm the warehouse agrees on the current data.

### What is --facts for?

`--facts` supplies a facts file describing guarantees about the data that a semantic model cannot state, such as primary keys, non-null columns, enforced foreign keys, calendar tables, or a dense sequence of periods. Workload check uses the entries that hold to simplify the equivalent query and the proof. It is the same file `dosi fact probe` writes. Facts do not make an unsupported SQL shape readable.

### Which SQL does Dosi workload check not support?

The current reader does not cover `UNION` (`set_operation`), fanout joins, scalar subqueries, subqueries joined on more than keys or a period apart, some aggregates over aggregates, and window forms the model cannot state. Some constructs are refused because the query would return other rows, including a truncated integer division. Support also depends on the dialect's readback. `unsupported` means the statement is outside what the reader covers today, not that the model can never express it.

## Related articles

- [What Is a Semantic Layer? Definition, Architecture & Example](/blog/what-is-semantic-layer/) — the model, metric and query vocabulary this tutorial assumes.
- [Semantic Layer Requirements: A Real Running Data Example](/blog/semantic-layer-requirements/) — the requirements checklist that comes before a workload check.
- [How Datus Turns AI-Generated SQL into Trusted Data](/blog/sql-was-never-the-hard-part/) — the agent workflow for generating, reviewing and reconciling new SQL.
- [Dosi vs MetricFlow: OSI-Native vs dbt-Centric Runtime](/blog/dosi-vs-metricflow/) — why a dbt-centric setup may need a different validation gate.
- [How AI Agents Validate Business Rules Before Acting](/blog/validate-business-rules-ai-agents/) — the governance question that follows technical equivalence.
