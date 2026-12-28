---
title: "Apache Ossie（OSI）与 Cube：开放标准如何与无头语义层配合"
description: "从模型格式、查询执行、治理和 AI Agent 接入四个角度，对比开放交换标准 Apache Ossie（原 OSI）与无头语义层 Cube。"
lastmod: 2026-10-30
heroImageAlt: "Apache Ossie 与 Cube 的分工：前者让指标定义跨工具流通，后者负责建模和查询。"
---

# Apache Ossie（OSI）与 Cube：开放标准如何与无头语义层配合

想了解规范本身，以及不同工具如何使用它，可以先读 [Apache Ossie 指南](/apache-ossie/)。本文重点讨论它与 Cube 的关系。

> **OSI 现已更名为 Apache Ossie。** 2026 年 7 月，**Open Semantic Interchange（OSI）** 更名为 **Apache Ossie**，并进入 [Apache 孵化器](https://incubator.apache.org/clutch/ossie.html)。规范、社区和项目目标都保持不变。更名和治理机制的演变详见 [OSI 项目沿革](/blog/open-semantic-interchange-osi/)。本文中的 **Apache Ossie 和 OSI** 指同一标准。

**Apache Ossie**（原 **Open Semantic Interchange**，简称 OSI）和 **Cube** 经常被放在一起讨论，但两者在语义层技术栈中各有分工。OSI 是开放的交换标准，让指标定义可以移植；Cube 是无头语义层产品，供团队编写定义、执行查询并对外提供服务。下文先介绍两者，再比较格式、执行、治理和 AI Agent 接入方式，说明在实际选型中为什么要分清产品和标准。

## 内容摘要

- **比较 OSI 和 Cube**，要先分清开放标准和语义层产品。OSI（现名 Apache Ossie）规定了语义元数据的可移植 YAML/JSON 格式。Cube 是以 API 为核心的无头语义层，负责编写、执行并提供语义服务。前者让定义能在工具间传递，后者让定义跑起来。
- Apache Ossie 规范采用 Apache-2.0 许可证，各实现和转换器的支持范围有所不同。
- Cube 的核心开源，支持用 YAML 或 JavaScript 编写 Cube 数据模型，使用 CubeStore 缓存预聚合结果，并提供 SQL、REST、GraphQL、MCP 和 AI API。
- 官方转换器仓库已支持 Cube YAML 与 Ossie 之间的离线双向转换。这与产品内置的导入、导出功能是两回事。
- 两者可以配合使用：在 Cube 中建模，通过 OSI 交换定义，再由支持相应定义的工具使用。对 AI Agent 来说，这种分工尤其重要。

## 1. 如何理解 OSI 和 Cube

很多困惑都源于把规范当成产品。比较功能之前，先明确各自的职责：

> **Apache Ossie 和 Cube 处在不同层次。** Ossie 规定通用的语义模型格式，Cube 提供建模和查询服务。官方转换器仓库支持离线导入和导出 Cube YAML。即使文件转换成功，也要检查表达式、转换诊断信息，以及模型在目标系统中的实际行为。

OSI 约定如何表示定义，Cube 则是运行时，使用 YAML 和 JavaScript 文件编写数据模型。两者无法互相替代：OSI 文档中的定义需要运行时才能执行，而 Cube 和其他建模工具一样，要让外部系统在其 API 之外使用定义，就需要交换途径。下面先分别介绍，再逐项比较。

## 2. OSI 是什么：语义元数据的开放交换标准

Apache Ossie 原名 Open Semantic Interchange（OSI），是一种厂商中立的语义元数据格式。[Apache Ossie 指南](/apache-ossie/) 介绍了现行标准并给出示例。[项目仓库中的规范](https://github.com/apache/ossie) 规定如何用 YAML 或 JSON 表示指标、维度、数据集、关系和业务上下文，并将定义和实现分开。OSI 指标说明指标的含义，以及它与其他实体的关系。查询在哪里运行、使用哪种 SQL 方言，则由执行端决定。

能否移植，取决于接收端支持什么，以及模型使用了哪些定义。当前核心规范是 0.2.0.dev0 开发草案。对于 Cube 模型，[上游转换器](https://github.com/apache/ossie-converters/tree/main/cube) 支持离线导入和导出 YAML，但不能由此推断所有 Cube 部署都内置了同样的功能。

## 3. Cube 是什么：提供无头语义层的产品

Cube 是可以安装、配置并直接查询的产品。我们在 [Cube.dev 的 Agent 分析能力详解](/blog/cube-agentic-analytics/) 中介绍过它如何从开源仪表板框架发展为以 API 为核心的无头语义层。团队用 YAML 或 JavaScript 在 Cube 数据模型中定义度量、维度、表关联、数据分段和预聚合。这样，下游使用方接触到的是经过治理的业务对象，无须直接操作原始表。

Cube 的特点在于执行能力。它根据数据模型生成优化后的 SQL，通过 25 多种连接器之一执行查询，并在 CubeStore 中用预聚合缓存高频查询，使响应时间可低于 50 毫秒。结果可通过兼容 Postgres 的 CubeSQL、REST、GraphQL、MCP 和专用 AI API 获取。其开源核心采用 Apache-2.0 许可证，在 GitHub 上约有 2 万颗星。2025 年 6 月推出的 D3 平台还加入了在语义层之上工作的 AI Data Analyst 和 AI Data Engineer 两个 Agent，详见 <a href="https://cube.dev/docs" rel="nofollow noopener">Cube 文档</a>。OSI 统一定义的写法，Cube 统一从定义得到答案的过程。

## 4. 主要区别：产品与标准

两者各自交付什么，在一次查询中又负责哪一步？下表比较了类型、主要用途、格式、执行、治理和 AI Agent 接入能力。比较以 2026 年 8 月为基准，Ossie 支持情况另列核查日期。

| 比较项 | OSI（Apache Ossie） | Cube |
|---|---|---|
| **类型** | 开放交换标准（Apache 2.0 规范） | 产品，含开源核心和商业云服务 |
| **主要用途** | 规定可移植的语义元数据格式 | 编写语义定义、执行查询并提供服务 |
| **格式** | OSI YAML/JSON（规范版本 v0.1.1 / 0.2.0-dev） | Cube 数据模型（YAML 或 JavaScript） |
| **执行** | 规范本身不执行查询 | 将支持的模型解析为 SQL，缓存和预聚合取决于配置 |
| **治理** | 标准组织和有 50 多家机构参与的工作组 | 厂商治理，在查询时实施访问控制 |
| **AI Agent 接入** | 提供机器可读的定义，作为 Agent 的上下文 | 提供 SQL、REST、GraphQL、MCP 和专用 AI API 端点 |
| **Ossie 支持情况（2026 年 10 月 30 日核查）** | 规范开放，各接收端的支持程度不同 | 上游提供离线 Cube YAML 转换器，需验证目标端行为 |

差异最大的是「执行」。OSI 的设计职责止于用标准格式描述语义，因此无法回答查询、应用筛选条件或实施行级安全控制。Cube 能做这些事，前提是它原生理解相关定义。OSI 约定工具间如何交换，Cube 是可以遵循这一约定的工具之一。还要留意「格式」一行：两者恰好都使用 YAML，这一点尤其容易引起误解。

## 5. 两者如何配合：定义、导出、使用

可以把整个过程分成三步。第一步是定义语义：选用 Cube 的团队在 Cube 中完成，因此建模体验很重要。第二步是以 OSI 格式导出定义，让定义可以脱离 Cube 的 API 使用。第三步是由兼容 OSI 的接收端读取同一份定义，并转成自己能执行的形式。接收端可以是 BI 工具、数据目录、AI Agent，也可以是另一个语义层。

例如，团队在 Cube 中维护度量 `net_revenue`，筛选条件为 `order_status = 'completed'`。通过 OSI 导出后，指标公式、粒度和业务上下文一起写入可移植文档，下游工具导入即可，团队无须重写逻辑。这正是[语义层](/blog/what-is-semantic-layer/)领域十年来一直追求的模式：一份经过治理的[语义模型](/blog/what-is-semantic-model/)，供多个入口使用。如今它能落地，是因为生态中已有部分工具可以完成前两步。

## 6. 采用进展：工作组成员身份与转换器合入是两回事

Cube 出现在 Ossie 官方生态名单中。参与项目本身不能证明产品支持某项功能；离线模型转换有独立的依据，见 [Cube 转换器文档](https://github.com/apache/ossie-converters/tree/main/cube)。

Cube 转换器可读取受支持的 YAML 模型文件并生成 Ossie 定义，也可将 Ossie 定义导出为 Cube 模型文件。使用时应检查输入要求和结构化问题报告。完成文件转换不会自动部署模型，也无法验证模型在运行中的 Cube 实例上会返回什么结果。

评估 Cube 时应分开看：丰富的 API、缓存和基于 Agent 的分析是现有优势，OSI 兼容性则体现产品的发展方向。如果选型看重可移植性，应询问具体交付时间。仅仅回答「我们是工作组成员」，只能说明有意参与，不能视为交付承诺。

## 7. 什么时候先用 Cube，什么时候先考虑 OSI

两者并不竞争，强行二选一容易选错问题。先采用哪个，取决于团队眼下遇到的瓶颈。

- 如果现在就要向多个使用方提供经过治理的指标，例如做嵌入式分析、向多种工具分发指标、配置缓存和预聚合，或让 AI Agent 直接通过 API 查询，可以选 **Cube**。「已有定义，却没法提供查询服务」，就是 Cube 适合解决的问题。
- 如果定义必须跨数仓、跨 BI 工具使用，下个季度还要接入新的 AI 技术栈，或者团队想摆脱在五个地方重复定义同一指标的工作，就应采用 **OSI 的思路**。「每换一个工具就得重写 `net_revenue`」，就是 OSI 适合解决的问题。
- **不要**等标准成熟才开始治理指标。一味「等 OSI」，到头来可能连可供标准化的定义都没有。现在就用 Cube、MetricFlow 或其他合适的建模工具定义最重要的 20 个 KPI，才能拿真实定义检验已有导出路径是否可用。

这种区分也适用于 OSI 系列的其他比较。[dbt MetricFlow 对比](/blog/osi-vs-dbt-metricflow/) 展示了以代码为核心的主流指标层与 Cube 以 API 为核心的路线有何不同，[LookML 对比](/blog/osi-vs-lookml/) 则讨论了平台原生方案。每种情况下，都要区分编写定义的工具和交换定义的标准。

## 8. 为什么 AI Agent 尤其需要区分两者

对 AI Agent 而言，这一区别直接关系到它拿到的是上下文，还是可以执行查询的接口。Spider 2.0 用真实企业工作流评测 SQL Agent。据 <a href="https://spider2-sql.github.io" rel="nofollow noopener">Spider 2.0 排行榜</a>，在生产场景中，GPT-4o 得分约为 10.1%，o1-preview 约为 17.1%，而学术任务上的成绩约为 86%。这里的差距来自上下文：如果没有经过治理的定义来解释列或指标的含义，Agent 只能猜。

OSI 和 Cube 分别解决其中一半问题。OSI 提供可移植、机器可读的业务定义，让 Agent 在编写 SQL 前就知道 `amount_usd` 表示扣除退款后的净收入，而非交易总额。Cube 提供受治理的查询接口：通过语义 API 解析定义、实施访问控制并使用缓存，模型无需接触原始表。实践中两者都需要：Agent 从 OSI 读取定义，再向 Cube 发送查询。越来越多的工具支持 MCP，已经体现出这种配合：MCP 统一 Agent 的接入方式，OSI 统一 Agent 读取的内容格式。

另一个问题是由谁持续维护定义。标准规定格式，却没有规定维护周期。能生成、验证和改进语义定义的[数据工程 Agent](/blog/what-is-data-engineering-agent/) 自然适合承担编写和更新工作。开源的数据工程 Agent Datus 就以此为核心：它根据表结构、指标和经过验证的 SQL 构建可演进的上下文，使通过 OSI 导出的定义能持续更新。要让「定义、导出、使用」这套架构长久运作，还需要 Agent 在两次导出之间维护定义的准确性。

## 9. 常见误解

下面四种说法都混淆了产品和标准的职责。

- **「OSI 是和 Cube 一样的语义层。」** OSI 是规范，不存储数据、不执行查询，也不提供 API。Cube、MetricFlow、LookML 等语义层运行时才承担这些工作。关于它与形式语义标准之间的界限，可参阅 [Apache Ossie / OSI 与 RDF/OWL 对比](/blog/osi-vs-rdf-owl/)。
- **「Cube 加入了工作组，所以它支持 OSI。」** 成员身份说明参与意愿。官方离线 Cube 转换器确实提供了转换路径，但不能保证所有 Cube 功能都能映射，或在其他系统中得到完全相同的执行结果。
- **「Cube 数据模型 YAML 和 OSI YAML 是同一种东西。」** 两者共享语法，但约定不同。Cube 数据模型 YAML 是由 Cube 执行的工具配置；OSI YAML 是任何符合规范的工具都能读取的交换文档。文件扩展名相同，并不代表用途相同。
- **「采用 OSI 就要替换 Cube。」** 恰恰相反，OSI 需要运行时，Cube 也需要交换途径才能让更多工具使用其定义。标准扩大了 Cube 定义的使用范围。

这四种误解的根源相同。纸面上，产品和标准都能用 YAML 描述指标，看起来很相似。只要问一句「谁负责执行查询？」，区别就清楚了。

## 结论

Ossie 和 Cube 可以各司其职：一个提供共享定义，另一个提供具体的建模和查询系统。用自己的模型评估现有转换器，再到目标系统中验证并测试转换结果。根据所需的执行行为选择运行时，在定义需要跨系统流通时使用开放格式。

更多概念可查阅[数据工程术语表](/glossary/)。

## 常见问题

### 本文讨论的是 OSI 还是 Apache Ossie？

两者是同一标准。**Open Semantic Interchange（OSI）** 于 2026 年 7 月进入 Apache 孵化器时更名为 **Apache Ossie**，规范、社区和目标都没有变化。无论你熟悉哪个名称，本文的比较都适用。详见 [Open Semantic Interchange 更名为 Apache Ossie](/blog/open-semantic-interchange-osi/)。

### OSI 是和 Cube 一样的语义层吗？

不是。OSI（Open Semantic Interchange，现名 Apache Ossie）规定了指标、维度、数据集和关系等语义元数据的可移植 YAML/JSON 格式，本身不存储、执行或提供定义。Cube 是语义层产品：用 Cube 数据模型定义语义，执行和缓存查询，再通过 SQL、REST、GraphQL、MCP 和 AI API 提供服务。OSI 是格式，Cube 是能够使用这种格式的运行时之一。

### Cube 支持 OSI 吗？

截至 2026 年 10 月 30 日，官方转换器仓库中已有 Cube YAML ↔ Ossie 转换器，并提供离线转换文档。评估时，应单独核实 Cube 产品自身的功能、部署要求和运行时支持范围。

### 现在能以 OSI 格式导出 Cube 数据模型吗？

对于受支持的 YAML 模型文件，可以使用[官方离线 Cube 转换器](https://github.com/apache/ossie-converters/tree/main/cube)，也可以在[在线转换工作台](/apache-ossie-converter/)查看 Cube 示例。应检查诊断信息，并在目标系统中验证结果。这并不代表运行中的 Cube 实例内置了导出按钮。

### 应该采用 Cube、OSI，还是两者都用？

可以分步采用两者。眼下需要向多个使用方提供经过治理的语义服务时，可选 Cube 或其他建模工具；在架构上，则以 OSI 所倡导的可移植、工具中立的定义为目标。现在就定义并持续维护 KPI，无须等标准成熟才开始治理。日后需要迁移时，再通过 OSI 交换这些定义。
