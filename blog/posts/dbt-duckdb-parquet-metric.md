---
title: "DuckDB and dbt for Weekly Parquet Files With Duplicates"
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

# DuckDB and dbt for Weekly Parquet Files With Duplicates

It's Monday and last week's sales just went down. Nobody touched the report. Friday's export included a correction to an older order. Should that change last week's number, this week's number, or neither?

How you answer that question matters more than how fast you can read the files. DuckDB can scan a folder of Parquet in one query. With dbt you can turn the answer into a rule that gets checked every time another file arrives.

## TL;DR

For a report that shows **the latest value of orders by the week they were placed**, keep the highest revision of each order, then count only completed orders. Test that a revision has one meaning before you discard any rows. Finally, reconcile each week to a number you can explain by hand.

[Download the two Parquet files, dbt project and DOSI check](/examples/dbt-duckdb-parquet-metric/weekly-orders.zip). All five input rows are synthetic. You can also inspect [week one](/examples/dbt-duckdb-parquet-metric/week-1.parquet) and [week two](/examples/dbt-duckdb-parquet-metric/week-2.parquet) separately.

## Read the files together and keep the filename

A weekly export might contain new transactions, a complete snapshot or corrections to earlier records. Ask the producer one question before choosing a key. If the same order arrives twice, does the second row replace the first or add another charge?

In this example the source sends complete replacement records. Each order has a stable ID and a revision number that increases when the order changes. Amounts are in US dollars. The delivery date tells us when we learned something. The order date tells us where it belongs in the report.

| File | Order | Revision | Order date | Status | Amount |
| --- | --- | --- | --- | --- | ---: |
| Week 1 | 101 | 1 | Dec 1 | Completed | $60 |
| Week 1 | 102 | 1 | Dec 3 | Completed | $40 |
| Week 2 | 102 | 2 | Dec 3 | Completed | $25 |
| Week 2 | 103 | 1 | Dec 8 | Completed | $60 |
| Week 2 | 104 | 1 | Dec 9 | Cancelled | $15 |

Here’s the first query in the download. The <a href="https://duckdb.org/docs/stable/data/parquet/overview" rel="nofollow noopener">DuckDB Parquet reader</a> matches the files and exposes the filename. Keep it so you can show the source team exactly which deliveries disagree.

```sql
select order_id, revision, order_date, amount, status, filename
from read_parquet('data/*.parquet')
```

Both files load perfectly. Add every completed row and you'll get **$185**. Order 102 contributes $65 to that number, even though the customer never had a $65 order.

## Decide which version of an order counts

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

## A unique order ID can still hide a bad answer

Suppose another file says revision 2 of order 102 was $26. The ranking still returns one row. A uniqueness check on the output passes even if the wrong amount wins.

That’s why the most important check runs on the input. This <a href="https://docs.getdbt.com/docs/build/data-tests" rel="nofollow noopener">dbt data test</a> returns any order revision that carries conflicting business values. Two identical copies from different files are fine.

```sql
select order_id, revision
from {{ ref('order_revisions') }}
group by order_id, revision
having count(distinct (order_date, amount, status)) > 1
```

The project also checks missing values, allowed statuses and unique IDs in the output. With the conflicting $26 record added, <a href="https://docs.getdbt.com/reference/commands/build" rel="nofollow noopener">dbt build</a> failed the revision test and skipped the downstream model in our run. Stop the refresh there. An older table may still be readable.

## Reconcile both weeks before you reuse the metric

Order 101 and the revised 102 give the week starting November 30 **$85**. The week starting December 7 gets **$60** from order 103. Order 104 was cancelled. That gives us **$145**.

A grand total would miss a $15 correction booked to the wrong week. The sample's `reconcile_weekly.sql` checks both weekly values, including missing or unexpected weeks. For a real feed, replace the two fixed expectations with independently reviewed totals or a small set of known orders.

## Run the same check with DOSI

If an analyst and an agent both need completed sales, they can use one definition over `current_orders`. The included `sales.yaml` defines `orders.completed_sales` as the sum of amounts on completed orders. The [DOSI Python API](https://dosi.datus.ai/python/) turns that definition into SQL and runs it on [DuckDB](https://dosi.datus.ai/connectors/duckdb/). The revision decision stays in dbt.

Unzip the project and run these commands inside `weekly-orders` with Python 3.12 on macOS or Linux.

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
dbt build --profiles-dir . && python check.py
```

We ran the download on macOS arm64 with Python 3.12.14, dbt Core 1.12.8, dbt-duckdb 1.12.0, DuckDB 1.5.6 and dosi-engine 0.2.5. Keep the DuckDB pin for this example. The default database file created by DuckDB 2.0.1 was too new for the engine bundled with this DOSI release.

All ten data tests passed. Here’s the SQL DOSI generated. Both this query and the direct SQL check returned $145.

```sql
SELECT
  SUM(orders.amount) AS "completed_sales"
FROM main.current_orders AS orders
WHERE
  orders.status = 'completed'
```

Now copy `data/week-2.parquet` to `data/retry.parquet` and rerun the last command. In our replay the raw sum rose to $270. The checked total stayed at $145. The README also shows how to introduce the conflicting $26 revision.

Which of those two deliveries would you want to hear about on Monday morning? Keep the replay as a test that should pass, and the conflicting correction as one that should stop publication.

## Frequently asked questions

### Can I read several Parquet files in DuckDB without loading them first?

Yes. Pass a file pattern to `read_parquet`. This example materializes the rows in dbt so the revision check and the downstream model work from the same batch.

### Do I need an incremental dbt model for weekly files?

Start with a full rebuild when the files are small. If you switch to incremental processing, compare incoming revisions with the versions already stored. A filter on recent order dates alone would miss the correction in this example.

### What if the export contains order lines?

Use a stable line identifier alongside the order ID if each revision replaces one line. If each revision replaces the entire order, select the winning order version first and keep all of its lines.

### What if finance has already closed the week?

Keep the approved snapshot and agree on how to post adjustments. The example answers what the orders are worth today. It cannot tell you what finance signed off last Friday without a historical cutoff.

## Related articles

- [When to reuse an existing metric](/blog/reuse-or-create-a-metric/)
- [Validate a semantic model against known facts](/blog/semantic-model-validation/)
- [Run a second DOSI example with Northstar data](/blog/dosi-semantic-layer-northstar-example/)
- [How dbt Semantic Layer and MetricFlow work](/blog/dbt-semantic-layer-metricflow/)
