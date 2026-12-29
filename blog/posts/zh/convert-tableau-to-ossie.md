---
title: "如何将 Tableau 转换为 Apache Ossie：哪些内容能保留？"
description: "用 Apache 的 Tableau 经典转换器将 Tableau 转换为 Ossie：查看实际命令、哪些内容能保留、被分类记录的损失，以及如何验证结果。"
lastmod: 2026-12-29
heroImageAlt: "示意图：一份 Tableau 数据源文件经过 Apache Ossie 转换器成为语义模型，旁边是一份损失报告。"
---

# 如何将 Tableau 转换为 Apache Ossie：哪些内容能保留？

大多数 Tableau 开发者说「数据源」时，指的是工作表查询所依赖的连接、表、连接关系、计算字段和字段元数据。这个对象不是仪表板。一份 `.tds` 文件可以保存一个数据源定义；一个 `.twb` 工作簿可以保存多个数据源，以及工作表和仪表板；`.tdsx` 或 `.twbx` 包则把定义和资源打在一起。已发布数据源是其他工作簿引用的服务器对象。仪表板是工作表与标记的布局，它在查询时读取这些定义。

因此，「将 Tableau 转换为 Apache Ossie」说的是语义定义，不是可视化产物。有用的提问是：工具读取的是哪个对象，它能把什么带进厂商中立的模型，又把什么记录为损失。两个工具回答的是这个问题的两个版本。如果输入是经典的 Tableau 数据源文件，走 Apache Ossie Converters 的 Tableau 经典转换器。如果输入是 Tableau Cloud 或 Server 上的仪表板或工作簿资产，而你需要的是 Datus 上下文或重建计划，走 Datus 的 Tableau 插件。

## 内容摘要

- **「把 Tableau 转换为 Ossie」搬走的是 Tableau 语义定义——数据集、字段、关系、计算——放进一个厂商中立的模型。它不会搬走仪表板。** 工作表布局、标记、筛选和操作仍留在 Tableau 中。
- **经典数据源文件走路径 A。** Apache 的开源 Tableau 经典转换器（`ossie-tableau convert`）读取 `.tds`、`.twb`、`.tdsx` 和 `.twbx`，为每个数据源写出一份 `.ossie.yaml`，并把无法表示的内容记录进分类损失报告 `.loss.json`。
- **Tableau Cloud 或 Server 资产走路径 B。** Datus 的 Tableau 插件是一条实验性的只读源同步路径：通过 REST 和 Metadata 发现，生成带校验和的源包，离线 inspect，然后做上下文导出或 DOSI 重建预检。它不是 `.twb` → `.ossie.yaml` 转换器，也不会发布到 Tableau。
- **转换或预检只是候选，不是数值证明。** 在信任结果之前，请在 Tableau 和目标引擎中对有代表性的指标做核对。
- **损失是分组的，不是黑箱。** 每条损失都有类别（`preserved`、`parked`、`approximated`、`dropped`）和严重级别；`--strict` 或 `--strict-kinds` 可以让选定的一类损失使运行失败。
- **从一个小数据源开始，验证后再扩大。** 在服务器路径上，从一个仪表板或项目开始，检查源包的覆盖范围，然后再扩展。

**Tableau 经典转换器**是文件层的路径：输入一份经典 Tableau 数据源，输出 Apache Ossie 语义模型和一份 `.loss.json` 报告。下文先比较两条路径，再分别走一遍路径 A 和路径 B。

## 1. 你实际要转换的 Tableau 对象

从产物本身开始。在经典 Tableau 工作流中，一个数据源保存连接细节、逻辑表、关系或连接、字段、计算字段和字段元数据。

| Tableau 对象 | 包含什么 | 语义转换能带走什么 |
| --- | --- | --- |
| `.tds` 文件 | 一个数据源定义：连接、表、连接或关系、字段、计算、元数据 | 数据集、字段、关系和聚合指标定义 |
| `.twb` 工作簿 | 一个或多个数据源，以及工作表、仪表板、参数 | 每个数据源的定义；工作表和仪表板不在范围内 |
| `.tdsx` / `.twbx` 包 | 数据源或工作簿及其资源 | 内部定义；经典转换器在内存中读取归档 |
| 已发布数据源 | Tableau Cloud 或 Server 上被工作簿引用的服务器对象 | 通过 Datus 插件获得的服务器侧来源证据，不是文件转换 |
| 仪表板或工作表 | 布局、标记、行/列功能区、筛选、操作、工作表上下文 | 不是语义模型；没有自动化的仪表板 → Ossie 转换 |

`.tds` 是数据源定义的序列化形式，不是图表。`.twb` 可以包含多个数据源，也可以包含读取它们的工作表和仪表板；但打开工作簿的转换器仍然只能带走数据源这一层。已发布数据源根本不是本地文件：它位于 Tableau Cloud 或 Server 上，工作簿通过引用来使用它。仪表板是可视化产物——布局、标记、筛选、操作，以及表计算所依赖的工作表上下文。

目标一侧同样是一个定义，而不是运行时。Apache Ossie 文档用厂商中立的 YAML 描述数据集、字段、关系和指标；[语义层](/blog/what-is-semantic-layer/)是向消费方提供这些定义的层。Apache Ossie 无法表示行/列功能区、标记、仪表板布局、操作，也无法表示表计算求值时的可视化上下文。如果某个流程声称能一步把仪表板变成 Ossie，先问它读的是仪表板的哪一部分：通常它读的是来源定义，而不是工作表逻辑。

范围更广的 Tableau 语义层不只是一份 `.tds`：它是 Tableau 查询引擎用来处理源字段、计算逻辑、关系和权限的那一组定义；[Tableau 语义层指南](/blog/tableau-semantic-layer/)介绍了这个层面。转换只映射其中适合声明式语义模型的部分。它并不承诺另一个引擎能精确复现 Tableau 的计算引擎。

## 2. 两条路径：官方转换器与 Datus 插件

把产物分清楚，工具选择就简单了。经典 Tableau 数据源文件交给官方 Apache 转换器。Tableau Cloud 或 Server 资产，如果目标是 Datus 上下文或仪表板重建计划，则交给 Datus Tableau 插件。

| | 官方 Tableau 经典转换器（路径 A） | Datus Tableau 插件（路径 B） |
| --- | --- | --- |
| 输入 | 经典文件：`.tds`、`.twb`、`.tdsx`、`.twbx` | Tableau Cloud 或 Server 资产：站点、项目、工作簿、仪表板、已发布数据源、Prep 流程 |
| 做什么 | 读取文件或目录，为每个数据源写出一份 Apache Ossie `.ossie.yaml`，外加 `manifest.json` 和 `.loss.json` | 通过 REST 和 Metadata API 发现并同步选中的资产，生成带校验和的源包；支持离线 inspect、上下文导出，以及只读的 DOSI 绑定/重建预检 |
| 不包含什么 | 工作表和仪表板；Tableau Server 连接 | `.twb` → `.ossie.yaml` 文件转换；写回 Tableau；渲染或发布仪表板；数值等价证明 |
| 归属与成熟度 | Apache Ossie Converters，开源 | Datus，实验性，只读 |
| 第一步 | 转换一个小数据源并阅读损失报告 | 同步一个仪表板或项目，然后 inspect 源包 |

官方转换器位于 [Apache Ossie Converters 仓库](https://github.com/apache/ossie-converters)。[转换器总览](/blog/apache-ossie-converters/)把它放在围绕 [Apache Ossie 标准](https://ossie.apache.org/)的轴辐式转换器集合中；Apache Ossie 是曾名为 [Open Semantic Interchange（OSI）](/blog/open-semantic-interchange-osi/)的开放交换格式。它的 [Tableau README](https://github.com/apache/ossie-converters/tree/main/tableau) 是本文所有命令的依据；该转换器由 [PR #82](https://github.com/apache/ossie-converters/pull/82) 加入，于 2026 年 11 月 23 日合并。它还提供可选的反向命令 `to-tds`，从 Ossie 模型写出逻辑层的 `.tds`；已注册的数仓是 Snowflake 和 BigQuery。

Datus Tableau 插件是 Datus 的一条独立、实验性、只读路径。它会发现 Tableau Cloud 或 Server 资产，把选中的仪表板、项目或站点同步成带校验和的源包；离线 inspect 校验源包；上下文导出提供参考 SQL；DOSI 绑定/重建预检在任何可视化重建之前检查图表绑定。它不是 `.twb` → `.ossie.yaml` 文件转换器，不会推送回 Tableau；预检通过也不等于仪表板已渲染或发布，也不等于数字一致。[Datus Tableau 插件指南](/blog/datus-tableau-plugin/)覆盖完整工作流，[Tableau 集成页面](/integrations/tableau/)是产品介绍。

图 1 给出经典文件路径，并标出旁边的 Datus 站点同步路径。

<figure><picture><source media="(max-width: 600px)" srcset="/images/convert-tableau-to-ossie/conversion-flow-zh-mobile.svg"><img src="/images/convert-tableau-to-ossie/conversion-flow-zh.svg" alt="经典 Tableau 到 Apache Ossie 的路径。ossie-tableau convert 读取 .tds、.twb、.tdsx 与 .twbx 文件，为每个数据源生成一份 .ossie.yaml，并附带 manifest.json 与 .loss.json 报告。数据集、字段、关系、并集、许多聚合指标和扩展元数据可以转换；LOD 与表计算、数据混合、参数、行级安全、提取、文件或已发布数据源，以及部分通配表仍然记为分类损失。先看损失报告，再信任模型。工作表与仪表板不在这个转换器范围内。" loading="lazy" decoding="async"></picture><figcaption>图 1. 经典 Tableau → Apache Ossie 的路径：转换器写出语义模型和一份分类损失报告；工作表与仪表板不在它的范围内。Datus Tableau 插件走的是 Tableau 站点源同步路径，不是这个文件转换器。来源：Apache Ossie Tableau converter README，2026 年 12 月。</figcaption></figure>

## 3. 路径 A：用官方转换器处理一个小数据源

路径 A 从一份文件开始，到一份语义模型候选和一份报告结束。先选一个小的经典数据源——最好能用一句话描述清楚：几张数仓表、一个连接或关系、少量聚合计算。

转换器使用 `uv`；README 给出的第一次运行命令是：

```sh
cd tableau
uv sync

# Tableau -> Ossie
uv run ossie-tableau convert <file-or-dir> -o out/
```

参数可以是一个文件或一个目录。`.twbx` 或 `.tdsx` 归档在内存中读取，不会解压；其中每一个内嵌的 `.twb` 或 `.tds` 都会被转换。当内嵌文件不止一个时，输出文件名会加上内嵌文件的前缀。对于单个文件，README 的命名模式是 `<file>__<datasource>.ossie.yaml`；每个数据源还会得到一份 `.loss.json`。

一次运行会留下三类输出。它们回答不同的问题。

| 输出 | 它回答的问题 |
| --- | --- |
| 数据源的 `.ossie.yaml` | 转换器保留了什么：数据集、字段、关系、指标 |
| `manifest.json` | 哪些文件和数据源被处理、哪些被跳过、哪些运行失败 |
| 数据源的 `.loss.json` | 什么无法表示、如何分类，以及转换器建议你做什么 |

按这个顺序阅读：manifest、损失报告、YAML。manifest 是运行级索引——列出每个输出、被跳过的数据源和每次失败。缺失或被跳过的数据源会先在这里出现，而不是等到你发现少了一份文档。损失报告说明一份文档是完整的还是部分的。只有这时才值得打开 YAML，查看转换过来的数据集、字段、关系和指标。

有两条安全限制：带 `DOCTYPE` 或 `ENTITY` 声明的 XML，以及大于 256 MiB 的归档成员，都会被拒绝并以退出码 1 结束。重复运行时，可以用 `--no-clobber` 拒绝覆盖，用 `-q` 只打印问题。

## 4. 路径 A：在需要的层级阅读损失报告

转换器的原则是：不会悄悄丢弃任何东西；每个无法表示的元素都会成为一条损失记录。文档列出的字段是 `kind`、`name`、`detail`、`category`、`severity` 和 `remedy`。单个条目的形状是：

```json
[
  {
    "kind": "<loss kind, for example lod>",
    "name": "<the object the loss refers to>",
    "detail": "<what could not be represented>",
    "category": "parked",
    "severity": "warning",
    "remedy": "<the action the converter suggests>"
  }
]
```

这只是形状，不是某次实际运行的输出。你不需要先记住每个 `kind` 才能读懂报告。先按类别分诊，再看严重级别。

| 类别 | 含义 |
| --- | --- |
| `preserved` | 暂存并重新写出，因此往返无损 |
| `parked` | 暂存后可恢复 |
| `approximated` | 接近但不完全相同 |
| `dropped` | 只剩损失记录 |

类别说明你面对的是哪种「存活」。`preserved` 和 `parked` 条目暂存在 Ossie 文档内部的 `TABLEAU` 扩展中，一次往返可以恢复它们；但它们不是另一个消费方可以直接执行的语义。`approximated` 条目变成了接近的东西，`detail` 字段会说明有多接近。`dropped` 条目只存在于报告里。只看损失数量，会漏掉这一区分。

严重级别说明工具以多严肃的态度对待它：`info`、`warning` 或 `error`。`--strict` 会把任何 error 级损失变成退出码 1；`--strict-kinds k1,k2` 会把你列出的种类变成失败。两个参数对两个命令都适用。流水线可以让 `row_level_security` 这样的安全损失失败，同时允许 `folder` 警告。一次运行若没有记录任何损失，表示没有需要分类的内容；它不能证明数字一致。

看过类别和严重级别后，再读 `name` 和 `remedy`。`blend` 损失说明关系定义在工作表中；`file_source` 损失说明数据源背后没有数仓表。

## 5. 路径 A：信任结果之前先验证

退出码说明文件写出来了，不说明某个指标会返回相同的数字。因此，转换是语法与语义层面的候选，不是数值证明。

**取回的**表达式是转换器从 Tableau 文件读到的公式，以 TABLEAU 方言保存。**建模出的**表达式是转换器根据推断出的数仓，从自己的计算目录中写出的数仓 SQL；README 把指标描述为同时带有 TABLEAU 表达式和数仓 SQL，前提是计算目录能翻译该公式。如果翻译不了，指标保留 Tableau 形式，报告写明 `sql_untranslated`：需要 SQL 的下游工具必须自己翻译。当实时的 Snowflake 值不符合 Tableau 的 table-across 定址时，尽力而为的窗口 SQL 可能被标为 `sql_unreconciled`；`expression_approximated` 标记被翻译成最接近 SQL 等价物的函数。

转换器不会在数仓上运行你的指标并与 Tableau 比较。`--warehouse-type {snowflake,bigquery}` 覆盖连接类检测，而且只有这两个数仓已注册。未注册的连接类会按通用 ANSI SQL 翻译，并记录为 `unknown_warehouse`，所以要对照真实数据库检查。README 说 BigQuery 的映射已在实时 BigQuery 上核对——那是对一个方言的检查，不是对你的指标的检查。

验证时，挑出重要的指标，从生成的模型中对它们求值。在 Tableau 与目标引擎中比较同一条查询，使用相同的粒度、相同的筛选、相同的 NULL 处理和相同的时区。用业务实际使用的分组和针对可空列的筛，而不是只对一个总和。对基础数据集做行数比较是第一步，但不能替代指标比较。把 Tableau 查询、Ossie 查询和差异记录在损失报告旁边。

## 6. 路径 A：哪些内容能保留，再深入一点

弄懂了报告之后，详细的映射就容易一些。转换器保留表级语义定义，把工作表上下文留给损失报告。对于 Cube、dbt、Omni 和 Power BI 等其他导入来源，请看[语义模型导入指南](/blog/convert-semantic-models-to-ossie/)。

### 数据集、字段与名称

数据集来自现代文件中的 `object-graph` 对象或旧式文件中的顶层关系（包括 `.twbx` 内嵌的 `.twb`）。当数仓表名与 Ossie 数据集名不同时，会记录为一条 `ai_context` 同义词。字段保留类型、维度或度量角色、时间标记、作为标签的标题以及描述。与 Ossie 名称不同的标题和远端列名会成为 `ai_context.synonyms`，结构化的 `ai_context` 通过 `<user:ossie-ai-context>` 往返。

### 关系、连接与并集

关系来自 `object-graph` 的等值表达式（包括多列的 `AND` 连接），以及旧式的 `join` 树。基数来自 `unique-key` 提示。为数据集标记的第一个不同键会成为 `primary_key`；后续的键保留在 `unique_keys` 上。只有表列之间的等值连接才会被转换。不是等值连接的关系记录为 `relationship`，被假定的基数记录为 `relationship_cardinality`。并集关系会变成单个 `UNION [ALL]` 数据集；列不同的成员会变成以 NULL 补齐的 `UNION ALL`，并产生 `union` 近似；列元数据未知时只保留第一个成员。自定义 SQL 也被支持；带 `@named` 查询参数时，它会原样保留并记录为 `query_parameter`，因为这些参数仍未绑定。

### 聚合指标与计数列

对物理列的聚合计算会变成指标。转换后的表达式里的字段引用使用 `[dataset].[field]`；对另一个指标的引用在名称合法时是裸标识符，名称不合法时由 `metric_inlined` 记录。混合或跨数据集的聚合会被保留；无法生成数仓 SQL 时会带上 `sql_untranslated`。Number of Records 会变成 `COUNT(*)`。单表的行级计算会变成 TABLEAU 方言的字段。

每张逻辑表的计数列——`[__tableau_internal_object_id__].[<object>]`，在 Tableau 中显示为 `<table> (Count)`——会在该数据集的 `metrics` 中变成 `COUNT(*)` 指标，覆盖每张表。因此，只对该列计数的计算可以引用数据集级计数。其他指标，包括引用该计数的指标，都属于模型级。

### 元数据、扩展暂存与反向转换

没有对应 Ossie 字段的元数据不会自动丢失。隐藏标记、语义角色、默认聚合与格式、文件夹、旧式连接类型和命名连接，都被保留为 `TABLEAU` 的 `nonportable_extensions`。未转换的计算被原样保存在文档级的 `TABLEAU` 扩展中；未知的 `<datasource>` 子节点被暂存为 `unmodeled_xml`，由 `to-tds` 重放。正是这种暂存让一款双向工具的损失报告保持诚实：往返可以恢复 Ossie 一侧无法表达的内容，而损失记录让其他每个消费方都看到这个缺口。

可选的反方向从 Ossie 模型写出逻辑层的 `.tds`。`to-tds` 要求每个数据集都有字符串类型的 `source`；它会在写出 TDS 或其损失报告之前拒绝结构化的表来源。它写出 `<model>.tds` 和 `<model>.tds.loss.json`；TDS 不包含凭证。支持的连接类型是 Snowflake 和 BigQuery，而且不会写出提取。README 的命令形式如下；方括号中的参数是可选的。

```sh
uv run ossie-tableau to-tds model.ossie.yaml [--warehouse-type snowflake] \
  --server <account>.snowflakecomputing.com --warehouse WH --database DB --schema SCH [--role ROLE] -o out/
```

反方向会报告自己的损失，包括 `dataset_metric`、`untranslatable_expression`、`relationship_key_synthesized` 和 `datatype_defaulted`。

## 7. 路径 A：哪些内容会成为分类损失，按组来看

你很少需要把损失目录从头到尾读一遍。这些分组会改变迁移决策；先从你文件里出现的种类开始，阅读它们的 `remedy`。

### LOD 与表计算

`lod` 和 `table_calc` 是分类损失。整条公式的 `{AGG(x)}`、`{FIXED : AGG(x)}` 或 `TOTAL(AGG(x))` 可以作为指标输出，并带有窗口 SQL 形式和 `lod_translated` 近似；`INCLUDE` 和 `EXCLUDE`、带维度的 `FIXED`、`RUNNING_*`、`RANK` 和 `LOOKUP` 仍然是损失。表计算依赖工作表的定址方式，而这不属于数据源，所以 `table_calc` 会被暂存而不是猜测。`RAWSQL` 直通是 `rawsql` 损失；对可解析列的 `RAWSQL_*` 调用可以变成 SNOWFLAKE 字段，并记为 `rawsql_translated`。

行级计算只在单表、可解析的情况下变成字段；否则会作为 `row_level_calc` 或相关的引用损失出现。引用未转换计算的公式会被标记为 `calc_reference` 或 `unresolved_reference`。正是在这些地方，「转换数据源」与「复现仪表板」分道扬镳。

### 参数、安全、提取与来源

参数不会被建模。被引用的参数会保留在 `TABLEAU` 扩展中，并带 `parameters` 警告；计算中的参数引用是 `parameter_ref` 损失。`--inline-parameters` 会用当前值替换，并记录 `parameter_inlined` 为近似：计算不再跟随后续的参数变更。行级安全是 error 级的 `row_level_security` 损失；请在数仓中实施它。数据源筛选不会被应用——Ossie 没有筛选构造——会保留为 `datasource_filter`；初始 SQL 保留为 `initial_sql`。

提取是数仓表的缓存副本；转换器写出实时连接，并把 `extract` 记录为暂存的元数据。Excel 或 CSV 之类的文件来源会作为 `file_source` 被丢弃；把它装载进数仓表，并让数据源指向它。已发布数据源是服务器侧引用，会作为 `published_datasource` 被丢弃；转换那个已发布数据源本身。BigQuery 通配符表和带 `@param` 查询参数的自定义 SQL 会原样保留，记为 `wildcard_table` 或 `query_parameter`：文本还在，但在你替换占位符之前可能无法运行。

### 近似与数仓覆盖

有些转换以警告结束，而不是留下缺口。列不同的并集成员会变成以 NULL 补齐的 `UNION ALL`（`union`，近似）。未注册的数仓连接类按通用 ANSI SQL 处理并记录为 `unknown_warehouse`；README 的例子是 `postgres` 和 `redshift`。被翻译成最接近函数、但没有精确等价物的表达式会带上 `expression_approximated`；当实时的 Snowflake 值不符合 Tableau 的 table-across 定址时，尽力而为的窗口 SQL 可能带上 `sql_unreconciled`。补救文字会说要核对结果。

数据混合自成一类：`blend`，一条 dropped 警告。混合定义在工作表中，按字段关联多个数据源，所以转换器只能逐个读取数据源。使用相同连接和表的重复数据源会各自转换，记为 `duplicate_datasource`；没有表的数据源是 `no_tables` 错误。如果来源是数仓表、等值连接、并集和聚合计算，报告就会很短。它越依赖工作表上下文或运行环境，报告就越像一份待办工作清单。

## 8. 路径 B：Datus Tableau 插件，从头到尾

路径 B 从 Tableau Cloud 或 Server 资产开始，不是从文件开始。这里没有 `.twb` 可以交给转换器，真正重要的定义可能取决于站点、项目、权限和已发布数据源。Datus Tableau 插件是为 Datus 采集这些证据的实验性、只读方式。它不是官方转换器。

它的路径有四个阶段：

1. **发现与选择。** 它通过 Tableau REST 和 Metadata API 读取站点、项目、工作簿、仪表板、已发布数据源和 Prep 流程。站点必须显式选择；同步会选择仪表板、项目，或（仅在明确要求时）整个站点。
2. **带校验和的源包。** `sync run` 写入本地源包，包含 manifest、来源标识、资产、依赖、查询和覆盖范围。manifest 记录校验和，因此快照之后可以被校验。部分快照会被保存并返回退出码 1：表示某些内容不完整，并不表示每个对象都失败。
3. **离线检查。** `sync inspect --summary` 校验源包的 manifest 和校验和，并返回紧凑摘要。缺失的定义、无法访问的依赖或不支持的计算会继续显示为覆盖缺口。
4. **上下文或预检。** `context export-dashboard` 把一个仪表板的来源复制为 Datus 项目的参考 SQL 上下文；`plan` 从下载的原生 Prep 流程推导可审阅的 SELECT 模型；`datus tableau rebuild` 是只读的 DOSI 绑定/重建预检。`ready_for_metric_validation` 结果表示提议的绑定通过了这项检查；它不表示指标已经运行、仪表板已经渲染，或任何内容已经发布。

插件对 Tableau 是只读的：它不发布、不删除内容、不运行 Prep 流程、不刷新提取。它需要 Metadata API 和原生下载权限才能获得完整定义；没有这些权限，源包会记录覆盖缺口。LOD 表达式、表计算和未知转换可能阻断单个图表。预检不是数值等价的证明，源包是证据，不是完成的迁移。

所以，「Datus 能把 Tableau 仪表板转换成 Ossie 吗？」答案是否定的，至少不是自动化的仪表板到 Ossie 文件转换。Datus 支持的路径是来源证据加针对 DOSI 的预检；重建可视化仪表板是另一个宿主工作流。[Datus Tableau 插件指南](/blog/datus-tableau-plugin/)给出了完整工作流和命令参考。

## 9. 选择路径并扩大迁移

从一个对象开始，而不是从一个资产全集开始。两条路径遵循同样的纪律：阅读证据，验证结果，然后扩大。

1. **说清产物和结果。** 经典数据源文件走路径 A；Tableau Cloud 或 Server 资产走路径 B。确定你需要的是可移植模型、Datus 上下文，还是重建计划。
2. **路径 A：转换一个小数据源。** 对一个文件运行转换器，阅读 manifest 和损失报告，并保留输出目录。
3. **路径 A：验证重要的指标。** 在添加文件之前先比较有代表性的指标；之后再把范围从单个文件扩大到目录或格式。
4. **路径 B：同步一个仪表板或项目。** 在选择更多资产之前，检查覆盖范围和校验和；把权限与部分覆盖当作证据的一部分。
5. **路径 B：有意识地选择下一步用途。** 上下文导出、Prep 计划和重建预检回答的是不同问题。
6. **把证据和模型放在一起。** 把 manifest、损失报告、覆盖范围和查询比较保存在一起。

这个顺序刻意保持狭窄：你在第一个数据源上都没弄懂的损失，面对一整个目录时会更难解释。只有在第一份报告说得通之后，才从单文件扩大到目录，或从单个仪表板扩大到项目；那时 `--strict-kinds` 可以为批量设卡。

## 10. Datus 与 DOSI 适合放在哪里

路径 A 不需要 Datus。官方转换器是开源的，输出可以交给任何兼容消费方的 Apache Ossie 文档。当问题超出单个文件时，Datus 才有意义：来自实时 Tableau 资产的上下文、可重复的仪表板和来源快照、DOSI 中受治理的指标，或基于这些指标重建仪表板的计划。Datus 是开源的数据工程 Agent；DOSI 是它的语义层引擎，并读取 Apache Ossie 模型。

它更像一个先后顺序，而不是替代关系。用路径 A 从经典文件中得到可移植定义；当工作单元是整个资产而不是单个文件时，使用路径 B 和 DOSI。如果你只需要处理文件，较小的 Apache 工具就是正确的选择；加上 Datus 并不会让转换更完整。两个工具都不声称能复现每一张工作表，并且都会让缺口可见。

## 结论

「什么能保留下来？」有两部分答案。经典 Tableau 数据源可以通过开源转换器变成 Apache Ossie 语义模型：转换器保留结构定义和许多聚合计算，把其余部分记录为分类损失。Tableau Cloud 或 Server 仪表板不是这个转换器的输入；它是一种资产，Datus Tableau 插件可以把它同步为证据、离线检查，并为 DOSI 重建做预检。根据眼前的产物选择路径，在信任输出之前先验证，只有在证据说得通后才扩大范围。

## 常见问题

### Datus Tableau 插件与官方转换器是同一个东西吗？

不是。Apache 的 Tableau 经典转换器是文件级的开源工具，读取 `.tds`、`.twb`、`.tdsx` 和 `.twbx`，为每个数据源写出 `.ossie.yaml` 和一份分类损失报告。Datus Tableau 插件是另一条面向 Tableau Cloud 或 Server 的实验性只读路径：发现、带校验和的源包、离线 inspect、上下文导出和 DOSI 绑定/重建预检。它不是 `.twb` → `.ossie.yaml` 转换器，也不会发布到 Tableau。

### Datus 能把 Tableau 仪表板转换成 Apache Ossie 吗？

不能以自动化的仪表板到 Ossie 转换来实现。Datus 支持的路径是来源证据和重建预检：同步资产、检查覆盖范围、导出上下文，或对照 DOSI 检查图表到指标的绑定。仪表板的布局、标记和工作表逻辑不会被转换成 Ossie 文件。重建可视化仪表板是另一个工作流；`ready_for_metric_validation` 预检也不等于仪表板已渲染或发布，或数值等价证明。

### 「将 Tableau 转换为 Apache Ossie」实际转换的是什么？

它转换的是语义定义：数据集、字段、关系、元数据，以及适合 Apache Ossie 模型的聚合计算。它不转换仪表板的布局、标记、操作或只存在于工作表中的逻辑。经典的 `.tds` 或 `.twb` 数据源交给 Apache 转换器。Tableau Cloud 或 Server 资产交给 Datus Tableau 插件的来源证据与预检路径。

### `ossie-tableau convert` 能读取哪些 Tableau 文件？

它读取四种 Tableau 经典格式：用于数据源的 `.tds` 和 `.tdsx`，用于工作簿的 `.twb` 和 `.twbx`。打包文件在内存中读取，不会解压；其中每一个内嵌的 `.twb` 或 `.tds` 都会被转换。每个数据源各自成为一份 Ossie YAML 文档，并带有 `manifest.json` 和每个数据源的 `.loss.json`。工作表和仪表板不在范围内。

### 我的 LOD 和表计算会怎样？

它们会被报告，而不是悄悄丢弃。`lod` 和 `table_calc` 是分类损失，原始计算被暂存在 `TABLEAU` 扩展中。整条公式的 `{AGG(x)}`、`{FIXED : AGG(x)}` 或 `TOTAL(AGG(x))` 可能以窗口 SQL 形式作为指标输出，并记为 `lod_translated`；`INCLUDE` 和 `EXCLUDE`、带维度的 `FIXED`、`RUNNING_*`、`RANK` 和 `LOOKUP` 仍然是损失。请在目标端把它们重建为窗口或子查询指标，并在不止一个粒度上比较结果。

### 转换成功是否证明指标正确？

不是。转换是语法与语义层面的候选，不是数值证明。转换器不会执行指标，也不会把它与 Tableau 比较。当计算目录能翻译公式时才会生成数仓 SQL；近似会被记录在损失报告里，而不是被默默接受。在依赖模型之前，请拿有代表性的指标在目标引擎上验证，并把 `sql_untranslated`、`sql_unreconciled` 和 `expression_approximated` 条目当作待测项。

## 相关文章

- [Apache Ossie Converters：YAML 到 dbt、Cube 等目标](/blog/apache-ossie-converters/) — 这条 Tableau 辐条所属的转换器全景。
- [把语义模型转换为 Ossie：Cube、dbt 等](/blog/convert-semantic-models-to-ossie/) — 其他来源格式的导入路径，以及诊断信息如何引导它。
- [什么是语义层？定义、架构与示例](/blog/what-is-semantic-layer/) — 这次转换所保留的模型、指标与消费方语汇。
- [Open Semantic Interchange：从 OSI 到 Apache Ossie](/blog/open-semantic-interchange-osi/) — 这一标准及其历史。
- [Tableau 语义层](/blog/tableau-semantic-layer/) — 文件转换器未建模的、更广的 Tableau 层面。
- [Datus Tableau 插件](/blog/datus-tableau-plugin/) — Tableau Server 同步与基于 DOSI 的仪表板重建。
