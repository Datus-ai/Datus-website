---
title: "Apache Ossie + Dosi: A 10-Minute Semantic Layer for Your AI Agent"
description: "A 10-minute Apache Ossie + Dosi quick start: install Dosi, query a 191K-row DuckDB dataset from the CLI, connect it to Claude Code over MCP, and ask why revenue dropped."
author: "Harrison Zhao"
date: 2026-09-07
tags: insight
lastmod: 2026-12-31
head:
  - - meta
    - name: keywords
      content: "Apache Ossie, Apache Ossie incubating, native Apache Ossie engine, Ossie semantic model specification, Apache Ossie tutorial, Apache Ossie quickstart, Dosi tutorial, Dosi quick start, semantic layer for AI agents, OSI YAML to SQL, MCP server semantic layer, Claude Code MCP, metric attribution, DuckDB semantic layer, TermWise attribution"
  - - meta
    - property: og:title
      content: "Apache Ossie + Dosi: A 10-Minute Semantic Layer for Your AI Agent"
  - - meta
    - property: og:description
      content: "A 10-minute Dosi quick start: install, query a 191K-row DuckDB dataset from the CLI, connect it to Claude Code over MCP, and ask why revenue dropped."
  - - meta
    - property: og:type
      content: article
  - - meta
    - property: og:url
      content: https://datus.ai/blog/apache-ossie-dosi-quickstart/
  - - meta
    - property: og:image
      content: https://datus.ai/images/apache-ossie-dosi-quickstart/dosi-ossie-yaml-to-sql.png
  - - meta
    - name: twitter:card
      content: summary_large_image
  - - link
    - rel: canonical
      href: https://datus.ai/blog/apache-ossie-dosi-quickstart/
---

For an overview before running the tutorial, read the [Apache Ossie guide](/apache-ossie/).

# Apache Ossie + Dosi: A 10-Minute Semantic Layer for Your AI Agent

## TL;DR

In ten minutes, Dosi gives us four things:

- **Define metrics once.** CLI, MCP, REST, and Python all use the same definitions. Switching Agents does not mean teaching the metric layer again.
- **Check another SQL dialect.** Compile the same monthly order totals for DuckDB, MySQL and Oracle.
- **Every answer has a source.** You can inspect the generated SQL and the metric definition, so when something is wrong, you know where to look.
- **"Why" is computed by the engine.** Attribution is not just an Agent guessing from a few query results, and the decomposition can reconcile back to the total.

![Dosi as a semantic compiler: one Apache Ossie YAML model in, SQL for DuckDB, Postgres, MySQL, Snowflake, ClickHouse, Trino and StarRocks out, with metrics Q&A and attribution in Claude Code](/images/apache-ossie-dosi-quickstart/dosi-ossie-yaml-to-sql.png)

*One semantic model. Many SQL dialects.*

This is a 10-minute Quick Start for [Dosi](/solutions/semantic-layer/), a native execution engine for [Apache Ossie](https://ossie.apache.org/) — the vendor-neutral standard formerly known as OSI (see [Open Semantic Interchange, now Apache Ossie](/apache-ossie/)), whose Apache Incubator transition was announced on July 10, 2026. Dosi compiles Apache Ossie YAML semantic models into SQL for multiple database dialects, and exposes the same [semantic layer](/blog/what-is-semantic-layer/) through CLI, MCP, and APIs. Dosi is one implementation of the Apache Ossie / OSI specification, not the standard itself. Compared with letting an Agent generate SQL directly every time, Dosi gives you a more stable and consistent layer for metric definitions, joins, and calculation logic.

We'll run through the whole flow in ten minutes:

install Dosi → download a 200K-row dataset → query it from the CLI → connect Dosi to Claude Code → ask questions → and finally ask Claude why revenue dropped.

We checked the commands with [DOSI 0.2.5](https://dosi.datus.ai/release-notes/#025) and a local DuckDB file. The original Claude Code conversation used 0.1.9. You can reproduce the regional breakdown below without a production database or an agent.

> A version of this article was first published on <a href="https://medium.com/@linux.hust/apache-ossie-dosi-a-10-minute-semantic-layer-for-your-ai-agent-0a92fa1859e5" rel="nofollow noopener">Medium</a>.

## Install Dosi

You need a Linux machine (x86_64 / arm64) or a Mac with Apple Silicon. Installation is one command:

```bash
curl -fsSL https://dosi.datus.ai/install.sh | DOSI_VERSION=0.2.5 sh
```

The installer detects your CPU architecture, verifies the SHA-256 checksum, installs `dosi` and `dosi-server` into `~/.local/bin`, and puts the example Apache Ossie YAML files under `~/.local/share/dosi/examples`.

Verify the installation:

```bash
export PATH="$HOME/.local/bin:$PATH"
dosi info
```

```text
dosi       0.2.5
osi spec   0.3.0.dev0
datus-ext  1.17 (accepts 1.0 and up)
mode       datus
build      engine (DuckDB in process)
examples   /home/you/.local/share/dosi/examples
```

## Download a 200K-row dataset

The built-in example only has few orders. That is enough to verify the basic functionality, but not enough to make attribution interesting.

So we'll use a dataset with around 200K rows:

```bash
export DOSI_EXAMPLES="${XDG_DATA_HOME:-$HOME/.local/share}/dosi/examples"
export DOSI_DB=$PWD/orders.duckdb

curl -fsSL https://dosi.datus.ai/orders-200k.duckdb -o "$DOSI_DB"
```

This 2 MB file has 191,399 orders, 5,000 customers and 500 products. We’ll use `orders` and `customers`. The bundled model also lists metrics that need `order_lines`, which this download omits. Stick to the order-level metrics for this exercise.

The dataset is generated with `hash()` rather than `random()`. It also contains two intentionally planted signals. We won't reveal them yet — later we'll let attribution find them.

## Query it from the CLI

First, see what metrics are defined in the model:

```bash
dosi list metrics --model "$DOSI_EXAMPLES/orders/model.yaml"
```

```text
NAME              KIND        DATASETS          DESCRIPTION
revenue           aggregate   orders            Total order amount
order_count       aggregate   orders            Number of orders
unique_customers  aggregate   orders            Distinct purchasing customers
avg_order_value   ratio       orders            Revenue per order (ratio)
total_margin      expression  order_lines, orders  Revenue minus cost (expression over two aggregates)
...
```

Pay attention to `KIND`.

Dosi does not store a metric as just a SQL string. It understands the algebraic type of each metric. Ratios cannot simply be added together, and cross-table expressions cannot always be calculated by joining everything first. The metric type also determines how attribution works later.

Now run a query:

```bash
dosi query --model "$DOSI_EXAMPLES/orders/model.yaml" \
  --metrics revenue,order_count,avg_order_value \
  --group-by customers.region --order -revenue \
  --execute --db "$DOSI_DB"
```

```text
region  revenue      order_count  avg_order_value
north   5390777.27   52610        102.47
east    5141251.25   50324        102.16
south   4866115.57   47831        101.74
west    4190772.79   40634        103.13
```

`region` lives in the `customers` table, while the metrics come from `orders`. The join relationship is already defined in the model, so you don't need to write it in the query.

Remove `--execute` and Dosi will only compile the SQL without running it. Change `--dialect`, and the same semantic query becomes SQL for different databases. For example, this query grouped by month:

```bash
dosi query --model "$DOSI_EXAMPLES/orders/model.yaml" \
  --metrics revenue,order_count \
  --group-by orders.order_date:month --dialect mysql
```

compiles differently per database:

```sql
-- duckdb
SELECT CAST(DATE_TRUNC('MONTH', orders.order_date) AS DATE) AS order_date__month, ...

-- mysql
SELECT CAST(DATE_FORMAT(orders.order_date, '%Y-%m-01') AS DATETIME(6)) AS __order_date__month, ...

-- oracle
SELECT CAST(CAST(TRUNC(orders.order_date, 'MM') AS TIMESTAMP(6)) AS DATE) AS order_date__month, ...
```

The same concept — "group by month" — has different implementations across databases. Dosi currently supports <a href="https://dosi.datus.ai/connectors/" rel="nofollow noopener">multiple SQL dialects</a>, so these differences are handled by the compiler instead of being maintained as separate SQL templates.

## Connect Dosi to Claude Code

Dosi comes with an <a href="https://dosi.datus.ai/mcp/" rel="nofollow noopener">MCP Server</a>, so there is no extra adapter to install.

Start it in the background and suppress the logs. This lets us continue using the same terminal, without having to re-export the environment variables:

```bash
dosi-server \
  --model "$DOSI_EXAMPLES/orders/model.yaml" \
  --db "$DOSI_DB" >/dev/null 2>&1 &
```

Now register the MCP server:

```bash
claude mcp add --transport http dosi http://127.0.0.1:8081/mcp
claude mcp list
```

```text
dosi: http://127.0.0.1:8081/mcp (HTTP) - ✔ Connected
```

Look for `list_metrics` and `query_metrics` when you ask for the numbers. To break a change down by region, the agent can call `attribute_dimensions`. See the [DOSI MCP guide](/blog/dosi-mcp-semantic-layer-for-agents/) if your client still uses older tool names.

## Ask questions

Now start Claude Code, then ask:

```text
What are revenue and average order value by region?
```

Here is a possible output:

```text
| Region | Revenue      | Avg Order Value | Orders |
|--------|--------------|-----------------|--------|
| north  | 5,390,777.27 | 102.47          | 52,610 |
| east   | 5,141,251.25 | 102.16          | 50,324 |
| south  | 4,866,115.57 | 101.74          | 47,831 |
| west   | 4,190,772.79 | 103.13          | 40,634 |

- The revenue difference is mainly driven by order volume, not average order value.
  AOV is almost identical across the four regions, with a range of only about 1.4%.
  Order volume ranges from 40.6K in west to 52.6K in north, a difference of around 29%.

- west has the highest AOV but the lowest revenue. Value per order is not the problem;
  traffic/order volume is.

- Metric definitions: revenue = revenue (sum of order amount);
  avg_order_value = revenue / order count, not value per customer.
  Region comes from customers.region and is joined through orders.customer_id.
```

The numbers are exactly the same as the CLI results above, because both use the same engine and the same metric definitions.

Claude Code mainly needs to understand that "revenue," "average order value," and "region" map to specific Metrics and Dimensions. SQL compilation and execution are handled by Dosi.

The metric definitions in the explanation also come from the semantic model instead of being reinvented by Claude.

So far we have solved the first problem: getting the number right.

But the more common question behind a dashboard is:

## Why did it drop?

Without leaving Claude Code, ask:

```text
Revenue dropped significantly in Q2 2024 compared with Q1.
Help me understand why.
```

Here’s an excerpt from the original **0.1.9** session. Claude made 11 tool calls in 98 seconds. Keep the regional figures in mind. The product breakdown depended on the older model’s join path.

```text
This is exactly what the attribution tool is for. Let me load it and compare
Q2 2024 against Q1 2024.
I'll run attribution on revenue, comparing Q1 2024 (baseline) against Q2 2024
(current), across the candidate dimensions.

  Called dosi

Revenue fell $1.57M (−14.8%) Q1→Q2 2024 ($10.58M → $9.01M). The attribution
shows the drop is not broad-based — it's concentrated in three overlapping
signals. Let me confirm whether they're the same story by drilling into the
intersection.

  Called dosi 2 times

The drop has a clear epicenter. Here's what the data says.

Headline

Revenue fell $1.57M (−14.8%), but this wasn't broad-based. The West region
alone accounts for $1.02M — 65% — of the entire company's decline, collapsing
~39% while the other three regions each dipped only 6–8%.

What actually happened in the West

Two compounding problems, both in West:

┌───────────────────┬─────────┬─────────┬────────┐
│       West        │ Q1 2024 │ Q2 2024 │ Change │
├───────────────────┼─────────┼─────────┼────────┤
│ Completed revenue │  $2.39M │  $1.14M │   −52% │
├───────────────────┼─────────┼─────────┼────────┤
│ Completed orders  │  22,503 │  11,617 │   −48% │
├───────────────────┼─────────┼─────────┼────────┤
│ Cancelled orders  │   2,019 │   4,495 │  +123% │
├───────────────────┼─────────┼─────────┼────────┤
│ Cancellation rate │    8.2% │   27.9% │  ~3.4× │
└───────────────────┴─────────┴─────────┴────────┘

- Order volume roughly halved — completed orders dropped from 22.5K to 11.6K.
- Cancellations more than doubled on top of that. Nearly 1 in 3 West orders
  now cancels, vs. 1 in 12 last quarter.

Company-wide this shows up as the top-ranked signal in attribution: completed
revenue −$1.75M, partly masked by cancelled revenue rising +$174K (the tool
flagged these offsetting deltas). Average order value on completed orders
barely moved (~$106 → ~$98), so this is a volume + cancellation problem, not a
pricing one.

The secondary signal: electronics

Electronics fell across every region (−$892K, the largest category drop), but
again worst in the West:

┌─────────────────────┬───────┬───────┬────────┐
│ Electronics revenue │  Q1   │  Q2   │ Change │
├─────────────────────┼───────┼───────┼────────┤
│ West                │ $652K │ $320K │   −51% │
├─────────────────────┼───────┼───────┼────────┤
│ North               │ $702K │ $514K │   −27% │
├─────────────────────┼───────┼───────┼────────┤
│ East                │ $681K │ $487K │   −28% │
├─────────────────────┼───────┼───────┼────────┤
│ South               │ $645K │ $467K │   −28% │
└─────────────────────┴───────┴───────┴────────┘

So there are two distinct stories: a broad ~28% electronics softening
(possibly supply, pricing, or seasonal), plus a West-specific operational
breakdown — volume loss and a cancellation spike — that dominates the total.
```

One detail in that answer changes the interpretation. This model counts cancelled orders in `revenue`. A spike in cancellations warrants investigation, but it cannot by itself explain a fall in that total.

### Check the regional breakdown in DOSI 0.2.5

Ask which region accounted for the largest share of the decline. Use the same two quarters as the agent. Each period includes its start date and excludes its end date.

```bash
dosi attribute-dimensions --model "$DOSI_EXAMPLES/orders/model.yaml" \
  --metric revenue --dimensions customers.region \
  --baseline 2024-01-01..2024-04-01 --current 2024-04-01..2024-07-01 \
  --db "$DOSI_DB"
```

Check for `status: complete`. The root of `tree` holds the total and its children hold each region. Here are the figures rounded to cents.

| Period | All regions | West |
| --- | ---: | ---: |
| Q1 2024 | $10,579,943.81 | $2,605,830.14 |
| Q2 2024 | $9,008,973.07 | $1,584,942.65 |
| Change | −$1,570,970.74 | −$1,020,887.49 |

**West accounted for 65% of the decline.** Divide West’s change by the total change to check the share. To verify the underlying amounts, query revenue by quarter and region and sum the four regions in each quarter.

```bash
dosi query --model "$DOSI_EXAMPLES/orders/model.yaml" \
  --metrics revenue --group-by orders.order_date:quarter,customers.region \
  --execute --db "$DOSI_DB"
```

Why leave out `products.category`? With the 0.2.5 orders model, adding it to this breakdown returns `fan_out_risk`. An order can have several lines, so attributing the whole order amount to each product could count revenue twice. For a category breakdown, use line-level amounts and check them against the order totals before drawing conclusions.

## Summary

One important design point here is that **CLI, API and MCP are not two separate implementations**.

The MCP tool `attribute_dimensions` and the CLI command `dosi attribute-dimensions` both use the model’s definition of revenue and its relationship to customers.

CLI is convenient for humans, debugging, and CI. MCP is convenient for [Agents](/blog/what-is-data-agent/), API is suitable for BI & Services. But there is only one set of metric definitions, one SQL compiler, and one attribution engine underneath all of them.

That is also why attribution belongs in the semantic layer instead of in an Agent prompt.

In ten minutes, Dosi gives us four things:

- **Define metrics once.** CLI, MCP, REST, and Python all use the same definitions. Switching Agents does not mean teaching the metric layer again.
- **Check another SQL dialect.** Compile the same monthly order totals for DuckDB, MySQL and Oracle.
- **Every answer has a source.** You can inspect the generated SQL and the metric definition, so when something is wrong, you know where to look.
- **"Why" is computed by the engine.** Attribution is not just an Agent guessing from a few query results, and the decomposition can reconcile back to the total.

Documentation:

1. <a href="https://dosi.datus.ai/" rel="nofollow noopener">https://dosi.datus.ai/</a>
2. <a href="https://dosi.datus.ai/agents/claude-code/" rel="nofollow noopener">https://dosi.datus.ai/agents/claude-code/</a>
3. <a href="https://dosi.datus.ai/attribution/" rel="nofollow noopener">https://dosi.datus.ai/attribution/</a>

If you want know more about how to create semantic model with Agents, try <a href="https://datus.ai/" rel="nofollow noopener">datus.ai</a>, and we have a commercial solution for data teams, see <a href="https://studio.datus.ai/overview" rel="nofollow noopener">Datus Studio</a>.

## Frequently asked questions

### Do I need a warehouse to try this?

No. The whole tutorial runs on a local DuckDB database, so you don't need to connect to production. The dataset is a 2 MB file with 191K orders, 5,000 customers and 500 products, and its tables and columns match the built-in `orders` model — so there is no semantic model to modify either.

### Will my numbers match the ones in this article?

With the linked file and version, the regional totals should match to the cent. The agent narrative will not match word for word — in one actual run Claude made 11 tool calls in 98 seconds, and another run may explore in a different order. That is exactly why the deterministic parts belong in the engine and the open-ended exploration belongs in the model.

### Why does `KIND` matter in the metric list?

It tells you how to combine values. Add the four regions’ revenue to get the total. To get average order value, divide that total by the combined order count. Averaging four regional averages gives a small region as much weight as a large one.

### How is this different from letting an Agent write SQL against my database?

An Agent can write the exploratory SQL itself, but the more queries it runs, the easier it becomes for definitions to drift or for the final contributions to stop reconciling with the total. Here the join between `orders` and `customers` comes from the model, the metric definitions in the explanation come from the semantic model instead of being reinvented, and the CLI and the Agent return identical numbers because they share one engine.

### Why is attribution part of the semantic layer rather than the prompt?

You can ask the agent to explain the drop, then reproduce the regional contributions with the CLI. Their sum should match the change in revenue. That check establishes where the decline occurred. Finding the cause still takes investigation.

### Do I have to rewrite metric definitions when I change database?

Try compiling the same request with a different `--dialect`. The monthly date expression above changes while the definition stays the same. Before switching, check the target’s [execution support](https://dosi.datus.ai/connectors/), confirm the source tables match and compare results for a closed month. The examples here only execute on DuckDB.

## Apache Ossie / OSI: official resources

- [Apache Ossie project site](https://ossie.apache.org/) — the standard's home under the Apache Software Foundation
- [Apache Ossie on GitHub](https://github.com/apache/ossie) — repository, reference converters, and examples
- [Apache Ossie core specification](https://github.com/apache/ossie/blob/main/core-spec/spec.md) — the semantic model schema
- [Apache Incubator status](https://incubator.apache.org/clutch/ossie.html) — incubation progress and governance
- ["OSI is now Apache Ossie" announcement](https://ossie.apache.org/updates/ossie-enters-apache-incubator/)

## Related articles

- [What Makes a Semantic Layer Truly AI-Native?](/blog/ai-native-semantic-layer/) — the reasoning behind this tooling
- [Dosi MCP Semantic Layer for Agents — No SQL Guessing](/blog/dosi-mcp-semantic-layer-for-agents/) — semantic MCP versus database MCP
- [Introducing Dosi: OSI-Native Semantic Layer for Metrics](/blog/introducing-dosi/) — surfaces, dialects, and structured errors
- [Apache Ossie guide](/apache-ossie/) — the spec Dosi compiles
- [MCP for Data Engineering](/blog/mcp-data-engineering/) — how MCP fits the wider data stack

For a smaller synthetic retail fixture with independent result checks, try the [verified Northstar customer-eligibility example](/blog/dosi-semantic-layer-northstar-example/).
