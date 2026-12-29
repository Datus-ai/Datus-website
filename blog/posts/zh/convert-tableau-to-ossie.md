---
title: "如何将 Tableau 转换为 Apache Ossie：哪些内容能保留？"
description: "用 Apache 的 Tableau 经典转换器将 Tableau 转换为 Ossie：查看实际命令、哪些内容能保留、被分类记录的损失，以及如何验证结果。"
lastmod: 2026-12-29
heroImageAlt: "示意图：一份 Tableau 数据源文件经过 Apache Ossie 转换器成为语义模型，旁边是一份损失报告。"
---

# 如何将 Tableau 转换为 Apache Ossie：哪些内容能保留？

一份 Tableau 数据源承载的不只是一段 SQL。它会列出表、记录连接和关系，并保存仪表板读取的各项计算。Apache Ossie Converters 项目现在提供了一款针对这类产物的转换器：`ossie-tableau convert` 读取经典的 `.tds`、`.twb`、`.tdsx` 和 `.twbx` 文件，为每个数据源写出一份 Apache Ossie YAML 文档，并附带一份报告，说明原文件里哪些部分没能保留下来。

任何把 Tableau 转换为 Ossie 的计划都绕不开这份报告。转换成功不等于忠实转换，转换出的指标也不等于已经验证过的数字。本教程依据转换器的 README 与已合并的实现，从第一次运行 `uv run ossie-tableau convert` 开始，一直讲到在 Ossie 使用方信任结果之前应当完成哪些检查。

## 内容摘要

- **`ossie-tableau convert`** 是 Apache `ossie-converters` 仓库中的 Tableau 经典转换器。它接受 `.tds`、`.twb`、`.tdsx` 和 `.twbx`，为每个数据源写出一份 `.ossie.yaml` 文档，并把每一个无法表示的元素记录为一条分类损失。
- 能保留的内容：数据集、字段（类型、维度或度量、时间标记、标签、描述）、等值关系、并集和许多聚合计算。Tableau 的 Number of Records 会变成 `COUNT(*)`。
- 每条损失带有 `kind`、对象 `name`、`detail`、`category`、`severity` 和 `remedy`。用 `--strict` 在遇到 `error` 级损失时失败，或用 `--strict-kinds k1,k2` 在遇到你指定的种类时失败。
- LOD 和表计算、数据混合、参数、行级安全、提取、文件或已发布数据源，以及部分通配符表，都会被报告为损失。其中许多只是暂存在 `TABLEAU` 扩展里以支持往返，并不是可供执行的 Ossie 语义。
- 反方向的命令 `ossie-tableau to-tds` 从 Ossie 模型写出逻辑层的 `.tds`。已注册的数仓是 Snowflake 和 BigQuery。
- 工作表和仪表板不在范围内。这个 Apache 转换器不是 Datus Tableau 插件；后者会为基于 DOSI 的仪表板重建同步 Tableau Server 数据源。

**Tableau 经典转换器**把一份经典的 Tableau 数据源变成 Apache Ossie 语义模型，而 `.loss.json` 报告是输出的一部分，不是可选的日志。如果你在规划一次迁移，这份报告会告诉你面对的是转换还是重写。本教程逐一介绍官方 `ossie-tableau` 命令、数据源中会变成数据集和指标的部分、只以记录损失的形式存活的构造，以及成功退出码不会替你完成的等价性检查。

<figure><picture><source media="(max-width: 600px)" srcset="/images/convert-tableau-to-ossie/conversion-flow-zh-mobile.svg"><img src="/images/convert-tableau-to-ossie/conversion-flow-zh.svg" alt="经典 Tableau 到 Apache Ossie 的路径。ossie-tableau convert 读取 .tds、.twb、.tdsx 与 .twbx 文件，为每个数据源生成一份 .ossie.yaml，并附带 manifest.json 与 .loss.json 报告。数据集、字段、关系、并集、许多聚合指标和扩展元数据可以转换；LOD 与表计算、数据混合、参数、行级安全、提取、文件或已发布数据源，以及部分通配表仍然记为分类损失。先看损失报告，再信任模型。工作表与仪表板不在这个转换器范围内。" loading="lazy" decoding="async"></picture><figcaption>图 1. 经典 Tableau → Apache Ossie 的路径：转换器写出语义模型和一份分类损失报告；工作表与仪表板不在它的范围内。Datus Tableau 插件走的是 Tableau 站点源同步路径，不是这个文件转换器。来源：Apache Ossie Tableau converter README，2026 年 12 月。</figcaption></figure>

## 1. 转换器覆盖什么，又在哪里停下

`ossie-tableau` 是 [Apache Ossie Converters 仓库](https://github.com/apache/ossie-converters)中的 Tableau 条目。它的 README 描述了一个在 Tableau 经典数据源与 Apache Ossie 之间的双向转换器：`ossie-tableau convert` 负责 Tableau → Ossie，`ossie-tableau to-tds` 负责 Ossie → 逻辑层的 Tableau 数据源。[Tableau 转换器 README](https://github.com/apache/ossie-converters/tree/main/tableau) 是本文所有参数和输出文件名的依据。该转换器由 [PR #82](https://github.com/apache/ossie-converters/pull/82) 加入，并于 2026 年 11 月 23 日合并。

Tableau 经典数据源指的是 `.tds` 和 `.twb` 这一族。`.tds` 文件定义一个数据源；一个 `.twb` 工作簿可以包含多个数据源；`.tdsx` 和 `.twbx` 则把这些文件连同资源打包在一起。`convert` 接受全部四种格式，并在内存中读取打包归档，而不是解压。它不读取工作表或仪表板，因此工作簿中的图表、筛选和布局都留在转换范围之外。数据混合定义在工作表中；转换器会把它报告为 `blend` 损失，而不是对它建模。如果你需要的是 Tableau Server 同步和仪表板重建计划，那是 [Datus Tableau 插件](/blog/datus-tableau-plugin/)，而不是这个转换器。

转换器是围绕 [Apache Ossie 标准](https://ossie.apache.org/)的轴辐式转换器集合中的一条辐条。Apache Ossie 是曾名为 Open Semantic Interchange（OSI）的开放交换格式。[转换器总览](/blog/apache-ossie-converters/)说明了这个集合如何组织，[从 OSI 到 Apache Ossie 的历程](/blog/open-semantic-interchange-osi/)解释了这一格式为何存在。本文要强调的实际后果是它只覆盖单一方向：转换产出的是厂商中立的语义模型，不是新的仪表板，也不是托管的服务。

## 2. 准备转换器并运行第一次转换

从 [Apache Ossie Converters 仓库](https://github.com/apache/ossie-converters)的克隆开始，按 Tableau README 的用法操作。转换器使用 `uv`。下面是 README 给出的命令：

```sh
cd tableau
uv sync

# Tableau -> Ossie
uv run ossie-tableau convert <file-or-dir> -o out/
```

输入可以是一个文件或一个目录，接受的扩展名为 `.tds`、`.twb`、`.tdsx` 和 `.twbx`。`.twbx` 或 `.tdsx` 归档在内存中读取，不会解压；其中每一个内嵌的 `.twb` 或 `.tds` 都会被转换。当内嵌文件不止一个时，输出文件名会加上内嵌文件的前缀。对于单个文件，README 给出的命名模式是 `<file>__<datasource>.ossie.yaml`，并为每个数据源写入一份对应的 `.loss.json`。

运行后会把 `manifest.json` 写入输出目录。它列出每一个输出、每一个被跳过的数据源和每一次失败，因此是处理完一个目录后第一个应当查看的文件。在大规模运行之前，有两条安全限制需要了解：带 `DOCTYPE` 或 `ENTITY` 声明的 XML 会被拒绝，大于 256 MiB 的归档成员也会被拒绝；两者都会以退出码 1 失败。如果输出已经存在，`--no-clobber` 会拒绝覆盖，`-q` 则只打印问题。当转换变成一个可重复执行的步骤，而不是一次性的操作时，这两个选项都很有用。

## 3. 阅读 manifest 和损失报告

转换器无法表示的每一个元素都应当出现在损失报告里。README 的原则很明确：不会悄悄丢弃任何东西。每个条目是一个损失对象，带有稳定的 `kind`、它所指向对象的 `name`，以及便于分诊的各个字段。文档列出的字段是 `kind`、`name`、`detail`、`category`、`severity` 和 `remedy`。单个条目的形状如下：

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

这只是单个条目的形状，不是某次具体运行的输出。四个类别描述这个构造发生了什么，三个严重级别描述应当以多严肃的态度对待它。这种区分才能把损失计数变成迁移决策。

| 类别 | 含义 |
| --- | --- |
| `preserved` | 暂存并重新写出，因此往返无损 |
| `parked` | 暂存后可恢复 |
| `approximated` | 接近但不完全相同 |
| `dropped` | 只剩损失记录 |

严重级别是 `info`、`warning` 或 `error`。`--strict` 会把任何 `error` 级损失变成退出码 1；`--strict-kinds k1,k2` 则把你指定的种类变成失败。两个参数对两个命令都适用。这让流水线可以针对自己关心的损失设卡——例如在遇到 `row_level_security` 时失败，同时允许 `folder` 警告——而不是要么忽略整份报告，要么把复杂的数据源从批量中删掉。一次运行若没有记录任何损失，只表示转换器没有发现需要分类的东西；它仍不意味着数字对得上，这一点第 6 节会展开。

这些类别之所以重要，是因为它们描述了两种不同的存活方式。`preserved` 和 `parked` 条目被暂存在 Ossie 文档内部的 `TABLEAU` 扩展中，Ossie → TDS 的往返可以恢复它们；但它们并不是另一个消费方可以直接执行的语义层语义。`approximated` 条目变成了接近的东西，`detail` 字段会说明有多接近。`dropped` 条目只存在于报告里。只看损失数量，就会漏掉这一区分。

## 4. 哪些内容能保留：数据集、字段、关系和聚合指标

Tableau 数据源的大部分结构定义都能保留下来。数据集来自现代文件中的 `object-graph` 对象，或旧式文件中的顶层关系（包括 `.twbx` 内嵌的 `.twb`）。当数仓表名与 Ossie 数据集名不同时，会记录为一条 `ai_context` 同义词。字段保留类型、维度或度量的角色、时间标记、作为标签的标题（caption）以及描述。与 Ossie 名称不同的标题和远端列名会成为 `ai_context.synonyms`；结构化的 `ai_context` 通过 `<user:ossie-ai-context>` 扩展往返。这些也正是[语义层](/blog/what-is-semantic-layer/)为所有消费方使用的基本构件；转换器的职责是把它们保留下来，而不是重新命名。如果你的定义目前存在于另一种格式中，[Cube、dbt、Omni 和 Power BI 模型的导入指南](/blog/convert-semantic-models-to-ossie/)介绍了那个方向。

### 关系、连接与并集

关系来自 `object-graph` 中的等值表达式（包括多列的 `AND` 连接），以及旧式的 `join` 树。基数来自 `unique-key` 提示。为数据集标记的第一个不同键会成为 `primary_key`，后续的键则保留在 `unique_keys` 上。这不是完整的连接语言：只有表列之间的等值连接才会被转换。不是列之间等值连接的关系会被记录为 `relationship` 损失，被假定的基数会记录为 `relationship_cardinality`。虚拟的交叉连接会被报告，而不会被悄悄保留。

并集关系会变成单个 `UNION [ALL]` 数据集。列不同的成员会变成显式的、以 NULL 补齐的 `UNION ALL`，并产生一条 `union` 近似；当列元数据未知时，只保留第一个成员。表、连接、并集、自定义 SQL 和关系，就是 README 覆盖矩阵中描述为会转换成 Ossie 数据集和关系的那一行。自定义 SQL 属于这一类，但带有 `@named` 查询参数的自定义 SQL 源会原样保留并记录为 `query_parameter`，因为这些参数仍未绑定。

### 聚合计算

对物理列的聚合计算会变成指标。每个指标可以带有 TABLEAU 方言的表达式；当转换器的计算目录能翻译该公式时，还会附上数仓 SQL。在这些表达式中，字段引用使用 `[dataset].[field]`；对另一个指标的引用在名称是合法标识符时就是一个裸标识符，若不是，则由 `metric_inlined` 记录。混合或跨数据集的聚合会被保留；当转换器无法为它们生成数仓 SQL 时，会带上 `sql_untranslated`。Tableau 的 Number of Records 会变成 `COUNT(*)`，单表的行级计算则会变成 TABLEAU 方言的字段。

每张逻辑表的计数列——`[__tableau_internal_object_id__].[<object>]`，在 Tableau 中显示为 `<table> (Count)`——会在每个数据集自己的 `metrics` 中变成 `COUNT(*)` 指标，覆盖每一张表。因此，一个只对该列计数的计算可以变成一个引用数据集级计数指标的模型指标。其他指标，包括引用该计数的指标，都属于模型级。这些规则看起来很小，却决定了你想找的指标究竟是模型指标、数据集指标，还是字段。

### 保留在扩展中的元数据

没有对应 Ossie 字段的元数据不会自动丢失。隐藏标记、语义角色、默认聚合与格式、文件夹、旧式连接类型和命名连接，都被保留为 `TABLEAU` 的 `nonportable_extensions`。未转换的计算被原样保存在文档级的 `TABLEAU` 扩展中。未知的 `<datasource>` 子节点被暂存为 `unmodeled_xml`，由 `to-tds` 重放；非 `TABLEAU` 扩展则通过 `<user:ossie-foreign-extensions>` 往返。正是这种暂存让一款双向工具的损失报告保持诚实：往返可以恢复 Ossie 一侧无法表达的内容，而损失记录则让每个其他消费方都看到这一缺口。

## 5. 哪些内容会成为分类损失

这些损失不是笼统的 “unsupported” 警告。每一种损失都对应一个构造，带有类别、严重级别和补救建议。完整列表由转换器仓库中的 `docs/loss-catalog.md` 生成；在判断迁移是否可行时，有几组最值得关注。

### 依赖工作表上下文的计算

LOD 表达式是常见的意外。README 的限制表把 `lod` 和 `table_calc` 归为损失。整条公式的 `{AGG(x)}`、`{FIXED : AGG(x)}` 或 `TOTAL(AGG(x))` 可以作为指标输出，并带有窗口 SQL 形式和 `lod_translated` 近似；单一数据集的 `{FIXED d : AGG(x)}` 可以变成行级字段。`INCLUDE` 和 `EXCLUDE`、带维度的 `FIXED`、`RUNNING_*`、`RANK` 和 `LOOKUP` 仍然算损失。表计算依赖工作表的定址方式，而这不属于数据源，所以 `table_calc` 会被暂存而不是猜测。`RAWSQL` 直通是 `rawsql` 损失；对可解析列的 `RAWSQL_*` 调用可以变成 SNOWFLAKE 字段，并记为 `rawsql_translated`。

行级计算只在单表、可解析的情况下变成字段；否则会以 `row_level_calc` 或相关的引用损失出现。当公式引用了另一个未能转换的计算时，`calc_reference` 或 `unresolved_reference` 会标记出这条链，而不是留下一个坏掉的表达式。正是在这些地方，“转换数据源”和“复现仪表板”分道扬镳：值可能依赖语义模型并不承载的行上下文或可视化上下文。

### 参数、安全与来源

参数不会被建模。数据源引用到的参数会保留在 `TABLEAU` 扩展中，并带一条 `parameters` 警告；计算中的参数引用则是 `parameter_ref` 损失。`--inline-parameters` 会用参数的当前值做替换，并记录 `parameter_inlined` 为近似：计算不再跟随后续的参数变更。行级安全是一条 `error` 级的 `row_level_security` 损失，补救方式是在数仓中实施它。数据源筛选不会被应用——Ossie 没有筛选构造——会保留为 `datasource_filter`；初始 SQL 则保留为 `initial_sql`。

提取与文件来源的处理方式不同。提取是数仓表的缓存副本：转换器会写出实时连接，并把 `extract` 记为暂存的元数据。Excel 或 CSV 之类的文件来源会作为 `file_source` 被丢弃；补救方式是把文件装载进数仓表，并让数据源指向它。已发布数据源是对服务器上定义的引用，因此会作为 `published_datasource` 被丢弃，README 要求转换那个已发布数据源本身。BigQuery 通配符表和带 `@param` 查询参数的自定义 SQL 会原样保留，并报告为 `wildcard_table` 或 `query_parameter`：文本存活了，但在替换占位符之前，它未必能解析为可运行的查询。

### 仍需核对的近似

有些转换以警告收尾，而不是留下一个缺口。列不同的并集成员会变成以 NULL 补齐的 `UNION ALL`（`union`，近似）。未在转换器中注册的数仓连接类会按通用 ANSI SQL 处理，并记录为 `unknown_warehouse`；目前 `postgres` 和 `redshift` 就落在这里。两段式的表来源可能会用连接中的数据库名补全限定，并记录为 `source_qualified`。被翻译成最接近函数、但没有精确等价物的表达式会带上 `expression_approximated`。当实时的 Snowflake 值与 Tableau 的 table-across 定址结果不一致时，尽力而为的窗口 SQL 可能带上 `sql_unreconciled`。对这些情况，报告中最诚实的是补救文字：它让你去核对结果。

数据混合自成一类。它是 `blend`，一条 `dropped` 级别的警告：混合定义在工作表中，按字段把多个数据源关联起来，所以转换器只能逐个读取数据源，没有可建模的对象。使用同一连接和表的重复数据源会各自转换为自己的一份文档，并记录为 `duplicate_datasource`；这是 `info` 级的重复，不是失败。没有表可转换的数据源则是 `no_tables` 错误。如果一个数据源由数仓表、等值连接、并集和聚合计算组成，转换器就能产出有用的语义模型和一份简短的报告。它越多依赖工作表上下文——混合、表计算、LOD——或运行环境——文件、已发布数据源、行级安全——这份报告就越像一份待办工作清单。

## 6. 取回的 SQL 不等于建模出的 SQL，两者也不构成证明

在这个输出里，有两个不同的东西都叫 “SQL”，它们的区别决定了你该在多大程度上信任结果。取回的表达式是转换器从 Tableau 文件里读到的公式，以 TABLEAU 方言保存。建模出的表达式，是转换器根据推断出的数仓，从自己的计算目录中写出的数仓 SQL；这也解释了 README 为什么说指标可以同时带 TABLEAU 表达式和数仓 SQL，前提是“计算目录能翻译”。如果目录无法翻译，指标就保留 Tableau 形式，报告写明 `sql_untranslated`：需要 SQL 的下游工具必须自己翻译它。

计算目录能感知方言。它保存 Snowflake 模板；其他数仓使用按方言的覆盖或可移植白名单，BigQuery 的映射已经在实时 BigQuery 上核对过。其他情况会被报告为未翻译，而不是靠猜。`--warehouse-type {snowflake,bigquery}` 会覆盖连接类检测，而且只有这两个数仓已注册。未注册的连接类不会被拒绝；它的表达式会按通用 ANSI SQL 翻译，并记录一条 `unknown_warehouse` 损失，所以要对照真实数据库检查它们。这个参数并不会把某个数仓加入支持列表。

因此，转换结果是一个语法与语义层面的候选：文档能解析，结构落在正确的位置，公式有一种消费方可能接受的表示。它不是数值证明。转换器不会在数仓上运行你的指标并与 Tableau 比较，干净的损失报告也不会改变这一点。之所以存在 `sql_unreconciled`，正是因为尽力而为的窗口翻译可能看上去正确，却在实时数值上与 Tableau 不一致；`expression_approximated` 则标记那些没有精确 SQL 等价物的函数。请把这些条目当作测试输入，而不是脚注。

在任何消费方依赖这个模型之前，先做验证。挑出重要的指标，从生成的模型中对它们求值，并在 Tableau 与目标引擎中比较同一条查询：同样的粒度、同样的筛选、同样的 NULL 处理、同样的时区。对一个总和的对账即使能对上，也可能掩盖只在另一个粒度才出现的扇出；所以还要加入一个业务实际使用的分组，以及一个针对可空列的筛选。对基础数据集做行数比较是有用的第一步，但它不能替代指标比较。把 Tableau 查询、Ossie 查询和差异记录在损失报告旁边；当数字日后发生变化时，评审者需要的正是这份记录。

## 7. 需要 Tableau 数据源时，运行反方向

`to-tds` 从已有的 Ossie 模型写出逻辑层的 `.tds`。README 的命令形式如下；方括号中的参数是可选的。

```sh
uv run ossie-tableau to-tds model.ossie.yaml [--warehouse-type snowflake] \
  --server <account>.snowflakecomputing.com --warehouse WH --database DB --schema SCH [--role ROLE] -o out/
```

`to-tds` 要求每个数据集都有字符串类型的 `source`；它会在写出 TDS 或其损失报告之前拒绝结构化的表来源。它会写出一个联邦连接、每个数据集一个关系、带关系的对象图、每个字段一列，以及每个模型指标一个度量计算。它写出 `<model>.tds` 和 `<model>.tds.loss.json`。TDS 不包含凭证，凭证由你在发布时提供。支持的连接类型是 Snowflake 和 BigQuery，而且不会写出提取：数据源持有的是逻辑层，不是缓存数据。

反方向会报告自己的损失。只有每个数据集中恰好为 `COUNT(*)` 的第一个指标会成为表的计数列；其他数据集级指标不会被写出，并产生 `dataset_metric`。没有 TABLEAU 方言、且不是简单聚合或裸列的表达式会产生 `untranslatable_expression`。不是已声明字段的连接列会被加为隐藏列，并记录 `relationship_key_synthesized`；缺少数据类型的字段会被补上一个类型，并记录 `datatype_defaulted`。时间、带时区的日期时间以及不透明类型，都会映射到最接近的 Tableau 类型。这就是 README 描述的往返；差异会被记录下来，而不是留给评审者去发现。

往返一致并不是这个格式天然具备的属性。`TABLEAU` 扩展、暂存内容和损失记录，才让一次部分转换变得可追溯。如果你的目标只是从 Tableau 得到一个可移植的定义，需要的就是 `convert` 方向。而当你希望从 Ossie 生成一份 Tableau 数据源时——例如把一个定义交给仍在使用 Tableau 的团队——`to-tds` 才有意义。

## 8. 转换器、Tableau 语义层与 Datus 插件

有三个名字彼此相邻，却并不能互换。Apache 转换器读取一份 Tableau 经典数据源或工作簿文件，写出 Apache Ossie YAML。Tableau 的语义层是 Tableau 定义和提供业务含义的更广层面；本指南的姊妹篇[Tableau 语义层](/blog/tableau-semantic-layer/)介绍了那个层面，而转换器并不把它作为整体来建模。[Datus Tableau 插件](/blog/datus-tableau-plugin/)是另一个产品面：它为 Datus SaaS 中基于 DOSI 的仪表板重建执行实验性的 Tableau Server 数据源同步。

插件会做什么？它发现并同步 Tableau Server 仪表板及其来源：项目、仪表板、数据源、源 SQL 和 Prep 依赖被收集成一个带 manifest 的、经过校验的包，然后用一次只读预检规划针对 DOSI 的指标与可视化重建。它面向仪表板级迁移，而不是把一个 `.tds` 文件转换为 YAML。Apache 转换器面向文件级语义定义，不连接 Tableau Server。两者不能互相替代：如果产物是一份可以导出的数据源或工作簿，用转换器；如果产物是服务器上的仪表板，目标是 Datus 重建，就用插件。[Tableau 集成页面](/integrations/tableau/)展示了 Datus 这一侧如何连接。

这条边界关系到预期。运行转换器并得到一个 `.ossie.yaml` 的读者，不应指望仪表板也跟着回来。安装 Datus Tableau 插件的读者，不应指望那个命令能把单个 `.tds` 文件转换成 Ossie。两篇姊妹文章分别介绍这两条路径；请选择与你手上产物匹配的那一条。

## 9. 模型其余部分的迁移清单

转换出的文档只是起点；迁移是围绕它的工作。下面的顺序把损失报告和验证放在同一个循环里。

1. **清点输入。** 列出你打算转换的每一个 `.tds`、`.twb`、`.tdsx` 和 `.twbx`，记录每个工作簿包含哪些数据源，并确认它们都是转换器接受的经典格式。
2. **运行转换器并保留输出。** 把 `-o` 指向一个带版本的目录，在重复运行时使用 `--no-clobber`，并把 YAML、损失文件和 `manifest.json` 放在一起保存。
3. **先读 manifest。** 它列出每个输出、每个被跳过的数据源和每次失败。带有 `no_tables` 或 `published_datasource` 损失的被跳过数据源，需要先修正来源，才能成为模型。
4. **按损失种类分诊，而不是按数量。** 把 `error` 级条目与近似条目分开，然后选择流水线应当强制执行的 `--strict-kinds` 门槛。把已接受的损失保留在评审记录中。
5. **重建无法携带的内容。** 把 LOD 和表计算重新表达为指标，把参数引用替换为字面量或字段，把行级安全移到数仓中，并把通配符或文件来源解析成真实的表。
6. **对账数字。** 在 Tableau 和目标引擎中查询有代表性的指标，在不止一个粒度上比较结果，并把检查记录在报告旁边。

顺序很重要。行级安全损失不是建模偏好问题，而 `blend` 的丢弃可能意味着某个指标根本不在你转换的那个数据源里。为了避免第一类问题而修正输入——让数据源指向数仓表而不是 CSV——比在目标端写一份替代实现更省力。把报告当作清单，也给了你一个停止规则：当剩下的损失都是你有意接受的，而且对账结果一致，转换就完成了它的工作。

## 结论

这款转换器的价值在于它对边界保持诚实。`ossie-tableau convert` 把数据集、字段、等值关系、并集和许多聚合计算转换为 Apache Ossie 模型，并把其余部分记录为分类损失，而不是丢弃。这个模型能否回答同一个业务问题，是另一个主张，要靠对账而不是退出码 0 来判定。请阅读[转换器总览](/blog/apache-ossie-converters/)了解周边的工具集合，然后检查损失、重建重要的部分，并比较结果行。

## 常见问题

### `ossie-tableau convert` 能读取哪些 Tableau 文件？

它读取四种 Tableau 经典格式：用于数据源的 `.tds` 和 `.tdsx`，以及用于工作簿的 `.twb` 和 `.twbx`。打包文件在内存中读取，不会解压；其中每一个内嵌的 `.twb` 或 `.tds` 都会被转换。每个数据源各自成为一份 Ossie YAML 文档。工作表和仪表板不在范围内，所以转换携带的是语义定义，而不是图表或布局。运行还会写出 `manifest.json`，列出输出、被跳过的数据源和失败。

### LOD 和表计算会怎样？

它们会被报告，而不是悄悄丢弃。`lod` 和 `table_calc` 是分类损失，原始计算被暂存在 `TABLEAU` 扩展中。整条公式的 `{AGG(x)}`、`{FIXED : AGG(x)}` 或 `TOTAL(AGG(x))` 可能以窗口 SQL 形式作为指标输出，并记为 `lod_translated`；`INCLUDE` 和 `EXCLUDE`、带维度的 `FIXED`、`RUNNING_*`、`RANK` 和 `LOOKUP` 仍然是损失。请在目标端把它们重建为窗口或子查询指标，并在不止一个粒度上比较结果。

### 转换成功是否证明指标正确？

不是。转换是语法与语义层面的候选，不是数值证明。转换器不会执行指标，也不会把它与 Tableau 比较。当计算目录能翻译公式时才会生成数仓 SQL；近似会被记录在损失报告里，而不是被默默接受。在依赖模型之前，先拿有代表性的指标在目标引擎上验证，并把 `sql_untranslated`、`sql_unreconciled` 和 `expression_approximated` 条目当作待测项。

### `sql_untranslated` 和 `sql_unreconciled` 有什么区别？

`sql_untranslated` 表示指标保留了 TABLEAU 表达式，因为转换器无法为它生成数仓 SQL；需要 SQL 的下游工具必须自行翻译。`sql_unreconciled` 表示已经附上了尽力而为的窗口 SQL，但实时的 Snowflake 值并不符合 Tableau 的 table-across 定址，README 明确说不要把它当作已被证明等价。前者是缺少翻译，后者是翻译结果与观察到的值不一致。两者在采用之前都值得跑一次对账查询。

### `--warehouse-type` 支持 PostgreSQL 或 Redshift 吗？

不支持。Snowflake 和 BigQuery 是仅有的已注册数仓条目。`--warehouse-type {snowflake,bigquery}` 覆盖连接类检测，并且只接受这两个名字。未注册的连接类——README 举的例子是 `postgres` 和 `redshift`——会按通用 ANSI SQL 翻译，并产生 `unknown_warehouse` 损失。请对照真实数据库检查这些表达式，或者先为它添加带有方言和覆盖规则的数仓条目，再把输出当作最终结果。

### Apache Tableau 转换器与 Datus Tableau 插件是同一回事吗？

不是。Apache 转换器读取一份 Tableau 经典数据源或工作簿文件，并写出 Apache Ossie YAML。Datus Tableau 插件是为基于 DOSI 的仪表板重建所做的实验性 Tableau Server 数据源同步：它发现并同步仪表板及其来源，整理成经过校验的包，并规划重建。它不是把一个文件从 Tableau 转换成 Ossie 的转换器。导出的数据源用 Apache 转换器；当产物是服务器上的仪表板、目标是 Datus 重建时，用插件。

## 相关文章

- [Apache Ossie Converters：YAML 到 dbt、Cube 等目标](/blog/apache-ossie-converters/) — 这条 Tableau 辐条所属的转换器全景。
- [把语义模型转换为 Ossie：Cube、dbt 等](/blog/convert-semantic-models-to-ossie/) — 其他来源格式的导入路径，以及诊断信息如何引导它。
- [什么是语义层？定义、架构与示例](/blog/what-is-semantic-layer/) — 这次转换所保留的模型、指标与消费方语汇。
- [Open Semantic Interchange：从 OSI 到 Apache Ossie](/blog/open-semantic-interchange-osi/) — 这一标准及其历史。
- [Tableau 语义层](/blog/tableau-semantic-layer/) — 文件转换器未建模的、更广的 Tableau 层面。
- [Datus Tableau 插件](/blog/datus-tableau-plugin/) — Tableau Server 同步与基于 DOSI 的仪表板重建。
