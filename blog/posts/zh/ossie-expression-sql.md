---
title: "Apache Ossie 0.3：用 expression.sql 写可移植指标"
description: "Apache Ossie 0.3 将指标迁移到可移植的 expression.sql、数据集级指标和 nonportable_dialects。了解如何只定义一次指标，就能在每个数仓中运行。"
lastmod: 2026-12-28
heroImageAlt: "一张紫色表达式文档分出四条路径，连接四个方言方块，并带有 expression.sql 标签。"
---

# Apache Ossie 0.3：用 expression.sql 写可移植指标

## 要点速览

- **Apache Ossie 0.3 以可移植 SQL 为主路径，其余归入一份有名字的例外清单。** DOSI 0.2.3 可读取 `0.3.0.dev0` 模型。`expression.sql` 是 `expression` 对象内部的 `sql` 字段，不是文件。
- `expression.sql` 中存放的是 Apache Ossie SQL，规范称这种语言为 `OSSIE_SQL_2026`，由 DOSI 针对不同的数仓进行翻译。`nonportable_dialects`——由 `dialects` 更名而来的列表——则存放原样发送给某一家数仓的 SQL。
- 数据集级指标让聚合可以放在它所读取的数据集之下。模型级指标通过 `AGG(orders.revenue)` 来引用它。
- 只写成方言条目的比率，就始终是面向某一家数仓的文本。如果派生指标或归因调用必须使用它，就要把它的算式写进 `expression.sql`。
- 解析器有明确的边界：不支持 `::` 类型转换、`INTERVAL`、空的 `IN ()`、聚合函数括号内的子句、`METRIC`、子查询，以及聚合函数上的 `FILTER (WHERE ...)`。请改用 `CAST`、`DATEADD`、`AGG(dataset.metric)` 和 `CASE` 条件聚合。
- `dosi info --authoring-contract` 会打印供模型生成 Agent 使用的规则。从 `0.2.0.dev0` 升级会原地重写文件，因此请先提交，再用 `dosi validate --no-migrate` 检查。如果只面向单个数仓，仅使用方言 SQL 仍然是合理的选择。

一个在 DuckDB 和 BigQuery 上运行的指标，不应该需要两份碰巧结果一致的定义。Apache Ossie 0.3.0.dev0 把可移植的计算集中到一处——`expression` 对象的 `sql` 字段——并把各数仓专用的文本如实标为不可移植变体。DOSI 0.2.3 是 Datus 对该规范的实现，它读取这种格式，并为目标数仓翻译可移植 SQL。这一变化的关键不在 YAML 长什么样，而在于引擎如今能看到什么：一条公式，而不只是某个方言的字符串。

实践中的问题不在于每个表达式能否都做到可移植——有些确实做不到——而在于你能否分辨哪些可以，以及那些必须与其他指标组合的公式，是否位于可移植的一侧。本文将逐一介绍 `expression` 对象、一个完整的 `orders.revenue` 示例、数据集级指标、解析器的边界、面向 Agent 的编写契约，以及从 `0.2.0.dev0` 模型升级的路径。

## 1. Apache Ossie 0.3 带来了哪些变化

在 Apache Ossie 0.3 之前，一个表达式可以带一个名为 `dialects` 的列表：一条 Snowflake 字符串、一条 BigQuery 字符串、一条 PostgreSQL 字符串，依此类推。每个条目都是面向某一家数仓的原始 SQL。`sql` 键可以与该列表并存，但真正存放数仓专属知识的是这个列表，DOSI 的读取器会按目标数仓挑选条目。版本 0.3.0.dev0 把这层区分说清楚了：列表更名为 `nonportable_dialects`，而 DOSI 0.2.3 新的规划器将 `sql` 和 Datus 扩展表达式视为可移植的 Apache Ossie SQL，将其翻译为目标数仓的语言。因此，围绕各方言字符串构建的模型，与围绕一条公式和少量带标签的例外构建的模型，重心完全不同。

`expression` 对象包含一个用 Apache Ossie SQL 编写的可移植 `sql` 字符串，以及一个可选的 `nonportable_dialects` 列表。规范给这种可移植表达式语言起的名字是 `OSSIE_SQL_2026`。DOSI 既能读取新列表名，也能读取旧的 `dialects` 名称；加载模型文件时会将旧名重命名，并拒绝同时使用两个名称的表达式。<a href="https://dosi.datus.ai/release-notes/">DOSI 0.2.3 发布说明</a>明确指出了这一转变：把可移植表达式写进 `expression.sql`，把方言条目写进 `nonportable_dialects`。

正是读取顺序让这一区分具有实际意义。对于一个表达式，DOSI 0.2.3 先读 `expression.sql`，然后读 `OSSIE_SQL_2026` 条目，再读查询目标数仓对应的条目，最后读 `ANSI_SQL` 条目。方言条目永远不会被翻译，其他数仓的条目也永远不会在当前数仓的查询中被读取：没有匹配条目时，查询会以 `no_sql_dialect` 失败。一个字段即使只带方言条目，模型仍会加载成功；错误发生在查询真正读取该表达式、而该处没有可用 SQL 的时候。对于一个有意设置的逃生通道，这种延迟失败很有用；但如果这个表达式本意是共享的，就会成为意外的惊吓。

| expression 对象中的名称 | 含义 | DOSI 0.2.3 如何读取 |
| --- | --- | --- |
| `sql` | 可移植的 Apache Ossie SQL（`OSSIE_SQL_2026`） | 解析并翻译；读取顺序中的第一个 |
| `nonportable_dialects` | `{dialect, expression}` 条目的列表 | 该方言的原始 SQL；原样发送 |
| `dialects` | 同一列表的旧名称 | 读取并在加载时重命名；不要与 `nonportable_dialects` 同时写入 |
| `ANSI_SQL` 条目 | 方言列表中的兜底条目 | 原样发送；在目标方言之后读取 |

有两篇相近的文章涉及相邻主题。[Apache Ossie 转换器](/blog/apache-ossie-converters/) 负责把整个模型在格式之间转换；[语义互操作与语法互操作](/blog/semantic-vs-syntactic-interoperability/) 解释为什么共享 schema 只是第一层。两者都没有讨论表达式内部的 SQL。转换器可以把方言条目带进 Ossie 文件，却无法把该条目变成一条可移植的公式。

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

一个表达式可以只有 `sql`，也可以只有非空的 `nonportable_dialects` 列表，或者两者兼有。两者同时存在时，按照上面的读取顺序，可移植字符串优先。方言列表并不是为某家数仓无法运行的可移植函数准备的兜底；只有可移植形式缺失时，它才会被读取。请据此规划。如果目标数仓需要 DOSI 无法从 Ossie SQL 编译出来的东西，就把该表达式设为仅使用不可移植方言。在可移植 `sql` 旁边再加一条方言条目，不会改变 DOSI 实际读取的文本。只包含 `nonportable_dialects` 的表达式仍然有效：模型可以加载，但在没有匹配条目的数仓上查询时，会以 `no_sql_dialect` 失败。

命名也有一条对应的规则。`nonportable_dialects` 是上游验证器期望的名称。`dialects` 出于兼容性仍然接受，并在重写已加载文件时重命名；同一个表达式里绝不能同时写两个键，否则加载会失败。对于字段，可移植的 `sql` 只能读取其所属数据集的列——可以是不带限定符的列，也可以用该字段所属的数据集、其源表名或 `source` 来限定。读取其他数据集的列是指标的职责；这种字段会在校验时以 `unsupported_ossie_feature` 失败，而不会获得隐式关联。

## 3. 一个具体的 orders.revenue 模型

下面是一个小巧但完整的 `0.3.0.dev0` 模型。它在 `orders` 上使用数据集级的 `revenue` 指标，为订单数量定义了第二个数据集指标，还定义了一个同时读取两者的模型级平均值。这些 `source` 指向名为 `main` 的 schema 中的表；请替换成你自己的 catalog 和 schema。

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

这里要重点看的指标是 `orders.revenue`。它声明在 `orders` 内部，所以 `status` 和 `amount` 都是该数据集的字段；它自己的定义不需要写 `orders.amount`。如果某个计算需要字段背后的物理列，文档为此保留了 `source.column`。查询 `orders.revenue` 会返回名为 `revenue` 的列，而模型级指标则通过 `AGG(orders.revenue)` 使用这一定义。

这个平均值并不是收入公式的第二份副本。它是一条以两个指明来源的聚合值为输入的公式，所以修改 `orders.revenue` 也会改变 `average_order_value`。如果另一个数据集也声明了 `revenue` 指标，它的引用是 `refunds.revenue`，而不是有歧义的 `revenue`。当一次查询同时请求 `orders.revenue` 和 `refunds.revenue` 时，输出列需要不同的名称；请给其中一个起别名，例如 `AGG(refunds.revenue) AS refunded`。

这里有两条命名规则很重要。在同一个数据集内，对外暴露的字段和指标必须使用不同的名称，因此名为 `revenue` 的字段和名为 `revenue` 的指标会冲突。另外，`source` 是物理列的限定符；如果声明一个名为 `source` 的字段，就会遮蔽它。如果这些术语对你来说很陌生，[语义模型指南](/blog/what-is-semantic-model/) 会更深入地介绍数据集、字段和关系。

## 4. 为什么数据集级指标的意义不止于命名

把指标放在数据集上会带来两个变化。第一，它让聚合的来源变得明确：写在 `orders` 下的 `SUM(amount)` 不会意外地表示其他数据集的 amount，而 `COUNT(*)` 也有明确的表来计算行数。针对多个数据集的模型级表达式必须理清每个聚合的来源，包括 `COUNT(*)`。第二，它让名称有了作用域：`orders.revenue` 和 `refunds.revenue` 可以同时存在，每个定义也与它读取的字段放在一起。

在 0.3 中，模型级计算的方式是 `AGG(dataset.metric)`。参数是数据集指标引用，而不是孤立写一个指标名。`AGG(orders.revenue)` 会按该数据集自己的粒度计算指标。在跨多个数据集的表达式中，每个聚合都保留自己的来源。这与在模型级指标里直接写 `SUM(orders.amount)` 不同：`AGG` 引用的是一个已经定义好的指标，连同它的描述和条件，而不是在另一处重述一遍列的计算。参数无效时会返回结构化错误码 `invalid_metric_reference`，并提示改用 `AGG(dataset.metric)`。

数据集作用域是可选的。只有一个数据集的模型可以把所有指标都保留在模型级，而写 `SUM(orders.amount)` 的模型级指标仍然是一种普通聚合。当一个聚合属于某个数据集，或者多个数据集有同名的度量时，再使用带作用域的形式。[Apache Ossie 概览](https://dosi.datus.ai/what-is-osi/) 展示了数据集级写法与模型级 `average_order_value` 并列的样子。数据集指标仍然是一种聚合表达式，并不是第二套扩展机制：文档指出，如果数据集指标声明了 Datus 的详细级别（LOD）、窗口或 `params`，在两种引擎模式下查询它都会报错；而基于其他指标的计算（例如使用 `TIME_SHIFT` 的写法）应写成以 `AGG(orders.revenue)` 为基础的模型级指标。

把读取其他指标的计算放在模型级，以 `AGG(orders.revenue)` 为基础；把数据集定义保留为对其自身字段的聚合。这样的拆分也让依赖关系变得可见：修改 `orders.revenue`，就是修改每一个读取它的模型级指标。

## 5. 为什么比率应该迁移到 expression.sql

来看这个比值 `SUM(amount) / NULLIF(COUNT(*), 0)`。写进 `expression.sql` 后，它就是两次聚合调用之间的算术运算。DOSI 能看到这两个聚合，给指标分类，并把每个部分编译为目标数仓的 SQL。派生指标、筛选条件或归因请求也可以读取同一个定义。如果写成 `ANSI_SQL` 或方言条目，公式就只是一段面向某一家数仓的文本。读取器会把它原样发送，不做翻译。

在 0.2.3 中，这条边界是明确的。发布说明指出，`ANSI_SQL` 和方言条目会原样发送给数仓，而指标写在该列表中的条目必须是一次单独的聚合调用；其中的示例要求把 `SUM(a) / 100` 写进 `expression.sql`。这正是为什么当一个比率只是数仓 SQL 的一段文本时，派生指标或归因可能无法使用它：这些功能需要公式及其度量，而不是一个不透明的字符串。<a href="https://dosi.datus.ai/semantics/#1-expressions">语义契约</a>指出，当指标需要供筛选条件使用，或用于组合、窗口、详细级别（LOD）或 `AGG(dataset.metric)`，或者需要被归因时，应使用 `expression.sql`。

同样的道理也适用于 `CASE`。像 `SUM(CASE WHEN status = 'completed' THEN amount ELSE 0 END)` 这样的条件聚合仍然是一次聚合调用，可移植解析器能够识别它。一旦分子可移植，分母也应该放在那里：一个可移植聚合配一个厂商专用字符串，并不能构成可移植的比率。请把整条公式放在分界线的同一侧。真正只适用于某个厂商的函数，应该单独写在一个不可移植的表达式中，让限制清楚可见，而不是放在一个其他指标指望拆解的比率里。

## 6. Apache Ossie SQL 的边界在哪里

「可移植」是一个比「SQL」更窄的声明。`expression.sql` 是按 Apache Ossie SQL 中的一个标量表达式来解析的，而不是一条 SELECT 语句。多个投影列、末尾的别名或语句终止符都会造成解析错误。这一限制也是引擎的注入屏障：用户文本永远不会通过字符串拼接进入 SQL。解析器随后只接受一套比任何数仓方言都小的词汇表。

有些违规属于解析错误，错误码为 `unparseable_expression`，错误消息会给出可移植的写法。另一些违反聚合规则，以 `unsupported_aggregate` 或 `unsupported_ossie_feature` 失败。一个这样写出的字段会让整个模型失败；一个指标则只会让自己失败，其他指标仍可查询。下表列出了把数仓 SQL 粘贴进模型时常见的写法。

| 从数仓 SQL 照搬的写法 | 在 `expression.sql` 中的结果 | 改用 |
| --- | --- | --- |
| `amount::INTEGER` | `::` 类型转换被拒绝 | `CAST(amount AS INTEGER)` |
| `order_date + INTERVAL '7 days'` | `INTERVAL` 被拒绝 | `DATEADD(day, 7, order_date)` |
| `status IN ()` | 空的 `IN` 列表无法解析 | 至少写一个值，或者去掉这个条件 |
| `SUM(amount) FILTER (WHERE status = 'completed')` | 不支持聚合 `FILTER` | `SUM(CASE WHEN status = 'completed' THEN amount ELSE 0 END)` |
| `COUNT(DISTINCT a, b)` | 多列去重被拒绝 | `COUNT(DISTINCT CONCAT(a, '|', b))` |
| `METRIC('revenue')` | `METRIC` 是保留字，无法解析 | `AGG(orders.revenue)` |
| `flag IS TRUE` | 不是可移植的 Ossie SQL | `flag = TRUE` |
| 指标中的 `(SELECT ...)` | 子查询被拒绝 | 预先计算一个数据集，或预先计算一个读取它的指标 |

还有三类拒绝情形值得记住。指标表达式必须至少包含一个聚合；聚合之外的裸列会以 `bare_column_in_metric` 失败。窗口函数、子查询、嵌套聚合，以及把指标名当作列使用的写法，都会在指标表达式中被拒绝。此外，聚合函数括号内的子句——`ORDER BY`、`IGNORE NULLS`、`LIMIT`——无法解析：括号里放的是聚合的参数，而不是嵌入的查询。`ARRAY_AGG` 和 `ANY_VALUE` 不属于受支持的聚合函数；用 `DISTINCT` 或 `FILTER` 调用 DOSI 不认识的函数，也会以 `unsupported_aggregate` 失败。

未知标量函数的处理方式不同。DOSI 无法识别的函数会原样发送给数仓，所以 `INSTR` 仍然是 `INSTR`，而没有这个函数的 PostgreSQL 会报错。Apache Ossie 定义的函数在各数仓间有统一的含义，其中一些与数仓的同名函数不同：`LIKE` 区分大小写，`TRIM` 去除六种 ASCII 空白字符，`SUBSTRING` 遵循 SQL:2003，`CAST(x AS INTEGER)` 为 64 位。如果某家数仓无法按原样计算某个可移植函数，会以 `dialect_unsupported_feature` 失败；`TRY_CAST` 是文档给出的例子之一。这里的主张是：结果由引擎定义，而不是说它复制了每种方言的语义。

名称也是语法的一部分。名称中如果含有 ASCII 字母、数字和 `_` 以外的字符，就必须放在双引号里，例如 `"新品收入" > 0`。像 `AVG("新品收入")` 这样的聚合会读取这个带引号的字段。这也是升级可能改动此前有效文本的场合之一：在 0.3 的重写中，旧 Datus 扩展表达式里未加引号的名称会被加上引号。

## 7. 面向 Agent 和人的编写契约

Agent 是语义模型的常见来源，而它们会按字面理解指令。让它「为这个指标写 SQL」，它就会复现它在数仓里见过的方言。DOSI 0.2.3 新增了一种方式：把目标语言交给生成模型的 Agent。`dosi info --authoring-contract` 会打印这份契约：如何编写每一种 Datus 扩展，以及 Apache Ossie SQL 表达式语言及其规则、可调用的函数，以及哪些数仓无法运行每个函数。`--format json` 会返回同一份契约，并附带一个摘要。Python 的 `render_datus_authoring_spec()` 返回同样的 YAML。

发布说明把这份契约描述为要求编写 `expression.sql`。对于模型生成器来说，这是正确的指示，因为契约和校验器现在共用同一个目标。它的 `expression_language` 部分把该语言命名为 `OSSIE_SQL_2026`，并说明它按 Ossie SQL 读取。在 Agent 开始之前把契约交给它，然后对它返回的模型运行 `dosi validate`。解析通过并不意味着审查结束：模型仍然需要正确的业务定义、关系基数，并与你已信任的结果进行比对。

校验也可以针对某一家数仓。通过 `--dialect` 或 `--connection`，`dosi validate` 会按该目标检查表达式；如果某个字段或指标在那里没有可用的 SQL，就会给出 `no_sql_for_target` 警告。`dosi explain` 也接受同样的参数。这是契约在自动校验层面的补充。契约告诉作者该写什么语法，校验则说明这个模型有没有所指定数仓能运行的东西。

## 8. 升级 0.2.0.dev0 模型，避免意外

自动迁移的范围比 expression 对象更广。用 DOSI 0.2.3 打开一个 0.2.0.dev0 的模型、本体或映射文件，会将其原地升级到 0.3.0.dev0 版本。`custom_extensions` 变成 `nonportable_extensions`，方言列表变成 `nonportable_dialects`。`derive.expr`、`derive.where` 和 `lod.expr` 等 Datus 扩展表达式会被改写成 Ossie SQL 能读取的形式，需要引号的名称会补上引号。重写是原子操作，不会留下备份或锁文件；它需要对模型目录的写权限。传给 Python 或 REST 的文本只在内存中升级，而不是写入磁盘。

由于重写就地发生，git 才是安全网。开始前，请提交模型、所有本体或映射文件，以及整个项目。要想只检查、不写入，请运行：

```bash
dosi validate --no-migrate --model model.yaml
```

该参数会在内存中校验旧版本文档，不会改动文件、备份或锁。它不能与 `--apply` 一起使用，并且只有 `validate` 提供这个参数。其他任何命令——包括 `dosi list metrics`——都会正常加载模型，并可能触发升级。请把 `--no-migrate` 作为第一次写入之前要运行的命令。

检查通过后，用 `dosi validate --model model.yaml` 进行一次正常加载，以升级文件，然后阅读 diff 并单独提交。升级不会把方言条目搬进 `expression.sql`；它只重命名列表，保留 SQL 不变。决定哪些内容要变成可移植，是一项单独的编辑，需要逐表达式进行。

然后比对数字。DOSI 0.2.3 附带新的查询规划器，其发布说明列出了一些可能改变结果的行为变化：例如，`SUBSTRING` 遵循 SQL:2003，`LIKE` 区分大小写，`TRIM` 去除 ASCII 空白字符，按时间排序的窗口只使用有数据的桶。请在一个已经结束的时间范围上，保存五到十个有代表性的升级前结果，包括一个比率、一个排名和一个固定值。升级后重新运行这些查询，并判断差异是来自格式迁移、你主动迁移的表达式，还是规划器。所有共享这些文件的应用都要同时更新；旧进程可能无法读取新的布局。

## 9. 什么时候值得使用可移植表达式

以上内容并没有让仅使用方言的 SQL 失去正当性。如果一个模型的每条查询都只发往同一个 PostgreSQL 数仓，并且团队愿意自行维护 PostgreSQL 表达式，`nonportable_dialects` 就是一种受支持的形式。表达式只有方言条目的模型仍能加载，在该数仓上查询也会读取它。Apache Ossie 0.3 中的可移植语言仍然比数仓方言小：有些函数会被拒绝，依赖厂商函数的表达式可能不得不保留原生写法。同时混用可移植表达式与不可移植表达式的模型很正常，并不是过渡期的权宜之计。

只要满足以下至少一个条件，收益就很具体：同一个指标在不止一套数仓上运行，包括 DuckDB 开发路径和云端生产路径；团队计划迁移；模型生成 Agent 需要一门有书面契约的语言；或者某个指标必须供另一个指标、归因拆分、筛选条件或详细级别（LOD）使用。在这些情况下，一条引擎能看见的公式，比只有某个引擎接受的数仓字符串更有价值。若想比较执行层与以 dbt 为中心的运行时，可阅读 [DOSI 与 MetricFlow 对比](/blog/dosi-vs-metricflow/)。[首个原生 Apache Ossie 引擎](/blog/first-native-apache-ossie-engine/) 一文解释了为什么交换标准仍然需要运行时。不过，这两篇文章都不是重写一个已在单套数仓上正常工作的模型的理由。

## 结论

Apache Ossie 0.3 让可移植指标有了立足之地。`expression` 对象里的 `sql` 是引擎能够解析、翻译和拆解的公式；`nonportable_dialects` 则是被明确标注的例外。DOSI 0.2.3 可读取 `0.3.0.dev0`，通过 `AGG(dataset.metric)` 支持数据集级指标，并通过 `dosi info --authoring-contract` 公开其表达式语言。要做的取舍是逐个表达式判断：一条公式应该落在分界线的哪一侧。对于单数仓模型，原生 SQL 可能就是正确答案。而对于需要跨数仓或供 Agent 使用的指标，只需写一次可移植公式，再让校验指出可移植性的边界在哪里。

## 常见问题

### expression.sql 是单独的文件吗？

不是。`expression.sql` 是模型 YAML 或 JSON 中 `expression` 对象内部 `sql` 键的简写。指标或字段可以写 `expression: { sql: "..." }`，也可以采用等价的块状写法。并不存在这个名字的文件，也不需要部署第二份产物。文档里之所以出现点号写法，是因为它指代嵌套对象中的一个值，而不是因为 SQL 存放在模型之外。

### Apache Ossie 0.3 中什么取代了 dialects？

`nonportable_dialects` 是表达式各方言 SQL 条目列表的现行名称。每个条目把一个 `dialect` 和一个 `expression` 配对。DOSI 0.2.3 仍然会读取旧的 `dialects` 键，并在加载模型文件时重命名它，但一个表达式如果同时写了两个名称，加载就会失败。上游验证器期望的是新名称。把可移植 SQL 写进 `sql`；只对某一家数仓有效的 SQL，请使用 `nonportable_dialects`。

### expression.sql 是否支持聚合上的 FILTER (WHERE ...)？

在 DOSI 0.2.3 的读取器中不支持。聚合 `FILTER (WHERE condition)` 不属于它接受的可移植 Ossie SQL。请改用条件聚合，例如 `SUM(CASE WHEN status = 'completed' THEN amount ELSE 0 END)`。文档把这种写法说明为过滤汇总的替代方案。同一段文本必须能被每一家数仓读取，所以可移植的过滤汇总要写在聚合内部，而不是作为一个附加子句。

### 为什么归因无法使用只写成方言条目的指标？

归因会沿指标的公式拆分这个指标的变化，再按各个分组沿维度拆分。这要求引擎能看到聚合度量和它们之间的算术关系。方言条目或 `ANSI_SQL` 条目是不透明的文本：DOSI 会原样发送给匹配的数仓，不做翻译。如果另一个指标、筛选条件、窗口或归因调用必须读取它，就把公式放进 `expression.sql`。在 0.2.3 中，指标的方言条目被限定为一次单独的聚合调用。

### DOSI 0.2.3 会自动升级我的 0.2.0.dev0 模型吗？

会。打开一个 0.2.0.dev0 模型、本体或映射文件时，它会原地升级到 0.3.0.dev0，并把 `dialects` 重命名为 `nonportable_dialects`，把 `custom_extensions` 重命名为 `nonportable_extensions`。不会生成备份，所以请先提交。如果想在不做任何改动的情况下检查，运行 `dosi validate --no-migrate --model model.yaml`。之后正常运行校验，查看 diff，并比较保存的升级前后结果。通过 Python 或 REST 传入的文本只在内存中升级。

### 每个表达式都必须可移植吗？

不必。仅使用方言的表达式依然有效，单数仓模型也可以依赖它。当同一个指标必须在多套数仓上运行、需要供派生指标或归因使用，或者需要由 Agent 依据书面契约生成时，可移植性才真正有价值。Apache Ossie 0.3 允许一个模型同时混用可移植 `sql` 和 `nonportable_dialects`，所以可以迁移那些有收益的公式，把真正依赖具体数仓的写法保留为明确标注的条目。请记住，两者同时存在时 `sql` 优先，因此方言条目不是兜底。

## 相关文章

- [什么是语义模型？定义、组成部分与示例](/blog/what-is-semantic-model/)——表达式所处的数据集、字段和关系。
- [首个原生 Apache Ossie 引擎](/blog/first-native-apache-ossie-engine/)——执行引擎为 Ossie 交换格式补上了什么。
- [Apache Ossie 转换器：从 YAML 到 dbt、Cube 等格式](/blog/apache-ossie-converters/)——在格式之间迁移模型，而不是翻译指标的 SQL。
- [DOSI 与 MetricFlow：OSI 原生运行时与以 dbt 为中心的运行时](/blog/dosi-vs-metricflow/)——可移植性选择背后的执行层对比。
- [语义互操作与语法互操作：区别及为何重要](/blog/semantic-vs-syntactic-interoperability/)——为什么共享语法只是共享含义的第一层。
