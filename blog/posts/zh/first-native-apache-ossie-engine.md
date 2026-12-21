---
title: "首个原生 Apache Ossie 执行引擎"
description: "什么算原生 Apache Ossie（孵化中）实现？从 OSI 转换器到 DOSI 执行引擎，了解如何让同一份语义定义在不同数仓中直接运行。"
lastmod: 2026-10-30
heroImageAlt: "DOSI 原生执行流程：读取 Apache Ossie 语义模型，规划查询，再编译为目标数仓的 SQL。"
---

# 首个原生 Apache Ossie 执行引擎

想了解标准本身和不同的采用路径，可以先读 [Apache Ossie 指南](/apache-ossie/)。本文聚焦原生执行。

搜索 **Apache Ossie 实现**，你会找到规范、工作组，还有越来越多的参考转换器。但直到最近，才出现能直接读取 Ossie YAML 并执行语义查询的运行时，中间无须先转成另一家厂商的格式。补上这块空白，才有了执行层意义上的**原生实现**。这也是 Ossie 接下来值得关注执行引擎的原因。

## 内容摘要

- **Apache Ossie**（孵化中）是一项厂商中立的 YAML/JSON 规范，用于描述指标、维度、数据集和关系，本身不执行查询。它最初以 **Open Semantic Interchange（OSI）** 的名称发布，2026 年 7 月 10 日宣布更名并进入 Apache 孵化器。现行标准和示例见 [Apache Ossie 指南](/apache-ossie/)，项目背景见 [OSI 的沿革](/apache-ossie/)。更名是为了避免与 Open Source Initiative 的缩写冲突，规范、社区和目标保持不变。
- 目前，社区仓库中的 **Apache Ossie 实现**大多是**转换器**：在 Ossie 格式与 MetricFlow YAML、LookML 或平台原生定义之间进行转换。转换器能证明定义可以映射，本身不执行查询。
- **原生 Ossie 引擎**直接读取 Ossie YAML，依据语义图规划关联与聚合，再编译为数仓 SQL，无须经过 MetricFlow 等中间建模格式或平台专有的语义视图。
- Apache Ossie **路线图**列出了参考编译器和语义查询语言。截至 2026 年 8 月，它们仍是孵化项目的计划交付项。
- **DOSI** 是首个原生 Ossie 执行引擎。这款 Rust 编译器读取 OSI YAML，可生成 15 种以上方言的 SQL，并提供 CLI、MCP、REST 和 Python 接口。它是 Datus Studio 的组件，目前尚未开源。

## 1. 讨论「实现」之前，先明确是哪一层

评估 Ossie 的团队常会问：*谁实现了这项标准？* 答案取决于你问的是哪一层。

在**交换层**，实现指正确读写 Ossie 文档：验证文档结构、保留指标表达式、映射关系，并传递描述、AI 元数据等业务上下文字段。[Apache Ossie 仓库](https://github.com/apache/ossie)中的参考转换器做的正是这些工作。它们证明，这种格式有足够的表达能力，可以承载生产工具中实际使用的语义模型。

在**执行层**，实现意味着以 Ossie 模型为*权威定义*，接收包含指标、维度、筛选条件和时间粒度的语义查询，规划正确的表关联，再生成数仓可执行的 SQL。整个过程无需绕道第二种建模格式，也省去了「导出为 Ossie、导入 LookML、再查询 LookML」的步骤。

这一区别与设计初衷有关：Ossie 想做的是**语义领域的 USB-C 接口**，让工具互通，而非取代[语义层](/blog/what-is-semantic-layer/)。规范将*指标是什么意思*和*在哪里执行*分开。转换器负责传递定义，引擎负责执行。

混淆这两层，很容易产生落差。团队通过转换器导出定义，把 YAML 提交到 Git，以为这样就能直接查询。要做到这一点，还需要技术栈中的某个组件把 Ossie 当作可执行的约定，而不仅仅是文件的序列化格式。

比如，财务团队在 MetricFlow 项目中认证了 `gross_margin`。分析工程师用 MetricFlow → Ossie 转换器生成 YAML，提交后宣布毛利指标已经「标准化」。产品团队接着让内部 Agent 读取文件、生成 SQL。Agent 能读懂表达式，却没有关联规划器、粒度检查机制，也没有处理关联后行数膨胀的规则。结果，它猜出一条能通过编译的关联路径，却在多对多关联中重复计算了收入。Ossie 文件是准确的，缺的是完整的执行能力。原生执行引擎正好补上这一步：Git 中的文件既是可移植的文档，也是运行时直接执行的程序。

## 2. Apache Ossie 规定了什么，又把什么留给引擎

Apache Ossie（原 Open Semantic Interchange）为语义元数据定义了可移植的文档模型。[Apache Ossie 指南](/apache-ossie/) 介绍了现行标准，这里只列出执行引擎需要读取的内容。

一份 Ossie 模型通常包含以下定义：

| 模型内容 | 为引擎提供的信息 |
| --- | --- |
| **数据集** | 物理表或视图、列类型、主键 |
| **维度** | 用于分组和筛选的属性、层级、时间字段 |
| **指标** | 聚合、比率、派生表达式和粒度约束 |
| **关系** | 关联键、基数、优先采用的关联路径 |
| **业务和 AI 上下文** | 描述、负责人，以及帮助 AI 依据真实定义生成查询的提示 |

规范刻意**不限定** SQL 方言、关联规划算法或查询 API，这些由引擎负责。例如，Ossie 可以说明 `net_revenue` 的粒度为天，计算公式是 `SUM(order_amount) - SUM(refund_amount)`，并通过 `customer_id` 与 `customers` 做等值关联。单靠规范不会生成 Snowflake、BigQuery 或 DuckDB 的 SQL。

正是这种分工让定义可以跨工具交换，也留下了实现上的空白：生态已经投入大量精力在工具间*映射*定义，而直接从中立格式的文件中*执行*定义，投入相对较少。

## 3. 转换器与原生引擎：两种实现，各有分工

工程师所说的 **Apache Ossie 实现**通常指下面三类。按本文的用法，只有第三类属于原生引擎。

**结构验证器和静态检查工具**检验 YAML 文件是否符合 Ossie 的结构要求。它们实现了*规范约定*，不负责执行分析查询。

**参考转换器**负责在 Ossie 和建模工具或平台格式之间转换。最常被引用的是 Apache 项目中的 dbt（MetricFlow）→ Ossie 转换器：它证明 Ossie 可以无损表示 MetricFlow 语义，也让团队现在就能通过 CLI 生成可移植文件。GoodData、Salesforce、Apache Polaris 等也有类似转换器。它们在**构建阶段**发挥作用，类似于从 Protobuf 的 `.proto` 文件编译出特定语言的桩代码。转换很有价值，但查询并不通过转换器执行。

**原生执行引擎**直接读取团队日常维护的 Ossie YAML，根据模型中的关系图规划语义查询，再为目标数仓编译 SQL 或生成其他执行计划。团队编辑的文件，就是引擎查询时加载的文件。

Ossie 推崇以通用格式为中心的架构：每种工具都与 Ossie 互通，无需为每对工具编写适配器，转换器数量由 *N×M* 降至 *N+M*。转换器把定义*送入*交换中心；有了引擎，团队就能*直接使用*这些定义，无需先进入专有运行时。

转换器还有一个容易忽略的局限：它保留的是特定时点的*语义内容*，无法保证不同运行时的*执行行为等价*。两个平台导入同一条 Ossie 指标，可能采用不同的默认筛选条件、时区处理或空值处理方式。这些行为在 YAML 中可能只描述了一部分，各引擎的执行方式也可能不同。没有共同的执行约定或一致性测试，「转换成功」不能保证「在哪查都得出同一个数」。原生引擎如果公开关联和聚合规则，团队就有依据判断结果是否等价。

2026 年，多数团队通过转换器和平台导入功能接触 Ossie。规范仍处于 v0.1.x，0.2.0-dev 分支正在开发，此时从转换入手很合理。但在工作组的规划中，交换只是起点。

## 4. 原生 Ossie 引擎需要证明哪些能力

如果声称自己是执行层的原生 **Apache Ossie 实现**，就应能满足一系列具体要求。无论是社区引擎还是厂商产品，评判依据都应是这些能力，工作组名单上的标识说明不了执行能力。

**直接读取模型。** 引擎加载符合 Ossie 核心规范的 YAML 及各方约定的扩展，无需预先转换成 MetricFlow、LookML 或数仓的语义视图对象。可以有自定义扩展，但编译必须以可移植的核心定义为基础。

**构建语义图。** 数据集和关系组成关联图。引擎需要找出可达路径，遵守关系基数；一旦关联可能造成行数膨胀且含义不明确，就应拒绝执行，以免悄悄重复计数。分析中反复出现的 `"两个数看起来都对，却对不上"` ，往往就源于此。

**处理指标运算。** 聚合、比率、累计窗口和派生指标，都要按正确的粒度规则编译。引擎应能分辨哪些指标可以跨维度相加，哪些需要子查询，哪些在改变时间粒度后就不再成立。

**生成目标方言。** 同一份 Ossie 模型应能为多种数仓方言生成正确的 SQL，至少应有稳定的内部中间表示作为基础。规范中的注解可以携带特定方言的表达式，引擎要将这些提示与可移植的语义定义结合起来。

**提供查询接口。** 使用方需要稳定的入口，例如 CLI 参数、HTTP API、供 Agent 调用的 MCP 工具，或嵌入式库调用。[Apache Ossie / OSI 与 MetricFlow 的分工](/blog/osi-vs-dbt-metricflow/) 能说明这一点：MetricFlow 围绕自己的 YAML 提供上述能力，原生 Ossie 引擎则围绕 Ossie YAML 提供这些能力。

**证明实现的一致性。** Apache 路线图提到为参考编译器配套建设一致性测试套件。将来，各实现可用共享的测试样例证明结果等价。在套件推出之前，引擎应明确记录现有样例覆盖的范围，以及处理边界情况时的限制。

**让自动化程序能读懂错误。** 面向 Agent 的引擎需要返回结构化错误。例如，遇到未知指标名时给出候选项，指出粒度歧义，说明某个非等值关联虽符合规范但引擎不支持，并提供明确的错误码，而不是只返回堆栈信息。如果只比较输出的 SQL 字符串，很容易忽视这一点，但它决定了自动化调用方能否在无人介入的情况下从错误中恢复。

如果引擎只是把 Ossie 重新导入平台专有的语义对象，再查询该对象，它实现的是**原生导入**。迁移时，原生导入和**原生执行**都有价值，但只有后者能让查询本身摆脱厂商绑定。

差异在上线后的维护中尤为明显。原生导入路径上，平台对象的 API 一变，就得重新同步。原生执行则像管理应用代码一样管理版本：更新 Ossie 文件、重新验证、部署。对把语义定义视为基础设施来维护的团队来说，能够用这套 Git 工作流管理变更，正是选对实现层次的收益。

## 5. Apache Ossie 路线图：参考引擎仍在计划中

孵化项目明确区分了现有功能与后续计划。验证器和转换器已经交付；**语义查询语言与参考引擎**列在[公开路线图](https://github.com/apache/ossie/blob/main/ROADMAP.md)上，计划交付的内容包括：

- 标准语义查询接口（Ossie 原生语法或 SQL 扩展）
- 从语义查询到执行计划的映射
- 将 Ossie 模型编译成 SQL 的参考编译器
- 关联、聚合和筛选的标准处理方式
- 检验不同实现是否一致的测试套件

这些内容正好对应第 4 节所述的执行层。截至 2026 年 8 月，Apache 项目本身尚未交付参考引擎。工作组成员在社区中的表述与路线图一致：第一批转换器已可使用，让**不同引擎得到一致的执行结果**仍是有待实现的目标。

Snowflake 的工程博客在谈到湖仓互操作性时，介绍了一组支持双向转换的存储过程：可以从 Ossie YAML 创建语义视图，也能把视图导回 YAML。这对治理 Snowflake 内部对象很有价值，但其作用范围限于该平台，不能充当跨数仓的通用引擎。

对 2026 年的大多数团队来说，可行的做法是在交换层**对齐规范、试用并参与贡献**，同时关注执行能力的进展。参考编译器发布后，原生引擎就有了共同的衡量尺度。在此之前，已经能够读取 Ossie YAML 的独立引擎填补了规范原本就希望解决的执行空白。

从 2025 年底到 2026 年中，工作组一直将**规范成熟度**和**运行时成熟度**分开讨论。50 多家机构可以就 YAML 字段达成一致，而参考引擎仍未发布；对孵化中的标准，这是正常进程。特别之处在于，分析团队很快就需要能供 Agent 使用的语义定义：消费端早于执行端就位，因此项目参与方和厂商的引擎先于 Apache 参考实现出现。

## 6. DOSI：输入 OSI YAML，输出 SQL

**DOSI** 是 Datus 开发的原生 Ossie 执行引擎。这个用 Rust 编写的语义编译器读取 OSI YAML，可将查询编译为 15 种以上的 SQL 方言，覆盖 DuckDB、PostgreSQL、Snowflake、BigQuery、Databricks、ClickHouse、StarRocks、Trino、MySQL、Redshift 等。它是**首个**把 Ossie 文档作为主要运行时输入的引擎。实现方式可以有多种；将来 Apache 项目推出自己的参考实现，两者也有各自的作用。

在实际使用中，DOSI 位于前面讨论的执行层：

```
  Authoring / migration          Execution (Dosi)              Consumption
  ─────────────────────          ────────────────              ───────────
  OSI YAML in git        ──►      load model → plan query  ──►  CLI / REST / MCP / Python
  (from hand, agent,               compile SQL per dialect       agents & apps query
   or upstream tools)              execute or return SQL           by metric name
```

团队可以按指标所属的业务域分别维护 Ossie 文件。查询时，`dosi query --metrics revenue --group-by region --dialect snowflake` 会将可移植的语义定义编译为对应方言的 SQL；改用 `--dialect duckdb` 后，输出的 SQL 会变化，模型无需修改。

**接入方式。** 同一个引擎为多种接口提供支持：工程师可以使用 CLI；Agent 可以通过 MCP 服务器查询经过治理的指标，省去自行拼写 SQL；列式客户端可通过 REST API 选用 Arrow IPC 流式传输；Python 应用则可使用语言绑定。这与成熟语义层提供多种入口的做法类似，整个过程维护的模型始终是 Ossie YAML。

**指标计算保障。** DOSI 跟踪指标类型，区分可加总的聚合、比率和跨数据集表达式，并防止关联导致行数膨胀，避免重复行悄悄影响结果。这是企业团队对[语义层](/blog/what-is-semantic-layer/)运行时的基本正确性要求，在这里直接作用于 Ossie 模型，无须使用厂商专有模型文件。

**与 Datus Studio 的关系。** DOSI 是 [Datus Studio](/products/studio/) 的组件。Studio 是构建在开源 Datus 数据工程 Agent 之上的商业平台。Agent 可以借助 Datus 0.3 文档中介绍的适配器编写和验证 Ossie 定义，DOSI 则负责编译这些定义，并大规模提供查询服务。截至 2026 年 8 月，DOSI **尚未开源**。评估时应单独了解产品的授权和获取方式，不能与采用 Apache 许可证的规范混为一谈。

**如何解读基准测试。** DOSI 发布了与 MetricFlow 在相同条件下的比较，使用的是由 MetricFlow 的 `simple_model` 测试样例一一转换得到的 Ossie 模型。这是一个约含 25 个数据集和指标的小模型，规模远小于生产环境的模型图。据<a href="https://dosi.datus.ai/benchmarks/" rel="nofollow noopener">公开的测试记录</a>，与进程内运行的 MetricFlow 相比，DOSI 在该样例上的热编译速度约为其 10 至 22 倍，峰值常驻内存（RSS）也明显更低。比较 CLI 冷启动的端到端耗时时，差距更大，因为 MetricFlow 每次调用都有较高的 Python 模块导入和解析开销。这些倍数**仅适用于该场景**，换成大型模型，差距可能缩小，也可能扩大。基准测试页面提供复现脚本和原始 JSON 数据。

想从产品角度了解 DOSI 如何支撑 Studio，可阅读 [DOSI 简介](/blog/introducing-dosi/)。关于 Ossie 和 MetricFlow 在技术栈中的职责边界，可配合阅读 [Apache Ossie / OSI 与 dbt MetricFlow 对比](/blog/osi-vs-dbt-metricflow/)。

## 7. 原生执行在语义技术栈中的位置

把各层放在一起，就能看到一套清晰的架构。从 OSI 最初发布时起，工作组描述的方向就已隐含这四个环节：

1. **编写。** 在团队熟悉并信任的工具中编写语义定义；如果一开始就以可移植性为目标，也可以直接维护 Ossie YAML。
2. **交换。** 定义需要跨工具、Agent 或数仓流通时，通过 Ossie 传递，这就是 [Apache Ossie 指南](/apache-ossie/) 中所说的交换中心。
3. **执行。** 使用原生或绑定特定平台的引擎，将指标编译为 SQL，并向使用方提供服务。
4. **治理。** 通过验证检查、认证和面向 Agent 的检索来治理定义，避免过期的 YAML 产生过时的数据。

原生 Ossie 引擎改变的是第三步。团队无须再「导出 Ossie、导入引擎 X、查询引擎 X」，可以直接查询 Git 中做版本管理的同一份文件。这相当于将 dbt 用于数仓 SQL 的做法推广到厂商中立的语义定义上。

这种变化没有抹去[语义层与 MetricFlow 的职责区别](/blog/osi-vs-dbt-metricflow/)。对以 dbt 为核心的团队，MetricFlow 仍是成熟的编写和执行工具栈，Ossie 仍负责交换。DOSI 则为**直接采用 Ossie 的团队**提供执行能力，尤其适合有多个数仓、大量查询来自 Agent，或希望用同一种 YAML 长期维护定义、不受单一 BI 厂商生命周期限制的团队。

Agent 让这种需求更迫切。缺少语义层时，自然语言转 SQL 容易凭空编造关联；有了受治理的指标目录，就能将 `revenue` 解析到已认证的定义。如果目录以 Ossie YAML 存储，并通过 MCP 查询，Agent 可以在同一条路径上获得可移植性和治理保障，前提是有原生引擎接得住查询。

多数仓团队对此感受最深。2026 年常见的架构是把 Snowflake 作为权威数据源，在本地用 DuckDB 做原型；或者在 BigQuery 上维护湖仓，用 Postgres 提供嵌入式分析。专有语义对象难以跨越这些边界。Ossie YAML 可以跨平台流通，但要避免重写，仍得有组件为每种方言编译 SQL。原生引擎使「文件格式统一」有机会变成「在不同地方都能查到同一个数」，单靠交换格式无法保证这一点。

这并不要求团队推倒重来。已经大量使用 MetricFlow 的团队，可以继续在那里编写模型，直到可移植性需求足以支持改用 Ossie 优先的流程。第 1 至 4 节给出了判断依据：迁移定义时选转换器，需要直接运行 Ossie 文件时选原生引擎。

## 结论

评估 **Apache Ossie 实现**，不能只勾选一个「支持」选项。验证器和转换器实现了规范在交换层的目标，原生引擎则承担执行。Apache 孵化项目已广泛交付前者，也将后者写入路线图，但尚未发布参考编译器。

DOSI 是首个原生 Ossie 执行引擎，用 Rust 将 OSI YAML 编译为 15 种以上的 SQL 方言，并提供 CLI、MCP、REST 和 Python 接口。它属于 Datus Studio，独立于开源规范仓库。对希望定义和运行时使用同一份开放文档的团队，这是一个里程碑；转换器、验证器，以及工作组将来交付的一致性测试，依然各有用处。

规划 Ossie 的采用路径时，可以先读 [Apache Ossie 指南](/apache-ossie/)，明确只需交换定义，还是必须原生执行。在着手重写之前，先盘点已有的[语义层](/blog/what-is-semantic-layer/)投入。先就交换格式达成一致，再选引擎。

## 常见问题

### Ossie 转换器与原生 Ossie 引擎有何区别？

**转换器**在 Ossie YAML 与其他格式间转换语义定义，例如从 MetricFlow YAML 转成 Ossie，以验证映射或迁移资产。它在构建或导出时运行，不回答查询。**原生引擎**加载团队维护的 Ossie YAML 模型，在运行时规划语义查询，编译 SQL 或返回结果。转换器把定义送入交换中心，引擎让你直接在那里查询。

### Apache Ossie 提供参考执行引擎了吗？

截至 2026 年 8 月，还没有。[Apache Ossie 路线图](https://github.com/apache/ossie/blob/main/ROADMAP.md)将语义查询语言、参考编译器及一致性测试列为计划交付项。孵化项目仓库目前提供验证器、规范文档和参考转换器。DOSI 等独立引擎先于参考代码提供执行能力，与其他 Apache 项目的发展历程相似：先有规范和转换器，再有权威的参考运行时。

### 运行 Ossie 模型只能用 DOSI 吗？

不能这样理解。通过平台专用的导入流程，也可以选择 dbt MetricFlow、数仓语义视图或其他语义层来执行模型；这些方案目前往往提供更丰富的治理功能。DOSI 是**首个**能直接读取 Ossie YAML、面向多种方言执行查询且无需中间专有建模格式的引擎。选型应考虑数仓、治理要求和现有工具链的适配程度，不能单看哪种方案更新。

### DOSI 开源吗？

尚未开源。DOSI 是 Datus Studio 的组件。Ossie 规范采用 Apache 2.0 许可证，而 DOSI 引擎的源码和授权属于产品范畴，与孵化项目的规范仓库分开。开源 Datus 适配器可以在 Agent 工作流中编写和验证 Ossie 模型；通过 DOSI 执行这些模型，使用的是商业运行时。

### 如何评估 Ossie 引擎的性能测试结果？

先问清用了什么语义模型样例和查询组合，比较是否计入进程启动开销，以及是否验证了计算结果数值相同。DOSI 的公开测试使用从 MetricFlow 的 `simple_model` 转换得到的小型 Ossie 模型，冷启动和热运行的测试方法见 <a href="https://dosi.datus.ai/benchmarks/" rel="nofollow noopener">dosi.datus.ai/benchmarks</a>。这些数字有助于了解编译器在受控样例上的表现，不能当作生产性能保证。

### 已经使用 dbt MetricFlow，DOSI 还有什么用？

如果团队通过 dbt 编写和治理模型，MetricFlow 很适合。需要让定义脱离现有技术栈长期使用，或服务于 Agent、第二个数仓、嵌入式分析等非 dbt 使用方时，Ossie 就能派上用场。DOSI 可直接执行 Ossie YAML；dbt 团队可以继续用 MetricFlow 编写模型，等需要移植时再通过 Ossie 交换。两层相互补充，具体分工见 [Apache Ossie / OSI 与 dbt MetricFlow 对比](/blog/osi-vs-dbt-metricflow/)。

## Apache Ossie / OSI 官方资源

- [Apache Ossie 项目网站](https://ossie.apache.org/)：该标准在 Apache 软件基金会的官方主页。
- [Apache Ossie 的 GitHub 仓库](https://github.com/apache/ossie)：项目代码、参考转换器和示例。
- [Apache Ossie 核心规范](https://github.com/apache/ossie/blob/main/core-spec/spec.md)：语义模型的结构定义。
- [Apache 孵化状态](https://incubator.apache.org/clutch/ossie.html)：孵化进度和治理情况。
- [「OSI 更名为 Apache Ossie」公告](https://ossie.apache.org/updates/ossie-enters-apache-incubator/)。

## 相关文章

- [Apache Ossie 指南](/apache-ossie/)：了解引擎所实现的标准。
- [为什么 OSI 需要执行引擎](/blog/why-osi-needs-execution-engine/)：交换格式与运行时之间还缺什么。
- [DOSI 简介](/blog/introducing-dosi/)：从产品角度了解引擎。
- [Apache Ossie / OSI 与 dbt MetricFlow 对比](/blog/osi-vs-dbt-metricflow/)：两者在技术栈中的职责边界。
- [什么是语义层？](/blog/what-is-semantic-layer/)：了解这类产品的背景。
