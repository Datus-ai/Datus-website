---
title: "Cube.dev 替代方案：如何为 AI Agent 选择语义层"
description: "从 AI Agent、复杂指标和本地开发流程出发，比较 DOSI、dbt 和各类 BI 方案，了解从 Cube 导出 Ossie 模型后，哪些定义和行为可以保留。"
lastmod: 2026-12-18
heroImageAlt: "从 Agent 工作流、指标逻辑和开放模型的执行方式看 Cube.dev 的替代方案"
---

# Cube.dev 替代方案：如何为 AI Agent 选择语义层

## 要点速览

- **继续用 Cube**：如果你要降低延迟、提供嵌入式多租户分析，或让多个 API 共用一个模型，Cube 的预聚合、Cube Store 和 SQL、REST、GraphQL、MCP 接口很难替代。如果顾虑仅在于 Cube Cloud 的账单，Cube Core 和 Cube Store 均采用 Apache 2.0 许可证，可自行部署。你可能只需换一种托管方式。
- **dbt Semantic Layer（MetricFlow）** 适合已经把指标和 dbt 模型放在一起维护的团队。MetricFlow 自 2025 年 10 月起采用 Apache 2.0 许可证，Apache Ossie 中也已有 dbt 的参考转换器。
- **AtScale** 适合大量使用 Excel 和 Power BI 的企业，**LookML** 适合以 Looker 为主的团队。对于数据集中在单一平台的团队，可以选择 **Snowflake Semantic Views** 或 **Databricks Metric Views**。需要 MIT 许可建模语言的团队可以考虑 **Malloy**。
- **Datus 的 DOSI** 让 Agent 能够通过兼容的 Apache Ossie 模型查询已审核的指标。迁移仪表盘前，可以先拿一个指标与 Cube 并行测试。
- **Cube 已支持 Ossie 导入和导出。** 既然模型可以导出，选型时就要看换一个运行时之后，哪些执行语义仍然有效。

本文讨论的是**语义层和分析平台 Cube（cube.dev）**。同名的 Cube 财务规划软件、theCUBE Research、营销机构和设计公司均不在讨论范围内。如果你搜索的是“cube dev alternatives”，不妨从团队实际需要的工作流和运行时入手比较。

## 1. 你究竟要替换 Cube 的哪一层？

人们常把 Cube 的三款产品统称为 Cube，但大多数替代方案只能替换其中一层。没分清这三层，团队可能花上一年做迁移，而原来的问题改一项配置就能解决。

第一层是 **Cube Core**，也就是语义层本身。开发者用 YAML 或 JavaScript 编写 cube 数据模型，定义度量、维度和关联。Cube 将这些定义编译为在数仓中执行的 SQL，并通过 SQL、REST 和 GraphQL 接口提供查询。<a href="https://github.com/cube-js/cube" rel="nofollow noopener">Cube 代码仓库</a>的后端采用 Apache 2.0 许可证，客户端库采用 MIT 许可证。截至 2026 年 9 月，该项目在 GitHub 上约有 20.9K 个 Star。第二层是 **Cube Store**，用 Rust 编写的预聚合存储。重复执行分析查询时，它可以直接查找预聚合结果，将响应时间缩短到一秒以内。Cube Store 的代码在同一仓库中，但有独立的 Docker 镜像。第三层是商业平台 **Cube Cloud**，提供托管、高可用、嵌入式仪表盘、SSO 和技术支持，以及从 Cube D3 发布时推出的能力发展而来的语义建模和分析 Agent。

分清层次，方案就不同了。以 <a href="https://cube.dev/pricing" rel="nofollow noopener">Cube Cloud 定价</a>为例，截至 2026 年 9 月，Starter 和 Premium 分别为每位开发者每月 40 美元和 80 美元，Enterprise 单独报价。如果团队对价格不满意，可以自行部署，保留所有现有模型。如果不满意的是*建模方式*，比如定义采用其他工具无法读取的 Cube 专用格式，自行部署也解决不了问题。[Cube 架构详解](/blog/cube-agentic-analytics/)介绍了三层如何配合。下文主要讨论建模方式带来的选型问题。

## 2. 团队为什么寻找 Cube 的替代方案？

有四类需求反复出现，各自指向不同的替代方案。先说清自己的需求，就能少花时间评估只适合别人的工具。

**简化日常维护。** 开发者可能只想共享业务指标，却要维护一整套分析平台，还要管理预聚合的整个生命周期。评估时，列出需要运行的服务，再看团队是否更愿意通过 Claude Code、Codex 或 DeepSeek Harness 维护定义。

**复杂指标建模和运行检查。** 一位评估者在<a href="https://www.reddit.com/r/dataengineering/comments/1ne90j9/" rel="nofollow noopener">社区讨论</a>中讲述了自己为复杂指标建模时遇到的困难。这个例子说明了具体难点，无法据此判断问题有多普遍。Cube 的 <a href="https://github.com/cube-js/cube/issues/11762" rel="nofollow noopener">#11762</a> 和 <a href="https://github.com/cube-js/cube/issues/11383" rel="nofollow noopener">#11383</a> 可以作为设计预聚合回归测试的参考。其中 #11383 已于 2026 年 8 月 7 日标记为完成并关闭。评估历史问题时，也要核对影响范围和当前状态。

**跨工具执行时保持语义一致。** Cube 在 <a href="https://cube.dev/blog/introducing-apache-ossie-integration" rel="nofollow noopener">10 月 15 日的公告</a>中介绍了 Ossie 双向转换。转换报告会标出关联导致行数膨胀的风险，Cube 专有行为则保存在扩展字段中。文件可以迁移，查询结果和访问策略仍需在目标运行时验证。

**指标已经在 dbt 中维护。** 许多团队引入 Cube 时，dbt 还没有自己的语义层。如果数据转换代码和指标代码都由同一批人在同一个仓库里维护，再维护一层模型就容易重复劳动。

**BI 工具依赖 OLAP。** 日常使用 Excel 数据透视表和 Power BI 的财务及运营团队，往往需要 MDX 或 DAX 连接。Cube 的 SQL 和 REST 等接口优先满足开发者需求，而有些企业更看重业务用户熟悉的分析方式。

**所有数据都在一个数仓。** 如果数据全在 Snowflake 或 Databricks，使用平台原生语义对象可以少运行一项服务。平台的治理规则也能直接应用于指标，无需另外维护权限模型。

## 3. 如何评估 Cube 替代方案

以下标准对应前面的需求，也与第 6 节对照表的维度一致。可以按团队寻找替代方案的初衷给各选项打分。

1. **定义的可移植性**：现在能否使用已合入项目的转换器将模型导出为开放格式？还是只在路线图上有这项计划？
2. **执行方式**：工具自行编译并执行查询，还是将 SQL 交给数仓执行，并依赖数仓缓存？
3. **缓存**：是否提供预聚合或结果缓存？哪个套餐包含这些功能？
4. **查询接口**：是否支持 SQL／JDBC、REST、GraphQL、MDX／DAX，以及供 Agent 使用的 MCP？
5. **数仓覆盖范围**：只支持一个平台，还是可以用同一份定义生成多种方言的 SQL？
6. **谁来编写语义定义**：分析工程师写代码、BI 开发者使用专有语言，还是平台管理员直接在数仓内定义？
7. **计费方式**：按开发者、席位、已部署对象或平台算力收费，还是免费使用？

与两年前相比，可移植性和数仓覆盖范围现在更重要，因为 AI Agent 也开始使用指标。要回答“上季度的净收入是多少”，Agent 需要与仪表盘共用同一份受治理的定义，靠猜测表之间如何关联得不到可靠答案。

## 4. 有哪些替代方案？

下面围绕选型时常见的五个问题比较各个方案。先看你需要支持什么样的工作负载。

### Datus 的 DOSI：面向 AI Agent 的语义执行引擎

**适用团队：** 希望保留 Cube 仪表盘，同时让 Agent 通过兼容的 Apache Ossie 模型查询已审核指标的团队。

**工作原理：** [Apache Ossie](https://ossie.apache.org/) 定义交换格式。<a href="https://cube.dev/blog/introducing-apache-ossie-integration" rel="nofollow noopener">转换器</a>负责转换定义，并标出不支持的结构。DOSI 校验兼容的模型，将指标请求编译为 SQL，再由配置好的数仓按当前连接的权限执行查询。

<a href="https://cube.dev/product/data-modeling" rel="nofollow noopener">Cube 也通过 MCP 提供指标查询</a>。比较两条路径时，可以保留现有仪表盘，两边查询同一时段的同一指标，再在有代表性的负载下核对总值、访问规则和响应时间。[了解 DOSI 如何处理指标请求](https://dosi.datus.ai/agents/)。

**使用限制：** DOSI 面世较晚，Apache Ossie 的核心规范也还在演进。DOSI 根据 Elastic License 2.0 提供源代码，并非开源软件。所有查询都会下推到数仓，没有类似 Cube Store 的预聚合存储。对于高并发下要求亚秒级响应的仪表盘，Cube 更有优势。时间粒度、窗口指标等语义暂时超出核心规范的表达范围，Datus 将其存放在 Ossie 的厂商扩展字段中。这样的文档仍符合 Ossie 规范，但其他读取方会忽略这些扩展。Cube 现在也提供 Ossie 转换器。检查其输出和警告后，还应使用独立计算的结果验证目标运行时。

**定价：** 根据 <a href="https://dosi.datus.ai/install/">DOSI 安装指南</a>，截至 2026 年 9 月，Elastic License 2.0 允许免费下载和用于生产环境，但禁止将 DOSI 作为托管服务提供。Datus Studio 是基于 DOSI 构建的商业平台。

**从 Cube 迁移：** 两者可以并用。[DOSI 与 Cube 配合使用](/blog/dosi-with-cube/)介绍了一种做法：Cube 继续为仪表盘和嵌入式分析提供服务，需要共享的定义通过 Ossie 传递，再由 DOSI 为其他数仓和 Agent 编译查询。

### 用编码 Agent 驱动 DOSI 工作流

[DOSI](/solutions/semantic-layer/) 提供用 Rust 实现的语义运行时和本地接口。[编码 Agent 快速开始指南](https://dosi.datus.ai/agents/plugin-demo/)演示了从安装、连接示例数据库、建模和查询，到检查计算过程、解释指标变化的完整流程。Claude Code 使用 MCP 工具。Codex 和 DeepSeek Harness 各有不同的接入方式，具体步骤见对应的客户端文档。

```text
Install Dosi by following https://dosi.datus.ai/agent-install.md
```

先用只读示例数据试跑。即使在本地执行，外部模型服务商也可能收到工具输出。检查 Agent 使用的模型服务商、凭据和数据访问设置，每种工作流都需要评估风险。

核对当前 <a href="https://cube.dev/pricing" rel="nofollow noopener">Cube 套餐</a>提供的托管身份验证和部署管控功能。如果改用独立服务器，要确定这些功能由谁负责运行。

### 更丰富的指标定义、原生归因和业务上下文

DOSI 的[指标扩展](https://dosi.datus.ai/datus-extensions/)支持明细粒度、窗口、参数、派生指标和跨事实表粒度对齐。可以用真实问题测试，例如根据利润率、已送达订单和退货率筛选符合条件的客户。重点检查各项计算分别在哪个粒度进行，以及建模时有多少指标逻辑需要重复编写。

[原生归因](https://dosi.datus.ai/attribution/)可以按公式组成部分或维度分组拆解指标变化，各项贡献之和与总变化量一致。这是算术分解，不能据此证明业务上的因果关系。[本体功能](https://dosi.datus.ai/reference/ontology/)在已映射的定义之上增加业务概念和具名关系路径，文档将其标为实验性功能。这些能力值得在评估 DOSI 时重点验证，其他产品是否具备类似能力仍应分别核实。

[Northstar 执行示例](/blog/dosi-semantic-layer-northstar-example/)给出了合成输入数据、模型、生成的 SQL 和已核验的结果。示例明确区分了两步：DOSI 负责筛选客户，DuckDB 另外完成客户分群汇总。

### Agent 多轮调用中的性能

已发布的 [DOSI 基准测试](https://dosi.datus.ai/benchmarks/)记录了 2026 年 9 月 3 日的对比，版本分别为 DOSI 0.1.8、启用 Tesseract 的 Cube Core 1.7.33 和 MetricFlow 0.212.0。在该配置下，对此前未见过的查询，预热后的编译耗时分别为 DOSI 0.3–0.5 毫秒、Cube 21–32 毫秒。Cube 运行在开发模式下，未启用预聚合。这组数据不能代表生产环境中启用缓存的仪表盘性能，也不能保证当前版本仍有相同表现。

Agent 反复调用工具时，值得单独测量查询规划开销。笼统地说“快 10–100 倍”会掩盖测试负载和比较基准。请分别测量编译、数仓执行、网络传输和 Agent 自身的耗时。如果实际负载更需要 Cube 的缓存和查询服务能力，就继续用 Cube。

### dbt Semantic Layer（MetricFlow）：适合将指标与 dbt 模型一同维护的团队

**适用团队：** 已在使用 dbt，希望在同一仓库中维护模型和指标的分析工程团队。

**优势：** 指标以 YAML 形式保存在 dbt 项目中，与其依赖的模型一同评审和管理版本。底层引擎 MetricFlow <a href="https://www.getdbt.com/blog/open-source-metricflow-governed-metrics" rel="nofollow noopener">于 2025 年 10 月 14 日按 Apache 2.0 许可证开源</a>，Apache Ossie 中也已有 dbt 的参考转换器。在依赖双向转换前，先用实际需要的指标测试。dbt 还提供结果缓存，以及基于已保存查询的声明式缓存，这一点在一些方案对比中容易被忽略。

**使用限制：** 使用托管版语义层 API 需要付费订阅 dbt。截至 2026 年 9 月，Starter 为每席位每月 100 美元，每月包含 5,000 次指标查询。<a href="https://docs.getdbt.com/docs/use-dbt-semantic-layer/sl-cache" rel="nofollow noopener">缓存功能仅限 Enterprise 套餐</a>。它没有类似 Cube Store 的专用预聚合存储，延迟取决于数仓。嵌入式多租户分析也并非其设计重点。

**定价：** 截至 2026 年 9 月，Starter 为每席位每月 100 美元，Enterprise 和 Enterprise+ 单独报价。MetricFlow 本身免费。

**从 Cube 迁移：** Cube 的度量和维度与 MetricFlow 的语义模型和指标比较容易对应，但仍需手动转换。Cube 在 cube 的 `joins` 中定义关联，MetricFlow 则用实体表达关联。准确转换这部分通常最耗时。[dbt Semantic Layer 与 MetricFlow 指南](/blog/dbt-semantic-layer-metricflow/)详细介绍了两者的建模差异。

### AtScale：适合大量使用 Excel 和 Power BI 的企业

**适用团队：** 主要通过电子表格和 BI 工具使用指标、较少由应用程序调用指标的大型组织。

**优势：** AtScale 围绕多维模型构建，能识别可用的聚合结果，并原生支持 Excel、Power BI 和 Tableau 连接，符合财务团队熟悉的 OLAP 分析习惯。它按已部署的语义对象计费，向更多用户开放读取权限不会让费用随人数增长。AtScale 也是 Apache Ossie 的参与方。

**使用限制：** AtScale 是面向企业的专有软件。与直接编写 YAML 的工作流相比，开发者需要掌握的环节更多。对于将分析能力嵌入产品的场景，它通常并不合适。

**定价：** 仅提供单独报价，按已部署的语义对象计费，用户数不限（见 <a href="https://www.atscale.com/pricing/" rel="nofollow noopener">AtScale 定价</a>，截至 2026 年 9 月）。

**从 Cube 迁移：** AtScale 的维度模型与 cube 数据模型结构不同，应按重新建模估算工作量，难以直接转换。

### Looker（LookML）：适合统一使用 Looker 的团队

**适用团队：** 已将 Looker 定为标准 BI 工具的组织。

**优势：** LookML 是成熟的建模语言，支持 Git 工作流。用户日常使用的仪表盘直接基于受治理的模型构建。Google 的 Open SQL Interface 还能通过 JDBC 向 Tableau 和 Power BI 等工具提供 LookML 模型。

**使用限制：** LookML 是 Looker 的格式，模型也主要在 Looker 内使用。<a href="https://docs.cloud.google.com/looker/docs/sql-interface" rel="nofollow noopener">Open SQL Interface</a> 处于预览阶段，仅支持使用 BigQuery 连接的 LookML 项目。因此在多数据仓库环境中，把 LookML 用作通用语义层仍有较大限制。

**定价：** 各平台版本按年订购，通过 Google Cloud 销售团队报价。截至 2026 年 9 月，未公布具体价格。

**从 Cube 迁移：** 需要将模型重写为 LookML 的 view 和 explore。只有在 BI 层也要迁到 Looker 时，这项投入才合理。

### Snowflake Semantic Views 和 Databricks Metric Views：适合单一平台

**适用团队：** 所有数据都在 Snowflake，或全部在 Databricks 的团队。

**优势：** 定义直接成为数仓对象，由平台自身的访问控制机制管理。<a href="https://docs.snowflake.com/en/user-guide/views-semantic/overview" rel="nofollow noopener">Snowflake Semantic Views</a> 可以用普通的 `SELECT` 语句查询，也为 Cortex Analyst 和 Cortex Agents 提供支持。<a href="https://learn.microsoft.com/en-us/azure/databricks/uc-semantics/metric-views/" rel="nofollow noopener">Databricks Metric Views</a> 在 Unity Catalog 中用 YAML 定义，可从 SQL、仪表盘和 Genie 查询，还能通过物化提高速度。两种方案都无需额外运行服务。

**使用限制：** 两者都受各自平台约束。增加第二个数仓，就得维护第二套定义。两者也都不像 Cube 那样为嵌入式分析提供独立于前端的 API。[Apache Ossie 与数仓原生语义的比较](/blog/osi-vs-warehouse-native-semantics/)详细对比了各平台的语义对象。

**定价：** 无需单独购买许可证，按平台算力付费。

**从 Cube 迁移：** 如果只有一个数仓，迁移相对直接。两个平台都接受 YAML 定义，Snowflake 还可以导入部分 BI 工具的文件。代价是失去 Cube 的跨数仓能力，定义将绑定到具体平台。

### Malloy：适合希望使用开放建模语言的团队

**适用团队：** 以工程师为主、愿意采用新语言进行语义建模和查询的团队。

**优势：** <a href="https://github.com/malloydata/malloy" rel="nofollow noopener">Malloy</a> 采用 MIT 许可证，可将查询编译为适用于 BigQuery、Snowflake、DuckDB、MotherDuck、PostgreSQL、MySQL、Trino、Presto 和 Databricks 的 SQL。其开源 Publisher 服务通过 REST 和 MCP 提供模型访问。建模和查询使用同一种语言，嵌套分析和组合分析都可以写得很简洁。

**使用限制：** Malloy 的生态规模小得多（截至 2026 年 9 月，GitHub Star 约为 2.6K）。它没有类似 Cube Store 的预聚合层，分析师也需要学习 SQL 之外的一门语言。

**定价：** 免费、开源。

**从 Cube 迁移：** 需要重写为 Malloy 的 source 定义。投入这项工作的回报是获得开放格式，迁移本身并不快。

## 5. 哪些情况下应该继续用 Cube？

对很多团队来说，保留 Cube 就是合理的决定，尤其值得仔细评估延迟和并发要求。当大量仪表盘查询拖慢数仓、推高成本时，Cube Store 的预聚合正好能发挥作用。在这些备选方案中，Cube 在此类负载下最有优势。对于**嵌入式多租户分析**，Cube 的能力也最完整：语义层可以按客户执行安全规则，通过 REST 或 GraphQL 直接服务应用程序。

如果现有模型规模大、已获团队信任，Cube 同样值得保留。为了可移植性重写数百个 cube，成本立刻发生，收益却要以后才能体现。Cube 自带的 Agent 和 MCP 服务也已支持 AI 助手查询受治理的模型。如果团队在意的是 Cube Cloud 的价格，自行部署 Cube Core 和 Cube Store 就能保留全部定义，并省去按开发者计费的套餐费用。

通常，促使团队重新考虑的是出现了**无法读取 Cube 格式的第二个使用方**：比如另一个数仓的团队不愿采用 Cube，某个 BI 工具需要 MDX，或 Agent 平台要求开放模型。即使如此，第一步通常也可以是在 Cube 旁边增加一个可移植的语义层。

## 6. Cube 替代方案对照表

| | Cube | dbt SL／MetricFlow | AtScale | LookML | Snowflake／Databricks 原生方案 | Malloy | Datus 的 DOSI |
|---|---|---|---|---|---|---|---|
| **开放格式／转换器** | Cube YAML ↔ Ossie 转换器，需检查警告 | Ossie 已合入 dbt 转换器 | Ossie 参与方 | 仅 LookML | 平台 YAML | Malloy 语言 | 执行兼容的 Ossie 模型 |
| **许可证** | Core 采用 Apache 2.0，Cloud 为商业产品 | MetricFlow 采用 Apache 2.0，API 付费 | 专有 | 专有 | 平台功能 | MIT | Ossie 采用 Apache 2.0，DOSI 采用 Elastic License 2.0 |
| **缓存** | 预聚合 + Cube Store | 结果缓存／声明式缓存（Enterprise） | 自动识别可用聚合 | Looker 缓存 | 平台提供（Databricks 支持物化） | 无内置缓存 | 无（查询下推到数仓） |
| **接口** | SQL、REST、GraphQL、MCP | 语义层 API | Excel、Power BI、Tableau | Looker、JDBC（预览，仅 BigQuery） | SQL、平台 Agent | REST、MCP（Publisher） | CLI、REST + Arrow、MCP、Python |
| **数仓覆盖范围** | 多种 | 多种 | 多种 | 多种（JDBC 仅支持 BigQuery） | 单一平台 | 9 种引擎 | 支持的 SQL 方言 |
| **入门价格（2026 年 9 月）** | 有免费套餐，付费版每位开发者每月 40 美元起 | 每席位每月 100 美元 | 单独报价 | 单独报价 | 按算力计费 | 免费 | 免费（ELv2） |
| **主要取舍** | 执行方式和扩展依赖平台 | 需要 dbt 套餐 | 面向企业，使用较重 | 依赖 Looker | 依赖所属平台 | 生态较小 | 尚未到 1.0 版，无缓存 |

建议先看第一行。所有方案都能为仪表盘提供数据，但只有少数允许在原工具之外继续使用同一份定义。引入 AI Agent 或第二个数仓时，最先受到考验的往往就是这一点。

## 7. 如何选择

回到第 2 节，按照团队的首要需求选择：

1. **低延迟、嵌入式分析，或已有大型模型** → 继续用 Cube。如果问题出在 Cloud 账单，可以自行部署 Cube Core 和 Cube Store。
2. **指标应与 dbt 模型一起维护** → 选择采用 MetricFlow 的 dbt Semantic Layer，并为使用 API 所需的 dbt 套餐预留预算。
3. **主要通过 Excel、Power BI 和 OLAP 工具使用指标** → 选择 AtScale。
4. **Looker 是标准 BI 工具** → 选择 LookML，注意目前 JDBC 接入仅支持 BigQuery。
5. **只有一个数仓，优先使用平台治理能力** → 选择 Snowflake Semantic Views 或 Databricks Metric Views。
6. **多个数仓和 Agent 共用一套定义** → 用 Apache Ossie 编写定义，由 DOSI 编译。如果 Cube 仍为仪表盘服务，可以让两者并行运行。

如果两种方案都合适，就用可移植性做最后判断：将来改变主意时，哪种方案的定义还能继续用？

## 8. 如何从 Cube 迁出

对于受支持的 YAML 模型，先使用已发布的 Cube 到 Ossie 转换器。转换器会跳过 JavaScript 和 Jinja 文件，并在报告中列出。可以先导出单个视图，控制首轮迁移范围。

**除了确认定义可以迁移，还要验证执行语义。** Cube 文档列出了 FANOUT_UNSAFE_METRIC 警告和严格导出检查。预聚合和访问策略可以作为 Cube 扩展保留，导出后再导回 Cube 也能保留，但这些扩展未必能在其他引擎中执行。DOSI 可以直接执行兼容的 Ossie 定义，其自身的扩展同样需要读取方支持。无论哪条路径，文件通过校验都不足以保证执行行为一致。

切换任何使用方之前，先并行运行两套系统，逐个指标核对：在相同筛选条件和时间粒度下，两边的结果应当一致。然后每次迁移一个使用方。Agent 和笔记本通常最容易先迁，因为没有已保存的仪表盘需要重建。嵌入式应用通常最后迁移。数仓本身和 Cube 之前读取的 dbt 模型可以沿用，Cube 专有的安全上下文、预聚合定义以及嵌入式前端集成则需要另行处理。如果目标是 Apache Ossie，Datus Agent 可以根据表结构和历史 SQL 起草 Ossie 语义模型，缩短初稿的编写时间。每项定义仍需审核。

## 9. 本文如何核实信息

本文于 2026 年 11 月 20 日核对了 Cube 转换功能、MCP 定价，以及 DOSI 的工作流、扩展、归因、本体和基准测试文档。其他厂商的价格保留最初核对时的日期，使用时应再次确认。这一领域的价格和功能状态经常变化，决定前请查阅厂商最新文档，尤其要留意标为预览的功能。

## 结论

多数 Cube 替代方案只改变了定义绑定的工具。如果团队日常工作本来就在 dbt、Looker、Snowflake 或 Databricks 中，又很少用到 Cube 的缓存和嵌入式分析能力，这样的选择就很合理。如果这两项能力仍然重要，可以继续使用 Cube。如果困难在于定义无法复用，可以先在 Cube 旁边增加开放语义层，再决定是否拆除原有系统。衡量选型是否经得起时间考验，可以问一个问题：等今年选的工具换掉以后，这些指标定义还能不能用？

## 常见问题

### Cube.dev 是开源的吗？

是的，Cube Core 开源：后端采用 Apache 2.0 许可证，客户端库采用 MIT 许可证。Cube Store 也在同一个代码仓库中。Cube Cloud 是商业产品，提供托管、Agent、嵌入式仪表盘和企业功能。截至 2026 年 9 月，它有免费套餐，付费套餐从每位开发者每月 40 美元起。

### 哪个开源方案最适合替代 Cube？

取决于要替换哪一层。如果想用代码编写指标并与 dbt 模型一起维护，MetricFlow 采用 Apache 2.0 许可证，但 dbt 的托管语义层 API 需要付费套餐。如果需要开放的建模语言，Malloy 采用 MIT 许可证，并提供开源的 REST 和 MCP 服务。如果需要开放交换格式，Apache Ossie 是采用 Apache 2.0 许可证的规范，还需要引擎来执行模型。

### Cube 支持 Apache Ossie（OSI）吗？

支持。Cube 于 2026 年 10 月 15 日宣布支持 Ossie 双向转换：导入会生成 Cube YAML，导出会生成 Ossie 文档。请检查转换警告、不支持的源文件和扩展，再核对目标系统的查询结果。

### 可以同时使用 Cube 和替代方案吗？

可以，而且这往往是风险最低的做法。常见的分工是 Cube 继续为仪表盘和嵌入式分析服务，另一个数仓或 Agent 需要的指标则用开放格式定义，再由其他引擎编译。维护成本主要在于持续核对两边的共享定义，因此只共享双方确实需要的指标。

### 哪个 Cube 替代方案最适合 AI Agent？

合适的方案应当通过 Agent 支持的接口，提供与仪表盘一致的受治理指标定义。Cube 自身提供 MCP 服务，Malloy 的 Publisher 和 DOSI 也通过 MCP 提供模型访问。Snowflake 和 Databricks 则为各自平台的 Agent 提供语义定义。对于跨多个数仓工作的 Agent，定义能否移植比使用哪种协议更重要。

### 从 Cube 迁出需要多长时间？

工期取决于下游实际用了多少个度量，仅看模型大小很难判断。先用转换器处理受支持的部分，再核对指标结果、权限和下游行为。从有代表性的查询开始评估，没有适用于所有团队的迁移工期。

## 相关文章

- [Apache Ossie（OSI）与 Cube 对比](/blog/osi-vs-cube/)：逐层比较开放标准与无头语义层。
- [Cube.dev：从语义层先行者到 Agent 驱动的分析](/blog/cube-agentic-analytics/)：了解 Cube Core、Cube Store 和 Cube 的 Agent 如何配合。
- [DOSI 与 Cube 配合使用](/blog/dosi-with-cube/)：保留 Cube，同时使用原生支持 Ossie 的执行引擎。
- [dbt Semantic Layer 与 MetricFlow：架构和局限](/blog/dbt-semantic-layer-metricflow/)：深入了解与 Cube 最接近的代码优先方案。
- [2026 年语义层工具一览](/blog/semantic-layer-tools-list-osi/)：纵览各类工具及其对 Apache Ossie 的支持情况。
- [Open Semantic Interchange，现名 Apache Ossie](/apache-ossie/)：了解标准定义了什么，以及哪些工作由引擎负责。
