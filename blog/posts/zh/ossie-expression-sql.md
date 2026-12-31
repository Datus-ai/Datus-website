---
title: "Apache Ossie 0.3：用 expression.sql 写可移植指标"
description: "Apache Ossie 0.3 将指标迁移到可移植的 expression.sql、数据集级指标和 nonportable_dialects。了解如何只定义一次指标，就能在每个数仓中运行。"
lastmod: 2026-12-31
heroImageAlt: "一张紫色表达式文档分出四条路径，连接四个方言方块，并带有 expression.sql 标签。"
---

# Apache Ossie 0.3：用 expression.sql 写可移植指标

一个要在 DuckDB 和 BigQuery 上运行的指标，不应该需要两份碰巧结果一致的定义。Apache Ossie 0.3 把可移植的计算集中到一处——`expression` 对象的 `sql` 字段——并把各数仓专用的文本如实标为不可移植变体。DOSI 0.2.5 读取这种格式，并针对目标数仓求值可移植表达式。这一变化的关键不在于 YAML 长什么样，而在于引擎如今能看到什么：一条公式，而不只是某个方言的字符串。

实践中的问题不在于每个表达式能否都做到可移植——有些确实做不到——而在于你能否分辨哪些可以，以及那些必须与其他指标组合的公式是否位于可移植的一侧。本文将逐一介绍 `expression` 对象、一个完整的 `orders.revenue` 模型、数据集级指标、解析器的边界，以及如何把模型迁移到这一格式。

## 要点速览

- **Apache Ossie 0.3 以可移植 SQL 为主路径，并把 SQLite 风格的例外移入一份有名字的方言清单。** DOSI 0.2.5 可读取 `0.3.0.dev0` 模型。`expression.sql` 是 `expression` 对象内部的 `sql` 字段，不是文件。
- `expression.sql` 中存放的是 Apache Ossie SQL，也称为 `OSSIE_SQL_2026`，由 DOSI 针对不同的数仓进行翻译。`nonportable_dialects`——由 `dialects` 更名而来的列表——则存放原样发送给某一家数仓的 SQL。
- 数据集级指标让聚合可以放在它所读取的数据集之下。模型级指标可以通过 `AGG(orders.revenue)` 使用它；模型级指标则写作 `AGG(revenue)`。
- 支持 `AGG(...) FILTER (WHERE ...)`。指标表达式还可以比较、筛选和排名指标值，包括 `RANK() OVER (ORDER BY AGG(revenue) DESC)` 这样的窗口函数。
- 在 Datus 模式下，`expression.sql` 可以包含 DOSI 专属的指标表达式。DOSI 能跨数仓运行的公式，未必能被另一个 Apache Ossie 实现读取。
- 表达式语言仍有边界。请在格式升级前运行 `dosi validate --no-migrate`，并用两条迁移命令处理方言条目和较旧的 DATUS 声明。

阅读本文时，可同时参阅[表达式文档](https://dosi.datus.ai/semantics/#1-expressions)。核心思想很简单：`expression.sql` 应承载计算本身；方言条目只用于真正属于某一家数仓的部分。

## 1. Apache Ossie 0.3 带来了哪些变化

在 Apache Ossie 0.3 之前，一个表达式可以带一个名为 `dialects` 的列表：一条 Snowflake 字符串、一条 BigQuery 字符串、一条 PostgreSQL 字符串，依此类推。每个条目都是面向某一家数仓的原始 SQL。`sql` 键可以与该列表并存，但真正存放数仓专属知识的是这个列表。版本 0.3.0.dev0 把这层区分说清楚了：列表更名为 `nonportable_dialects`，而 `sql` 是由 DOSI 针对目标数仓翻译的可移植 Apache Ossie SQL。

这一区分之所以重要，是因为引擎可以解析可移植表达式。它能看见聚合、聚合之间的算术运算，以及公式读取的指标。这让公式可以复用：另一个指标可以读取它，筛选条件可以缩小它的范围，归因调用可以把它拆开。而原始方言字符串只会被原样发送给数仓。

可移植性有两层，迁移时很容易混淆。工具可以在格式之间搬运同一段 YAML 文本，那是交换；要执行 `expression.sql` 中的表达式，则需要一个实现了这门可移植语言、并能把它编译到目标数仓的引擎。因此，一份文件可以通过 schema 校验，却并非每个 Apache Ossie 消费方都能执行其中的公式。要问消费方会拿这个表达式做什么，而不只是问它能否打开文件。

## 2. expression.sql 是什么——以及不是什么

`expression.sql` 是模型对象中的一条路径，而不是放在 `model.yaml` 旁边的文件。`expression` 是一个映射；`sql` 是它的键之一。字段或指标会把计算写成 `expression: { sql: ... }`，或者采用块状写法：

```yaml
- name: revenue
  expression:
    sql: SUM(amount)
```

另一种形式是方言条目列表。每个条目把一个 `dialect` 和一个 `expression` 字符串配对：

```yaml
expression:
  nonportable_dialects:
    - dialect: SNOWFLAKE
      expression: SUM(amount)
```

一个表达式可以只有 `sql`，也可以只有非空的 `nonportable_dialects` 列表，或者两者兼有。正常情况下，读取顺序是可移植字符串优先：然后是 `OSSIE_SQL_2026` 条目，再是目标数仓对应的条目，最后是 `ANSI_SQL`。方言条目永远不会被翻译。如果一次查询读取的表达式在该数仓上没有对应的 SQL，就会得到 `no_sql_dialect` 错误。字段只带方言条目的模型仍能加载；失败发生在查询读取该表达式、而该处没有可用 SQL 的时候。对于有意设置的仅限某家数仓的例外，这种延迟失败很有用；但如果这个表达式本意是共享的，就会成为意外的惊吓。

在 Datus 模式下有一个例外值得特别注意：导出的模型可以带有一个指标的 `DOSI` 条目，当它和可移植 `sql` 字段同时存在时，`DOSI` 条目会先被读取。不要把读取顺序当作隐藏方言兜底的手段：如果方言列表里没有目标数仓的条目，可移植形式也不会挽救这次查询。

| expression 对象中的名称 | 含义 | DOSI 如何读取 |
| --- | --- | --- |
| `sql` | 可移植的 Apache Ossie SQL（`OSSIE_SQL_2026`） | 解析并翻译；正常读取顺序中的第一个 |
| `nonportable_dialects` | `{dialect, expression}` 条目的列表 | 该方言的原始 SQL；原样发送 |
| `dialects` | 同一列表的旧名称 | 读取并在加载时重命名；不要与 `nonportable_dialects` 同时写入 |
| `ANSI_SQL` 条目 | 方言列表中的兜底条目 | 原样发送；在目标方言之后读取 |
| Datus 模式下的 `DOSI` 条目 | 导出时保留的指标表达式 | 在 Datus 模式下先于可移植 `sql` 读取 |

## 3. 一个具体的 orders.revenue 模型

下面是一个小巧但完整的 `0.3.0.dev0` 模型。它在 `orders` 上使用数据集级的 `revenue` 指标，又为已完成订单的数量定义了第二个数据集指标，还定义了一个同时读取两者的模型级平均值。这些 `source` 指向名为 `main` 的 schema 中的表；请替换成你自己的 catalog 和 schema。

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

这个示例在数据集指标内部使用 `source.amount` 和 `source.status`，因为计算需要这些列，但模型并不把它们暴露给分组、筛选或明细查询。如果另一个查询需要单独使用 `amount`，就把它加为一个字段；否则让它保持私有。`source` 是物理列的限定符，如果声明一个名为 `source` 的字段，就会遮蔽它。如果这些术语对你来说很陌生，[语义模型指南](/blog/what-is-semantic-model/) 会更深入地介绍数据集、字段和关系。

这个平均值并不是收入公式的第二份副本。它是一条以两个指明了来源的聚合值为输入的算术公式，所以修改 `orders.revenue` 也会改变 `average_order_value`。分子和分母都只统计已完成订单。如果另一个数据集也声明了 `revenue` 指标，它的引用是 `refunds.revenue`，而不是有歧义的 `revenue`。不带数据集名的模型级指标写作 `AGG(revenue)`：对于声明在某个特定数据集上的指标，引用时必须带上限定名。当一次查询同时请求 `orders.revenue` 和 `refunds.revenue` 时，输出列需要不同的名称；请给其中一个起别名，例如 `AGG(refunds.revenue) AS refunded`。

## 4. 计算应该放在哪里

Apache Ossie 0.3 允许数据集在声明字段的同时也声明指标。这让聚合的来源变得明确：写在 `orders` 下的 `SUM(source.amount)` 不会意外地表示其他数据集的 amount，而 `COUNT(*)` 也有明确的表来计算行数。它也让名称有了作用域：`orders.revenue` 和 `refunds.revenue` 可以同时存在，每个定义也与它读取的字段放在一起。

一般的划分很简单。针对数据集自身字段的基础聚合，放在该数据集里。基于指标的计算——比值、差值、与另一时间段的对比——则放在模型级，用 `AGG(...)` 读取这些指标。派生数据集的指标输出，在外部用 `AGG(dataset.metric)` 引用。这与在模型级指标里直接写 `SUM(orders.amount)` 不同：`AGG` 引用的是一个已经定义好的指标，连同它的描述和条件，而不是在另一处重述一遍列的计算。

数据集作用域是可选的。只有一个数据集的模型可以把所有指标都保留在模型级，而写 `SUM(orders.amount)` 的模型级指标仍然是一种普通聚合。当一个聚合属于某个数据集，或者多个数据集有同名的度量时，再使用带作用域的形式。[Apache Ossie 概览](https://dosi.datus.ai/what-is-osi/) 展示了数据集级写法与模型级计算并列的样子。

## 5. 指标表达式：比率、筛选与窗口

指标的 `expression.sql` 可以读取其他指标。`AGG(revenue)` 读取模型级指标；`AGG(orders.revenue)` 读取由 `orders` 数据集声明的指标。对这些值做算术运算，就是普通的表达式语法。正因如此，一个比率、一个筛选后的汇总或一个上一时期的对比，可以只写一次，并被另一个指标复用。

这门语言的同一部分还允许指标请求一个筛选后的值。`AGG(revenue) FILTER (WHERE orders.channel = 'app')` 会把条件应用到该指标读取的行上。`FILTER` 还可以引用 `metric_time`，表示指标自身的日期。与返回零的 `CASE` 不同，当一个分组没有匹配行时，筛选聚合返回 NULL；只有当零才是你想要的结果时，才用 `COALESCE` 包住它。这是两种都合法的计算之间的区别，而不是写法上的选择。

指标表达式还可以把指标值与其他结果行进行比较。`RANK() OVER (ORDER BY AGG(revenue) DESC)` 按一个指标给分组排名；`AVG(ROLLING(AGG(revenue), 3))` 对一个三桶滚动窗口求平均。它们读取的是指标值，而不是原始表行。规划器会先计算聚合，再计算窗口，所以当查询改变时间粒度时，排名仍然正确。时间函数和窗口函数可以按文档规定的深度嵌套；任意嵌套（例如 `SUM(AGG(revenue))`）会被拒绝。

如果一项计算需要被复用，就把表达式放在模型级。如果只是一次性的计算、并非模型定义，那就在查询里定义它。查询语言接受带名称的表达式：

```bash
dosi query --model model.yaml --group-by metric_time:month \
  --metrics "revenue, AGG(revenue) / AGG(order_count) AS aov"
```

请求也可以把表达式表示为 `{"expr": "...", "as": "aov"}`。查询可以在 `having` 或排序键中使用 `aov`，但结果会标明该列不受模型约束：它没有被批准为一项定义。如果这项计算被证明有用，就把同一个表达式放进模型的 `expression.sql`。这对 Agent 同样重要：CLI、Python Engine 和 REST API 仍然接受参数绑定，而面向 Agent 的查询与归因工具不再接受 `params`。对于新的计算，当前的指引更倾向于使用查询时表达式。

带筛选的求和是一个常见的特例：`SUM(amount) / NULLIF(COUNT(*), 0)` 仍然是聚合值之间的算术运算，因此可以被编译、翻译和拆解。而放在方言条目里，它仍然只是面向某一家数仓的文本，无法被所有读取指标定义的功能使用。在 DOSI 0.2.5 中，把同一数据集、同一粒度的多个聚合组合起来的方言条目可以直接查询。但要被派生指标或归因复用，仍然需要可移植表达式。

## 6. Apache Ossie SQL 的边界在哪里

「可移植」是一个比「SQL」更窄的声明。`expression.sql` 是按 Apache Ossie SQL 中的一个标量表达式来解析的，而不是一条 SELECT 语句。多个投影列、末尾的别名或语句终止符都会造成解析错误。解析器随后只接受一套比任何数仓方言都小的词汇表。

有些违规属于解析错误，错误消息会给出可移植的写法。另一些违反的是聚合规则或功能规则。这样写出的字段会让整个模型失败；一个指标则只会让自己失败，其他指标仍可查询。下表列出了把数仓 SQL 粘贴进模型时常见的写法：

| 从数仓 SQL 照搬的写法 | 在 `expression.sql` 中的结果 | 改用 |
| --- | --- | --- |
| `amount::INTEGER` | `::` 类型转换被拒绝 | `CAST(amount AS INTEGER)` |
| `order_date + INTERVAL '7 days'` | `INTERVAL` 被拒绝 | `DATEADD(day, 7, order_date)` |
| `status IN ()` | 空的 `IN` 列表无法解析 | 至少写一个值，或者去掉这个条件 |
| `METRIC('revenue')` | `METRIC` 是保留字，无法解析 | `AGG(orders.revenue)` |
| `flag IS TRUE` | 不是可移植的 Ossie SQL | `flag = TRUE` |
| 指标中的 `(SELECT ...)` | 子查询被拒绝 | 预先计算一个数据集，或预先计算一个读取它的指标 |

指标表达式必须包含一个聚合。聚合之外的裸列不是指标表达式。`SUM(AGG(revenue))` 会被拒绝，因为 `AGG(revenue)` 已经是一个值；当任务是把该指标与其他行比较时，请使用窗口函数。聚合函数括号内的子句——`ORDER BY`、`IGNORE NULLS`、`LIMIT`——不属于可移植表达式语法，`ARRAY_AGG` 和 `ANY_VALUE` 也不是受支持的聚合函数。

名称也是语法的一部分。名称中如果含有 ASCII 字母、数字和 `_` 以外的字符，就必须放在双引号里，例如 `"新品收入" > 0`。这也是升级可能改动此前有效文本的场合之一：在 0.3 的重写中，旧 DATUS 扩展表达式里未加引号的名称会被加上引号。

## 7. 面向 Agent 和人的建模 Skill

[DOSI 0.2.5](https://dosi.datus.ai/release-notes/#025) 随安装包提供 `dosi-modeling` Skill。使用默认安装路径时，建模指南在 `~/.local/share/dosi/skills/dosi-modeling/SKILL.md`。把指南和业务规则一起交给 Agent。以第 3 节为例，已取消的订单既不能计入收入，也不能计入计算平均值的订单数。

把第 3 节的完整模型保存为 `model.yaml`。先用 `dosi info` 分别查看引擎和文档版本，再检查生成的 SQL。

```bash
dosi info
dosi validate --model model.yaml --no-migrate --dialect duckdb
dosi query --model model.yaml --metrics average_order_value --dialect duckdb
```

引擎版本应为 `dosi 0.2.5`，模型格式为 `osi spec 0.3.0.dev0`。最后一条命令只编译 SQL。检查 `orders.status = 'completed'` 是否同时约束了求和与计数。假设两笔已完成订单的金额是 100 和 60，另有一笔金额为 1,000 的已取消订单，平均订单金额应为 **80**。即使模型通过校验，分母仍可能误计已取消的订单。

## 8. 把模型迁移到 0.3 表达式格式

DOSI 的格式升级是自动的，但它有意与表达式翻译区分开来。打开一个 0.2.0.dev0 的模型、本体或映射文件，会将其原地升级到 0.3.0.dev0 版本。`custom_extensions` 变成 `nonportable_extensions`，方言列表变成 `nonportable_dialects`。升级会保留 SQL 原样：方言条目不会被自动转成可移植表达式。传给 Python 或 REST 的文本只在内存中升级，而不是写入磁盘。

由于重写就地发生，git 才是安全网。开始前，请提交模型及其相关文件。要想只检查、不写入，请运行：

```bash
dosi validate --no-migrate --model model.yaml
```

该参数会在内存中校验旧版本文档，不会改动文件、备份或锁。它不能与 `--apply` 一起使用。请把 `--no-migrate` 作为第一次写入之前要运行的命令。检查通过后，让一次正常的加载完成文件升级，阅读 diff 并单独提交。请在一个已经结束的时间范围上，对比几项重要的升级前后结果。

表达式迁移由两个独立的工具完成。`dosi migrate-dialect-expressions` 会把符合条件的字段和指标方言条目改写成 `expression.sql`，并报告那些必须保持方言专用的条目。`dosi migrate-metric-expressions` 会把较旧的 DATUS 声明（例如 `derive`、`window`、`lod` 和 `fill_nulls_with`）转换成指标表达式。两者都不属于自动格式升级的一部分。它们默认只做预览；审阅报告后，加上 `--write` 才会替换文件。

## 9. 什么时候值得使用可移植表达式

以上内容并没有让仅使用方言的 SQL 失去正当性。如果一个模型的每条查询都只发往同一个 PostgreSQL 数仓，并且团队愿意自行维护 PostgreSQL 表达式，`nonportable_dialects` 就是一种受支持的形式。表达式只有方言条目的模型仍能加载，在该数仓上查询也会读取它。Apache Ossie 0.3 的可移植语言仍然比数仓方言小：有些函数会被拒绝，依赖厂商函数的表达式可能不得不保留原生写法。同时混用可移植表达式与不可移植表达式的模型很正常，并不是过渡期的权宜之计。

只要满足以下至少一个条件，收益就很具体：同一个指标在不止一套数仓上运行，包括 DuckDB 开发路径和云端生产路径；团队计划迁移；模型生成 Agent 需要一门自带指南的模型语言；或者某个指标必须供另一个指标、归因拆分、筛选条件或详细级别（LOD）使用。在这些情况下，一条引擎能看见的公式，比只有某个引擎接受的数仓字符串更有价值。若想比较执行层与以 dbt 为中心的运行时，可阅读 [DOSI 与 MetricFlow 对比](/blog/dosi-vs-metricflow/)。[首个原生 Apache Ossie 引擎](/blog/first-native-apache-ossie-engine/) 一文解释了为什么交换标准仍然需要运行时。不过，这两篇文章都不是重写一个已在单套数仓上正常工作的模型的理由。

## 结论

Apache Ossie 0.3 让可移植指标有了立足之地。`expression` 对象里的 `sql` 是引擎能够解析、翻译和拆解的公式；`nonportable_dialects` 则是被明确标注的例外。DOSI 0.2.5 可读取 `0.3.0.dev0`，通过 `AGG(dataset.metric)` 支持数据集级指标，并把向人与 Agent 解释表达式语言的建模 Skill 写入文档。要做的取舍是逐个表达式判断：一条公式应该落在分界线的哪一侧。对于单数仓模型，原生 SQL 可能就是正确答案。而对于需要跨数仓或供 Agent 使用的指标，只需写一次可移植公式，再让校验指出可移植性的边界在哪里。

## 常见问题

### expression.sql 是单独的文件吗？

不是。`expression.sql` 是模型 YAML 或 JSON 中 `expression` 对象内部 `sql` 键的简写。指标或字段可以写 `expression: { sql: "..." }`，也可以采用等价的块状写法。并不存在这个名字的文件，也不需要部署第二份产物。文档里之所以出现点号写法，是因为它指代嵌套对象中的一个值，而不是因为 SQL 存放在模型之外。

### 另一个 Apache Ossie 实现能读取我在 DOSI 中写的每个表达式吗？

不能。DOSI 在 Datus 模式下支持 `AGG(revenue)`、`FILTER`、`TIME_SHIFT` 和 `ROLLING` 等指标表达式。它们的含义由 DOSI 定义并记录在文档中，只读取可移植核心的实现可能无法识别这类指标。在 Datus 模式下，当模型被导出时，指标的 `DOSI` 条目还可以优先于其可移植的 `sql`。互操作性的保证应看可移植子集，而不是只看有没有一个 `sql` 键。

### expression.sql 是否支持聚合上的 FILTER (WHERE ...)？

支持。`SUM(amount) FILTER (WHERE status = 'completed')` 就是表达式语言中的筛选聚合。当一个分组没有匹配行时，结果为 NULL；只有当零才是你想要的结果时，才使用 `COALESCE`。在查询中，条件也可以引用 `metric_time`，表示指标自身的日期。

### 指标表达式可以使用窗口函数吗？

可以。例如，`RANK() OVER (ORDER BY AGG(revenue) DESC)` 给分组排名，`AVG(ROLLING(AGG(revenue), 3))` 对指标值的滚动窗口求平均。它们读取的是聚合之后的值，而不是原始行。时间函数和窗口函数可以在文档规定的深度内嵌套；像 `SUM(AGG(revenue))` 这样的表达式不允许，因为该值已经聚合过了。

### 如何把方言条目和较旧的声明迁移到表达式中？

使用两条迁移命令：`dosi migrate-dialect-expressions` 处理符合条件的方言条目，`dosi migrate-metric-expressions` 处理较旧的 DATUS 声明。两者默认只做预览，需要加上 `--write` 才会修改文件。自动格式升级只更新结构和名称；它不会把你的 SQL 变成可移植表达式。

### 每个表达式都必须可移植吗？

不必。仅使用方言的表达式依然有效，单数仓模型也可以依赖它。当同一个指标必须在多套数仓上运行、需要供派生指标或归因使用，或者需要由 Agent 依据模型指南编写时，可移植性才真正有价值。Apache Ossie 0.3 允许一个模型同时混用可移植 `sql` 和 `nonportable_dialects`，所以可以迁移那些有收益的公式，把真正依赖具体数仓的写法保留为明确标注的条目。请记住，两者同时存在时通常 `sql` 优先，因此方言条目不是兜底。

## 相关文章

- [什么是语义模型？定义、组成部分与示例](/blog/what-is-semantic-model/)——表达式所处的数据集、字段和关系。
- [首个原生 Apache Ossie 引擎](/blog/first-native-apache-ossie-engine/)——执行引擎为 Ossie 交换格式补上了什么。
- [Apache Ossie 转换器：从 YAML 到 dbt、Cube 等格式](/blog/apache-ossie-converters/)——在格式之间迁移模型，而不是翻译指标的 SQL。
- [DOSI 与 MetricFlow：OSI 原生运行时与以 dbt 为中心的运行时](/blog/dosi-vs-metricflow/)——可移植性选择背后的执行层对比。
- [语义互操作与语法互操作：区别及为何重要](/blog/semantic-vs-syntactic-interoperability/)——为什么共享语法只是共享含义的第一层。
