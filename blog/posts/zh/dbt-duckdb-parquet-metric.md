---
title: "用 DuckDB 和 dbt 处理每周 Parquet 文件里的重复订单"
description: "每周收到一批 Parquet 文件，上周的订单又出现了，该算哪一周？下载两期样例，用 DuckDB 和 dbt 处理重发、改价和冲突，再用 SQL 核对 DOSI 的销售额。"
heroImageAlt: "一只橡皮鸭站在两叠周报上，红线把两份文件里的同一笔订单连到一条已核对的记录。"
lastmod: 2026-12-31
---

# 用 DuckDB 和 dbt 处理每周 Parquet 文件里的重复订单

周一打开报表，上周销售额少了 15 美元。没人改过报表，倒是周五来的文件里有一笔旧订单改了价。这笔差额该算在上周，还是本周？已经结账的周报还能改吗？

负责销售周报的人得先想清楚两件事。每笔订单该算哪个版本？改价该记在哪一周？用 DuckDB 能查到每行记录来自哪份 Parquet 文件。把规则写进 dbt，每次收到新文件都能检查有没有意外。

## 内容摘要

假设你要看的是**按下单周统计的订单最新金额**，先核对同一订单、同一版本的记录是否一致，再取每笔订单的最高版本，只统计其中已完成的订单。最后逐周对账，选几笔能手算出结果的订单来验证。

[下载两期 Parquet 文件、dbt 项目和 DOSI 核对脚本](/examples/dbt-duckdb-parquet-metric/weekly-orders.zip)。五行数据都是模拟的，也可以单独下载[第一周](/examples/dbt-duckdb-parquet-metric/week-1.parquet)和[第二周](/examples/dbt-duckdb-parquet-metric/week-2.parquet)的文件。

<div id="read-the-files-together-and-keep-the-filename" class="legacy-heading-anchor" aria-hidden="true"></div>

## 如何用 DuckDB 读取每周的 Parquet 文件并追踪每行来源？

用 DuckDB 的 `read_parquet('data/*.parquet')` 读取每周文件，再选出 `filename` 列，就能查到每笔订单来自哪份文件。

每周收到的可能是新增交易、全量快照，也可能包含历史更正。决定用什么字段去重前，先问发文件的同事一个问题。同一笔订单又出现了，新记录是要替换旧记录，还是要再收一笔钱？

这里每次更正都发一条完整的记录，订单号不变，版本号递增。金额单位为美元。文件送达日期告诉我们什么时候知道了这次变化，下单日期决定金额归到哪一周。

| 文件 | 订单 | 版本 | 下单日期 | 状态 | 金额（美元） |
| --- | --- | --- | --- | --- | ---: |
| 第一周 | 101 | 1 | 12 月 1 日 | 已完成 | 60 |
| 第一周 | 102 | 1 | 12 月 3 日 | 已完成 | 40 |
| 第二周 | 102 | 2 | 12 月 3 日 | 已完成 | 25 |
| 第二周 | 103 | 1 | 12 月 8 日 | 已完成 | 60 |
| 第二周 | 104 | 1 | 12 月 9 日 | 已取消 | 15 |

下载包里的第一条查询用 <a href="https://duckdb.org/docs/stable/data/parquet/overview" rel="nofollow noopener">DuckDB 的 Parquet 读取函数</a>匹配文件，同时保留文件名。两条记录对不上时，能准确告诉上游同事需要检查哪两个文件。

```sql
select order_id, revision, order_date, amount, status, filename
from read_parquet('data/*.parquet')
```

两份文件都能顺利读进来。把已完成的行直接相加，得到 **185 美元**。其中订单 102 就贡献了 65 美元，可顾客从来没下过一笔 65 美元的单。

<div id="decide-which-version-of-an-order-counts" class="legacy-heading-anchor" aria-hidden="true"></div>

## 计算每周销售额时应采用哪个订单版本？

如果每个新版本都完整替换旧订单，先按订单号取最高版本，再筛选已完成的订单。

用 `SELECT DISTINCT` 会留下订单 102 的两个版本，因为金额不同。换成 `SUM(DISTINCT amount)` 又会少算一笔生意，因为两笔不同的订单恰好都是 60 美元。这里要按订单号判断。

<figure><picture><source media="(max-width: 600px)" srcset="/images/dbt-duckdb-parquet-metric/check-zh-mobile.svg"><img src="/images/dbt-duckdb-parquet-metric/check-zh.svg" alt="订单 102 在第二批文件里从 40 美元改为 25 美元，和订单 101 合计，第一周销售额为 85 美元。" loading="lazy" decoding="async"></picture><figcaption>改价记录随第二批文件送达。顾客在第一周下单，所以应从第一周的销售额里扣掉 15 美元。</figcaption></figure>

借助 <a href="https://github.com/duckdb/dbt-duckdb" rel="nofollow noopener">dbt-duckdb 适配器</a>，我们用一个模型保留输入记录，另一个模型挑出当前版本。下面是 `models/current_orders.sql` 的内容。

```sql
{{ config(materialized='table') }}
select order_id, revision, order_date, amount, status
from {{ ref('order_revisions') }}
qualify row_number() over (
  partition by order_id order by revision desc
) = 1
```

<a href="https://duckdb.org/docs/stable/sql/query_syntax/qualify" rel="nofollow noopener">DuckDB 的 QUALIFY 子句</a>让我们在每笔订单里只留版本号最高的那一行。这样即使旧文件晚到，也不会把新版本冲掉。

这里刻意没筛选订单状态。假设一笔订单先完成、后取消，提前过滤掉取消记录，旧版本就会被重新计入销售额。所以要**先选版本，再判断这笔销售是否成立**。

<div id="a-unique-order-id-can-still-hide-a-bad-answer" class="legacy-heading-anchor" aria-hidden="true"></div>

## 为什么 dbt 的订单号唯一性测试会漏掉金额冲突？

模型只保留一行后，即使输入里同一订单的同一版本有两个金额，输出表的订单号仍然唯一。假设两份文件都写着订单 102 的第 2 版，一份是 25 美元，另一份是 26 美元。只按版本排序，两条记录都有可能入选。

所以最重要的一项检查要放在输入端。下面这条 <a href="https://docs.getdbt.com/docs/build/data-tests" rel="nofollow noopener">dbt 数据测试</a>专门找同一订单、同一版本却有不同业务含义的记录。两份文件里完全相同的记录可以通过。

```sql
select order_id, revision
from {{ ref('order_revisions') }}
group by order_id, revision
having count(distinct (order_date, amount, status)) > 1
```

项目还检查空值、允许的状态和输出的订单号唯一性。我们加入那条 26 美元的记录后，<a href="https://docs.getdbt.com/reference/commands/build" rel="nofollow noopener">dbt build</a> 的版本冲突测试失败，下游模型随即跳过。此时要暂停发布，因为旧表可能仍然可以查询。

<div id="reconcile-both-weeks-before-you-reuse-the-metric" class="legacy-heading-anchor" aria-hidden="true"></div>

## 订单改价晚到时，为什么要按下单周核对销售额？

把改价差额记到收到文件的那周，可能让两周的销售额都出错，加起来却仍然对得上。

11 月 30 日开始的那一周，订单 101 加上改价后的 102，合计 **85 美元**。12 月 7 日开始的那一周，订单 103 贡献 **60 美元**。订单 104 已取消。两周共 **145 美元**。

如果到第二周才扣掉 15 美元，两周就变成 100 和 45 美元，合计还是 145 美元。示例里的 `reconcile_weekly.sql` 会逐周核对金额，缺一周或多一周也会报错。换成自己的数据时，可以把两个固定值替换成独立核对过的周汇总或一小组已知订单。

## 为什么分析师和 AI Agent 查同一张 dbt 表，销售额却不一样？

分析师按惯例排除了已取消的订单，Agent 却可能把去重后的订单全部算进去。直接加总 `current_orders` 的 4 笔订单得到 **160 美元**。减去那笔已取消的 15 美元订单，就只剩 **145 美元**。即使数据已经去重，问 Agent “销售额是多少”时，也得让它知道哪些订单算销售。

如果只维护一张定时更新的周报，经过测试的 dbt 模型加一条保存好的 SQL 通常就够了。如果计算口径分散在历史查询和业务文档里，可以把[这些上下文交给 Datus Agent](/blog/semantic-model-from-application-code/)，生成语义模型初稿。选一笔确认已取消的订单，和销售团队一起对照 Reference SQL，确认口径后再复用。

<div id="run-the-same-check-with-dosi" class="legacy-heading-anchor" aria-hidden="true"></div>

## 什么时候值得让分析师和 AI Agent 共用 DOSI 销售指标？

销售周报和 Agent 的日常问答反复用到同一个已完成订单口径时，就值得把它定义成一个[共享指标](/solutions/semantic-layer/)。订单版本仍由 dbt 选择。[下载示例项目](/examples/dbt-duckdb-parquet-metric/weekly-orders.zip)，查看 `sales.yaml` 中基于 `current_orders` 定义的 `orders.completed_sales`。通过 [DOSI Python API](https://dosi.datus.ai/python/) 在 [DuckDB](https://dosi.datus.ai/connectors/duckdb/) 上查询，就能同时核对总额和每个下单周的销售额。

解压后进入 `weekly-orders` 目录，在 macOS 或 Linux 上使用 Python 3.12 运行以下命令。

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
dbt build --profiles-dir . && python check.py
```

实测环境为 macOS arm64、Python 3.12.14、dbt Core 1.12.8、dbt-duckdb 1.12.0、DuckDB 1.5.6 和 dosi-engine 0.2.5。建议保留示例指定的 DuckDB 版本。我们试过用 DuckDB 2.0.1 创建默认数据库文件，这版 DOSI 内置的引擎无法读取。

10 项 dbt 数据测试都通过了。运行 `check.py` 后，DOSI 和独立 SQL 得到的两周销售额都是 **85 美元和 60 美元**，合计 **145 美元**。下面是 DOSI 按下单周查询时实际生成的 SQL。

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

我们在一份测试用的 dbt 结果表里，把订单 102 的下单日期挪到了第二周。两条查询的结果仍然一致，都变成了 60 美元和 85 美元。脚本能发现这个错误，因为它还会逐周对照事先手算的金额。

把 `data/week-2.parquet` 复制一份，命名为 `data/retry.parquet`，重新运行最后一行命令。我们模拟重发后，原始记录加总变成了 270 美元，两周核对后的销售额仍是 85 美元和 60 美元。README 还给出了如何制造 26 美元版本冲突的步骤。

这两种情况，你希望周一早上收到哪一种告警？把文件重发留作应当通过的测试，把版本冲突留作应当阻止发布的测试。

## 常见问题

### DuckDB 可以直接读取多份 Parquet 文件吗？

可以。用 DuckDB 查询时，给 `read_parquet` 传入文件匹配模式即可。示例通过 dbt 把读到的行存成表，让版本检查和下游模型用同一批数据。

### 每周收文件，需要用 dbt 增量模型吗？

每周的文件不大时，用 dbt 全量重建就够了。改用增量处理后，要比较新到记录和已存记录的版本。如果只筛选最近的下单日期，就会漏掉本例中的历史更正。

<div id="what-if-the-export-contains-order-lines%3F" class="legacy-heading-anchor" aria-hidden="true"></div>

### 一笔订单有多条明细，Parquet 文件该怎么去重？

如果每次更正只替换一条明细，就用订单号和固定的明细编号一起去重。如果每次替换整张订单，先选定最新订单版本，再保留这个版本下的所有明细。

<div id="what-if-finance-has-already-closed-the-week%3F" class="legacy-heading-anchor" aria-hidden="true"></div>

### 财务关账后收到改价记录，销售周报该怎么处理？

保留财务确认过的快照，和财务约定调整项在哪一期入账。今天回看订单的最新金额，可能和上周五签字时不同。要复现关账时的数字，只能用当时已收到的记录。

## 相关文章

- [什么时候该复用已有指标](/blog/reuse-or-create-a-metric/)
- [用已知事实验证语义模型](/blog/semantic-model-validation/)
- [用 Northstar 数据跑另一个 DOSI 示例](/blog/dosi-semantic-layer-northstar-example/)
- [dbt Semantic Layer 和 MetricFlow 如何配合](/blog/dbt-semantic-layer-metricflow/)
