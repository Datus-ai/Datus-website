---
title: "DOSI 发布：让 AI Agent 用上可执行的业务定义"
description: "看 Datus Agent 如何整理业务知识，DOSI 如何把已审阅的语义模型编译成 SQL，让团队能核查客户价值的计算依据。"
lastmod: 2026-12-18
heroImageAlt: "Datus 联合创始人 Shao Xie 介绍 Datus 和 DOSI"
---

# DOSI 发布：让 AI Agent 用上可执行的业务定义

## 内容摘要

DOSI 让团队审阅过的 Apache Ossie 语义模型可以直接参与计算。Datus Agent 帮助团队构建业务上下文，DOSI 则负责校验和执行兼容的定义。无论是人还是 Agent，都可以查看答案背后的 SQL 和数据血缘。

今天，我们推出 Datus 的语义执行引擎 DOSI。它让 Apache Ossie（孵化中）模型里的业务定义可以执行。Agent 可以发现并复用这些定义，团队也可以检查和验证每一步计算。

Datus 的愿景是为 AI Agent 提供可信的企业数据上下文。我们把业务本体、经过治理的指标定义和数据来源关联起来，帮助 Agent 从业务角度理解企业数据。Datus Agent 从已有文档、数仓和 ETL 脚本中整理上下文，DOSI 负责执行兼容的语义模型。

你可以在 Datus Studio 中使用 DOSI，也可以把它作为独立的开发工具在本地运行。

## 视频介绍｜认识 Datus

听 Datus 联合创始人 Shao Xie 介绍可信语义层和业务上下文对 AI Agent 的作用。

<div class="post-video">
  <iframe src="https://www.youtube.com/embed/5chnuwRGDT4" title="认识 Datus，了解可信语义层与 AI Agent 的业务上下文" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>
</div>

<a href="https://www.youtube.com/watch?v=5chnuwRGDT4" rel="nofollow noopener" target="_blank">在 YouTube 上观看介绍视频</a>。

## 为什么要做 DOSI

“哪些客户对我们最有价值？”要让 Agent 回答这个问题，能访问数据表只是第一步。Agent 还得知道“有价值”在这里指什么，客户与购买、成本和退货有什么关系，以及这次决策该参考哪些指标。光看列名无法回答这些问题。

这些知识散落在业务文档、数仓表结构、ETL 逻辑和人的头脑里。没有共享模型，每个 Agent 都得自行推断业务含义。一个可能用消费金额衡量客户价值，另一个可能更看重利润率和购买频次。即使计算分毫不差，回答的也可能是另一个问题。

团队达成的共识还要能延续到对话结束之后。其他 Agent 和应用应该可以复用已经确认的定义。无论用在哪个环节，扣除哪些成本、怎样处理退货、沿哪些关系取数，都应遵循同一套规则。有了共同的计算依据，团队才能比较不同工作流给出的答案。

业务定义也会变。回看过去的一项建议时，团队需要知道当时依据的是哪一版定义、哪一批数据。保留这些上下文，才能判断 Agent 给出的答案是否可信。

这正是我们构建 DOSI 的原因。让 Agent 能直接使用团队共享的业务知识，也让团队有计算过程和证据可查。

## 一图看懂 Datus 和 DOSI

Datus 将团队工作空间、数据 Agent 和基于开放规范的语义执行引擎结合在一起。团队在 Datus Studio 里与 Datus Agent 协作，从文档、SQL、ETL 脚本和数仓中提取并使用业务上下文。DOSI 再把 Apache Ossie 模型编译为数据源原生的 SQL，让团队、AI Agent 和应用共享同一套定义。

<div data-blog-home-architecture></div>

## 用 Datus 和 DOSI 可以做什么

### 让团队和 Agent 对业务有共同理解

Agent 要理解业务，先要看懂问题涉及哪些业务概念，以及它们之间的关系。Datus 把这些概念和关系同受治理的指标、底层数据关联起来，帮助 Agent 选择恰当的定义和关联路径。

业务含义明确后，团队就能复用兼容的定义，在受支持的数据源之间映射业务概念。即使问题在不同团队和工具之间流转，Agent 也有一套共同的业务词汇。每次 DOSI 查询都在选定的数据源上执行。

### 和 Agent 一起建立语义模型

当知识分散在多个系统中，靠人工梳理业务口径往往很费工夫。Datus Agent 可以从文档、数仓和 ETL 脚本中整理上下文，生成供团队审阅和完善的语义模型。可以先选一个业务领域，从大家经常问的问题入手，沿用已有 SQL 和建模成果。

模型遵循 [Apache Ossie](https://dosi.datus.ai/concepts/what-is-osi/)。这套开放、厂商中立的规范定义了数据集、关系、维度和指标，团队可以在兼容的工具和 Agent 工作流中复用模型。

团队负责核对定义，并用可信的查询比对结果。Datus Agent 协助建模，DOSI 校验并执行兼容的模型。这样，和 Agent 一起完成的建模成果有了开放的表达方式，团队可以持续审阅和复用。

### 查看答案背后的计算过程

模型投入使用后，团队还要知道定义如何变成答案。借助 DOSI，审阅者可以从结果一路追溯到生成的 SQL、指标定义、数据血缘和源表。引擎会根据明确的规则选择支持的关联方式和聚合粒度，检查关联是否会造成重复计数。模型无法保证计算安全时，DOSI 会返回错误并提示如何处理。

核对计算或解释结果时，这些证据可以供团队审计。批准业务定义、验证源数据和满足合规要求，仍然由团队负责。

![审阅过的定义经过 DOSI 查询规划，生成原生 SQL，得到可核查的结果和源表血缘。](/images/datus-dosi-executable-business-context/inspectable-calculation-workflow.png)

### 从一个业务问题到团队可以核查的结果

回到客户成功团队提出的“哪些客户最有价值？”这个问题。一个团队可能看采购总额，另一个团队关注扣除退货后的收入。回答之前，大家得先确认口径，以及哪些客户和订单记录应该计入。Datus Agent 可以从现有文档、数仓表结构和 SQL 中提取候选定义。团队再审阅模型，确认业务规则，用已有的可信查询进行测试。这个环节很重要，Agent 可以整理上下文，“有价值”对企业意味着什么，得由业务团队决定。

定义获批后，Agent 就可以向 DOSI 请求相应的指标和维度。DOSI 根据模型规划关联和聚合，为选定的数据源生成 SQL，并可在该数据源上执行。如果关系有歧义，或无法确定怎样计算才安全，引擎会指出具体问题，避免悄悄给出一个看似合理的数字。拿到结果后，审阅者可以查看 SQL 和血缘，核实采用了哪条定义、哪些源数据。

这就是两个产品的分工。Datus Agent 帮团队建立和维护业务上下文，DOSI 让兼容的定义可以执行、可以检查。下一个问题或另一条 Agent 工作流可以直接复用同一份模型，省去每次根据表名重新猜测指标含义的过程。

## 首发版本的主要能力

DOSI 为上述流程提供了以下执行能力。

- **轻量部署，接口一致。** DOSI 是单个 Rust 二进制文件，无需额外的运行时依赖。一条命令就能安装，所有操作都可在本地完成。通过 CLI、REST/Arrow、MCP 或 Python 构建、校验和查询指标时，四种接口共用同一套编译器和错误规范。

- **面向 Agent 的接口。** DOSI 的 MCP 服务提供语义工具，让 Agent 可以直接请求指标，省去手写聚合 SQL 的步骤。出错时，引擎返回稳定的错误码、可用候选项和 `suggested_retry`，帮助 Agent 有针对性地修正查询。

- **快速编译和传输结果。** Agent 在一次分析中可能反复调用语义层，因此编译开销很重要。DOSI 可以快速生成 SQL，并支持[端到端 Arrow 流式传输](https://dosi.datus.ai/arrow/)。[已发布的基准测试](https://dosi.datus.ai/benchmarks/)使用同一个小型模型测量性能，实际表现取决于模型和工作负载。

- **确定的计算规则。** 只有确认表关联不会造成行数膨胀、进而导致重复统计时，DOSI 才会生成聚合查询。关联路径存在歧义时，它会报错并列出候选路径。指标能否求和、向上汇总或做归因，由模型明确规定。

- **一套开放规范，多种 SQL 方言和 Agent 接口。** DOSI 原生加载 Apache Ossie YAML，无需另加中间格式或重复维护语义定义，也可以用上游参考校验器检查模型。一份定义可编译为 16 种 SQL 方言，Agent 可以通过 MCP 或 HTTP 访问。最新清单见[支持的数据源](https://dosi.datus.ai/connectors/)。

- **用更少的定义表达更丰富的指标。** 嵌套指标、派生指标和参数化指标，结合跨期比较、滚动窗口和累计窗口，让少量稳定的定义即可覆盖核心业务问题。详细级别（LOD）控制允许指标独立于查询的分组条件，固定、扩展或调整计算粒度。例如，先按客户计算首单收入，再按地区汇总。指标名称对应明确的计算约定，维度筛选条件提供参数。

- **汇总结果与明细共用语义。** `query` 返回聚合结果，`select` 沿用相同的筛选条件和关联路径获取明细行。团队可以直接下钻核查，避免另写一份 SQL 时遗漏部分指标逻辑。

- **内置指标归因。** 对于支持的指标类型，一次调用就能按相应方法拆解变化。可加指标逐项分解，比率指标分析构成变化，乘积指标使用 Shapley 归因。对于支持归因的指标，各项贡献之和与总变化量一致，团队可以核对解释。具体方法和限制见[指标归因](https://dosi.datus.ai/attribution/)。

- **建立在指标之上的业务本体。** [Apache Ossie 本体](https://dosi.datus.ai/lineage/)为语义模型补充明确的业务概念、规则和关系，DOSI 将这些定义编译为 SQL。Agent 在辅助决策时，可以依据企业定义和标准操作流程推理，并把业务上下文关联到支撑决策的计算上。

## 在 Datus Studio 或本地开始使用

选择适合团队的方式。Datus Studio 将共享业务上下文和 DOSI 的语义执行能力放在同一个工作空间里。

[试用 Datus Studio](https://studio.datus.ai/)

如果你是开发者，想搭建自己的工作流，可以在本地运行 DOSI，接入自己的 Agent 或应用。

[快速上手 DOSI](https://dosi.datus.ai/)

先选一个业务领域，审阅其中的定义，让团队信得过的一项计算真正用起来。

## 实用资源

- [DOSI 快速入门](https://dosi.datus.ai/tutorials/first-metric-query/)——运行第一次指标查询。

- [支持的数据源](https://dosi.datus.ai/connectors/)——了解连接配置和查询执行支持情况。

- [Agent 集成指南](https://dosi.datus.ai/agents/)——接入 Claude Code、Codex 或 OpenCode。

- [指标血缘](https://dosi.datus.ai/lineage/)——追溯指标来源。

- [了解 Apache Ossie](https://dosi.datus.ai/concepts/what-is-osi/)——认识 DOSI 背后的语义规范。

## 常见问题

### Datus Agent 和 DOSI 有什么区别？

Datus Agent 帮助团队收集业务上下文，利用已有知识建立语义模型。定义由人审阅和批准。DOSI 校验兼容的 Apache Ossie 模型，将指标请求转换为所选数据源的原生 SQL。两者把建模和后续可核查的计算衔接起来。

### Datus 能根据已有文档和 SQL 建立语义模型吗？

可以。Datus Agent 能从业务文档、数仓表结构、ETL 脚本和已有 SQL 中提取候选定义。可以从一个业务领域开始，审阅模型草稿，再与团队已经信任的查询比对结果。业务术语和指标的具体含义仍由团队决定。

### 团队如何核查 Datus 和 DOSI 给出的答案？

团队可以检查结果背后已获批准的指标定义、生成的 SQL 和数据血缘，再与可信查询比对。遇到关系歧义，或模型无法保证计算安全时，DOSI 会报告问题。审阅者仍需验证定义和源数据。

### 不用 Datus Studio 也能使用 DOSI 吗？

可以。DOSI 能作为独立的开发工具在本地运行。Datus Studio 提供共享工作空间，开发者也可以通过 CLI、REST/Arrow、MCP 或 Python 使用 DOSI。可以先读 [DOSI 快速入门](https://dosi.datus.ai/tutorials/first-metric-query/)，再连接合适的数据源。

### DOSI 和 Apache Ossie 有什么关系？

Apache Ossie 是开放的语义建模规范。DOSI 读取兼容的 Ossie 模型，把支持的定义编译为所选数据源的 SQL。不同工具和转换器支持的功能决定了互操作的范围，团队需要校验模型，并与可信查询比对结果。

## 延伸阅读

- [认识 DOSI，原生支持 OSI 的指标语义层](/blog/introducing-dosi/)——了解引擎及其技术接口。

- [Agent 分析循环中的语义层](/blog/semantic-layer-in-the-agent-loop/)——为什么 Agent 在分析过程中需要受治理的计算。

- [面向 AI Agent 的本体](/blog/ontology-for-ai-agents-five-approaches/)——为 Agent 建立业务上下文的不同方法。

Apache Ossie（孵化中）是 Apache 孵化器中的项目。Apache 和 Apache Ossie 是 Apache 软件基金会（ASF）的商标。Datus 和 DOSI 是独立产品，未获 ASF 背书。
