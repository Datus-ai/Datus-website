---
title: "Databricks Genie 与 Snowflake 对比：本体、语义视图与 AI 分析"
description: "以净销售额为例，对比 Databricks Genie Ontology（现名 Unity Ontology）与 Snowflake 的 Business Ontology、Semantic Views 和 Cortex Sense，看 AI 如何找到正确口径并完成计算。"
lastmod: 2026-12-28
heroImageAlt: "两条业务知识处理路径从源文档和查询出发，连接经过审核的业务定义与最终的分析结果。"
---

# Databricks Unity Ontology（原 Genie Ontology）与 Snowflake Business Ontology 对比

## 内容摘要

**Databricks Genie Ontology 现名 Unity Ontology，将从既有工作中学到的知识与团队主动维护的定义结合起来。** Snowflake 把这些职责分给不同产品：Business Ontology 记录审核通过的业务含义，Semantic Views 负责计算，Cortex Sense 推断上下文。要比较两种做法，可以先问一个问题：“上周的净销售额扣除退款了吗？”

<a href="https://www.databricks.com/blog/introducing-unity-ontology-open-governed-context-layer-enterprise-ai" rel="nofollow noopener">Databricks 于 2026 年 12 月 16 日公布了新名称</a>。原有的知识片段（snippets）、Pages、业务域和 Metric Views 均可继续使用。较早的文档仍沿用 Genie 这一名称。

## Databricks Genie Ontology 与 Snowflake Semantic Views 如何比较？

**如果要比较计算逻辑，应该把 Snowflake 的 Semantic View 和 Databricks 的 Metric View 放在一起看。** 本体帮助 Agent 判断该采用哪种销售额定义，视图给出相应的计算方式。

假设一家门店上周已完成订单金额为 1,000 美元，退款为 120 美元。财务部门预期净销售额为 **880 美元**，销售运营部门关注的已登记订单金额则为 **1,000 美元**。把两种度量都提供给 Agent，请它按财务口径回答。检查它选了哪个度量，以及退款是否恰好扣除一次。

| 检查项 | Snowflake | Databricks |
| --- | --- | --- |
| 财务部门批准的是哪个定义？ | 从 Business Ontology 中的概念找到关联指标。 | 查看纳入治理的定义及其引用的 Metric View。 |
| 880 美元是怎么算出来的？ | 查看 Semantic View 中的指标表达式。 | 查看 Unity Catalog Metric View 中的度量。 |
| 如果 Agent 返回 1,000 美元呢？ | 检查概念是否指向已登记订单金额。 | 检查 Agent 是否选用了已登记订单金额这一度量。 |

## Databricks Genie Ontology 与 Snowflake Cortex Sense 如何比较？

**Cortex Sense 最接近 Unity Ontology 中从既有工作学习知识的部分。** 两者都能利用已有分析成果。Unity Ontology 还包含团队主动建模的知识，例如记录财务口径的 Page。Snowflake 则使用 <a href="https://docs.snowflake.com/en/user-guide/snowflake-horizon/business-ontology" rel="nofollow noopener">Business Ontology</a> 记录已批准的概念，并把概念关联到实现它们的数据资产。

假设多数仪表盘都把 1,000 美元标为“销售额”。问 Agent “扣除退款后的销售额是多少”，再看它引用了哪个来源。旧仪表盘可以解释团队平时所说的“销售额”指什么，而结账时该用哪个数字，要依据财务规则决定。

## 一个业务答案背后的三项工作

**业务本体明确业务概念的含义及其关系，语义层提供可执行的指标定义。** AI 分析还需要从文档、查询和既有工作中获取佐证。这些能力可以由同一平台提供，但各自的职责需要清楚界定。[语义层与本体对比指南](/blog/semantic-layer-vs-ontology/)详细解释了两者的区别。

以零售商的问题为例：“上周的净销售额为什么下降？”财务部门可能按扣除退款后的金额定义净销售额，销售运营报表则可能采用退款前的订单金额。只要名称和适用范围足够明确，两种口径都有用。高频查询能说明团队平时怎么做，却不能仅凭使用频率判断财务批准了哪个定义。

Agent 接下来要选对时段、地区和计算方式。即使这三项都正确，按地区拆分也只能说明降幅出现在哪里，未必足以证明确切原因。答案应当列明采用的定义、查询范围和支撑结论的依据。

| 职责 | 零售商需要回答的问题 | 核查内容 |
| --- | --- | --- |
| 明确业务含义 | 这个问题适用哪种净销售额定义？ | 业务域、负责人、适用范围和认定依据 |
| 执行计算 | 如何处理退款、排除项和分组？ | 指标表达式、数据源映射和生成的 SQL |
| 提供上下文依据 | 哪些已有成果有助于解释结果？ | 来源、日期、相关性和尚未解决的冲突 |

无论采用哪种实现，都值得逐项评估。定义可能已经批准，关联的计算方式却不合适。计算也可能完全符合规范，却答错了问题。分别检查这些环节，更容易找出分歧的来源。

## 两种方案如何组织业务知识

Databricks 文档区分了**主动建模的知识**和**从既有工作中学到的知识片段**。前者包括指标视图、Pages、业务域和经过认证的资产，后者从已有工作中提取上下文。按文档说明，来源冲突时通常优先采用主动建模的知识；冲突无法消解时，系统可能会要求澄清。用户还可以查看答案依据的知识片段及其来源。具体行为见 <a href="https://docs.databricks.com/aws/en/unity-ontology/" rel="nofollow noopener">Unity Ontology 文档</a>。

Snowflake 由 Cortex Sense 推断上下文，Business Ontology 记录业务含义，Semantic Views 执行计算。按照产品介绍，负责人审核拟议定义，批准后的业务含义优先于推断结果；不同业务域有意采用的口径差异可以明确保留。详见 <a href="https://www.snowflake.com/en/blog/business-ontology-context/" rel="nofollow noopener">Snowflake 的 Business Ontology 概览</a>。

### 净销售额草稿被拒后，核对 Agent 能查到的内容

先确认 Agent 用哪种工具取数。直接检索 Business Ontology 时，草稿不会出现在搜索结果里。财务人员批准节点后，检索结果还取决于调用角色的业务域权限和索引刷新进度。用报表读者的角色检查净销售额节点是否可见。详见 <a href="https://docs.snowflake.com/en/user-guide/snowflake-horizon/business-ontology-search-agents" rel="nofollow noopener">Snowflake 的本体检索指南</a>。

如果 Agent 使用 Cortex Sense，即使财务人员拒绝了草稿，也要检查生成草稿的来源是否仍在上下文范围内。绑定业务域后，已批准的定义优先于从来源推断出的口径，已采纳的反馈又可能覆盖该定义。用前面的订单再问一次净销售额，核对引用的定义、退款处理方式，以及结果是否为 880 美元。详见 <a href="https://docs.snowflake.com/en/user-guide/snowflake-cortex/cortex-sense/business-ontology" rel="nofollow noopener">Snowflake 对定义和反馈优先级的说明</a>。

![架构对比简图：Snowflake 结合推断出的上下文、Business Ontology 中已批准的概念和 Semantic View 的计算；Databricks 结合学到的知识片段、主动建模的知识和 Metric Views。两者都通过各自平台的管控机制向 Agent 提供服务。](/images/snowflake-business-ontology-vs-databricks-genie-ontology/architecture-zh.svg)

[查看完整尺寸的架构对比图](/images/snowflake-business-ontology-vs-databricks-genie-ontology/architecture-zh.svg)

图中按职责拆分，方便对照，不代表部署架构或必需的配置顺序。尤其要区分两个环节：本体中的概念可以关联指标，而真正计算指标的是执行引擎。

## 数据团队应该评估什么？

以下对比依据两家厂商截至 **2026 年 12 月 18 日**的文档。规划试用前，请先确认自己的账号是否已开通相关预览功能。

| 问题 | Snowflake Business Ontology | Databricks Unity Ontology（原 Genie Ontology） |
| --- | --- | --- |
| 哪些功能已经可用？ | Snowflake 的 <a href="https://docs.snowflake.com/en/release-notes/preview-features" rel="nofollow noopener">12 月预览功能清单</a>列出了 Business Ontology 和 Cortex Sense，不同账号的开放进度有差异。 | Databricks 在 11 月<a href="https://www.databricks.com/blog/announcing-ga-genie-ontology" rel="nofollow noopener">宣布 Genie Ontology 正式可用</a>，并在 12 月公布了 Unity 这一新名称。各项功能的可用性仍需分别核实。 |
| 如何确定以哪个来源为准？ | 提议的概念交由数据管理员审核，批准后作为正式业务定义。 | 按文档说明，主动建模的知识和经过认证的来源优先于从既有工作学到的上下文。 |
| 在哪里定义计算？ | Semantic Views 实现指标计算，本体中的概念通过映射与相应资产关联。 | Unity Catalog Metric Views 定义指标、维度和可查询的业务逻辑。 |
| 如何控制访问？ | 工程文档区分浏览业务域、读取、提出变更和管理审核等权限。 | 学到的上下文受 Unity Catalog 管控，还需核实各来源的可见范围和客户端行为。 |
| 外部 Agent 能使用这些上下文吗？ | 核实所选客户端能获取哪些 Semantic Views 和已批准术语。 | Databricks 文档介绍了通过 MCP 访问 Unity Ontology 的方式，访问范围取决于调用者权限。 |
| 哪些内容可以跨工具迁移？ | 检查模型导出后是否保留概念与指标的绑定关系。 | Databricks 在 12 月的公告中将 Ossie 列为计划支持的格式。选择迁移路径前，应先确认当前可用的导出格式。 |

Snowflake 的<a href="https://www.snowflake.com/en/blog/engineering/business-ontology-context/" rel="nofollow noopener">工程说明</a>介绍了数据管理员的审核流程，以及概念与实现该概念的资产有何区别。Databricks 的 <a href="https://docs.databricks.com/aws/en/uc-semantics/metric-views/" rel="nofollow noopener">Metric Views 文档</a>介绍了其可执行的语义对象。对比中遇到空白或未经验证的项目，应实际核查产品，不能据此断言它缺少某项能力。

### 查看实际定义、查询和权限边界

外部 Agent 能否访问，与模型能否迁移，是两个不同的问题。通过 MCP 连接，另一个 Agent 可以调用现有服务；能否导出定义，则决定了哪些内容能保留或带到其他环境使用。这两项能力本身都不能证明目标引擎会算出相同结果。

做迁移演练时，应取得实际定义及其依赖，在目标环境核对计算行为、时间处理、连接、扩展和数据源映射。访问规则和审批记录也应纳入检查：交换语义模型不会自动迁移与之相关的所有治理对象。

访问权限值得单独测试。让一位分析师和一位权限受限的业务用户提出同一问题，分别查看两人能看到哪些定义、来源上下文和数据行。定义本身和底层数据都可能包含敏感信息。管理员账号查询成功，不能据此推断最终用户的可见范围。

## Datus 在这套架构中承担什么职责？

对于 Snowflake 和 Databricks 用户，Datus 可以在支持的数据源上提供一套独立维护业务上下文和语义模型的工作流程。数仓继续存储数据、执行查询；Datus Agent 协助团队在 Datus Studio 中建立和使用定义，DOSI 则为这些定义提供语义运行时。架构上的主要区别在于**可复用模型在哪里维护，以及它如何在各个受支持的环境中执行**。两家厂商公布的方案都已包含外部 Agent 访问能力，这并非 Datus 独有。

![在 Datus Studio 中，Datus Agent 利用既有知识生成 Apache Ossie 模型，由团队审核。DOSI 向 Agent 提供指标，并为 Snowflake、Databricks 或其他受支持的后端编译 SQL。平台原生的本体定义独立维护，需要团队核对。](/images/snowflake-business-ontology-vs-databricks-genie-ontology/datus-fit-zh.svg)

[查看完整尺寸的 Datus 架构图](/images/snowflake-business-ontology-vs-databricks-genie-ontology/datus-fit-zh.svg)

### Snowflake 用户：继续由 Snowflake 执行，自主选择模型的维护位置

使用 Snowflake 的团队可能已经在维护 Semantic Views，并计划将其关联到 Business Ontology 中审核通过的概念。这种原生方案把业务含义和相应的实现资产都放在 Snowflake 的治理环境内。使用 Datus 时，团队则在原生 Semantic View 对象之外维护 Apache Ossie 模型，由 DOSI 将受支持的指标请求编译成 Snowflake SQL，交给配置好的数仓执行。

回到零售商的例子，Datus Agent 可以根据已有的净销售额查询、表信息和相关文档，提出指标定义草案。团队可以检查退款和排除规则，把模型查询与原始 SQL 进行比对，再通过 Datus Studio 或支持的 Agent 接口复用该指标。[从 SQL 到业务指标的示例](/blog/sql-to-business-metrics/)演示了如何核查计算逻辑。

当 Snowflake 只是技术栈的一部分，或者团队希望将语义模型与特定数仓的原生对象分开管理时，模型放在哪里就很重要。新增模型需要有负责人；同一指标如果另有定义，也要定期核对。现有的 [Datus 与 Snowflake 工作流程](/databases/snowflake/)不会自动导入、同步或发布 Snowflake Semantic Views 或 Business Ontology 的审批结果。团队应明确对齐哪些定义，并自行核对。具体的执行和连接边界见 <a href="https://dosi.datus.ai/connectors/snowflake/" rel="nofollow noopener">DOSI 的 Snowflake 连接参考文档</a>。

### Databricks 用户：在湖仓服务之外使用独立的语义运行时

Unity Ontology 通过 Databricks 平台组织学到的上下文和主动建模的知识，可执行定义由 Unity Catalog Metric Views 提供。Datus 则围绕模型组织工作，可以把 Databricks 用作查询后端。按 DOSI 的连接文档，它通过 Statement Execution API 向 Databricks SQL 数仓提交 SQL，实际执行环境仍是湖仓。

当团队在其他受支持的引擎上也有数据，或希望通过多种工具共用一套业务逻辑，又不希望每个环境都必须依赖 Databricks 原生指标对象来执行时，就值得评估两种方式的差异。在零售案例中，团队可以在 Ossie 模型中维护净销售额定义，查询以 Databricks 为后端的数据集，再到另一个受支持的引擎上，用等价数据集检验同一定义。每个环境的数据源映射、方言行为和结果都要单独核查。

采用这套流程，并不意味着 Unity Ontology 的知识片段、Pages、来源优先级或审批结果会自动复用。除非有明确的集成证明这些内容可以互通，否则它们仍是平台内独立管理的对象。<a href="https://dosi.datus.ai/connectors/databricks/" rel="nofollow noopener">DOSI 的 Databricks 连接参考文档</a>确认了 SQL 连接能力，并未描述 Unity Ontology 同步服务。同样，Datus 的模型验证和知识库同步也不等同于原生平台所述的数据管理员审批流程。

### 其他数仓用户：围绕现有技术栈建立共享上下文

使用 PostgreSQL、ClickHouse 或 DuckDB 等受支持引擎的团队，同样可以用 Datus 建模，无需把业务定义迁入 Snowflake 或 Databricks。可以从一份重要报表或一段已有的 SQL 计算逻辑入手，建立可检查的数据集和指标，再开放给分析人员使用。整体流程见 [Datus 语义层解决方案](/solutions/semantic-layer/)。

对这些团队而言，价值在于把分散的业务知识整理成能在现有技术栈上执行、复用的模型。Datus Agent 辅助建模与分析，DOSI 通过支持的连接和接口执行指标查询。团队可以用共享定义探索问题、生成报表，继续让现有数仓承担查询。<a href="https://dosi.datus.ai/agents/" rel="nofollow noopener">DOSI 的 Agent 指南</a>介绍了指标发现、查询预览、执行和模型验证。

这种架构也能支持多种引擎共存，但每个请求仍需使用受支持的数据源，并配置相应访问权限。支持多个数据源，不代表能在任意数仓之间执行联邦查询，也不代表各连接实现同样成熟，或最终用户的身份会自动传递。这些部署问题应与业务计算一同验证。

### 分别评估可移植性与治理要求

Datus 的运行时不绑定特定厂商，团队无需让所有分析流程都围绕一家数仓的原生语义对象构建。开放格式交换也并非 Datus 独有，Snowflake 同样介绍了这项能力。应对照实际模型、目标环境中的执行行为，以及各方案需要的持续维护工作。

DOSI 支持通过 Ossie 扩展机制表达 Datus 特有的语义，其他使用方可能忽略这些扩展。其<a href="https://dosi.datus.ai/datus-extensions/" rel="nofollow noopener">扩展契约</a>解释了为什么导出后还需验证执行结果。治理方面，团队还需明确负责人、审核机制、权限和定义变更流程。Datus Agent 是开源的，DOSI 则采用 Elastic License 2.0；标准是否开放与引擎采用什么许可证，是两件事。

## 结论

**选择平台前，先用一个有争议的指标做评估。**

概念验证可以从团队已经存在分歧的问题入手。以零售商为例，收集财务部门的净销售额定义、一份采用不同口径的报表、两者各自的 SQL，再准备一小组覆盖退款、测试订单和统计时段边界的数据。运行 Agent 之前，先请业务负责人给出预期结果。

然后检查从提问到回答的完整过程。Agent 是否找到了预期定义，或在不明确时要求澄清？是否用对了指标和时段？查询结果按组核对后，是否与参考结果一致？另一款已获授权的客户端，能否在相同范围内得到同样的计算结果？最后修改一项源定义，观察哪些内容实际发生了更新，哪些仍需审核。

评估记录应保留定义、模型版本、查询范围、生成的 SQL 和返回结果。[指标血缘](/blog/data-lineage-ai-analytics/)有助于解释依赖关系，[业务规则验证](/blog/validate-business-rules-ai-agents/)则用来判断拟议规则能否投入复用。这样，采购决策就能依据自身业务的验证结果，而不用凭两个产品共有的名称做判断。

## 常见问题

### Snowflake Business Ontology 已经正式可用了吗？

Snowflake 将 Business Ontology 列为分阶段开放的公开预览功能。概念验证要用到它，请先确认自己的账号已获得访问权限。

### Databricks Genie Ontology 后来改成了什么？

Databricks 于 <a href="https://docs.databricks.com/aws/en/release-notes/product/2026/december#genie-ontology-is-now-unity-ontology" rel="nofollow noopener">2026 年 12 月 17 日宣布更名为 Unity Ontology</a>。Genie 仍会使用团队已经整理好的知识。如果你在参照旧版指南，可以在 Unity Catalog 中找到原有的业务域、Pages、知识片段和 Metric Views。

### 业务本体能取代语义层吗？

两者职责互补。本体可以确定概念、关系及其含义，可执行的语义模型则定义计算。评估具体实现时，应检查这两项职责如何衔接，以及用户能否看到答案背后的定义和计算过程。

### 支持 MCP 就能证明定义可以迁移吗？

MCP 提供调用工具和访问服务的接口。定义能否迁移，还取决于哪些对象可以导出、目标环境支持哪些语义、依赖和权限如何处理，以及目标引擎怎么执行。应选一个有代表性的定义，在计划使用它的环境中测试并核对结果。

## 相关文章

- [语义层与本体：为什么 AI Agent 两者都需要](/blog/semantic-layer-vs-ontology/)
- [面向 AI Agent 的本体：组织业务上下文的五种方式](/blog/ontology-for-ai-agents-five-approaches/)
- [从现有 SQL 到可复用的业务指标](/blog/sql-to-business-metrics/)
