---
title: "Datus 十月更新：让语义层读懂业务"
description: "了解 Datus 十月更新中的 LOD 指标、本体映射和派生子类型，看看语义层如何表达更复杂的业务规则。"
lastmod: 2026-12-18
heroImageAlt: "Datus 十月更新：让语义层读懂业务"
---

# Datus 十月更新：让语义层读懂业务

## 内容摘要

- **算对指标只是业务分析的第一步。** 这个月，我们让语义层能够描述指标对应的业务对象，以及这些对象之间的关系。
- **LOD（Level of Detail，详细级别）** 让指标可以按一种粒度计算，再按另一种粒度使用。从 DOSI 0.1.14 起，LOD 也支持跨事实表计算和基于组合指标的计算。
- **本体映射**把本体、语义模型和映射拆分为独立文档。一份本体可以跨越多个语义模型。相关改动 [PR #458](https://github.com/apache/ossie/pull/458) 已合入 Apache Ossie。
- DOSI 0.2.0 引入**派生子类型**，让“优享客户”（Premier Customer）这样的业务规则可以直接执行，也可以纳入版本管理。
- **Datus Agent 0.4.3 和 0.4.4** 增加了内置的 OntologyAnalyst 子代理，改进了血缘和上下文提取。**DOSI 从 0.1.13 升级到 0.2.0**，支持在 Athena、Redshift 和 SAP HANA 上原生执行查询，并改进了 MCP 模型热加载。

![从指标、LOD 到本体和规则，每一步都为上一层补充业务含义。](/images/semantic-layer-lod-ontology/semantic-ladder-metric-lod-ontology-rules.png)

*每上一层，业务含义就多一层。DOSI 将这些定义一起编译为 SQL。*

在[九月更新](/blog/semantic-layer-in-the-agent-loop/)中，我们谈到为什么要把[语义层](/blog/what-is-semantic-layer/)放进 Agent 的工作循环，以及 [DOSI](/blog/introducing-dosi/) 如何通过可执行的指标定义、血缘和归因，让数据 Agent 的计算结果更可控。10 月，我们发布了 Datus Agent 0.4.3 和 0.4.4，DOSI 也从 0.1.13 升级到了 0.2.0。大部分精力都花在了 **LOD 和本体**上。

与客户交流得越多，产品做得越深，我们就越确信，**算对指标只是业务分析的第一步。** 除了指标怎么算，我们还希望语义层能描述这个指标说的是哪个业务对象，以及它跟其他对象有什么关系。

这篇文章先聊 LOD、本体和派生子类型，最后再介绍这个月的其他版本更新。

## 1. LOD 让指标跨粒度复用

传统语义层主要解决[指标](/blog/what-is-metric-layer/)的定义和计算问题。真实的业务问题却常常需要跨越多个粒度。举个常见的例子，先算出每位客户的累计消费金额，按这个金额给客户分群，再比较各群体的订单表现。

用 SQL 写这段逻辑，通常要嵌套多个 CTE、子查询，做几层聚合。传统的指标定义一般只能跟着最终查询中的 `GROUP BY` 做聚合。

DOSI 0.1.13 引入了 [LOD](/blog/dosi-datus-agent-level-of-detail/)。我们借鉴 Tableau 的 LOD 表达式，增加了 `include`、`exclude` 和 `fixed` 三种计算方式，让指标的计算粒度可以独立于结果的展示粒度。

例如，我们可以把累计消费金额和订单数固定在客户粒度，再把它们当作客户属性用于其他指标。这样，分析师就不用预先为每种分析粒度各建一个指标，组合使用也方便得多。

![先把订单明细聚合到客户粒度，再按客户分群，最后统计各群体的订单数。](/images/semantic-layer-lod-ontology/lod-customer-grain-segments.png)

*按一种粒度计算，按另一种粒度使用。分析师不用手写多层 CTE，也不用为每种粒度单设指标。*

到了 0.1.14，我们进一步支持了跨事实表的 LOD，也可以在组合指标上使用 LOD。订单、支付和网站访问可能各自存在不同的事实表中。明确计算粒度和表间关系后，就可以组合这些指标，避免因错误关联而把同一条记录重复计入。

我们看重 LOD 还有一个原因。**指标可以描述业务对象的特征，而这些特征又能成为本体中业务规则的基础。**

## 2. 本体让数据模型对应到业务对象

我们之前介绍过 Apache Ossie 中的[本体](/blog/what-is-ontology/)。它允许团队基于已有的[语义模型](/blog/what-is-semantic-model/)定义实体、属性和关系，让数据具有明确的业务含义。

想象一家公司在做零售。客户、门店、订单和商品都是业务对象，通过“购买”“属于”“售于”等关系连接起来。数据团队可能已经分别为销售、会员和供应链建立了三个语义模型。业务人员提问时，很少会先考虑这些模型的边界。

本体映射正是为此而来。10 月，我们向 Apache Ossie 提交的 [PR #458](https://github.com/apache/ossie/pull/458) 获得合并。本体、语义模型和映射现在可以分别保存在独立文档中。同一个本体可以跨越多个语义模型，同一个语义模型也能供不同的本体复用。

![本体、映射和语义模型分别保存。一份本体可以映射到多个模型，一个模型也能服务于多个本体。](/images/semantic-layer-lod-ontology/ontology-mapping-semantic-models.png)

*上层描述业务概念，下层是数据模型，中间用映射连接，三者各有自己的文件。*

听起来只是规范上的一处改动，我却认为它很重要。数据工程师通常很了解自己负责的业务域，很难同时掌握全公司的模型和业务逻辑。如果用本体把不同语义模型中的概念关联起来，再让 Agent 沿着这些关系探索，我们就**有机会突破个人的知识边界**，逐步发现不同业务域之间不易察觉的联系。

这并不意味着所有跨数据源查询都会自动跑通。它让我们可以用一种开放的方式描述和管理这些关系，无须把全公司的业务模型塞进一个庞大的 YAML 文件。

![Datus Studio 的本体概念视图展示客户、订单、订单行、商品、配送、退货、退款、会员和权益之间的关系。旁边的 Agent 对话记录了经业务方确认的 Premier 资格规则。](/images/semantic-layer-lod-ontology/studio-ontology-concepts-premier-rule.jpg)

*Datus Studio 展示了业务对象及其关系，Agent 正在这套关系上处理 Premier 资格规则。*

## 3. 用派生子类型把业务规则变成可执行的定义

DOSI 0.2.0 还有一个我很感兴趣的功能，叫作**派生子类型**（Derived Subtype）。它让我们可以用一条规则，在已有业务对象的基础上定义一种新类型。

电商和零售团队经常要界定哪些人算优享客户。例如，累计贡献利润至少达到 5,000 美元，并且至少下过 6 笔订单的客户，就属于优享客户。

这里的贡献利润和订单数，正好可以通过 LOD 在客户粒度计算。接下来，本体中的 `derived_by` 规则把 `PremierCustomer` 定义为 Customer 的子类型。

这样一来，Agent 可以查哪些人是优享客户，分析他们的收入贡献和订单表现，也可以把利润门槛从 5,000 美元调到 7,000 美元，看看客户群和整体业绩会怎么变。

DOSI 把指标计算、客户分类和筛选条件一起编译成 SQL。业务规则可以做版本管理、验证和复用。Agent 负责理解问题、调整参数和探索结果。

在我看来，这正是本体在传统指标平台的能力之上多走的一大步。几乎每家公司都有类似的规则，像高风险订单、活跃会员、业绩不达标的门店。它们散落在 SQL、文档和人的经验里。把这些规则明确写下来后，**Agent 才能在一套可信的业务定义上开展复杂分析。**

## 十月版本更新

10 月，Datus Agent 发布了 0.4.3 和 0.4.4，DOSI 从 0.1.13 升级到了 0.2.0。除了前面介绍的 LOD、本体映射和派生子类型，其他更新也在把语义层融入[数据 Agent](/blog/what-is-data-agent/) 的工作中。

### Datus Agent 0.4.3 和 0.4.4

Datus Agent 0.4.4 新增内置的 **OntologyAnalyst 子代理**。它能利用本体里的概念、关系和映射查询指标，进一步探索明细数据。

0.4.3 则增强了从历史 SQL、项目代码和元数据中自动提取血缘与业务上下文的能力，并加深了与 DOSI 的集成。我们希望团队能从已有的数据系统和业务逻辑出发，一步步建起语义模型和本体，减少启动大型数据治理项目的负担。

### DOSI 0.2.0 与 Datus Studio

DOSI 0.2.0 支持在 **Athena、Redshift 和 SAP HANA** 上原生执行查询，并改进了通过 MCP 热加载模型的能力，方便团队把语义层接到 Claude Code、Codex 和其他 Agent。

产品方面，我们继续完善 Datus Studio，把指标建模、血缘、本体和 Agent 驱动的数据探索放在一起。我们希望数据团队能在同一个工作区管理和使用业务定义。

![Datus Agent、Claude Code、Codex 和 Datus Studio 通过 DOSI 0.2.0，把 LOD、本体和派生子类型编译为可在 Athena、Redshift 和 SAP HANA 上执行的 SQL。](/images/semantic-layer-lod-ontology/dosi-0-2-0-agent-stack.png)

*上层是各类 Agent 和 Studio，中间是 DOSI，底层是原生查询引擎。*

## 写在最后

回头看，LOD 和本体都扩展了已有的指标体系。LOD 让指标能跨粒度组合。本体则进一步定义了业务对象、对象之间的关系，以及与它们有关的规则。

**语义层的价值可以从提供准确的指标，延伸到帮助 Agent 理解业务。**

在真实企业里，人们想知道的很少只是某个指标的数值。门店销售额下滑，问题出在客流、转化、供应链，还是门店运营？业务上怎么界定“异常”？应该调整哪些规则？接下来要做什么？

回答这些问题，需要跨指标、跨业务域探索，也需要大量业务知识。借助 Apache Ossie 开放标准和 DOSI 的确定性计算，我们希望为 Agent 的推理提供更可控、更可信的基础，让它逐步从回答数据问题，走向发现问题、探索规则、改进工作流程，最终帮业务团队取得实际成效。

这大致就是我们持续投入语义层和本体的原因。

[Datus Agent](https://github.com/Datus-ai/Datus-agent) 0.4.4 和 <a href="https://dosi.datus.ai/" rel="nofollow noopener">DOSI</a> 0.2.0 已经发布，欢迎试用 [Datus Studio](https://studio.datus.ai/)，也欢迎了解我们在 [Apache Ossie](https://github.com/apache/ossie) 中推进的本体工作。

## 延伸阅读

- [Datus 九月更新：让语义层进入 Agent 的工作循环](/blog/semantic-layer-in-the-agent-loop/)——上个月的进展，也是本月工作的基础。
- [DOSI 0.1.13 与 Datus Agent 0.4.3：选对指标的计算粒度](/blog/dosi-datus-agent-level-of-detail/)——进一步了解 LOD 表达式。
- [什么是本体？定义、三种产品形态与 AI Agent](/blog/what-is-ontology/)——了解本体映射背后的业务对象、关系和规则。
- [语义层与本体：为什么 AI Agent 两者都需要](/blog/semantic-layer-vs-ontology/)——指标与实体如何配合。
- [认识 DOSI：面向指标的 OSI 原生语义层](/blog/introducing-dosi/)——把 Apache Ossie 模型编译成原生 SQL 的引擎。
