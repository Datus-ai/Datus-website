---
title: "什么是 Tableau 语义层？Tableau Semantics 指南"
description: "截至 2026 年，Tableau 语义层包含三样东西：数据模型、Tableau Pulse 指标和 Tableau Semantics。了解它们的区别，以及 Agent 能走到哪里。"
lastmod: 2026-12-29
heroImageAlt: "概念插画：三张重叠的层次卡片连接到一个指标节点，标注为 Tableau Semantics 与 Tableau 语义层。"
---

# 什么是 Tableau 语义层？Tableau Semantics 指南

## 内容摘要

- **Tableau 并没有一个统一的东西叫“语义层”。** 截至 2026 年 12 月，这个说法覆盖三种对象：已发布数据源中的数据模型、Tableau Pulse 指标定义，以及 Data 360 和 Tableau Next 中的 Tableau Semantics。只有最后一种是独立命名的语义层产品。
- **经典 Tableau 的语义层是一个数据模型，而不是独立服务。** 已发布数据源把逻辑关系、物理联接与并集、计算字段组合在一起，并在 Tableau Cloud、Server 和 Desktop 中复用。
- **Tableau Pulse 在一个已发布数据源上构建指标定义。** 定义保存度量、聚合方式、时间维度和筛选器，供人们关注的指标使用。
- **Tableau Semantics 与经典模型是两回事。** Salesforce 的 FAQ 把它列为面向 Tableau Next 客户（作为 Tableau+ 的一部分）和 Data 360 客户正式可用的功能，并称它离不开 Data 360。
- **“Metrics Store”是 Tableau 对 Tableau Semantics 中一项指标治理能力的称呼。** 它不是整个模型的同义词。
- **Agent 可以查询 Tableau，但定义通常留在 Tableau 里。** Tableau Semantics 能导入 Apache Ossie 0.1.1 文件，但有明确限制：Salesforce Help 指出计算字段和指标不会被翻译，变更也不会同步。

**Tableau 语义层**可能指藏在已发布数据源里的数据模型、驱动 Tableau Pulse 的指标定义，或位于 Data 360 和 Tableau Next 中的语义层。它们不是同一功能的三个名字。三者在定义存放位置、可用的消费者、以及由哪个引擎执行上都不相同。本文逐一区分它们，并将其与*指标层*、*metrics store* 等相关术语比较，然后沿着对外部 Agent 真正重要的边界走一遍：Tableau 的定义在哪里不再是可查询的模型，而变成了只有 Tableau 才能执行的数据。

## 1. “Tableau 语义层”的三种含义

> **Tableau 语义层是一种治理过的定义层，为某个 Tableau 产品把数据转换为指标和维度。** 本文的“Tableau 语义层”覆盖三类不同实现：经典已发布数据源中保存的数据模型、Tableau Pulse 使用的指标定义，以及 Tableau Semantics——内置于 Data 360 和 Tableau Next 的语义层。它们共享词汇，但不共享执行方式、打包方式或可用性。

这种混淆有实际后果，不是纯粹的名称之争。三者都会用业务名称暴露字段、定义计算，并承诺同一个数字在多个视图中含义一致。想要治理一个指标，团队可以选择这三者中的任何一个；但没有任何一个能单独给外部 Agent 一个可带到另一个引擎的模型。先给语义层命名，才能把它与 dbt、Cube、Looker 或数仓原生语义视图放在一起比较。

<figure><picture><source media="(max-width: 600px)" srcset="/images/tableau-semantic-layer/three-layers-zh-mobile.svg"><img src="/images/tableau-semantic-layer/three-layers-zh.svg" alt="三个相邻的 Tableau 语义层概念：经典 Tableau 的已发布数据源位于 Tableau Cloud 或 Server，管理逻辑关系、物理联接与字段，为 Tableau 工作簿服务；Tableau Pulse 指标定义建立在一个已发布数据源上，定义度量、时间维度与筛选条件，为 Pulse 指标与摘要服务；Data 360 与 Tableau Next 中的 Tableau Semantics 定义语义模型、指标与目标，为 Tableau Next 和 Agentforce 服务。只有第三个是 Tableau 称为 Tableau Semantics 的产品；三者共享词汇，但存储、执行与许可并不共通。" loading="lazy" decoding="async"></picture><figcaption>图 1. 三个相邻概念，不是同一个产品：经典已发布数据源、Tableau Pulse 指标定义，以及 Data 360 / Tableau Next 中的 Tableau Semantics。依据 Tableau Help 与 Salesforce 文档，2026 年 12 月。</figcaption></figure>

| 团队通常会怎么叫它 | 2026 年 12 月它位于哪里 | 它治理什么 | 主要消费者 |
| --- | --- | --- | --- |
| 经典 Tableau 数据模型 | Tableau Cloud 或 Server 中的已发布数据源，在 Desktop 或网页端制作 | 逻辑关系、物理联接与并集、字段和计算 | Tableau 工作簿 |
| Tableau Pulse 指标定义 | Tableau Cloud，建立在一个已发布数据源之上 | 度量、聚合、时间维度、筛选器和指标呈现 | Tableau Pulse 洞察与摘要 |
| Tableau Semantics | Data 360 和 Tableau Next | 语义模型、指标、目标和 Agent 上下文 | Tableau Next、Agentforce、通过语义连接器访问的 Tableau |

一个问题通常就能揭示讨论的是哪一层。定义存在哪里？如果答案是一个已发布数据源里的字段，工作簿可以把它拖到功能区上，那么讨论的是经典 Tableau 数据模型。如果它生成被关注的指标和摘要，那么讨论的是 Tableau Pulse。如果它是 Data 360 中供 Tableau Next 和 Agentforce 查询的语义模型，那么讨论的是 Tableau Semantics。答案会改变这个定义能够触达的范围。

这也是对“Tableau 有语义层吗？”的谨慎回答。Tableau 在三个地方都有语义建模。只有 Tableau Semantics 是 Salesforce 和 Tableau 称为语义层、并作为 Data 360 和 Tableau Next 的一部分提供的产品。它不等同于 Tableau 已发布数据源，也不是在某个 Tableau Cloud 站点的工作簿里打开的开关。

## 2. 经典层：已发布数据源里的数据模型

每个 Tableau 数据源都有数据模型。<a href="https://help.tableau.com/current/pro/desktop/en-us/datasource_datamodel.htm" rel="nofollow noopener">Tableau 的帮助文档</a>把它描述为一张图，告诉 Tableau 应该如何查询数据库中的表。它有两层。逻辑层是人们首先看到的画布；逻辑表在那里通过关系连接，不需要预先选择联接类型，因为 Tableau 会根据字段和分析上下文选择。物理层在下一级，物理表在那里通过联接和并集合并成一张扁平表。每张逻辑表至少包含一张物理表。

这种分层是经典模型最有用的部分。团队可以让数据源保持规范化，用 `customer_id` 把 `orders` 与 `customers` 关联起来，再关联日期表，然后让 Tableau 决定如何构造查询。在包含多张物理表的逻辑表内部，团队可以在需要的地方使用联接和并集。字段可以重命名、添加描述性标题，并补充计算字段。举例来说，一个数据源有 `orders.amount_usd`、`orders.refund_usd`，以及一个用金额减去已完成订单退款的计算字段；表关系、筛选规则和输出字段都存在于这一个数据源里。

团队共享的单位是已发布数据源。Tableau 的帮助文档把已发布数据源描述为 Tableau Cloud 或 Server 上的独立资产；工作簿连接到它，而它的更新会流到已连接的工作簿。这就是“定义一次”的实际机制。团队可以发布 `Orders` 数据源以及它的关系和计算，然后让分析师在它上面构建工作簿，而不是重新搭联接。从 Tableau 2026.2 开始，已发布数据源还可以被扩展和组合：创建者可以覆盖语义定义，比如改一个字段名或新增计算，再发布修改后的版本，或者把多个已发布数据源关联成一个新数据源。

经典层有一条重要边界。它是 Tableau 数据源，带有 Tableau 表达式、Tableau 关系行为和 Tableau 权限。它的计算字段可能包含详细级别（LOD）表达式，结果依赖工作表的上下文。它不是一个别的 SQL 引擎能够读取并执行的可移植模型格式。这并不说明它浅薄；这说明它的语义与 Tableau 查询引擎绑定。[我们的转换指南](/blog/convert-tableau-to-ossie/)展示了经典数据源转成 Apache Ossie 时什么能保留下来，什么必须记录为损失。

## 3. Tableau Pulse：建立在已发布数据源上的指标定义

Tableau Pulse 在经典数据模型之上增加了一层指标契约。<a href="https://help.tableau.com/current/online/en-us/pulse_create_metrics.htm" rel="nofollow noopener">它的文档</a>说，每个 Pulse 指标背后都有一个指标定义。定义是基于它的所有指标所用元数据的单一事实来源。用户选择一个度量或聚合后的维度、一种聚合方式（如求和或平均）、一个时间维度和定义取值的筛选器。Tableau 随后创建一个初始指标，而人们关注的是指标，不是定义。

当团队清点对象时，定义和指标的区别就很重要。定义是父对象：度量、时间维度和选项。指标是带有特定筛选器和时间选择的实例；改变区域或时间段会从同一个定义生成另一个指标。这就是为什么一个定义可以生成许多人关注的多个对象。它还意味着定义层的修复能触达读取它的每一个指标，这正是 Pulse 的治理理由。

数据源要求是 Pulse 最清楚继承 Tableau 模型的地方。一个指标定义连接一个已发布数据源。Tableau 的帮助文档说，它不能是嵌入工作簿的数据源，也不能是多个数据源或数据混合，除非在发布前先把数据合并。它需要一个可以被求和、求平均或以其他方式聚合的度量、一个按日/周/月/季/年粒度的时间维度，以及至少一个可用的维度。提取和实时连接都可以，虚拟连接也可以。因此，一个需要跨两个系统的指标，先要完成建模工作，然后才有指标定义。

这一层比通常意义上的语义层更窄。它定义指标及其呈现；底层的已发布数据源仍然拥有关系、字段和计算。Pulse 的定义之所以成立，是因为那个数据源存在。在 Pulse 出现之前使用 Tableau 的团队可能还记得旧的 Metrics 功能；Tableau 帮助文档指出它在 2024 年 2 月 Pulse 发布时退役。今天说“Tableau 指标”时，指的不是那个旧功能。

## 4. Tableau Semantics：Data 360 和 Tableau Next 中的语义层

Tableau Semantics 是拥有正式语义层名称的那一层。<a href="https://www.salesforce.com/analytics/tableau-semantics/" rel="nofollow noopener">Salesforce 的产品页面</a>称它是内置于 Data 360 和 Tableau Next 的、由 AI 增强的语义层。语义模型包含数据对象、它们之间的关系、诸如计算和度量之类的定义，以及指标。语义查询生成器接收来自仪表板、应用或 Agent 的业务问题，并用这些定义生成 SQL。指标建立在语义模型之上。Data Cloud 已于 2025 年 10 月 14 日更名为 Data 360，所以旧页面可能仍使用原名。

这个产品不是 Tableau 已发布数据源演进出来的结果。它运行在 Salesforce 数据平台，语义模型可以在 Data 360 或 Tableau Next 中创建。Salesforce 的 FAQ（2026 年 12 月核对）把 Tableau Semantics 列为 Tableau Next 客户（通过 Tableau+ SKU）和 Data 360 客户正式可用的功能。它还说，没有 Data 360 就无法使用 Tableau Semantics。Salesforce Help 补充说，Tableau Plus 客户需要 TableauEinsteinPlatform 许可才能使用。这些是许可和打包的事实，不是可有可无的脚注；它们决定团队到底有没有这个功能。

Tableau 在两个世界之间搭了好几座桥。Tableau Semantics 连接器让 Tableau Desktop 和 Tableau Cloud 查询语义模型；Tableau Server 通过 Salesforce Data Cloud 连接器访问模型。Tableau Next 客户还可以把 Tableau Cloud 中的已发布数据源直接连接到一个 Data 360 语义模型；Salesforce Help 把这项集成描述为使用现有 Tableau 内容，而无需迁移数据或元数据。这不等于把已发布数据源变成规范模型。连接只是让 PDS 成为另一个语义模型的外部查询来源；Help 页面把这项能力限制在 Tableau Next 客户。

Tableau 这一侧也有边界。Tableau 的语义连接器会把聚合后的数据传入 Tableau，所以无法使用提取；Help 页面还列出了一些无法直接带过来的功能，包括集、合并字段和查看底层数据。这不是连接器的缺陷；编译指标请求的语义层本来也不会把原始行交给每个客户端。但它的确告诉 Agent 设计者该期待什么：连接器是通往模型的查询路径，而不是源数仓的镜像。把请求转成 SQL 这一步本身也是一类规划问题；一旦涉及联接和数据粒度，[语义层查询规划](/blog/semantic-layer-query-planner/)就变得重要。

## 5. Metrics Store、指标层与语义层：有用的区分

Tableau 用首字母大写的 **Metrics Store** 来指受治理的组织级指标中央视图。Tableau 介绍 Tableau Semantics 的文章把它描述为：把指标集中到单一事实来源、设定目标、触发动作，并利用 AI 辅助去重、清理和维护定义。Salesforce 的产品页面把产品的同一块能力描述为跨语义模型工作。只听“metrics store”这个词，容易以为它是一个数据库；在 Tableau 的用法里，它是 Tableau Semantics 内部的一项治理能力，不是单独安装的产品，也不是整个语义层的同义词。

指标层是另一个相邻术语。它是语义层中以指标为中心的部分：让 KPI 可在不同消费者之间迁移的定义、计算、粒度、筛选器和维度。更广义的语义层还包含让这些指标可被计算的数据集关系、实体和查询路径。[我们的指标层指南](/blog/what-is-metric-layer/)完整划出了这条线；对于本文，简短版本是：没有指标的语义层是可能的，而指标层下面没有模型，就只是一串等待查询的数字。

Tableau 自己的文档在本指南查阅的范围内对“Tableau metrics layer”这个说法很克制。它在 Tableau Pulse 里说**指标定义**，在 Tableau Semantics 里说**指标**；“Metrics Store”是它使用的治理标签。如果你遇到“Tableau metrics layer”，就把它理解为作者所指的某个指标定义目录，而不是产品名。这样的理解让比较保持诚实，也避免买方去要一个没有任何许可条款列出的功能。

| 子集 | 它是什么 | 它不是什么 | 这个标签在哪里出现在 Tableau |
| --- | --- | --- | --- |
| 语义层 | 整个模型：数据集关系、维度、指标、定义，以及编译请求的路径 | 一串 KPI 名称；完整的层需要查询路径 | Tableau Semantics；经典数据模型和 Pulse 定义与之相邻，但范围更窄 |
| 指标层 | 以指标为中心的子集：每个 KPI 的计算、粒度、筛选器和维度 | 完整的数据集和关系模型 | Tableau Semantics 的指标；Tableau Pulse 指标定义 |
| Metrics store | 受治理的指标清单，以及它们的归属、目标和维护 | 查询引擎或全部语义元数据 | Tableau Semantics 中的 “Metrics Store” 能力 |

这三个词在回答三个不同的问题。语义层回答“这个业务概念如何变成一个可查询的数字？”指标层回答“这个 KPI 唯一正式的计算口径是什么？”metrics store 回答“谁拥有这些定义，适用什么目标，如何排除重复定义？”团队可能需要其中一个、两个或全部三个。只有当某个许可、API 或 Agent 假设买了其中一个就自带另外两个时，命名才会成为问题。

## 6. Tableau 如何连接外部语义层：dbt、Snowflake 与细节

为 Tableau 语义层的 dbt 集成做调研的团队，通常是在问 Tableau 能否直接查询 dbt 的指标。答案是肯定的，通过 dbt Semantic Layer 的 Tableau 连接器，但有条件。<a href="https://docs.getdbt.com/docs/platform-integrations/semantic-layer/tableau" rel="nofollow noopener">dbt 的文档</a>把该集成描述为通过 Tableau Desktop、Tableau Server 或 Tableau Cloud 的实时连接。它要求 dbt v1.6 或更高版本、Tableau Desktop 2021.1 或更高版本，以及一个已配置 Semantic Layer 的 dbt 账户。创建者从 Tableau Exchange 安装连接器，输入 dbt 主机、环境 ID 和令牌，然后从工作表查询暴露的指标、维度和实体。这是真正的语义层连接，不是数据导出。

条件才是重点。dbt 文档说，因为连接是实时的，所以不支持提取。它还列出不支持自定义 SQL、初始 SQL、表扩展、跨数据库联接以及部分计算字段函数，并说明指标层中配置的描述性标签可能不会显示在 Tableau 中。一个需要 Tableau 侧提取、自定义联接或支持集合之外计算的工作簿，不会表现得像一个基于已发布数据源的 Tableau 工作簿。“Tableau 连上了 dbt”是事实，但这不意味着所有 Tableau 功能都可用。

比较 Tableau Snowflake 语义层的团队还有一条不同的路：Snowflake 语义视图。截至 2026 年 12 月，Snowflake 文档把“将语义视图导出为 Tableau 数据源文件”标为预览功能，于 2026 年 3 月 5 日推出。调用 `SYSTEM$EXPORT_TDS_FROM_SEMANTIC_VIEW` 会返回已在 Tableau Desktop 2025.2 上验证过的 Tableau 数据源 XML；用户把它保存为 `.tds` 文件，再用 Tableau Desktop 打开。它从 Snowflake 模型生成文件，不是 dbt 式的实时连接。Snowflake 文档还列出了 Tableau 路径的限制：不能使用提取、不能使用 Measure Values 字段，度量和非数值指标的某些行为也受限。预览状态和限制都属于决策的一部分，而不是脚注。

这些路径不能互换。最快的比较方式是问 Tableau 收到什么，又放弃了什么。

| 路径 | Tableau 收到什么 | 方向与时机 | 需要确认的限制 |
| --- | --- | --- | --- |
| dbt Semantic Layer 连接器 | 到已定义指标、维度和实体的实时语义层连接 | Tableau 在工作表查询时访问 dbt | 不支持提取；部分 Tableau 功能和计算不受支持 |
| Snowflake 语义视图导出 | 生成的 Tableau 数据源（`.tds`）文件 | 一次性导出；截至 2026 年 12 月为预览 | 不支持提取；度量与 Count 限制；刷新需重新导出 |
| Tableau Semantics 连接器 | 到 Tableau 语义模型的实时连接 | Tableau 查询该模型 | 聚合数据；不支持提取；语义模型的控制优先 |
| Apache Ossie 导入 | 从 Ossie 文件新建的 Tableau 语义模型 | 用 Apache Ossie Salesforce 转换器转换文件，再通过 Tableau Semantics Connect API 创建 | 仅支持 Ossie 0.1.1；计算字段和指标不翻译；不同步 |

共同点是 Tableau 处在消费端。每条路径里，模型所有者和 Tableau 都要就暴露哪些字段、哪些 Tableau 功能仍然安全达成一致。连接器可以让语义层可达，但不会让它等同于 Tableau 自己的模型。在向同事承诺仪表板能使用提取、自定义计算或查看底层行之前，先确认这些限制。

## 7. Tableau 的模型边界对 Agent 止于何处

Tableau 并不是对 Agent 封闭。Tableau MCP 给外部 Agent 一条受支持访问 Tableau API 的路径，Tableau Next MCP 则让 Agent 查询 Tableau Semantics 并搜索 Tableau 内容。通过这些路径，Agent 可以提问并获得有治理的答案。关键的细节是工作发生在哪里：Agent 把请求发给 Tableau，Tableau 的语义模型提供定义并编译查询。Agent 得到的是查询界面，而不是模型。

当同一个定义必须到别处运行时，这个差别就显现出来。经典已发布数据源携带的是 Tableau 的关系、Tableau 的计算和 Tableau 的权限。Tableau Semantics 模型在 Data 360 中运行，通过 Tableau Next、Agentforce 或连接器被查询。只通过这些界面工作的 Agent 没有问题。如果一个 Agent 需要把定义带进另一个数仓、笔记本，或一个需要校验联接和数据粒度的多步计划，它就得从文档或原始表中重建定义，而指标漂移往往就从这里开始。

Tableau 已经朝开放模型前进，但只走了一部分。<a href="https://help.salesforce.com/s/articleView?id=analytics.c360_a_sl_osi_support_tab_semantics.htm&amp;language=en_US&amp;type=5" rel="nofollow noopener">Salesforce Help 的 Apache Ossie in Tableau Semantics 页面</a>说 Tableau Semantics 支持 Apache Ossie 0.1.1，其他版本不受支持。Help 页面还说，计算字段和指标不会被翻译，外部模型的变更也不会同步到 Tableau Semantics。Ossie 文件中的对象和字段 API 名称必须与 Data 360 中的 API 名称一致。文件先经过 Apache Ossie Salesforce 转换器，再通过 Tableau Semantics Connect API 创建 Tableau 语义模型；它不是与外部工具共享的运行时。文档记录的路径是从 Ossie 文件进入 Tableau，之后模型由 Tableau 拥有。

这就是开放、可执行的语义模型重要的原因。Apache Ossie 是数据集、关系、字段和指标的开放规范；DOSI 读取兼容的 Ossie 模型，校验它们，并把受支持的指标请求编译为目标数仓的 SQL。DOSI 提供 CLI、REST、MCP 等接口，所以 Agent 可以请求一个指标，而不是自己发明联接。与导入的区别在于模型可以在哪里执行，以及谁可以带着它走。[表达式格式](/blog/ossie-expression-sql/)是让计算可移植的部分，[查询规划器](/blog/semantic-layer-query-planner/)则决定一个请求在所需粒度上还能不能得到正确答案。

Datus 在这条开放路径上工作，而不是要取代 Tableau 语义层。Datus Agent 是开源的，可以从现有来源构建和维护语义上下文；DOSI 是执行引擎，使用 Elastic License 2.0，与 Apache Ossie 标准分开。对于经典 Tableau 数据源，Apache Ossie Converters 项目提供了一个 Tableau 转换器，[我们的指南](/blog/convert-tableau-to-ossie/)展示了它的命令和损失报告。对于仍在运行 Tableau Server 的团队，实验性的 [Datus Tableau 插件](/blog/datus-tableau-plugin/)会把选定的资产同步成带校验和的来源包，并为仪表板重建运行只读的绑定预检。两个工具都不声称能复现每张工作表；它们都让缺口可见。

诚实的建议是有条件的。如果每个指标消费者都是 Tableau 工作簿、Tableau Pulse 摘要或 Agentforce 助手，Tableau 自己的层就是最短路径，额外的开放模型只会增加工作。当第二个消费者无法待在 Tableau 里时，Apache Ossie 加执行引擎的理由才出现：另一个数仓、一个需要自己编译 SQL 的 Agent，或者一个要把定义放进 git 的评审流程。此时的问题不是哪个厂商拥有最好的语义层，而是模型能否离开创建它的界面。

## 8. 一份决策指南：按模型必须在哪里运行来选择

只要目的地明确，这些层名就更容易选择。先从需要这个数字的消费者，以及将计算它的引擎开始。下表是起点，不是许可建议；版本和连接器会变化。

| 如果需求是…… | 从什么开始 | 再确认什么 |
| --- | --- | --- |
| 在 Tableau 工作簿之间复用关系和计算字段 | 已发布数据源中的经典数据模型 | 工作簿是否需要提取、LOD 表达式，或共享数据源支持的功能 |
| 在 Tableau Cloud 关注 KPI 数值和趋势 | Tableau Pulse 指标定义 | 数据源必须是单个已发布数据源，并具有有效的度量和时间维度 |
| 为 Tableau Next 和 Agentforce 治理语义模型与指标 | Data 360 中的 Tableau Semantics | 授权、Data 360 设置，以及能否连接现有 PDS |
| 从 Tableau 工作表查询 dbt 指标 | dbt Semantic Layer 连接器 | 仅实时的限制、dbt 版本，以及仪表板需要的 Tableau 功能 |
| 在 Tableau 中使用 Snowflake 语义视图 | 导出为 Tableau 数据源的 Snowflake 语义视图 | 预览状态、提取限制和支持的度量类型 |
| 让另一个引擎或 Agent 执行同一个定义 | Apache Ossie 模型加 DOSI 之类的执行引擎 | 是否支持所用表达式和请求粒度，以及谁拥有模型 |

两项检查能抓住大多数错误。第一，问这个定义是否存放在消费者能够查询的地方。一个 Tableau Pulse 指标不会因为两边都叫“指标”就对 dbt 可用。第二，在厂商自己的文档里问清“连接”是什么意思。实时语义层连接、生成的 `.tds` 文件和导入的语义模型，在刷新和功能行为上各不相同。通常读一页官方文档，就足以把连接器放进正确的栏里。

## 结论

Tableau 语义层不是拿来与 dbt 或 Cube 比较的单一对象。Tableau 的经典数据模型、Tableau Pulse 指标定义和 Tableau Semantics 各自把含义放在不同的地方，各自服务不同的消费者。真正重要的决定是定义能在哪里执行：工作簿、Pulse 摘要、Tableau Next 对话，还是另一个完全不同的引擎。Tableau Semantics 对 Apache Ossie 的有限导入说明边界在移动；它还没有让 Tableau 模型变成可移植、可执行的契约。

如果你的消费者都留在 Tableau 里，就用 Tableau 给你的层。如果一个 Agent 或第二个数仓必须使用同一个定义，从一开始就为开放模型和执行路径做设计。关于 Datus 如何连接 Tableau，请看 [Tableau 集成](/integrations/tableau/)；关于更广的类别，请看[什么是语义层](/blog/what-is-semantic-layer/)。

<div class="post-cta"><a class="btn btn-primary btn-lg" href="/zh/integrations/tableau/#try-locally">在自己的 Datus Agent 里本地试用这条路径</a></div>

## 常见问题

### Tableau 有语义层吗？

有，截至 2026 年 12 月可以从三种意义上回答。Tableau Cloud、Server 和 Desktop 在已发布数据源中拥有数据模型；Tableau Pulse 在单个已发布数据源之上拥有指标定义；Tableau Semantics 则是内置于 Data 360 和 Tableau Next 的语义层。只有最后一种是独立命名的语义层产品。Salesforce 称，没有 Data 360 就没有 Tableau Semantics。

### Tableau Semantics 和 Tableau Pulse 有什么区别？

Tableau Semantics 是 Data 360 和 Tableau Next 中的语义层；它存储语义模型、指标和 Agent 查询的定义。Tableau Pulse 是 Tableau Cloud 上的一项体验，其指标定义建立在经典已发布数据源之上。一份 Pulse 定义描述度量如何聚合、跨什么时间；一份 Tableau Semantics 模型描述的是 Tableau Next 和 Agentforce 可以查询的数据对象、关系、计算和指标。

### Tableau 能连接 dbt Semantic Layer 吗？

能。dbt 文档提供了一个实时 Tableau 连接器，可通过 Tableau Exchange 获取，适用于 Tableau Desktop、Tableau Server 和 Tableau Cloud。它要求 dbt v1.6 或更高版本，以及已配置的 Semantic Layer。连接是实时的，所以不支持提取；dbt 还列出不支持自定义 SQL、跨数据库联接和部分计算。在假定它和已发布 Tableau 数据源具有同等能力之前，先用工作簿的实际需求核对这些限制。

### Tableau Metrics Store 是一个单独的产品吗？

不是。Tableau 用“Metrics Store”指 Tableau Semantics 中把组织级指标跨语义模型集中管理的能力，包括目标、动作和 AI 辅助维护。Salesforce 的产品页面把同一块能力描述为集中管理的指标；Tableau 自己的文章使用 Metrics Store 这个名字。它不是 Tableau Desktop 中的独立功能，也不是整个语义层的同义词。

### Tableau Semantics 能导入 Apache Ossie 模型吗？

能，但有前提。Salesforce Help 说 Tableau Semantics 支持 Apache Ossie 0.1.1，其他版本不受支持。它还指出，计算字段和指标不会被翻译，外部模型不同步，且对象和字段的 API 名称必须与 Data 360 一致。文件先经 Apache Ossie Salesforce 转换器转换，再通过 Tableau Semantics Connect API 创建。把它当作一次单向导入，而不是往返转换。

### Tableau Semantics 已经正式可用了吗？

Salesforce 的 FAQ（2026 年 12 月核对）说，Tableau Semantics 已面向 Tableau Next 客户（作为 Tableau+ SKU 的一部分）和 Data 360 客户正式可用。Salesforce 还说，没有 Data 360 就无法使用它。Tableau Help 指出，Tableau Plus 客户需要 TableauEinsteinPlatform 许可。在规划部署之前，先向 Salesforce 确认当前授权。

## 相关文章

- [什么是语义层？](/blog/what-is-semantic-layer/) — 这个类别的定义、架构和失效模式。
- [什么是指标层？](/blog/what-is-metric-layer/) — 以指标为中心的子集，以及它与语义层的区别。
- [如何把 Tableau 转换为 Apache Ossie：什么能保留？](/blog/convert-tableau-to-ossie/) — 经典 Tableau 转换器、它的损失报告和边界。
- [Datus Tableau 插件：同步并重建 Tableau 仪表板](/blog/datus-tableau-plugin/) — 从 Tableau Server 资产到 DOSI 绑定预检的实验性只读路径。
- [Apache Ossie 0.3：可移植指标的 expression.sql](/blog/ossie-expression-sql/) — 让指标可移植的表达式格式。
- [语义层查询规划器：DOSI 如何写出原生 SQL](/blog/semantic-layer-query-planner/) — 联接、粒度、筛选器，以及每个数仓最终收到的 SQL。
