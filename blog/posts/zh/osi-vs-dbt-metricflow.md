---
title: "Apache Ossie（OSI）与 dbt MetricFlow 有何区别？这对 AI Agent 意味着什么？"
description: "比较 Apache Ossie（原 Open Semantic Interchange，简称 OSI）与 dbt MetricFlow，了解谁负责定义指标、谁负责执行查询，以及 AI Agent 如何跨工具复用指标口径。"
lastmod: 2026-12-18
heroImageAlt: "对比 Apache Ossie（OSI）与 dbt MetricFlow 在语义层中分工的文章封面"
---

# Apache Ossie（OSI）与 dbt MetricFlow 有何区别？这对 AI Agent 意味着什么？

刚接触这项标准？[Apache Ossie 指南](/apache-ossie/)介绍了模型的结构、规范与执行引擎的分工，以及在现有项目中采用它的几种方式。

> **OSI 现已更名为 Apache Ossie。** 2026 年 7 月，**Open Semantic Interchange（OSI）** 更名为 **Apache Ossie**，进入 [Apache 孵化器](https://incubator.apache.org/clutch/ossie.html)。规范、社区和项目目标均未改变。更名和治理机制调整的经过见 [OSI 项目沿革](/blog/open-semantic-interchange-osi/)。本文中的 **Apache Ossie 和 OSI** 指同一标准。

**Apache Ossie**（原 **Open Semantic Interchange**，简称 OSI）和 dbt MetricFlow 解决的问题不同，却经常被混为一谈。下面先分别给出定义，再从六个维度比较两者，走一遍从 dbt（MetricFlow）转换到 OSI 的流程，最后解释这一区别为何关系到 AI Agent 的准确性。

## 要点速览

- **OSI（Apache Ossie）提供厂商中立的语义定义交换格式；dbt MetricFlow 是 dbt 语义层背后的开源执行引擎。** 两者各司其职，可以在 MetricFlow 中编写定义，通过 OSI 交换，再交给不同工具使用。
- OSI 是一套规范。它用 YAML 或 JSON 统一描述指标、维度、数据集和关系，不规划表连接，也不生成 SQL。2026 年 7 月，项目以 Apache Ossie 的名字进入 Apache 孵化器。规范（v0.1.1 / 0.2.0-dev）仍在演进，后续版本可能不兼容。
- MetricFlow 负责运行查询。它读取语义定义，构建语义图，生成适配目标数仓的 SQL。团队在 Git 中管理 YAML 定义，通过拉取请求审核修改，再通过 dbt Cloud Semantic Layer API 对外提供规模化查询服务。
- 参考转换器把两者连了起来。Apache Ossie 仓库已合入四个转换器，分别对应 dbt（MetricFlow）、GoodData、Salesforce 和 Apache Polaris；Spark 转换器仍在审核中。
- 对 AI Agent 来说，这种分工直接关系到答案是否准确。OSI 让不同工具都能读取受治理的定义，MetricFlow 让定义可执行。两者配合，Agent 就有上下文可查，无须猜测指标含义。

## 1. OSI 和 dbt MetricFlow 分别是什么？

这两个名字容易混淆是有原因的。两个项目都在 2025 年对外公布，前后只差几个月，都采用 Apache 2.0 许可证，也都属于语义层领域。dbt Labs 参与发起了 OSI 工作组，MetricFlow 几乎同时开源，很容易让人以为这是同一个项目。实际上，两者处在同一架构的不同层次。

实际使用时，可以这样理解：

> OSI（Open Semantic Interchange，现名 Apache Ossie）和 dbt MetricFlow 分别负责语义架构中的不同环节。OSI 是厂商中立的交换规范，规定了一种采用 Apache 2.0 许可证的文档格式，用 YAML 或 JSON 描述指标、维度、数据集和关系，供不同工具读取。它不执行查询、不规划连接，也不生成 SQL。MetricFlow 则是执行引擎。这个开源指标层读取语义定义，构建语义图，通过数据流规划查询，并为 Snowflake、BigQuery、Databricks、Postgres 和 DuckDB 生成相应的 SQL。在 dbt 产品中，MetricFlow 为 dbt 语义层提供运行时；团队用 YAML 编写定义，在 Git 中管理版本，通过拉取请求审核修改。OSI 本身不是指标层产品，MetricFlow 也不是交换格式。Apache Ossie 仓库已合入四个参考转换器，其中的 dbt（MetricFlow）到 OSI 转换器可以把 MetricFlow 的 YAML 定义导出为 OSI 文档。这样，在 dbt 治理流程中编写一次指标，任何兼容 OSI 的工具都可以复用：在 MetricFlow 中编写，经 OSI 交换，在需要的地方使用。

这就是本文讨论的分工。OSI 提供可移植的契约，用各类工具都能解析的格式说明指标是什么、与其他实体有什么关系。MetricFlow 提供运行时，把定义转成适用于指定引擎的正确 SQL。两者互有分工，谁也无法取代谁。单独看，两者都不能涵盖整个[语义层](/blog/what-is-semantic-layer/)；合起来看，一个提供格式，一个负责运行。

这里有两条边界。OSI 不是语义层产品，不能直接接受查询，不存储数据，也没有用户界面。MetricFlow 不是交换格式，只有 MetricFlow 及 dbt 生态内的工具能够直接使用它的 YAML 文件。OSI 正是为弥补这个缺口而设计的。分清这两点，多数疑问就有了答案。

如果只想了解标准与引擎的区别，可以先读 [Apache Ossie / OSI 与 MetricFlow 对比](/blog/osi-vs-metricflow/)。本文会进一步比较六个维度，并详解转换流程及其对 AI Agent 的影响。

下文先回顾两层各自的职责，再通过表格比较差异，接着介绍如何通过转换器衔接两者、如何选型，以及这种分工对 AI Agent 意味着什么，最后澄清几个常见误解。

## 2. OSI 提供语义定义的交换规范

[Apache Ossie 指南](/apache-ossie/)详细介绍了 OSI。简单来说，OSI 是采用 Apache 2.0 许可证的规范，用 YAML 或 JSON 统一描述各类分析系统都会定义的语义对象，包括指标、维度、数据集、关系，以及解释它们的业务上下文。规范有意将执行留给实现方，不指定查询计划、SQL 方言或运行时。

比较两者时，需要了解规范的发展阶段和方向。OSI 于 2025 年 9 月由 17 家机构共同发起，现有超过 50 家机构参与，分属五个工作组。Snowflake 牵头，签署方包括 dbt Labs、Databricks、Salesforce、Oracle、Mistral AI 和 BlackRock。2026 年 7 月，项目进入 Apache 孵化器，更名为 Apache Ossie。目前规范版本为 v0.1.1，另有 0.2.0-dev 开发分支，这意味着格式仍可能出现不向后兼容的变化。项目官网为 [ossie.apache.org](https://ossie.apache.org/)。

OSI 本身不能执行查询，这是有意为之。规范把定义与实现分开，让不同引擎都能依据同一份 OSI 文档执行查询。正是这种分工让格式可以移植，也意味着仅有 OSI 还查不出结果。能移植却不能执行，得到的只是一份契约；能执行却不能移植，定义就被锁在一套系统里。OSI 和 MetricFlow 各解决一半问题。

## 3. dbt MetricFlow 提供指标运行时

[dbt 语义层与 MetricFlow 指南](/blog/dbt-semantic-layer-metricflow/)详细介绍了 MetricFlow 的架构。简而言之，MetricFlow 是 dbt 语义层背后的引擎，于 2025 年底以 Apache 2.0 许可证开源。团队在 dbt 项目中用 YAML 编写语义模型和指标，通过拉取请求和持续集成（CI）加以治理，之后即可发起查询。MetricFlow 根据请求构建语义图，校验粒度，规划表连接，再生成目标引擎的 SQL。权威说明见 <a href="https://docs.getdbt.com/docs/build/about-metricflow" rel="nofollow noopener">dbt MetricFlow 官方文档</a>。

比较时有两点尤其重要。其一，MetricFlow 是严格意义上的[指标层](/blog/what-is-metric-layer/)，负责定义和计算指标，并不提供可移植的交换格式。其二，虽然引擎已经开源，也能独立运行，但生产环境中对外提供指标的 dbt Cloud Semantic Layer API 仍需要 dbt Cloud。这套 API 支持 JDBC、GraphQL，还为 AI Agent 提供 MCP 服务器。引擎开源、API 托管，决定了团队在实践中如何使用 MetricFlow。OSI 转换器正是为了减轻这条边界带来的限制。

## 4. 六个维度看两者的区别

两者处在不同层次，脱离具体任务，很难说哪一个“更好”。架构选型时更值得问的是，各自能承担哪项工作？

| 比较维度 | dbt MetricFlow | OSI / Apache Ossie |
| --- | --- | --- |
| **主要职责** | 定义和计算受治理的指标 | 为语义定义提供可移植的格式 |
| **治理模式** | 用 Git 管理 YAML，通过拉取请求审核、CI 校验 | 治理规范本身；业务定义由编写它的工具治理 |
| **可移植性** | 查询引擎适配不同 SQL 方言 | 定义可跨工具、平台和厂商交换 |
| **执行与定义** | 负责执行：构建语义图、规划连接、生成 SQL | 负责定义：记录语义，不执行查询 |
| **AI Agent 接入方式** | dbt Cloud API 提供 JDBC、GraphQL 和 MCP 服务器 | 任何工具或 Agent 都可以解析机器可读的 YAML/JSON |
| **成熟度** | 使用最广泛的开源指标层；语义层 API 仍需要 dbt Cloud | Apache 孵化项目；当前核心草案为 0.2.0.dev0，各实现的覆盖范围不同 |

两者的优势恰好互补。MetricFlow 较成熟，支持执行和治理，但只有能读懂 dbt 定义的工具才能复用这些定义。OSI 较新，本身不执行查询，也不介入组织内部的模型审核流程，但任何符合规范的工具都能接收其定义。最容易忽略的是治理的区别：MetricFlow 的治理依托 Git；Ossie 有意把业务定义的治理交给编写定义的工具。这由规范的职责范围决定。因此，说“OSI 能给你提供治理”颠倒了关系。OSI 让你可以移植定义，治理仍由团队自己负责。

## 5. 两者如何配合：从 dbt（MetricFlow）转换到 OSI

沿着一项指标看过去，整个流程分为编写、转换、交换和使用四步。

编写仍在 MetricFlow 中完成。假设团队在 dbt 项目中用 YAML 定义指标 `net_revenue`：语义模型指向 `fact_orders`，度量按 `revenue_usd - refund_usd` 计算，只纳入已完成的订单，粒度为天。这份定义经过拉取请求审核和 CI 校验后，MetricFlow 就能在查询时为目标数仓生成正确的 SQL。到这里，所有工作都在 dbt 内完成。

转换时，[官方 dbt 转换器](https://github.com/apache/ossie-converters/tree/main/dbt)读取编译生成的 `semantic_manifest.json`，输出 Ossie YAML。反向转换则会生成语义清单。导入器不直接读取 dbt 项目的 YAML 源文件。要检查转换报告中的问题，不能假定所有指标类型和语义都能原样保留。

要在自己的项目里试一遍，可以参考 [dbt 语义清单转换教程](/blog/convert-semantic-models-to-ossie/#4.-use-the-compiled-semantic-artifact-for-dbt)。挑一天有退款、一天没退款，用相同的日期范围和分组条件分别查询两个系统，逐日核对 `net_revenue`。即便月度总额一致，退款也可能被算到了错误的日期。

下游工具还得能正确解释导出的定义。在把指标交给仪表盘或 Agent 前，先看它如何处理订单筛选条件、退款计算表达式和按天汇总的粒度。

转换器、产品界面中的导出操作和运行时是三回事。官方生态文档已经列出了具体的产品集成，笼统地说“没有原生导入或导出”已经过时。应逐一核实要使用的产品、转换的文件、转换方向及版本，参见[语义层工具清单](/blog/semantic-layer-tools-list-osi/)。

这样看来，MetricFlow 和 OSI 没有竞争关系。转换器将两者连接起来，这也是社区把它们视为同一套架构的原因。其他建模工具的对应比较见 [Apache Ossie / OSI 与 Cube](/blog/osi-vs-cube/) 和 [Apache Ossie / OSI 与 LookML](/blog/osi-vs-lookml/)。

## 6. 什么时候选 MetricFlow，什么时候选 OSI，什么时候两者都用？

选型比术语简单。先问一个问题：语义定义需要送到哪里？答案决定你需要哪一层。

如果定义只在 dbt 内流转，就优先选 MetricFlow。例如，团队本来就在用 dbt，要管理的是经过认证的关键绩效指标（KPI），使用方是能调用语义层 API 的 BI 工具和 Agent。MetricFlow 是使用最广泛的开源指标层，而基于 Git 的治理是业界管理指标最有力的手段。如果没有跨工具移植的需求，这是默认选择。

如果可移植性是硬性要求，就选 OSI。例如，在一种工具中编写的定义要交给另一种工具、在团队技术栈之外运行的 Agent，或者使用不同平台的合作方。如今 OSI 已经可以借助转换器完成交接，随着更多产品提供原生支持，成本还会下降。

如果既要执行，也要移植，就两者都用。这也是标准本身的设计方向：在 MetricFlow 中编写和治理定义，为需要可移植副本的使用方通过转换器导出，再由各方使用自己的引擎执行。整个工作组都在推动这种做法，因为厂商中立的标准从来都不是靠替换现成好用的工具取得成功的。

常见的错误是把选型当成二选一。两层本可以组合使用；舍弃其中一层的团队，往往半年后才意识到少了什么：要么定义需要移交却导不出去，要么拿到了可移植的定义，却没有引擎能执行。

## 7. 为什么 AI Agent 需要分清这两层？

AI Agent 让这场讨论有了现实意义。自然语言转 SQL 系统、对话式 BI 界面和数据助手正在接入生产数仓。基准测试表明，难点在于弄清 SQL 应该表达什么，而不仅是生成 SQL。在基于 BigQuery 和 Snowflake 真实企业工作流构建的 <a href="https://spider2-sql.github.io/" rel="nofollow noopener">Spider 2.0 基准测试</a>中，GPT-4o 完成了 10.1% 的任务，o1-preview 完成了 17.1%，而学术数据集 Spider 1.0 上的成绩为 86.6%。这种落差反映的是实际表结构中的歧义，而非模型本身的质量。

MetricFlow 和 OSI 分别从两个方向减少歧义，实际调用时尤其容易看出差别。MetricFlow 为 Agent 提供执行接口：调用语义层 API 请求 `net_revenue by region`，即可得到按受治理口径计算的分地区净收入。OSI 则让 Agent 读取定义：一份机器可读的文档说明 `net_revenue` 是什么、来自哪些数据集、应结合什么上下文理解。任何环境中的 Agent 都能解析，不必事先接入 dbt。

两者分别应对自然语言转 SQL 中最主要的两类错误。MetricFlow 防止算错：连接或粒度有误，在规划查询时就能发现。OSI 防止认错指标：只要定义可移植，Agent 就能直接加载，无须从列名猜测含义。两种情况下，准确性的提升都来自模型周围的结构化信息。这也是[数据工程 Agent](/blog/what-is-data-engineering-agent/) 把语义上下文作为主要输入的原因。

不过，任何一层单独使用，都不能保证语义定义始终跟得上业务变化。这正是数据工程 Agent 可以补足的环节。以 Datus 为例，它能根据当前表结构和已验证的查询历史，生成兼容 MetricFlow 的语义模型和候选指标（`/gen_semantic_model`、`/gen_metrics`），并维护尚未纳入正式定义的上下文，例如弃用说明、针对特殊情况的筛选条件和已验证的临时 SQL。候选指标经过充分验证后，可以升级为受治理的 MetricFlow 定义，再通过转换器导出到 OSI 生态中。这就是把审核流程中常见的“提出、验证、转正”用到了语义管理上。

因此，分清这两个概念，关系到应该在哪个环节保障准确性。OSI 决定定义能否送达 Agent；MetricFlow 决定定义送达后能否得到正确执行。团队明确各层的职责，才能让 Agent 跨工具复用指标，同时算出正确结果。

## 8. 常见误解

以下五种说法经常出现。它们都把其中一层误当成了整套架构。

- **“OSI 是一款语义层产品。”** OSI 是格式，不能直接查询，也不执行查询。编写定义、对外提供指标服务，仍需要 MetricFlow 等语义层工具。
- **“MetricFlow 和 OSI 是竞争对手。”** 它们处于同一技术栈的不同层，已经通过合入仓库的转换器连通。dbt Labs 参与 OSI 工作组，正是因为互操作性有助于扩大 MetricFlow 的应用范围。
- **“MetricFlow 开源，说明 dbt 拥有 OSI。”** OSI 保持厂商中立，由 Snowflake 牵头，有超过 50 家机构参与。dbt Labs 是有影响力的参与方，并不拥有该标准。
- **“转换器已合入，就代表产品原生支持。”** 参考转换器用命令行工具验证格式之间的映射。具体产品能否原生导入或导出，需要单独核对当前文档。
- **“有了 OSI，建模语言就要淘汰了。”** 规范定义的是交换格式。编写语义定义时，人们仍然使用 MetricFlow YAML 和其他语义模型格式。

这五种误解都来自把两层混成一层。OSI 和 MetricFlow 的设计本来就支持配合使用，容易造成误判的是术语本身。理解各层的职责，架构选型就更有依据。

## 结语

2025 年，语义层行业证明了指标也是基础设施。到了 2026 年，行业正在证明这类基础设施应该可以移植。dbt MetricFlow 和 OSI（Apache Ossie）分别支撑这一主张的两个方面：一个是使用最广泛、可定义和计算指标的开源引擎，一个是让定义跨平台流转的厂商中立格式。两者并不竞争。连接两者的转换器已经合入：在 MetricFlow 中编写，经 OSI 交换，交给所需的工具使用；各工作组签署方也都在朝原生支持迈进。对 AI Agent 来说，定义可移植决定了它能不能看到指标，受治理的执行过程决定了它能不能算对。采用这套双层架构，押注的是把定义作为基础设施，而非某一家厂商，在整个技术栈中，这是最稳妥的选择。不妨先盘点现有指标：哪些已纳入治理，哪些可以移植，哪些两者都做不到？缺口自然就会显现。

## 常见问题

### 本文讨论的是 OSI 还是 Apache Ossie？

两者指同一项标准。2026 年 7 月，**Open Semantic Interchange（OSI）** 进入 Apache 孵化器并更名为 **Apache Ossie**，规范、社区和项目目标均未改变。无论你熟悉的是哪个名字，本文的比较都适用。参见 [Open Semantic Interchange 更名为 Apache Ossie 的经过](/blog/open-semantic-interchange-osi/)。

### OSI 与 dbt MetricFlow 有什么区别？

OSI（Apache Ossie）是厂商中立的语义定义交换格式，用 YAML/JSON 表示指标、维度、数据集和关系。dbt MetricFlow 是执行这些定义的开源指标层，能读取语义模型、构建语义图，并为目标数仓生成 SQL。简而言之，OSI 说明指标的含义，供不同工具读取；MetricFlow 计算指标，让使用方得到正确的数字。逐项比较见第 4 节。

### OSI 会取代 dbt MetricFlow 或 dbt 语义层吗？

不会。OSI 是交换格式，不能代替编写或执行定义的工具。团队仍需要 MetricFlow、Cube 或 LookML 等语义层工具来编写、治理和提供指标。OSI 让这些工具的输出可以移植，因此无法读取 MetricFlow YAML 的工具也能使用其中的定义。Apache Ossie 仓库中的 dbt（MetricFlow）到 OSI 转换器正是为此而设计的。

### dbt MetricFlow 到 OSI 的转换器可以用于生产环境吗？

[官方 dbt 转换器](https://github.com/apache/ossie-converters/tree/main/dbt)的文档说明了如何在编译生成的语义清单与 Ossie YAML 之间转换。这项能力与 dbt Cloud 界面中的功能是两回事。在声称产品提供原生按钮或服务集成前，应核对当前产品文档；评估自己的模型能否转换时，应查看转换器的诊断信息，确认是否使用了尚不支持的结构。

### 不用 dbt 也能使用 OSI 吗？

可以。OSI 保持厂商中立，技术栈中无须有 dbt。规范在 Apache 孵化器中公开开发。除了 dbt，还有针对 GoodData、Salesforce 和 Apache Polaris 的参考转换器。OSI 本身不能执行查询，可以搭配你已经在用的语义层或引擎。

### 为什么 OSI 和 MetricFlow 的区别对 AI Agent 很重要？

两层分别防止不同的错误。MetricFlow 在规划时校验连接和粒度，避免指标算错。OSI 通过可移植、机器可读的定义，让 Agent 能够理解从未见过的指标，避免从列名猜错含义。在 Spider 2.0 的真实企业 SQL 工作流中，前沿模型的准确率降至约 10%～17%。让 Agent 依据受治理的语义上下文工作，是目前已知缩小这一差距的主要手段。
