---
title: "用 DuckDB 和 dbt 处理每周 Parquet 文件里的重复订单"
description: "每周收到一批 Parquet 文件，上周的订单又出现了，该算哪一周？下载两期样例，用 DuckDB 和 dbt 处理重发、改价和冲突，再用 SQL 核对 DOSI 的销售额。"
heroImageAlt: "一只橡皮鸭站在两叠周报上，红线把两份文件里的同一笔订单连到一条已核对的记录。"
lastmod: 2026-12-31
---

# 用 DuckDB 和 dbt 处理每周 Parquet 文件里的重复订单

周一打开报表，上周销售额少了 15 美元。没人改过报表，倒是周五来的文件里有一笔旧订单改了价。这笔差额该算在上周，还是本周？已经结账的周报还能改吗？

用 DuckDB 读完整个文件夹，一条 SQL 就够了。更费心的是确定每笔订单该算几次、归到哪一周。用 dbt 把这两个判断写成规则，以后每次收文件都能自动检查。

## 内容摘要

假设你要看的是**按下单周统计的订单最新金额**，先核对同一订单、同一版本的记录是否一致，再取每笔订单的最高版本，只统计其中已完成的订单。最后逐周对账，选几笔能手算出结果的订单来验证。

[下载两期 Parquet 文件、dbt 项目和 DOSI 核对脚本](/examples/dbt-duckdb-parquet-metric/weekly-orders.zip)。五行数据都是模拟的，也可以单独下载[第一周](/examples/dbt-duckdb-parquet-metric/week-1.parquet)和[第二周](/examples/dbt-duckdb-parquet-metric/week-2.parquet)的文件。

## 一起读取两期文件，保留来源文件名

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

## 该算订单的哪个版本？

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

## 订单号唯一，结果也可能有错

假设又来了一份文件，说订单 102 的第 2 版是 26 美元。按版本排序照样会选出一行。即使选错了金额，输出表的唯一性检查也能通过。

所以最重要的一项检查要放在输入端。下面这条 <a href="https://docs.getdbt.com/docs/build/data-tests" rel="nofollow noopener">dbt 数据测试</a>专门找同一订单、同一版本却有不同业务含义的记录。两份文件里完全相同的记录可以通过。

```sql
select order_id, revision
from {{ ref('order_revisions') }}
group by order_id, revision
having count(distinct (order_date, amount, status)) > 1
```

项目还检查空值、允许的状态和输出的订单号唯一性。我们加入那条 26 美元的记录后，<a href="https://docs.getdbt.com/reference/commands/build" rel="nofollow noopener">dbt build</a> 的版本冲突测试失败，下游模型随即跳过。此时要暂停发布，因为旧表可能仍然可以查询。

## 先逐周对账，再复用指标

11 月 30 日开始的那一周，订单 101 加上改价后的 102，合计 **85 美元**。12 月 7 日开始的那一周，订单 103 贡献 **60 美元**。订单 104 已取消。两周共 **145 美元**。

把 15 美元的差额扣错了周，光看总额就发现不了。示例里的 `reconcile_weekly.sql` 会逐周核对金额，缺一周或多一周也会报错。换成自己的数据时，可以把两个固定值替换成独立核对过的周汇总或一小组已知订单。

## 用 DOSI 再核对一遍

分析师和 Agent 都要查已完成订单的销售额，可以共用 `current_orders` 上的一份定义。下载包里的 `sales.yaml` 把 `orders.completed_sales` 定义为已完成订单的金额之和。[DOSI Python API](https://dosi.datus.ai/python/) 把它编译成 SQL，在 [DuckDB](https://dosi.datus.ai/connectors/duckdb/) 上执行。版本选择仍由 dbt 负责。

解压后进入 `weekly-orders` 目录，在 macOS 或 Linux 上使用 Python 3.12 运行以下命令。

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
dbt build --profiles-dir . && python check.py
```

实测环境为 macOS arm64、Python 3.12.14、dbt Core 1.12.8、dbt-duckdb 1.12.0、DuckDB 1.5.6 和 dosi-engine 0.2.5。建议保留示例指定的 DuckDB 版本。我们试过用 DuckDB 2.0.1 创建默认数据库文件，这版 DOSI 内置的引擎无法读取。

10 项数据测试全部通过。以下是 DOSI 实际生成的 SQL。执行结果和直接写 SQL 核对的结果都是 145 美元。

```sql
SELECT
  SUM(orders.amount) AS "completed_sales"
FROM main.current_orders AS orders
WHERE
  orders.status = 'completed'
```

把 `data/week-2.parquet` 复制一份，命名为 `data/retry.parquet`，重新运行最后一行命令。我们模拟重发后，原始记录加总变成了 270 美元，核对后的销售额仍为 145 美元。README 还给出了如何制造 26 美元版本冲突的步骤。

这两种情况，你希望周一早上收到哪一种告警？把文件重发留作应当通过的测试，把版本冲突留作应当阻止发布的测试。

## 常见问题

### DuckDB 可以直接读取多份 Parquet 文件吗？

可以。给 `read_parquet` 传入文件匹配模式即可。示例通过 dbt 把读到的行存成表，让版本检查和下游模型用同一批数据。

### 每周收文件，需要用 dbt 增量模型吗？

文件不大时，先做全量重建。改用增量处理后，要比较新到记录和已存记录的版本。如果只筛选最近的下单日期，就会漏掉本例中的历史更正。

### 如果文件里是订单明细呢？

如果每次更正只替换一条明细，订单号和稳定的明细编号要一起用。如果每个版本都替换整张订单，就先选定订单版本，再保留这个版本下的所有明细。

### 财务已经关账了怎么办？

保留确认过的快照，和财务约定调整项如何入账。这个例子算的是今天回看这些订单值多少钱。要还原上周五财务签字时的数字，还得限定当时已经收到的记录。

## 相关文章

- [什么时候该复用已有指标](/blog/reuse-or-create-a-metric/)
- [用已知事实验证语义模型](/blog/semantic-model-validation/)
- [用 Northstar 数据跑另一个 DOSI 示例](/blog/dosi-semantic-layer-northstar-example/)
- [dbt Semantic Layer 和 MetricFlow 如何配合](/blog/dbt-semantic-layer-metricflow/)
