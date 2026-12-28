---
title: "Apache Ossie + DOSI：10 分钟给你的 AI Agent 搭好语义层"
description: "10 分钟上手 Apache Ossie 和 DOSI。安装 DOSI，用 CLI 查询本地 DuckDB 中的 19.1 万笔订单，再通过 MCP 接入 Claude Code，问问它收入为什么下滑。"
lastmod: 2026-12-18
heroImageAlt: "DOSI 将一份 Apache Ossie YAML 语义模型编译成多种 SQL 方言，供 Claude Code 查询指标、分析收入下滑的原因。"
---

# Apache Ossie + DOSI：10 分钟给你的 AI Agent 搭好语义层

动手前，如果想先了解一下背景，可以读读 [Apache Ossie 指南](/apache-ossie/)。

## 内容摘要

只要 10 分钟，DOSI 就能帮我们做到这四件事。

- **指标只需定义一次。** CLI、MCP、REST 和 Python 共用同一套定义。换个 Agent，也不用把指标口径再教一遍。
- **换数据库，指标定义不用改。** 一份 Apache Ossie YAML 模型可以编译成 16 种 SQL 方言。
- **每个答案都有出处。** 生成的 SQL 和指标定义都能查看，数字有问题就知道从哪里查起。
- **“为什么”由引擎算出来。** 做归因时，Agent 不用再凭几次查询的结果猜原因。各项贡献加起来，也能和总变化量对上。

![DOSI 充当语义编译器，输入一份 Apache Ossie YAML 模型，输出适用于 DuckDB、Postgres、MySQL、Snowflake、ClickHouse、Trino 和 StarRocks 的 SQL，并支持在 Claude Code 中进行指标问答和归因分析。](/images/apache-ossie-dosi-quickstart/dosi-ossie-yaml-to-sql.png)

*一份语义模型，多种 SQL 方言。*

这篇教程带你用 10 分钟上手 [DOSI](/solutions/semantic-layer/)。DOSI 是 [Apache Ossie](https://ossie.apache.org/) 的原生执行引擎。Apache Ossie 是一项不依赖特定厂商的标准，原名 OSI（参见 [Open Semantic Interchange，现已更名为 Apache Ossie](/apache-ossie/)）。2026 年 7 月 10 日，项目宣布进入 Apache 孵化器。DOSI 能把 Apache Ossie YAML 语义模型编译成 16 种数据库的 SQL 方言，并通过 CLI、MCP 和 API 提供同一套[语义层](/blog/what-is-semantic-layer/)。Apache Ossie / OSI 定义了标准，DOSI 是这套标准的一种实现。相比每次都让 Agent 直接生成 SQL，用 DOSI 管理指标定义、表间关联和计算逻辑，口径更稳定，也更容易保持一致。

接下来，我们用 10 分钟走完这个流程。

安装 DOSI → 下载一份 20 万行的数据集 → 用 CLI 查询 → 把 DOSI 接入 Claude Code → 提问 → 最后问 Claude，收入为什么下滑了？

下面的命令都可以直接复制。本教程使用 DOSI 0.1.9，全程在本地 DuckDB 数据库上运行，无须连接生产环境。

> 本文早期版本首发于 <a href="https://medium.com/@linux.hust/apache-ossie-dosi-a-10-minute-semantic-layer-for-your-ai-agent-0a92fa1859e5" rel="nofollow noopener">Medium</a>。

## 安装 DOSI

你需要一台 Linux 机器（x86_64 / arm64），或一台搭载 Apple Silicon 芯片的 Mac。安装只需一条命令。

```bash
curl -fsSL https://dosi.datus.ai/install.sh | sh
```

安装程序会自动识别 CPU 架构，核对 SHA-256 校验和，把 `dosi` 和 `dosi-server` 安装到 `~/.local/bin`，并把 Apache Ossie YAML 示例文件放在 `~/.local/share/dosi/examples` 下。

运行下面的命令，确认安装成功。

```bash
export PATH="$HOME/.local/bin:$PATH"
dosi info
```

```text
dosi       0.1.9
osi spec   0.2.0.dev0
datus-ext  1.5 (accepts 1.0 and up)
mode       datus
build      engine (DuckDB in process)
examples   /home/you/.local/share/dosi/examples
```

## 下载 20 万行的示例数据

内置示例只有几笔订单。用来验证基本功能够了，拿来做归因分析就看不出什么了。

所以这次换个数据集，大约有 20 万行。

```bash
export DOSI_EXAMPLES=~/.local/share/dosi/examples
export DOSI_DB=$PWD/orders.duckdb

curl -fsSL https://dosi.datus.ai/orders-200k.duckdb -o "$DOSI_DB"
```

文件只有 2 MB，里面有 19.1 万笔订单、5,000 位客户和 500 种商品。表和字段都与内置的 `orders` 模型一致，语义模型也就不用改了。

生成这个数据集用的是 `hash()`，没有用 `random()`。我们还特意在数据里埋了两个信号。先不揭晓，等会儿看看归因分析能不能把它们找出来。

## 用 CLI 查询

先看看模型里定义了哪些指标。

```bash
dosi list metrics --model $DOSI_EXAMPLES/orders/model.yaml
```

```text
NAME              KIND        DATASETS          DESCRIPTION
revenue           aggregate   orders            Total order amount
order_count       aggregate   orders            Number of orders
unique_customers  aggregate   orders            Distinct purchasing customers
avg_order_value   ratio       orders            Revenue per order (ratio)
total_margin      expression  orders, products  Revenue minus cost (expression over two aggregates)
```

注意看 `KIND` 这一列。

在 DOSI 里，指标不只是一段 SQL 字符串。DOSI 还理解每个指标的代数类型。比率不能直接相加，跨表表达式也不一定能先把所有表关联起来再算。指标类型还会决定后面怎么做归因。

现在跑一次查询。

```bash
dosi query --model $DOSI_EXAMPLES/orders/model.yaml \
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

`region` 在 `customers` 表里，几个指标则来自 `orders` 表。模型里已经定义了两张表的关联关系，写查询时就不用再写一遍了。

去掉 `--execute`，DOSI 就只编译 SQL，不执行。改一下 `--dialect`，同一条语义查询就能生成适用于不同数据库的 SQL。拿下面这条按月分组的查询举例。

```bash
dosi query --model $DOSI_EXAMPLES/orders/model.yaml \
  --metrics revenue,order_count \
  --group-by orders.order_date:month --dialect mysql
```

针对不同的数据库，编译结果各不相同。

```sql
-- duckdb
SELECT DATE_TRUNC('MONTH', orders.order_date) AS order_date__month, ...

-- mysql
SELECT STR_TO_DATE(DATE_FORMAT(orders.order_date, '%Y-%m-01'), '%Y-%m-%d') AS ..., ...

-- oracle
SELECT TRUNC(orders.order_date, 'MM') AS order_date__month, ...
```

同样是“按月分组”，每个数据库的写法都不一样。DOSI 目前支持 <a href="https://dosi.datus.ai/connectors/" rel="nofollow noopener">16 种 SQL 方言</a>。这些差异由编译器处理，省去了为每种数据库单独维护 SQL 模板的工作。

## 把 DOSI 接入 Claude Code

DOSI 自带 <a href="https://dosi.datus.ai/mcp/" rel="nofollow noopener">MCP 服务器</a>，无须额外安装适配器。

让它在后台运行，并关闭日志输出。这样就能继续用当前终端，环境变量也不用重新设置。

```bash
dosi-server \
  --model $DOSI_EXAMPLES/orders/model.yaml \
  --db "$DOSI_DB" >/dev/null 2>&1 &
```

接着注册 MCP 服务器。

```bash
claude mcp add --transport http dosi http://127.0.0.1:8081/mcp
claude mcp list
```

```text
dosi: http://127.0.0.1:8081/mcp (HTTP) - ✔ Connected
```

`claude mcp list` 会实际连接服务器，顺便就能做一次简单的健康检查。DOSI 提供的工具涵盖了从列出指标（`list_metrics`）到指标归因（`attribute_metric`）的各个环节。

## 开始提问

现在启动 Claude Code，问它下面这个问题。

```text
What are revenue and average order value by region?
```

你可能会看到这样的回答。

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

这些数字和前面用 CLI 查出来的完全一样。两边用的是同一个引擎、同一套指标定义。

Claude Code 主要负责弄清楚“收入”“平均订单金额”和“地区”分别对应哪些指标和维度。SQL 的编译和执行交给 DOSI。

回答里解释指标口径的部分也直接来自语义模型，Claude 不用自己再定义一遍。

到这里，我们解决了第一个问题，就是把数算对。

但大家看着报表，更常问的是下面这个问题。

## 收入为什么下滑了？

直接在 Claude Code 里接着问。

```text
Revenue dropped significantly in Q2 2024 compared with Q1.
Help me understand why.
```

这次，Claude Code 会调用 DOSI 的归因工具，再根据归因结果继续下钻。

有一次实际运行时，Claude 在 98 秒内调用了 11 次工具。下面摘录了部分结果。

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

Claude Code 找到了我们事先埋下的两个信号，分别量化了两者的影响。它还注意到，`revenue` 这个指标把已取消的订单也算了进去。

按传统做法，回答这个问题要跑一长串探索性查询。先算出两个时期的总额，再逐个维度比较，把只在其中一个时期出现的分组也对齐，最后算出每个分组对总变化量的贡献。

Agent 自己也能写这些 SQL，但查询跑得越多，前后的口径就越容易变，最后各项贡献加起来也越容易和总变化量对不上。

DOSI 把这一步做成了语义层的一项基本操作。

Claude Code 刚才调用的 `attribute_metric`，在 CLI 里就对应下面这条命令。

```bash
dosi --model $DOSI_EXAMPLES/orders/model.yaml attribute \
  --metric revenue --dimensions customers.region,products.category \
  --baseline 2024-01-01..2024-04-01 --current 2024-04-01..2024-07-01 \
  --db "$DOSI_DB"
```

它直接返回结构化结果。

```json
{
  "metric": "revenue",
  "strategy": "term_wise",
  "total_change": {
    "baseline_value": 10579943.81,
    "current_value": 9008973.07,
    "delta": -1570970.74,
    "pct_change": -14.85
  },
  "dimension_ranking": [
    { "dimension": "customers.region",  "score": 0.650 },
    { "dimension": "products.category", "score": 0.568 }
  ],
  "top_dimension_values": [
    {
      "dimension": "customers.region",
      "value": "west",
      "delta": -1020887,
      "contribution_pct": 65.0,
      "drill_down": { "where_sql": "customers.region = 'west'" }
    },
    {
      "dimension": "products.category",
      "value": "electronics",
      "delta": -891722,
      "contribution_pct": 56.8
    }
  ]
}
```

只调用一次就能看出，收入减少了 157 万（-14.8%）。按地区看，影响最大的是 `west`，按品类看，影响最大的是 `electronics`。

每个分组还可以返回 `drill_down.where_sql`，Agent 能直接复用这个筛选条件继续往下查。返回结果里还有 `reconciliation`，用来核对分解后的各项贡献加起来是否等于总变化量。

比率指标的归因方法又不一样。

比如，平均订单金额从 105.97 降到 98.40（-7.1%）。DOSI 可以把这次变化拆成结构变化的影响（`mix_effect`）和各组平均订单金额变化的影响（`rate_effect`）。这次，`mix_effect` 只有 -0.02，`rate_effect` 则是 -7.54。电子产品的平均订单金额从 97.08 降到了 70.30，订单占比却几乎没变，只从 0.277 变到了 0.278。

## 总结

有个设计上的细节很重要。**CLI、API 和 MCP 共用同一套实现。**

刚才在 Claude Code 里用的 `attribute_metric` 工具和手动执行的 `dosi attribute` 命令，走的是同一个语义引擎。`compile_sql` 和 `run_query` 也一样。

CLI 适合手动操作，也适合调试和 CI。MCP 方便 [Agent](/blog/what-is-data-agent/) 调用，API 适合 BI 和其他服务。所有入口背后都只有一套指标定义、一个 SQL 编译器和一个归因引擎。

这也是为什么我们把归因放在语义层里，没有把它写进 Agent 的提示词。

只要 10 分钟，DOSI 就能帮我们做到这四件事。

- **指标只需定义一次。** CLI、MCP、REST 和 Python 共用同一套定义。换个 Agent，也不用把指标口径再教一遍。
- **换数据库，指标定义不用改。** 一份 Apache Ossie YAML 模型可以编译成 16 种 SQL 方言。
- **每个答案都有出处。** 生成的 SQL 和指标定义都能查看，数字有问题就知道从哪里查起。
- **“为什么”由引擎算出来。** 做归因时，Agent 不用再凭几次查询的结果猜原因。各项贡献加起来，也能和总变化量对上。

相关文档

1. <a href="https://dosi.datus.ai/" rel="nofollow noopener">https://dosi.datus.ai/</a>
2. <a href="https://dosi.datus.ai/agents/claude-code/" rel="nofollow noopener">https://dosi.datus.ai/agents/claude-code/</a>
3. <a href="https://dosi.datus.ai/attribution/" rel="nofollow noopener">https://dosi.datus.ai/attribution/</a>

想进一步了解如何用 Agent 创建语义模型，可以试试 <a href="https://datus.ai/" rel="nofollow noopener">datus.ai</a>。我们也为数据团队提供了商业解决方案，详见 <a href="https://studio.datus.ai/overview" rel="nofollow noopener">Datus Studio</a>。

## 常见问题

### 试用 DOSI 需要数仓吗？

不需要。整个教程都在本地 DuckDB 数据库上运行，无须连接生产环境。数据集只有 2 MB，包含 19.1 万笔订单、5,000 位客户和 500 种商品。表和字段都与内置的 `orders` 模型一致，语义模型也不用改。

### 我跑出来的数字会和文中一样吗？

CLI 的结果会一样。我们用 `hash()` 生成数据，没有用 `random()`，所以结果是确定的。Agent 的回答则不会逐字相同。有一次实际运行时，Claude 在 98 秒内调用了 11 次工具，再跑一次，探索的顺序可能就变了。这正是我们把确定性计算交给引擎，把开放式探索留给模型的原因。

### 指标列表里的 `KIND` 为什么重要？

因为 DOSI 不会把指标简单地存成一段 SQL 字符串，它还理解每个指标的代数类型。比率不能直接相加，跨表表达式也不一定能先把所有表关联起来再算。指标类型还决定了归因时怎么拆解指标。`revenue` 用的是 `term_wise`，而 `avg_order_value` 这样的比率指标会拆成 `mix_effect` 和 `rate_effect`。

### 这和让 Agent 直接对着数据库写 SQL 有什么区别？

Agent 自己也能写探索性查询，但查询跑得越多，前后的口径就越容易变，最后各项贡献加起来也越容易和总变化量对不上。在这个例子里，`orders` 和 `customers` 怎么关联由模型定义，回答里解释的指标口径也直接来自语义模型。CLI 和 Agent 共用同一个引擎，所以查出来的数字完全一样。

### 为什么把归因放在语义层，而不写进提示词？

因为 CLI、API 和 MCP 共用同一套实现。Agent 调用的 `attribute_metric` 工具和手动执行的 `dosi attribute` 命令走的是同一个语义引擎，背后只有一套指标定义、一个 SQL 编译器和一个归因引擎。返回结果里的 `reconciliation` 还会核对分解结果和总变化量能否对上。光靠提示词保证不了这一点。

### 换数据库时，指标定义要重写吗？

不用。一份 Apache Ossie YAML 模型能编译成 16 种 SQL 方言。改一下 `--dialect`，或者换个数据库连接，模型可以原封不动。“按月分组”在不同数据库里有不同的写法，编译器会处理这些差异，不用单独维护多份 SQL 模板。

## Apache Ossie / OSI 官方资源

- [Apache Ossie 项目官网](https://ossie.apache.org/)——该标准在 Apache 软件基金会的主页
- [Apache Ossie 的 GitHub 仓库](https://github.com/apache/ossie)——项目代码、参考转换器和示例
- [Apache Ossie 核心规范](https://github.com/apache/ossie/blob/main/core-spec/spec.md)——语义模型的结构定义
- [Apache 孵化状态](https://incubator.apache.org/clutch/ossie.html)——孵化进展与治理
- [“OSI 现已更名为 Apache Ossie”公告](https://ossie.apache.org/updates/ossie-enters-apache-incubator/)

## 延伸阅读

- [什么样的语义层才算真正为 AI 而生？](/blog/ai-native-semantic-layer/)——这套工具背后的设计思路
- [面向 Agent 的 DOSI MCP 语义层，让 Agent 不用再猜 SQL 怎么写](/blog/dosi-mcp-semantic-layer-for-agents/)——语义层 MCP 与数据库 MCP 的区别
- [认识 DOSI：面向指标的 OSI 原生语义层](/blog/introducing-dosi/)——调用方式、SQL 方言和结构化错误
- [Apache Ossie 指南](/apache-ossie/)——DOSI 编译模型所依据的规范
- [数据工程中的 MCP](/blog/mcp-data-engineering/)——MCP 在整个数据技术栈中的位置

想试试规模更小、又能独立核对结果的模拟零售数据，可以看看[经过验证的 Northstar 客户资格判定示例](/blog/dosi-semantic-layer-northstar-example/)。
