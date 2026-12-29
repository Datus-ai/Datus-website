---
title: "什么是 Tableau 语义层？Tableau Semantics 指南"
description: "2026 年，Tableau 语义层指三样东西：已发布数据源里的数据模型、Tableau Pulse 指标，以及 Tableau Semantics。它们到底差在哪？"
lastmod: 2026-12-29
heroImageAlt: "概念插画：三张重叠的层次卡片连接到一个指标节点，标注为 Tableau Semantics 与 Tableau 语义层。"
---

# 什么是 Tableau 语义层？Tableau Semantics 指南

## 内容摘要

- **Tableau 并没有一个统一的东西叫“语义层”。** 截至 2026 年 12 月，这个叫法对应三样东西：已发布数据源里的数据模型、Tableau Pulse 的指标定义，以及 Data 360 和 Tableau Next 中的 Tableau Semantics。只有最后一个是真正以语义层命名的产品。
- **经典 Tableau 的“语义层”就是一个数据模型，不是独立服务。** 已发布数据源把逻辑关系、物理联接与并集、计算字段放在一起，让 Tableau Cloud、Server 和 Desktop 的工作簿复用。
- **Tableau Pulse 在单个已发布数据源之上加了一层指标定义。** 定义里包含度量、聚合方式、时间维度和筛选器；大家关注的是由它生成的指标。
- **Tableau Semantics 是另一款产品。** Salesforce 的 FAQ 把它列为 Tableau Next 客户（通过 Tableau+）和 Data 360 客户正式可用（GA）的能力，并明确说没有 Data 360 就用不了。
- **“Metrics Store”是 Tableau 给 Tableau Semantics 中受治理指标能力起的名字。** 它不是整个语义层的同义词。
- **Agent 可以查 Tableau，但定义通常还留在 Tableau 里。** Tableau Semantics 能导入 Apache Ossie 0.1.1 文件，但限制不少：Salesforce Help 说计算字段和指标不会翻译，变更也不会同步。

**Tableau 语义层**可能指已发布数据源里的数据模型，也可能指驱动 Tableau Pulse 的指标定义，或者 Data 360 和 Tableau Next 里的语义层。它们不是同一个功能的三个名字：定义放在不同地方，服务的消费者不同，跑的引擎也不同。下面把这三样拆开，说清它们各自在哪、适合做什么，以及当你让 Agent 到 Tableau 外面用同一个定义时，边界会卡在哪里。

## 1. “Tableau 语义层”到底指什么？

> **Tableau 语义层就是 Tableau 存放定义的地方：表和列在这里变成有名字的维度、指标和计算。** 截至 2026 年 12 月，这个角色由三个地方承担：经典已发布数据源的数据模型、Tableau Pulse 的指标定义，以及 Data 360 和 Tableau Next 中的 Tableau Semantics。词汇一样，存储、执行和许可都不一样。

三者都会给你带业务名称的字段，也都会定义“在哪个视图里都应该是一个数”的计算。但如果你正决定把 `net_revenue` 或 `active_customer` 放在哪里，先得弄清：你说的是哪一层？定义存在哪？谁能执行？单独拿出任何一个，都不能当作模型直接交给外部 Agent 带到另一个引擎执行。先把概念分清楚，才好拿它和 dbt、Cube、Looker 或数仓自带的语义视图比较。

<figure><picture><source media="(max-width: 600px)" srcset="/images/tableau-semantic-layer/three-layers-zh-mobile.svg"><img src="/images/tableau-semantic-layer/three-layers-zh.svg" alt="三个相邻的 Tableau 语义层概念：经典 Tableau 的已发布数据源位于 Tableau Cloud 或 Server，管理逻辑关系、物理联接与字段，为 Tableau 工作簿服务；Tableau Pulse 指标定义建立在一个已发布数据源上，定义度量、时间维度与筛选条件，为 Pulse 指标与摘要服务；Data 360 与 Tableau Next 中的 Tableau Semantics 定义语义模型、指标与目标，为 Tableau Next 和 Agentforce 服务。只有第三个是 Tableau 称为 Tableau Semantics 的产品；三者共享词汇，但存储、执行与许可并不共通。" loading="lazy" decoding="async"></picture><figcaption>图 1. 三个相邻概念，不是同一个产品：经典已发布数据源、Tableau Pulse 指标定义，以及 Data 360 / Tableau Next 中的 Tableau Semantics。依据 Tableau Help 与 Salesforce 文档，2026 年 12 月。</figcaption></figure>

| 大家平时怎么叫 | 2026 年 12 月它在哪 | 管什么 | 主要给谁用 |
| --- | --- | --- | --- |
| 经典 Tableau 数据模型 | Tableau Cloud 或 Server 中的已发布数据源，在 Desktop 或网页端制作 | 逻辑关系、物理联接与并集、字段和计算 | Tableau 工作簿 |
| Tableau Pulse 指标定义 | Tableau Cloud，建立在一个已发布数据源之上 | 度量、聚合、时间维度、筛选器和指标展示 | Tableau Pulse 的洞察和摘要 |
| Tableau Semantics | Data 360 和 Tableau Next | 语义模型、指标、目标、Agent 上下文 | Tableau Next、Agentforce，以及通过语义连接器访问的 Tableau |

想知道自己在看哪一层，问一个问题就够了：定义放在哪？如果是一个已发布数据源里的字段，工作簿能直接拖到功能区上，那就是经典 Tableau 数据模型。如果它生成的是人们关注的指标和摘要，那就是 Tableau Pulse。如果它是 Data 360 里一个供 Tableau Next 和 Agentforce 查询的语义模型，那就是 Tableau Semantics。答案决定了这个定义能走多远。

所以，Tableau 有语义层吗？有，三种意义上都有。但只有 Tableau Semantics 是 Salesforce 和 Tableau 称为语义层、并随 Data 360 和 Tableau Next 一起提供的产品。它不等同于已发布数据源，也不是你在某个 Tableau 工作簿里能打开的开关。

## 2. 经典 Tableau：已发布数据源里的数据模型

先从你每天用的数据源说起。每个 Tableau 数据源都有一个数据模型；<a href="https://help.tableau.com/current/pro/desktop/en-us/datasource_datamodel.htm" rel="nofollow noopener">Tableau 帮助文档</a>把它描述成一张图，告诉 Tableau 该怎么查数据库里的表。模型分两层。逻辑层是你最先看到的画布，逻辑表之间用关系相连。你不需要先选联接类型，Tableau 会在查询时根据字段和分析上下文自己选。物理层在下一级，物理表在这里通过联接和并集合成一张扁平表。每个逻辑表至少包含一张物理表。

分开这两层是有用的。你可以让数据源保持规范化，用 `customer_id` 把 `orders` 和 `customers` 关联起来，再关联日期表，然后让 Tableau 去决定查询怎么写。一个逻辑表里如果有多张物理表，你可以按需加联接和并集。字段可以重命名、加说明，也可以加计算字段。比如你有 `orders.amount_usd`、`orders.refund_usd`，再写一个只对已完成订单减去退款的计算字段：表关系、筛选规则和输出字段都留在这一个数据源里。

你共享出去的对象是已发布数据源（PDS）。Tableau 帮助文档把它称为 Tableau Cloud 或 Server 上的独立资产；工作簿连接到它，更新也会流到这些工作簿。这就是“只定义一次”的运作方式。发布一个 `Orders` 数据源，把关系和计算放进去，分析师就能在它上面建工作簿，不用重新搭联接。从 Tableau 2026.2 开始，你还可以扩展和组合 PDS：覆盖语义定义，比如改个字段名或加个新计算，再发布成新版本；也可以把多个已发布数据源关联成一个新的。

边界也在这里。经典 PDS 带着的是 Tableau 表达式、Tableau 的关系行为和 Tableau 权限。它的计算可以包含详细级别（LOD）表达式，结果依赖具体工作表。它不是另一个 SQL 引擎能读、能跑的可移植模型。这不是说它浅；它的语义本来就绑在 Tableau 查询引擎上。[我们的转换指南](/blog/convert-tableau-to-ossie/)讲过，搬到 Apache Ossie 时哪些能留下来，哪些只能记成损失。

## 3. Tableau Pulse：建在已发布数据源上的指标定义

Tableau Pulse 在这层模型上又多了一层指标定义。<a href="https://help.tableau.com/current/online/en-us/pulse_create_metrics.htm" rel="nofollow noopener">它的文档</a>说，每个指标背后都有一个指标定义。定义是基于它的所有指标所用元数据的单一事实来源。你选一个度量或聚合后的维度、一种聚合方式（比如求和、平均）、一个时间维度，再加定义取值的筛选器。Tableau 会先生成第一个指标；大家关注的是指标，不是定义。

定义和指标的区别，在清点对象时很有用。定义是父对象：度量、时间维度、选项。指标是带一组特定筛选器和时间选择的实例；换个区域或时间段，就会从同一个定义下再生成一个指标。所以一个定义能养出很多个被关注的指标。也正因为这样，在定义层修一次，所有基于它的指标都会跟着变，这就是 Pulse 的治理价值。

数据源规则最能看出 Pulse 继承了 Tableau 的模型。一个指标定义只能接一个已发布数据源。Tableau 帮助文档说，它不能是嵌在工作簿里的数据源，也不能是多个数据源或数据混合——除非你发布前先把数据合好。你需要一个能求和、求平均或以其他方式聚合的度量，一个粒度到日、周、月、季或年的时间维度，还有至少一个可用维度。提取、实时连接和虚拟连接都行。所以，一个指标如果跨两套系统，你得先建模，再谈指标定义。

这一层比完整意义上的语义层窄。它定义指标以及指标的呈现；关系、字段和计算仍然归底下的 PDS 管。Pulse 的定义能成立，前提是那个数据源在。如果你在 Pulse 之前用过 Tableau，可能还记得旧的 Metrics 功能；Tableau 帮助文档说，它在 2024 年 2 月 Pulse 发布时退役了。今天说“Tableau 指标”，不是指那个旧功能。

## 4. Tableau Semantics：Data 360 和 Tableau Next 中的语义层

Tableau Semantics 是名字里就带语义层的那一个。<a href="https://www.salesforce.com/analytics/tableau-semantics/" rel="nofollow noopener">Salesforce 的产品页</a>把它称为一个内置于 Data 360 和 Tableau Next 的、AI 增强的语义层。语义模型里有数据对象和它们之间的关系，也有计算、度量这类定义和指标。语义查询生成器会把来自仪表板、应用或 Agent 的业务问题，用这些定义转成 SQL。指标建在语义模型之上。Data Cloud 于 2025 年 10 月 14 日更名为 Data 360，所以旧页面里还会看到 Data Cloud。

它不是 PDS 的升级版。Tableau Semantics 跑在 Salesforce 数据平台上，语义模型在 Data 360 或 Tableau Next 里创建。Salesforce 的 FAQ（2026 年 12 月核对）把它列为 Tableau Next 客户（通过 Tableau+）和 Data 360 客户正式可用的能力。同一份 FAQ 还明确说，没有 Data 360 就用不了 Tableau Semantics。Salesforce Help 补充说，Tableau Plus 客户需要 TableauEinsteinPlatform 许可。这些是许可事实，不是小字：它们直接决定你有没有这个功能。

Tableau 在两个世界之间搭了几座桥。Tableau Semantics 连接器让 Tableau Desktop 和 Tableau Cloud 查询语义模型；Tableau Server 走 Salesforce Data Cloud 连接器。Tableau Next 客户还可以把 Tableau Cloud 里已发布的数据源，直接连到 Data 360 里的一个语义模型。Salesforce Help 把这件事描述为直接使用已有的 Tableau 内容，不用迁移数据或元数据。这不等于把 PDS 变成规范模型：PDS 成了另一个语义模型的外部查询来源，而且 Help 页面把这项能力限制在 Tableau Next 客户。

Tableau 这一侧也有边界。语义连接器传进 Tableau 的是聚合后的数据，所以用不了提取；Help 页面还列了带不过来的功能，比如集、合并字段、查看底层数据。这不是连接器的 bug；语义层编译的是指标请求，本来也不会把每一行原始数据交给客户端。但 Agent 设计者要据此设预期：连接器是查询模型的入口，不是数据仓库的镜像。把请求转成 SQL 本身也是个规划问题，所以一旦涉及联接和粒度，[语义层查询规划](/blog/semantic-layer-query-planner/)就绕不开。

## 5. Metrics store、指标层、语义层：到底差在哪？

Tableau 用大写的 **Metrics Store** 来称呼一个受治理的、组织级的指标中心视图。Tableau 介绍 Tableau Semantics 的文章说，它把指标集中到单一事实来源，能设定目标、触发动作，还能用 AI 辅助去重、清理和维护定义。Salesforce 产品页把同一块能力描述成“跨语义模型”工作。第一次听到 “metrics store”，你可能会以为是个数据库；在 Tableau 这里，它是 Tableau Semantics 里的一项治理能力，不是单独安装的东西，也不是整个语义层的同义词。

另一个词是指标层。它是语义层里专管指标的那部分：定义、计算、粒度、筛选器和维度，目的是让一个关键绩效指标（KPI）能跨消费者复用。完整的语义层还包括数据集关系、实体和查询路径，这些让指标能被算出来。[我们的指标层指南](/blog/what-is-metric-layer/)把这条线讲全了。这里只说短版：语义层可以没有指标，但指标层下面要是没有模型，就只是一串等着被查询的数字。

Tableau 自己的文档对 “Tableau metrics layer” 这个说法很谨慎。它在 Tableau Pulse 里叫**指标定义**，在 Tableau Semantics 里叫**指标**；“Metrics Store” 是它给治理能力起的名字。如果你听人说 “Tableau metrics layer”，就把它当成对某个指标定义目录的描述，别当成产品名。这样比较才不容易跑偏，也不会去要一个许可清单里根本没有的功能。

| 子集 | 它是什么 | 它不是什么 | 这个标签出现在 Tableau 的哪里 |
| --- | --- | --- | --- |
| 语义层 | 整个模型：数据集关系、维度、指标、定义，以及编译请求的路径 | 一串 KPI 名称；完整的层需要查询路径 | Tableau Semantics；经典数据模型和 Pulse 定义与之相邻，但范围更窄 |
| 指标层 | 以指标为中心的子集：每个 KPI 的计算、粒度、筛选器和维度 | 完整的数据集和关系模型 | Tableau Semantics 的指标；Tableau Pulse 指标定义 |
| Metrics store | 受治理的指标清单，以及它们的归属、目标和维护 | 查询引擎或全部语义元数据 | Tableau Semantics 中的 “Metrics Store” 能力 |

三个词，对应三个问题。语义层回答“这个业务概念怎么变成一个能查的数？”指标层回答“这个 KPI 唯一正式的计算口径是什么？”metrics store 回答“这些定义谁负责，适用什么目标，怎么防止重复？”你可能只需要一个，也可能三个都要。只有当许可、API 或 Agent 假定买了其中一个就自带另外两个时，名字才会变成问题。

## 6. Tableau 连接 dbt 和 Snowflake：哪些能真用？

如果你在找 Tableau 语义层怎么接 dbt，真正想问的多半是：Tableau 能不能直接查 dbt 的指标？可以，通过 dbt Semantic Layer 的 Tableau 连接器，但有条件。<a href="https://docs.getdbt.com/docs/platform-integrations/semantic-layer/tableau" rel="nofollow noopener">dbt 文档</a>把它描述为一条经由 Tableau Desktop、Tableau Server 或 Tableau Cloud 的实时连接。你需要 dbt v1.6 或更高版本、Tableau Desktop 2021.1 或更高版本，以及一个配置好 Semantic Layer 的 dbt 账户。创建者从 Tableau Exchange 装好连接器，填 dbt 主机、环境 ID 和令牌，然后就能在工作表里查询暴露出来的指标、维度和实体。这是真正的语义层连接，不是把数据倒出来。

最容易漏掉的是这些条件。dbt 文档说，因为连接是实时的，所以不支持提取；自定义 SQL、初始 SQL、表扩展、跨数据库联接，以及部分计算字段函数也不支持。文档还提醒，指标层里配置的描述性标签可能不会显示在 Tableau 里。如果你的工作簿需要提取、自定义联接，或者用了支持范围之外的计算，它的表现就不会像一个基于 PDS 的工作簿。“连上了 dbt”是真的；“Tableau 所有功能都能用”不是真的。

Snowflake 语义视图走的是另一条路。截至 2026 年 12 月，Snowflake 文档把“把语义视图导出为 Tableau 数据源文件”标为预览功能，2026 年 3 月 5 日上线。调用 `SYSTEM$EXPORT_TDS_FROM_SEMANTIC_VIEW` 会返回 Tableau Data Source XML，已经在 Tableau Desktop 2025.2 上验证过；你把它保存成 `.tds` 文件，再用 Tableau Desktop 打开。这是从 Snowflake 模型生成的文件，不是 dbt 那种实时连接。Snowflake 文档也列了 Tableau 路径的限制：不能提取、不能使用 Measure Values 字段，度量与非数值指标还有受限行为。预览状态和这些限制，都应该算进你的决定里。

这些路不能互换。最快的比较方式，是问 Tableau 拿到了什么，又放弃了什么。

| 路径 | Tableau 拿到什么 | 方向与时机 | 要确认的限制 |
| --- | --- | --- | --- |
| dbt Semantic Layer 连接器 | 到已定义指标、维度和实体的实时语义层连接 | Tableau 在工作表查询时访问 dbt | 不支持提取；部分 Tableau 功能和计算不受支持 |
| Snowflake 语义视图导出 | 生成的 Tableau 数据源（`.tds`）文件 | 一次性导出；截至 2026 年 12 月为预览 | 不支持提取；度量与 Count 限制；刷新需重新导出 |
| Tableau Semantics 连接器 | 到 Tableau 语义模型的实时连接 | Tableau 查询该模型 | 聚合数据；不支持提取；语义模型的控制优先 |
| Apache Ossie 导入 | 从 Ossie 文件新建的 Tableau 语义模型 | 用 Apache Ossie Salesforce 转换器转换文件，再通过 Tableau Semantics Connect API 创建 | 仅支持 Ossie 0.1.1；计算字段和指标不翻译；不同步 |

共同点是 Tableau 始终在消费端。不管走哪条路，模型所有者和 Tableau 都要先对齐：哪些字段暴露出来，哪些 Tableau 功能还能安全使用。连接器能让语义层变得可达，不会让它变成 Tableau 自己的模型。在你跟同事保证某个仪表板能做提取、写自定义计算或查看底层数据之前，先看一眼限制。

## 7. 对外部 Agent，Tableau 的模型边界在哪？

Tableau 并没有对 Agent 关门。Tableau 的 MCP（Model Context Protocol，模型上下文协议）服务器给外部 Agent 提供了一条受支持的 Tableau API 入口，Tableau Next MCP 则让 Agent 能查询 Tableau Semantics、搜索 Tableau 内容。通过这些路径，Agent 可以提问，也可以拿到受治理的回答。真正要紧的是工作发生在哪：Agent 把请求发给 Tableau，由 Tableau 的语义模型提供定义、编译查询。Agent 拿到的是查询界面，不是模型本身。

当你想让同一个定义在别处运行时，差别就出来了。经典 PDS 带的是 Tableau 的关系、Tableau 的计算、Tableau 的权限。Tableau Semantics 模型跑在 Data 360 里，通过 Tableau Next、Agentforce 或连接器被查询。只在这些界面里工作的 Agent 没问题。可如果 Agent 要把定义带进另一个数仓、一个 notebook，或者一个要校验联接和粒度的多步流程，它就只能从文档或原始表里重建——很多指标漂移就是这么开始的。

Tableau 已经朝开放模型走了一步，但只走了一部分。<a href="https://help.salesforce.com/s/articleView?id=analytics.c360_a_sl_osi_support_tab_semantics.htm&amp;language=en_US&amp;type=5" rel="nofollow noopener">Salesforce Help 的 Apache Ossie in Tableau Semantics 页面</a>说，Tableau Semantics 支持 Apache Ossie 0.1.1，其他版本不支持。页面还写了：计算字段和指标不会翻译，外部模型的改动也不会同步到 Tableau Semantics。Ossie 文件里的对象和字段 API 名必须和 Data 360 里的 API 名一致。文件要先过 Apache Ossie Salesforce 转换器，再通过 Tableau Semantics Connect API 变成 Tableau 语义模型；它不是与外部工具共享的运行时。文档写明的路径是从 Ossie 文件进 Tableau，进去以后模型就归 Tableau 管了。

这也是为什么开放、可执行的语义模型重要。Apache Ossie 是数据集、关系、字段和指标的开放规范。DOSI 读取兼容的 Ossie 模型，先校验，再把受支持的指标请求编译成目标数据仓库的 SQL。DOSI 提供命令行、REST API、MCP 服务等接口，所以 Agent 可以直接要一个指标，不用自己拼联接。和“导入”相比，区别在于模型能在哪里执行、谁能带着它走。[表达式格式](/blog/ossie-expression-sql/)决定计算能不能搬，[查询规划器](/blog/semantic-layer-query-planner/)决定一个请求在你指定粒度上还能不能算对。

Datus 走的就是这条开放路径，不是来替代 Tableau 这一层的。Datus Agent 是开源的，能从现有来源搭建和维护语义上下文；DOSI 是执行引擎，采用 Elastic License 2.0，和 Apache Ossie 标准是两回事。对经典 Tableau 数据源，Apache Ossie Converters 项目提供了 Tableau 转换器，[我们的指南](/blog/convert-tableau-to-ossie/)讲了命令和损失报告。如果你还在跑 Tableau Server，实验性的 [Datus Tableau 插件](/blog/datus-tableau-plugin/)会把选中的资产同步成带校验和的来源包，再为仪表板重建做只读的绑定预检。两个工具都不承诺能复现每一张工作表；它们会把缺口摆出来。

说到底，怎么选要看条件。如果每个指标消费者都在 Tableau 里——Tableau 工作簿、Pulse 摘要、Agentforce 助手——那用 Tableau 自己的层就是最短路径，再维护一个开放模型只会多出工作量。Apache Ossie 加执行引擎真正有价值的场景，是第二个消费者进不了 Tableau：另一个数仓、一个要自己编译 SQL 的 Agent，或者一个要把定义放进 git 做评审的流程。那时要回答的问题不是哪个厂商的语义层最好，而是这个模型能不能离开创建它的界面。

## 8. 怎么选：先看模型要在哪里运行

先把目的地讲清楚，选择就简单了。先问：谁需要这个数，由哪个引擎来算。下面这张表只是起点，不是许可建议；版本和连接器都会变。

| 如果需求是…… | 从什么开始 | 再确认什么 |
| --- | --- | --- |
| 在 Tableau 工作簿之间复用关系和计算字段 | 已发布数据源中的经典数据模型 | 工作簿是否需要提取、LOD 表达式，或共享数据源支持的功能 |
| 在 Tableau Cloud 关注 KPI 数值和趋势 | Tableau Pulse 指标定义 | 数据源必须是单个已发布数据源，并具有有效的度量和时间维度 |
| 为 Tableau Next 和 Agentforce 治理语义模型与指标 | Data 360 中的 Tableau Semantics | 授权、Data 360 设置，以及能否连接现有 PDS |
| 从 Tableau 工作表查询 dbt 指标 | dbt Semantic Layer 连接器 | 仅实时的限制、dbt 版本，以及仪表板需要的 Tableau 功能 |
| 在 Tableau 中使用 Snowflake 语义视图 | 导出为 Tableau 数据源的 Snowflake 语义视图 | 预览状态、提取限制和支持的度量类型 |
| 让另一个引擎或 Agent 执行同一个定义 | Apache Ossie 模型加 DOSI 之类的执行引擎 | 是否支持所用表达式和请求粒度，以及谁拥有模型 |

两项检查能挡掉大多数错误。第一，看定义放在哪，消费者能不能查到。Tableau Pulse 的指标不会因为和 dbt 都叫“指标”就自动对 dbt 可用。第二，去厂商自己的文档里确认 “connect” 指什么。实时语义层连接、生成的 `.tds` 文件、导入的语义模型，在刷新行为和功能覆盖上都不一样。通常翻一页官方文档，就能判断这个连接器该放进哪一栏。

## 结论

Tableau 语义层不是一个能直接和 dbt 或 Cube 并排比较的单一对象。经典数据模型、Pulse 指标定义和 Tableau Semantics 各自把定义放在不同地方，也各自服务不同的消费者。真正重要的选择，是你能在哪里执行一个定义：工作簿、Pulse 摘要、Tableau Next 对话，还是另一个完全不同的引擎。Tableau Semantics 对 Apache Ossie 的有限导入说明边界在动；但它还没有把 Tableau 模型变成可移植、可执行的契约。

如果你的消费者都在 Tableau 里，就用 Tableau 给你的那层。如果 Agent 或第二个数仓必须用同一个定义，那从一开始就按开放模型和执行路径来设计。[Tableau 集成](/integrations/tableau/)页面讲了 Datus 怎么接 Tableau；[什么是语义层](/blog/what-is-semantic-layer/)覆盖了更大的类别。

<div class="post-cta"><a class="btn btn-primary btn-lg" href="/zh/integrations/tableau/#try-locally">在自己的 Datus Agent 里本地试用这条路径</a></div>

## 常见问题

### Tableau 有语义层吗？

有，但要先看你说的是 Tableau 的哪一部分。截至 2026 年 12 月，Tableau Cloud、Server 和 Desktop 在已发布数据源里有一套数据模型；Tableau Pulse 在单个已发布数据源上有指标定义；Tableau Semantics 则是内置在 Data 360 和 Tableau Next 里的语义层。只有最后一个是独立命名的语义层产品。Salesforce 说，没有 Data 360 就用不了 Tableau Semantics。

### Tableau Semantics 和 Tableau Pulse 有什么区别？

Tableau Semantics 是 Data 360 和 Tableau Next 中的语义层；它保存语义模型、指标，以及 Agent 查询时用的定义。Tableau Pulse 是 Tableau Cloud 上的一项体验，它的指标定义建立在经典已发布数据源上。Pulse 定义说的是一个度量怎么聚合、跨什么时间；Tableau Semantics 模型说的是 Tableau Next 和 Agentforce 能查的数据对象、关系、计算和指标。

### Tableau 能连接 dbt Semantic Layer 吗？

能。dbt 文档给出了一个实时 Tableau 连接器，可在 Tableau Exchange 获取，适用于 Tableau Desktop、Tableau Server 和 Tableau Cloud。它要求 dbt v1.6 或更高版本，以及配置好的 Semantic Layer。连接是实时的，所以不支持提取；dbt 还标了自定义 SQL、跨数据库联接和部分计算为不支持。在假定它和已发布 Tableau 数据源能力相同之前，先用工作簿的实际需求核对这些限制。

### Tableau Metrics Store 是一个单独的产品吗？

不是。Tableau 用 “Metrics Store” 指 Tableau Semantics 中把组织级指标跨语义模型集中管理的能力，包括目标、动作和 AI 辅助维护。Salesforce 产品页把同一块能力描述为集中管理的指标；Tableau 自己的文章用的就是 Metrics Store 这个名字。它不是 Tableau Desktop 里的独立功能，也不是整个语义层的同义词。

### Tableau Semantics 能导入 Apache Ossie 模型吗？

能，但有条件。Salesforce Help 说 Tableau Semantics 支持 Apache Ossie 0.1.1，其他版本不支持。它还指出，计算字段和指标不会被翻译，外部模型不同步，对象和字段的 API 名称必须与 Data 360 一致。文件要先经 Apache Ossie Salesforce 转换器转换，再通过 Tableau Semantics Connect API 创建。把它当作一次单向导入，而不是往返转换。

### Tableau Semantics 已经正式可用了吗？

Salesforce 的 FAQ（2026 年 12 月核对）说，Tableau Semantics 已面向 Tableau Next 客户（作为 Tableau+ 的一部分）和 Data 360 客户正式可用。Salesforce 还说，没有 Data 360 就无法使用它。Tableau Help 指出，Tableau Plus 客户需要 TableauEinsteinPlatform 许可。在规划部署之前，先向 Salesforce 确认当前授权。

## 相关文章

- [什么是语义层？](/blog/what-is-semantic-layer/) — 这个类别的定义、架构和失效模式。
- [什么是指标层？](/blog/what-is-metric-layer/) — 以指标为中心的子集，以及它与语义层的区别。
- [如何把 Tableau 转换为 Apache Ossie：什么能保留？](/blog/convert-tableau-to-ossie/) — 经典 Tableau 转换器、它的损失报告和边界。
- [Datus Tableau 插件：同步并重建 Tableau 仪表板](/blog/datus-tableau-plugin/) — 从 Tableau Server 资产到 DOSI 绑定预检的实验性只读路径。
- [Apache Ossie 0.3：可移植指标的 expression.sql](/blog/ossie-expression-sql/) — 让指标可移植的表达式格式。
- [语义层查询规划器：DOSI 如何写出原生 SQL](/blog/semantic-layer-query-planner/) — 联接、粒度、筛选器，以及每个数仓最终收到的 SQL。
