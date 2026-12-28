---
title: "如何在 StarRocks 上为 AI Agent 构建本体"
description: "StarRocks 上的本体为 AI Agent 把指标变成业务概念、规则和关系路径。了解其中的模型、查询与物化视图。"
lastmod: 2026-12-25
heroImageAlt: "深炭色背景上，象牙白与紫色概念节点从层叠的语义层数据块上升起，构成一幅象征在 StarRocks 上构建本体的编辑插画。"
---

# 如何在 StarRocks 上为 AI Agent 构建本体

向 Agent 询问同一个业务问题两次，它可能给出两个不同的数字。两条查询都可能没有 SQL 报错，两个数字看起来也都合理。问题并不总出在 SQL 语法上。它可能出在为回答这个问题而选择的关联路径、比率的聚合顺序，或者“活跃客户”的含义比 `customers` 表中的某一列更具体。

在 NEXT QUERY 2026 上，Datus AI 联合创始人 Harrison Zhao 讲述了语义层及其之上的本体如何改变运行在 StarRocks 上的 Agent 所面对的上述局面。本文沿着那场<a href="https://youtu.be/fZBGHgwJQWw" rel="nofollow noopener">演讲录像</a>背后的工程思路展开：语义层解决了什么，本体在哪些方面增加了另一种控制，以及各个部分如何在 StarRocks 上执行。

<div style="position:relative;aspect-ratio:16/9;margin:1.5rem 0"><iframe src="https://www.youtube.com/embed/fZBGHgwJQWw" title="Harrison Zhao: Building an Ontology on StarRocks at NEXT QUERY 2026" loading="lazy" style="position:absolute;width:100%;height:100%;border:0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div>

关于基于语义层的本体的通用架构，请参阅[基于语义层的本体：用 Apache Ossie 为 Agent 构建业务上下文](/blog/semantic-layer-based-ontology/)。本文聚焦具体的控制机制与数仓运行时。

## 内容摘要

- 语义层告诉 Agent 如何计算指标。**StarRocks 上的本体**补充业务概念、规则和关系路径，说明这个指标究竟在讲什么。
- 从已有的语义模型开始。加载时把概念映射到数据集、把关系映射到关联；不要从头重建一套独立的知识图谱。
- 本体可以拒绝非法取值、指出缺失的筛选条件，并收窄有歧义的关联路径。在演讲的航空模型中，等价声明把 Flight 与 Airport 之间的四条路径缩减为两条。
- StarRocks 执行编译后的 SQL：它的基于代价的优化器、运行时过滤器和 colocated joins 负责繁重的关联，语义运行时则产出普通 SQL。
- 同一套引擎同时服务聚合查询和明细查询。它生成的稳定 SQL 可以作为物化视图，因此这套设计不需要单独的预聚合存储，也不需要内嵌 RAG。

## 语义层是数据的编译器

演讲从多数数据团队在 Agent 演示中都见过的同一个问题讲起。面对一个简单的问题，模型写出一条查询，几秒钟后就返回一个数字。换一个会话再问一次，数字却变了，因为模型选了另一条关联路径，或者换了聚合顺序。SQL 执行成功了，但算的已经不是同一个指标。

![幻灯片：模型变聪明了，我们仍然不信任 SQL。图中对比了已经趋于饱和的 text-to-SQL 基准测试、大部分新数据库由 Agent 创建的现象，以及同一个问题给出的两个不同答案：$1.24M 和 $1.31M。](/images/ontology-on-starrocks/slides/02-models-got-smarter.webp)

> NEXT QUERY 2026 第 2 页幻灯片。模型变聪明了，我们仍然不信任 SQL。

编译器是一个有用的类比。数学有 Lean，它把证明变成可以检验的形式。编程语言有编译器和测试，把一组指令变成确定的结果。对业务数据来说，[语义层](/blog/what-is-semantic-layer/)扮演着类似的角色：模型声明数据集的粒度、关系以及每个指标的计算方式，运行时再把这份模型编译成目标数据库的 SQL。

语义层缩小了出错的空间，但模型生成 SQL 时仍会以四种常见的方式出错。演讲明确把它们归为四类：

| 失败类型 | 会发生什么 | 问题出在哪 |
| --- | --- | --- |
| 关联扇出 | 关联到一张含三条延误记录的表后，一条乘客记录出现了三次 | 关系与粒度 |
| 聚合顺序 | 对平均订单价值指标来说，平均值的平均值不等于整体平均值 | 计算方式及其汇总规则 |
| 业务概念映射 | “活跃客户”无法直接对应到名为 `status` 的一列 | 业务术语的含义 |
| 粒度对齐 | 延误事实和航班事实处于不同的粒度，却一步就被关联起来 | 事实的组合方式 |

语义层很适合处理前两类：关系告诉规划器如何关联，指标定义则保留比率、滚动窗口和同比计算等运算。后两类需要更多东西。业务术语必须映射到实体和规则，运行时还必须知道，在若干条关系路径中，哪一条才回答了人真正提出的问题。本体就是在这里登场的。

![幻灯片：LLM 的 SQL 出错的四个地方——关联与扇出、复杂指标计算、业务概念映射和粒度对齐。](/images/ontology-on-starrocks/slides/03-four-places-where-sql-goes-wrong.webp)

> NEXT QUERY 2026 第 3 页幻灯片。LLM 的 SQL 出错的四个地方

这些例子之所以重要，是因为它们没有一种看起来像语法错误。把 2,102 条乘客记录关联到同一航班的 3 条延误记录，每位乘客都可能出现三次，乘客总数就此被多算。平均值的平均值会让小区域和大区域获得同样的权重。同比比率必须先把两个时期定义在同一粒度上，才能进行比较。结果看起来平平无奇，这正是 Agent 无法靠检查 SQL 是否执行成功来发现错误的原因。

这些例子也说明了，为什么不应该让一层拥有所有规则。关系的基数和聚合顺序属于语义模型。“活跃客户”的含义、出发机场这类角色以及合法状态值的集合，则属于本体。团队可以分别评审这两份契约：财务和分析团队负责指标定义，领域负责人负责概念及其允许的关系。

![幻灯片：语义层能给你什么。所有使用方共用一份定义，按指标选择而不是写 SQL，可加性与归因，以及从模型衍生出的预测。](/images/ontology-on-starrocks/slides/04-what-a-semantic-layer-gives-you.webp)

> NEXT QUERY 2026 第 4 页幻灯片。语义层能给你什么

![幻灯片：从 OSI 到 Apache Ossie。Open Semantic Interchange 由 Snowflake、dbt、Salesforce 等发起；Apache Ossie 加入开放治理，转换器则连接现有工具。](/images/ontology-on-starrocks/slides/05-from-osi-to-apache-ossie.webp)

> NEXT QUERY 2026 第 5 页幻灯片。从 OSI 到 Apache Ossie

![幻灯片：Iceberg 让表可移植，Ossie 让指标可移植。表格式与引擎分离，指标定义也与编译它的引擎分离。](/images/ontology-on-starrocks/slides/06-iceberg-for-tables-ossie-for-metrics.webp)

> NEXT QUERY 2026 第 6 页幻灯片。Iceberg 让表可移植。Ossie 让指标可移植。

## 本体在语义层之上补充了什么

本体不是第二套指标，也不是画在白板上的一张图。在这套架构里，它是语义模型之上一个很小的可执行层。它给业务概念命名，把这些概念映射到数据集，为关系指定角色，并增加查询必须遵守的规则。

![幻灯片：在维度建模之上进行本体建模。概念、关系、度量和值域映射到维度模型；规则则补充关联之外的约束和关系。](/images/ontology-on-starrocks/slides/07-ontology-modeling-on-dimensional-modeling.webp)

> NEXT QUERY 2026 第 7 页幻灯片。在维度建模之上进行本体建模

演讲描述了三个构建模块：

- **概念。** 像 Flight 或 Airport 这样的业务对象，有标识，以及一组它所表示的属性和角色。
- **概念映射。** 从概念指向底层数据集和键的链接。它让一个业务概念可以复用语义模型，而不必重建数据表。
- **关系。** 概念之间带有角色含义的连接。Flight 从某个 Airport 出发，也可能到达某个 Airport，或者在航线数据中经过另一个 Airport。

![幻灯片：Apache Ossie 本体——概念、映射与关系。Flight 和 Airport 是有属性和值域的概念；映射把它们绑定到数据集；关系带有方向和角色。](/images/ontology-on-starrocks/slides/15-apache-ossie-ontology-concepts-mappings-relationships.webp)

> NEXT QUERY 2026 第 15 页幻灯片。Apache Ossie 本体：概念、映射、关系

此外还有一层规则。它描述字段接受的[值域](https://dosi.datus.ai/reference/ontology/)以及一个合法问题所必须满足的约束。语义模型可以说 `delay_minutes` 是一个数字；本体则可以说，航班状态只有两个允许的取值，或者某个计数必须先经过筛选才有意义。

![幻灯片：规则——值域与 requires。一条使用了未定义 FlightAlert 状态的 select 查询被拒绝，返回 value_not_in_domain；另一个面板展示了一条 requires 规则。](/images/ontology-on-starrocks/slides/17-rules-value-domains-and-requires.webp)

> NEXT QUERY 2026 第 17 页幻灯片。规则——值域与 requires

这套设计的实际收益，在于这些定义如何加载。在这套实现中，Apache Ossie YAML 被拆成语义模型文件、本体文件和映射文件。加载时，概念变成数据集映射，关系变成关联逻辑。规划器随后沿着平常的 validate → compile → plan 流程工作。本体不会另起一套查询引擎，它只是为同一个运行时提供更多规划所需的上下文。

![幻灯片：映射——概念绑定到维度模型。YAML 中写明本体和语义模型的名称，并把 Flight 映射到 flights 数据集及其 identify_by 键。](/images/ontology-on-starrocks/slides/16-mapping-concepts-to-dimensional-model.webp)

> NEXT QUERY 2026 第 16 页幻灯片。映射——概念绑定到维度模型

这种拆分还让一个本体可以连接来自不同领域的多个语义模型。映射文件让这成为可能。它是团队对 Apache Ossie 的贡献之一，也是这套设计能够从公司已有的数据定义出发的原因。

## 从已有的模型开始

采用这套架构风险最低的方式，不是从零开始做本体项目。演讲关于冷启动的论点是：已经在生产环境中运行的 SQL 和仪表盘，包含了语义模型所需的大部分上下文。Agent 可以利用这段历史来提议数据集、键、关系和指标，再由人审核结果。在此基础上，本体只补充业务问题不断暴露出来的概念和角色。

1. **先还原语义模型。** 列出重要分析实际用到的表和粒度。声明主键、时间维度、关系和一小批指标。验证 [Apache Ossie](https://github.com/apache/ossie) 模型，并把若干结果与人们已经信任的数字核对。
2. **添加真实问题中出现的概念。** 对每个重要的业务对象，写出它的标识，并映射到表示它的数据集。一个概念可能映射到多个数据集，这是跨领域模型的正常组成部分。
3. **为关系赋予业务角色。** 区分出发与到达，并记录两条路径何时表达同一关系。本体正是在这一点上阻止一次错误的关联，而不是事后再去解释它。
4. **每次只加一条规则。** 从一个值域或一个必需的筛选条件开始。查询违反规则时，返回允许的候选值和未能满足的约束。每一条新规则都应让下一次工具调用更有用，而不只是让错误信息更长。

这样的顺序让项目保持可测试。语义模型已经能正确回答指标；本体应当让先前含糊或被误解的问题能够被安全地拒绝，或得到解决。如果一项改动无法改变查询计划、错误或结果，那它就只是文档，而不是可执行的上下文。只有当它能做到其中一件事时，才应该留在模型里。

![幻灯片：十分钟在 StarRocks 上搭起语义层。图中展示了五条 shell 命令以及编译得到的 StarRocks SQL。](/images/ontology-on-starrocks/slides/13-ten-minutes-to-starrocks-semantic-layer.webp)

> NEXT QUERY 2026 第 13 页幻灯片。十分钟在 StarRocks 上搭起语义层

## 航空示例：九个概念与十一个关系

演讲中的本体示例是一个航空模型，基于 Palantir 和 Apache Ossie 材料中出现的 Flight 示例。它有九个概念和十一个关系，以 Flight 为中心。规模刻意保持不大。重点不在于构建一个大图，而在于展示几条额外的声明，它们就能拦住一个看似合理的错误查询。

![幻灯片：语义层是领土，本体是地图。航空示意图展示了九个概念和十一个关系，Flight 位于中心。](/images/ontology-on-starrocks/slides/14-semantic-layer-territory-ontology-map.webp)

> NEXT QUERY 2026 第 14 页幻灯片。语义层是领土，本体是地图。

其中一条声明关于关系。Flight 可以通过不止一条关联路径连接到 Airport：出发机场、到达机场，以及经由航线记录的起点或终点。在底层 schema 中，四条路径可能都合法。本体声明 `depart_from` 等价于航线起点，`arrive_at` 等价于航线终点，从而把四种可能缩减为两种。Agent 可以直接查询含义，不必靠写出失败的 SQL 再重试来学习。

![幻灯片：关系——四条路径，两种含义。departs_from 和 arrives_at 分别等价于 follows_route.origin 和 follows_route.destination，把 Flight 与 Airport 之间的四条路径缩减为两条。](/images/ontology-on-starrocks/slides/18-relationships-four-paths-two-meanings.webp)

> NEXT QUERY 2026 第 18 页幻灯片。关系——四条路径，两种含义

另一条声明是关于取值的规则。如果语义模型把航班状态的值域声明为只包含 `open` 和 `resolved`，那么请求该集合以外的状态就不会被发送到数仓。运行时会拒绝它，并返回合法的候选值。下一次工具调用就能使用真实存在的取值。同样的思路也适用于必需的筛选条件：规则可以声明，只有某个字段受到约束时聚合才有意义，而错误信息可以告诉 Agent 它漏掉了哪项约束。

这些控制解决的，是指标定义无法覆盖的那部分信任问题。指标可以被正确编译，却仍然回答了错误的概念。本体通过把概念、关系角色和允许的取值明确表达出来，补上了这个缺口。结果是在执行之前就返回一个错误，并附带足够的信息供下一次尝试使用，而不是给出一个有着听起来合理的业务解释、却算错了的数字。

## 让一个问题穿过各层

设想一个问题：哪些机场对某项延误指标贡献最大？Agent 请求该指标，并按出发机场这个维度拆分。语义层已经声明延误事实如何关联到航班事实，以及两者各自如何聚合。本体把 Flight 到 Airport 的可能路径收窄为出发这一角色，接着拒绝一个超出已声明状态值域的筛选值，并返回合法的选项。运行时把修正后的请求编译成 StarRocks SQL 并执行。

后续问题——“给我看看这个机场延误高峰里的航班”——不会把 Agent 送回表元数据。它是对同一语义模型的明细查询。本体可以从机场遍历到关联的航班对象，同样的关联和粒度规则依然适用。这就是把本体作为可执行模型的一部分、而不是一张要由 Agent 自己与 SQL 去对齐的独立图的具体好处。

## 为什么 StarRocks 很适合作为这套模型的执行层

本体告诉运行时，一个问题需要哪些关系和粒度。最终的计划运行在 StarRocks 上。演讲用四个特性把这两层连接起来。

![幻灯片：为什么 StarRocks 是语义层与本体的最佳查询引擎。图中列举了低延迟星型关联、统一的湖与实时表、混合搜索和物化视图。](/images/ontology-on-starrocks/slides/19-why-starrocks-query-engine-for-semantics-and-ontologies.webp)

> NEXT QUERY 2026 第 19 页幻灯片。为什么 StarRocks 是语义层与本体的最佳查询引擎

**优化器负责处理模型所描述的关联。** 语义查询可以关联多张表，并在窗口上计算比率；明细查询则可以取出某一分组背后的行。StarRocks 能在同一套引擎上执行这两种形态，依靠的是基于代价的优化器、运行时过滤器和 colocated joins。因此，指标计划可以保持为一条普通的 SQL 查询，而无需某种针对数仓的变通方案。

**一个目录覆盖不同的数据位置。** Agent 可以通过同一个 StarRocks 部署查询湖仓表和实时引擎。它的语义模型不需要为每个位置准备一份单独的服务副本。这让数仓成为跨不同存储引擎统一编目的可行基础。

**一个本体可以跨越多个语义模型。** 一家公司往往有销售、物流、客服各自的一套语义模型，每套都可以定义自己的指标。概念映射让一个本体把它们的业务对象连接起来，并生成一条需要跨越多个领域的查询。模型保持模块化，查询则可以跨领域。

**物化视图不需要新的存储。** 运行时生成稳定的 select-project-join-group-by SQL，可以直接转成 StarRocks 上的 `CREATE MATERIALIZED VIEW` 语句。这样，任何预计算都可以交给数仓自身的物化视图能力来承担。语义层不引入类似 Cube 的存储、重复的聚合，或内嵌的 RAG 索引。查询引擎仍然是完成数据加工和优化的地方。

![幻灯片：AI 原生 #4——没有 cube，没有预聚合，没有内嵌 RAG。DOSI 生成可以变成物化视图的稳定 SQL；指标目录胜过向量搜索，检索则留在语义层之上。](/images/ontology-on-starrocks/slides/12-ai-native-4-no-cube-no-rag.webp)

> NEXT QUERY 2026 第 12 页幻灯片。AI 原生 #4——没有 cube，没有预聚合，没有内嵌 RAG

计划的形态也同样受益。比率上的滚动窗口可以变成窗口子句，嵌套指标可以变成嵌套 CTE。这些都是 StarRocks 基于代价的优化器能够重写的普通构造。演讲指出，自带存储的预聚合层可能引入 `DISTINCT` 子句，从而妨碍这些优化。把计划保持在普通 SQL 中，就能避免这项代价。

这些特性之所以重要，还有第二个原因：Agent 会在一个循环里多次调用语义层。数仓能在亚秒级完成常用的关联，这对编译器提出了很高的要求。演讲对比了早先的 Python 实现与一个小型 Rust 运行时：前者编译一个复杂的 YAML 模型可能要花上几秒。演讲介绍的语义运行时 DOSI 以单个静态 Rust 二进制分发，没有运行时依赖。演讲幻灯片给出的数字是 60 MB 和 16 种 SQL 方言；目前的连接器列表已覆盖 20 种。同一个引擎通过 CLI、REST/Arrow、MCP 和 Python 对外提供。这种形态缩短了从已验证的模型到为 Agent 生成 SQL 的路径。

![幻灯片：只有规范还不够，所以我们构建了 DOSI。图中列出了一个 60 MB 的 Rust 单一二进制文件、16 种 SQL 方言，以及四扇门：CLI、REST/Arrow、MCP 和 Python。](/images/ontology-on-starrocks/slides/08-a-spec-is-not-enough-dosi.webp)

> NEXT QUERY 2026 第 8 页幻灯片。只有规范还不够。所以我们构建了 DOSI。

![幻灯片：AI 原生 #1——性能很重要，因为每一步推理都是一次编译。图中对比了 DOSI、MetricFlow 和 Cube 在热编译、冷启动和吞吐量上的表现。](/images/ontology-on-starrocks/slides/09-ai-native-1-performance.webp)

> NEXT QUERY 2026 第 9 页幻灯片。AI 原生 #1——性能很重要：每一步推理都是一次编译

![幻灯片：AI 原生 #2——指标更少、表达力更强、更易于检索。图中对比了指标爆炸与语义压缩，并展示了一个参数化留存的示例。](/images/ontology-on-starrocks/slides/10-ai-native-2-fewer-metrics.webp)

> NEXT QUERY 2026 第 10 页幻灯片。AI 原生 #2——更少的指标、更强的表达力，Agent 更容易检索

![幻灯片：AI 原生 #3——结构化错误、设计良好的 MCP，以及完全本地运行。图中展示了一个 fan_out_risk 错误，包含 code、candidates 和 suggested_retry 字段。](/images/ontology-on-starrocks/slides/11-ai-native-3-structured-errors.webp)

> NEXT QUERY 2026 第 11 页幻灯片。AI 原生 #3——结构化错误、设计良好的 MCP，以及完全本地运行

## 本体在数据栈中的位置

现代数据栈常见的图景有四层：目录服务、查询引擎、表格式和文件格式。演讲在目录和查询引擎之间加了第五层：语义层与本体。这一层知道一个数字对业务意味着什么，而不关心它存在哪一列，或由哪个引擎扫描。

![幻灯片：面向数据栈的开放本体层。语义层与本体位于查询引擎、表格式和文件格式之上，目录之下。](/images/ontology-on-starrocks/slides/20-open-ontology-layer-data-stack.webp)

> NEXT QUERY 2026 第 20 页幻灯片。面向数据栈的开放本体层

Apache Ossie 本身有多个接口层次。最底层表达度量、筛选条件和派生字段。其上是 BI 工具使用的那种关系查询接口。宽表接口向 Agent 暴露指标和维度，而不必让 Agent 自己写关联。最上层，本体把业务概念映射到这些指标和数据集上。

![幻灯片：Apache Ossie 的四层与 Datus 的四层。本体、宽表查询、关系查询和表达式语言分别对应 Studio、Agent、DOSI 和 Ossie。](/images/ontology-on-starrocks/slides/21-four-layers-of-apache-ossie-and-datus.webp)

> NEXT QUERY 2026 第 21 页幻灯片。Apache Ossie 的四层 · Datus 的四层

这种安排让职责保持清晰。语义模型可执行、可评审。本体围绕它提供业务词汇、角色定义和规则。StarRocks 执行编译后的查询。Agent 可以在指标、明细行和关联的业务对象之间移动，而不用离开受治理的技术栈。

<a href="https://www.starrocks.io/" rel="nofollow noopener">StarRocks</a> 的执行模型是这套技术栈天然的搭档：一套引擎就能规划多表关联、应用运行时过滤器并使用 colocated joins，再把结果返回给需要在上下文仍然新鲜时采取行动的 Agent。本体并不是承诺模型永远正确。它是一种方式，让两层合在一起，产出正确或者被明确拒绝的查询。

## 结论

这套设计中最有用的转变，不是本体里有多少个概念，而是本体对执行产生了实际影响。它的规则可以拒绝一个错误请求；它的角色声明可以消除有歧义的关联；它的映射可以把一个业务术语变成核心模型已经能够理解的查询。

流程刻意保持无聊：定义指标，映射概念，解析路径，编译计划，执行，然后读到一个结果或一条纠正性的错误。可预测性正是意义所在。只有当底层的定义不动时，Agent 才能放心探索业务。

从你的表和仪表盘能够支撑的语义模型开始。给一个重要的概念起名，把它映射到已有的数据集，声明一条值域规则和一个关系角色。然后试一个曾经得出过两个都说得通的答案的问题。如果下一次查询返回同样的答案，并且能说明它走的是哪条路径，本体就在发挥作用。StarRocks 为这个答案提供快速的执行层；语义模型和本体则给 Agent 一个信任它的理由。

## 常见问题

### 什么是 StarRocks 上的本体？

StarRocks 上的本体是语义模型之上的业务概念层。它把 Flight、Airport 这样的概念映射到已有数据集，为关系路径赋予业务角色，并添加值域规则和筛选规则。运行时会把它转化为同一套语义计划，再将该计划编译成 StarRocks SQL。

### 本体会取代语义层吗？

不会。语义层定义数据集、粒度、关系和指标。本体在其上增加概念、映射、角色和规则。指标仍来自受治理的定义；本体为这些指标周围的业务对象命名，并约束 Agent 可以如何询问它们。

### 需要图数据库或额外的存储层吗？

不需要。在这套架构中，本体是 Apache Ossie 模型的一部分，加载时会被转换为数据集映射和关联。运行时为 StarRocks 生成普通 SQL。团队可以使用 StarRocks 物化视图，而不必再引入一套独立的预聚合存储。

### 本体如何在多条关联路径之间做选择？

它可以声明哪些路径含义相同。在演讲的航空示例中，`depart_from` 等价于航线起点，`arrive_at` 等价于航线终点，把四条候选的 Flight–Airport 路径缩减为两条。如果仍有歧义，运行时可以返回候选项，而不是悄悄选择其中一条路径。

### 本体可以强制执行哪些规则？

演讲展示了值域和查询前置条件。超出声明集合的航班状态会被拒绝，并返回合法的选项；缺失筛选条件也能通过提示被指出。规则把许多原本会变成 SQL 错误的问题，在数仓执行查询之前转化为结构化的错误。

### StarRocks 语义层需要 RAG 吗？

语义层本身不需要。Agent 可以列出并描述指标，从中找到所需的定义，本体则提供有名称的概念和路径。如果部署需要对大得多的知识库做检索，那属于上层的知识层或 Agent 层，而不是每个指标查询内部的事情。

## 相关文章

- [基于语义层的本体：用 Apache Ossie 为 Agent 构建业务上下文](/blog/semantic-layer-based-ontology/)：深入介绍概念、映射、角色和查询函数
- [从语义层到本体：AI Agent 的架构](/blog/from-semantic-layer-to-ontology/)：本体从何处开始增加价值
- [语义层与本体：AI Agent 为什么两者都需要](/blog/semantic-layer-vs-ontology/)：让这两层真正有用的区别
- [面向 AI Agent 的本体：构建业务上下文的五种方法](/blog/ontology-for-ai-agents-five-approaches/)：团队如何定义业务层
- [为什么 OSI 需要执行引擎](/blog/why-osi-needs-execution-engine/)：为什么开放的定义格式仍然需要运行时
