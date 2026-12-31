---
title: "How to Deduplicate Parquet Orders with DuckDB and dbt"
description: "Use DuckDB and dbt to handle duplicate orders and late corrections in weekly Parquet files. Download the project and check a DOSI sales metric against SQL."
showHeroDescription: false
heroImage: "/images/dbt-duckdb-parquet-metric/cover.jpg"
heroImageAlt: "A rubber duck sits on two weekly exports. A red thread connects matching rows to a single checked entry."
author: "Evan Paul"
date: 2026-12-31
lastmod: 2026-12-31
head:
  - - meta
    - name: keywords
      content: "DuckDB and dbt, dbt-duckdb, DuckDB read Parquet, dbt data tests, DOSI"
---

# How to Deduplicate Parquet Orders with DuckDB and dbt

It's Monday and last week's sales just went down. Nobody touched the report. Friday's export included a correction to an older order. Should that change last week's number, this week's number, or neither?

If you maintain the weekly sales report, two questions decide the number. Which version of an order counts? Which week gets the correction? DuckDB can trace each row back to its Parquet file. A dbt model can apply your answers to every delivery and flag records that break the rules.

## TL;DR

To deduplicate Parquet orders in DuckDB and dbt, first check that rows with the same order ID and revision agree on amount, date and status. For full replacement records, keep the highest revision per order, then filter for completed sales. To report the latest value by **order week**, reconcile each week separately.

[Download the two Parquet files, dbt project and DOSI check](/examples/dbt-duckdb-parquet-metric/weekly-orders.zip). All five input rows are synthetic. You can also inspect [week one](/examples/dbt-duckdb-parquet-metric/week-1.parquet) and [week two](/examples/dbt-duckdb-parquet-metric/week-2.parquet) separately.

<div id="read-the-files-together-and-keep-the-filename" class="legacy-heading-anchor" aria-hidden="true"></div>

## How do I read weekly Parquet files in DuckDB and trace each row?

Use `read_parquet('data/*.parquet')` in DuckDB and select `filename` so you can trace each order back to the file that supplied it.

A weekly export might contain new transactions, a complete snapshot or corrections to earlier records. Ask the producer one question before choosing a key. If the same order arrives twice, does the second row replace the first or add another charge?

In this example the source sends complete replacement records. Each order has a stable ID and a revision number that increases when the order changes. Amounts are in US dollars. The delivery date tells us when we learned something. The order date tells us where it belongs in the report.

| File | Order | Revision | Order date | Status | Amount |
| --- | --- | --- | --- | --- | ---: |
| Week 1 | 101 | 1 | Dec 1 | Completed | $60 |
| Week 1 | 102 | 1 | Dec 3 | Completed | $40 |
| Week 2 | 102 | 2 | Dec 3 | Completed | $25 |
| Week 2 | 103 | 1 | Dec 8 | Completed | $60 |
| Week 2 | 104 | 1 | Dec 9 | Cancelled | $15 |

The first query in the download uses the <a href="https://duckdb.org/docs/stable/data/parquet/overview" rel="nofollow noopener">DuckDB Parquet reader</a> to keep that evidence alongside each row.

```sql
select order_id, revision, order_date, amount, status, filename
from read_parquet('data/*.parquet')
```

Both files load perfectly. Add every completed row and you'll get **$185**. Order 102 contributes $65 to that number, even though the customer never had a $65 order.

<div id="decide-which-version-of-an-order-counts" class="legacy-heading-anchor" aria-hidden="true"></div>

## Which order revision should count toward weekly sales?

When each revision replaces the whole order, keep the highest revision per order ID before filtering for completed orders.

`SELECT DISTINCT` keeps both versions of 102 because the amounts differ. `SUM(DISTINCT amount)` loses a real sale because customers placed two separate $60 orders. The unit you care about is the order.

<figure><picture><source media="(max-width: 600px)" srcset="/images/dbt-duckdb-parquet-metric/check-mobile.svg"><img src="/images/dbt-duckdb-parquet-metric/check.svg" alt="Order 102 changes from $40 to $25 in the second delivery. With order 101, week one now totals $85." loading="lazy" decoding="async"></picture><figcaption>The correction arrived in the second file. The customer placed the order in the first week, so that’s where the $15 reduction belongs.</figcaption></figure>

The <a href="https://github.com/duckdb/dbt-duckdb" rel="nofollow noopener">dbt-duckdb adapter</a> lets us keep the input rows in one model and select the current version in another. Here’s `models/current_orders.sql`.

```sql
{{ config(materialized='table') }}
select order_id, revision, order_date, amount, status
from {{ ref('order_revisions') }}
qualify row_number() over (
  partition by order_id order by revision desc
) = 1
```

DuckDB's <a href="https://duckdb.org/docs/stable/sql/query_syntax/qualify" rel="nofollow noopener">QUALIFY clause</a> lets us keep the first row in each order's ranking. Sorting by revision also handles an old file that arrives late.

Notice where the status filter is missing. If an order changes from completed to cancelled, filtering out cancellations first would bring the old completed version back into the total. Choose the winning revision **before** you decide whether the sale counts.

<div id="a-unique-order-id-can-still-hide-a-bad-answer" class="legacy-heading-anchor" aria-hidden="true"></div>

## Why can a dbt uniqueness test miss conflicting order amounts?

A unique order ID in the output can hide two different amounts for the same input revision because the model has already discarded one row. Suppose one file says revision 2 of order 102 was $25 and another says $26. Either record could win a tie on revision.

That’s why the most important check runs on the input. This <a href="https://docs.getdbt.com/docs/build/data-tests" rel="nofollow noopener">dbt data test</a> returns any order revision that carries conflicting business values. Two identical copies from different files are fine.

```sql
select order_id, revision
from {{ ref('order_revisions') }}
group by order_id, revision
having count(distinct (order_date, amount, status)) > 1
```

The project also checks missing values, allowed statuses and unique IDs in the output. With the conflicting $26 record added, <a href="https://docs.getdbt.com/reference/commands/build" rel="nofollow noopener">dbt build</a> failed the revision test and skipped the downstream model in our run. Stop the refresh there. An older table may still be readable.

<div id="reconcile-both-weeks-before-you-reuse-the-metric" class="legacy-heading-anchor" aria-hidden="true"></div>

## Why reconcile sales by order week after a late correction?

Applying a correction to the delivery week instead of the order week can leave total sales unchanged while misstating both weeks.

Order 101 and the revised 102 give the week starting November 30 **$85**. The week starting December 7 gets **$60** from order 103. Order 104 was cancelled. That gives us **$145**.

Book the $15 reduction in the second week and you get $100 and $45. The total still comes to $145. The sample's `reconcile_weekly.sql` checks both weekly values, including missing or unexpected weeks. For a real feed, replace the two fixed expectations with independently reviewed totals or a small set of known orders.

## Why can analysts and AI agents get different sales totals from the same dbt table?

An analyst might exclude cancelled orders while an agent sums every row in the deduplicated table. In `current_orders`, adding all four amounts gives **$160**. Excluding the cancelled $15 order gives **$145**. An agent asked for “sales” needs to know which orders qualify, even after deduplication.

For a single scheduled report, a tested dbt model and a saved SQL query may be enough. If the rules are scattered across old queries and business notes, you can [give Datus Agent that context](/blog/semantic-model-from-application-code/) to draft a semantic model. Check a known cancellation against Reference SQL with the sales team before sharing the definition.

<div id="run-the-same-check-with-dosi" class="legacy-heading-anchor" aria-hidden="true"></div>

## When should analysts and AI agents share a DOSI sales metric?

Share a [sales metric](/solutions/semantic-layer/) when the weekly report and recurring agent questions need the same definition of completed sales. Keep revision selection in dbt. The [downloadable project](/examples/dbt-duckdb-parquet-metric/weekly-orders.zip) defines `orders.completed_sales` in `sales.yaml` over `current_orders`. The [DOSI Python API](https://dosi.datus.ai/python/) runs that metric in [DuckDB](https://dosi.datus.ai/connectors/duckdb/) for the total and by order week.

Unzip the project and run these commands inside `weekly-orders` with Python 3.12 on macOS or Linux.

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
dbt build --profiles-dir . && python check.py
```

We ran the download on macOS arm64 with Python 3.12.14, dbt Core 1.12.8, dbt-duckdb 1.12.0, DuckDB 1.5.6 and dosi-engine 0.2.5. Keep the DuckDB pin for this example. The default database file created by DuckDB 2.0.1 was too new for the engine bundled with this DOSI release.

All ten dbt tests passed. In `check.py`, DOSI and independent SQL both returned **$85 and $60** for the two weeks and **$145** overall. Here’s the SQL DOSI generated for the weekly breakdown.

```sql
SELECT
  CAST(DATE_TRUNC('WEEK', orders.order_date) AS DATE) AS "order_date__week",
  SUM(CASE WHEN orders.status = 'completed' THEN orders.amount END) AS "completed_sales"
FROM main.current_orders AS orders
GROUP BY
  DATE_TRUNC('WEEK', orders.order_date)
ORDER BY
  DATE_TRUNC('WEEK', orders.order_date) NULLS LAST
```

We then moved order 102 into the following week in a test copy of the dbt table. Both queries still agreed, this time on $60 and $85. The script caught the error because it also checks each week against the amounts we worked out by hand.

Now copy `data/week-2.parquet` to `data/retry.parquet` and rerun the last command. In our replay the raw sum rose to $270. The weekly results stayed at $85 and $60. The README also shows how to introduce the conflicting $26 revision.

Which of those two deliveries would you want to hear about on Monday morning? Keep the replay as a test that should pass, and the conflicting correction as one that should stop publication.

## Frequently asked questions

### Can I read several Parquet files in DuckDB without loading them first?

DuckDB reads matching files directly when you pass a file pattern to `read_parquet`. This example materializes the rows in dbt so the revision check and the downstream model work from the same batch.

### Do I need an incremental dbt model for weekly files?

A full dbt rebuild is usually enough for small weekly exports. If you switch to incremental processing, compare incoming revisions with the versions already stored. A filter on recent order dates alone would miss the correction in this example.

<div id="what-if-the-export-contains-order-lines%3F" class="legacy-heading-anchor" aria-hidden="true"></div>

### How should I deduplicate Parquet files with multiple lines per order?

Use the order ID and a stable line ID together if revisions replace individual lines. If each revision replaces the entire order, select the latest order version first and keep all its lines.

<div id="what-if-finance-has-already-closed-the-week%3F" class="legacy-heading-anchor" aria-hidden="true"></div>

### How should sales reports handle corrections after finance closes a week?

Keep the approved snapshot and agree with finance on when to post adjustments. A report of current order values can differ from last Friday’s signed totals. To reproduce those totals, use only deliveries available at the close.

## Related articles

- [When to reuse an existing metric](/blog/reuse-or-create-a-metric/)
- [Validate a semantic model against known facts](/blog/semantic-model-validation/)
- [Run a second DOSI example with Northstar data](/blog/dosi-semantic-layer-northstar-example/)
- [How dbt Semantic Layer and MetricFlow work](/blog/dbt-semantic-layer-metricflow/)
