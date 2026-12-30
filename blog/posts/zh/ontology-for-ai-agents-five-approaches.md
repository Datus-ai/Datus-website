---
title: "面向 AI Agent 的本体：构建业务上下文的五种方法"
description: "比较为 AI Agent 构建本体的五种方法，了解每种方法如何定义业务关系、计算指标，以及控制 Agent 可以执行的操作。"
lastmod: 2026-12-30
heroImageAlt: "五条实体关系路径汇入 AI Agent 侧脸轮廓中的知识图谱。"
---

# 面向 AI Agent 的本体：构建业务上下文的五种方法

## 内容摘要

团队可以用开放标准、平台原生模型、指标即代码、知识图谱或面向业务操作的对象模型来共享业务含义。要决定从哪里入手，可以先追查一次 Agent 的错误回答：它缺了一条实体关系，算错了指标，还是没弄清自己有权做什么？

## 什么是面向 AI Agent 的本体？

**本体是描述业务概念及其关系的共享模型。** 它定义术语的含义，也说明 Agent 可以通过哪些关系，把不同系统里的记录联系起来。

## 为什么 AI Agent 需要本体？

两个 Agent 读到同一批数据，也可能因为对业务术语理解不同而给出不同答案。**共享本体让它们使用同一套定义**，也有助于识别数据里缺少哪条关系、哪些问题暂时答不了。

## 钱到位了，说法还没统一

在 LinkedIn 上刷 20 分钟，你就会发现一个奇怪的矛盾。

一方面，<a href="https://www.linkedin.com/in/steve-hedden" rel="nofollow noopener">Steve Hedden</a> 一直在更新一份招聘清单，收录知识图谱和语义领域的职位。他在 2026 年的一次汇总中列出了几个职位。<a href="https://www.linkedin.com/jobs/view/ai-ready-context-engineer-ontologist-at-keybank-4453744043" rel="nofollow noopener">KeyBank 招聘的面向 AI 的上下文工程师／本体工程师</a>在美国的基本年薪范围是 $96,000–$181,000，<a href="https://www.linkedin.com/jobs/view/knowledge-graph-software-engineer-clearance-required-at-bti360-4435337014" rel="nofollow noopener">BTI360 的知识图谱软件工程师</a>是 $125,900–$247,900，<a href="https://www.jofdav.com/jobs/59216958-sr-consultant-knowledge-graph-rag-agentic-ai-expert" rel="nofollow noopener">Dell 的知识图谱与 Agentic AI 相关岗位</a>是 $235,450–$304,700。这些数字只代表具体岗位在招聘时公布的薪资范围，不能当作行业薪酬基准。招聘信息和岗位的开放情况都会变。

另一方面，从业者还得解释，这些岗位上的人究竟要给哪一种“含义”建模。<a href="https://www.linkedin.com/in/steveschiff" rel="nofollow noopener">Steve Schiff</a> 分享了 <a href="https://dataengine.co.nz/blog/ontology-vs-taxonomy-vs-knowledge-graph-vs-semantic-layer-vs-context-graph-a-field-guide/" rel="nofollow noopener">Sijie Wang 的实用指南</a>，梳理了本体、分类体系、知识图谱、语义层和上下文图谱这五个概念。很多团队用起这些词来，仿佛说的都是同一件事。

钱到位了，说法还没统一。

企业已经在招聘这类人才，对岗位要解决的问题却还有分歧。团队说 Agent 需要更多上下文，具体指什么？是共用一套业务词汇，采用大家认可的计算口径，还是能顺着关系跨系统查找记录？

## 本体、语义层与知识图谱：四项相互关联的工作

在 [Lakeshore 零售演示](/solutions/ontology/#lakeshore-demo)中，西雅图门店的两台冷柜里，有一台温度偏高。店长问：**“我们的冰淇淋当时放在那台冷柜里吗？”**

![告警和冰淇淋库存都关联到西雅图门店。虚线表示尚未确认冰淇淋是否存放在告警的冷柜里。](/images/ontology-for-ai-agents-five-approaches/lakeshore-storage-zh.svg)

库存记录能说明哪家店**有售**这种冰淇淋。要回答店长，还得知道告警发生时冰淇淋**存放在**哪台冷柜里。本体能把这两种关系区分开；Agent 还需要一条实际的存放记录。

用[冷柜对账样例（ZIP）](/examples/freezer-check.zip)可以分别验证两个问题。模拟门店收款 100、退款 20，净销售额为 80。要查上午 10 点告警时哪批货在 F1 冷柜里，还要核对存放记录的有效时段：L1 当时在 F1，L2 恰好已转到 F2，L3 缺少记录，只能回答“无法判断”。样例用 DuckDB 视图匹配时间，用 DOSI 0.2.3 的实验性本体映射查询批次和冷柜，附原始数据、命令及实际生成的 SQL。

来看这个问题中四个层次各自负责什么。

| 层次 | 主要回答什么问题 | 例子 |
| --- | --- | --- |
| **语义层** | 指标怎么算？ | 定义门店的冰淇淋补货量。 |
| **本体** | 实体之间可能有哪些关系？ | 门店经营某种商品，冷柜可以存放这种商品。 |
| **知识图谱** | 已知哪些具体关系？ | 西雅图门店有两台冷柜，其中一台触发了告警。 |
| **运行时上下文** | 哪些信息与眼下的问题有关？ | 店长问的是自己管理的门店，关心的是告警发生时的情况。 |

这样区分是为了方便讨论，业界对这些产品名称并没有统一的用法。[知识图谱](/blog/what-is-ontology/)可以包含本体规则，[语义层](/blog/what-is-semantic-layer/)也可以同时为实体和指标建模。当 Agent 要根据一个名称发起查询或执行操作时，这些边界就很重要了。模型应该能说明它用了哪条定义、哪种关系。

## 从业者在争论什么？

用词之所以重要，是因为大家指出的问题各不相同。Bertrand Maltaverne 在<a href="https://procurementtidbits.substack.com/p/the-semantic-layer-the-real-center-of-gravity-in-agentic-ai-ca5dccf8be77" rel="nofollow noopener">一篇分析采购业务的文章</a>中，把供应商身份不一致、业务定义相互冲突所带来的成本称为**语义债务**。如果 Agent 把“Acme Corp”和“Acme Corporation Ltd.”当成两家供应商，给出的建议可能逻辑自洽，放到企业的实际业务中却是错的。本文的采购案例就从这个问题出发。

<a href="https://www.linkedin.com/pulse/knowledge-organization-systems-why-formal-ontologies-so-hollmann-dmdwf/" rel="nofollow noopener">Julius Hollmann</a> 主张用机器可读的形式化语言描述关系，提醒大家别把数据目录当成本体。即便团队不用 RDF 或 OWL，这个区分也很有用。记录一张表存放在哪里是一回事，明确规定一个 `Supplier` 可以拥有一份 `Contract`，或说明两个供应商标识符怎样映射到同一家企业，则是另一回事。

<a href="https://www.linkedin.com/pulse/semantic-layer-vs-context-pavan-bharadwaj-holenarasipura-harse" rel="nofollow noopener">Pavan Bharadwaj</a> 从另一个角度做了补充。语义层定义指标的含义，上下文层帮 Agent 判断这版定义是否仍然有效、是否经过认证、是否适用于眼前的请求。于是，我们要问的问题就从“这个指标有定义吗？”变成了“这个 Agent 现在该用这版定义吗？”

<a href="https://www.linkedin.com/pulse/missing-enterprise-layer-stalling-your-agentic-ai-o-higgins-qtaee" rel="nofollow noopener">Dennis O’Higgins 博士</a>把讨论延伸到了数据模型之外。他写道，业务架构应该明确企业级定义由谁负责、由谁批准，Agent 可以执行哪些操作，以及这些规则如何变更。本体能把一项业务决策形式化，但决策仍得由团队来做，后续治理也得由团队负责。

我读下来，觉得他们各自提出了一个不同的问题，很难把这些观点当成同一道产品选型题的四个答案。不同的 Agent 对同一个实体的身份判断一致吗？它们能沿着明确定义的关系找到相关实体吗？运行时能信任这条定义吗？谁有权修改它？这也解释了为什么下面五种方法往往需要配合使用。

![引文：业务含义重不重要，大家没什么分歧。真正有意思的是，这些含义究竟该定义在哪里？](/images/ontology-for-ai-agents-five-approaches/quote-where-meaning-lives-zh.svg)

## 给业务含义建模的五种方法

我在先前的 Medium 文章中问过：团队应该在哪里定义业务含义？下面五种方法给出了不同的答案。

![五张扁平风格的卡片展示了为 AI Agent 定义业务含义的五种方法，分别是开放标准、平台原生模型、指标即代码、知识图谱和面向业务操作的对象模型。](/images/ontology-for-ai-agents-five-approaches/approaches-to-context-zh.svg)

| 方法 | 业务含义主要定义在哪里 | 适合从这里入手的场景 |
| --- | --- | --- |
| **开放交换标准** | 可移植的语义规范 | 多个工具需要交换同一个模型。 |
| **平台原生模型** | 数仓或湖仓自带的语义对象 | 数据团队的工作已经集中在一个平台上。 |
| **指标即代码** | 纳入版本管理的度量、维度和表关联 | 当务之急是让分析结果保持一致。 |
| **知识图谱与形式化本体** | 有明确类型的概念、关系和推理规则 | 最重要的是识别实体身份和梳理多跳关系。 |
| **面向业务操作的对象模型** | 对象、链接、权限和操作 | Agent 除了分析业务对象，还得对它们执行操作。 |

这几种方法可以并用。平台可以导入开放模型，指标层可以把定义提供给 Agent，图谱也可以映射到数仓的表上。表里列的是建模的**起点**，没有穷举每款产品的全部能力。

### 1. 开放交换标准：Apache Ossie

<a href="https://ossie.apache.org/" rel="noopener">Apache Ossie（孵化中）</a>的前身是 Open Semantic Interchange。它定义了一种不依赖特定厂商的语义元数据交换方式。核心模型描述数据集、字段、关系、维度和指标。项目还设有<a href="https://ossie.apache.org/community/" rel="noopener">本体表示工作组</a>，探索如何把这些概念映射到形式化本体标准上。

它的吸引力在于，不同工具能读同一份定义，各个团队就不用再手动重写一遍。实际交换时仍有限制。不同工具支持的可能是规范中的不同部分。模型能移植，也不代表查询在各处的执行方式都一样。比如，<a href="https://docs.snowflake.com/en/user-guide/views-semantic/yaml-vs-ddl" rel="nofollow noopener">Snowflake 文档介绍了如何在 Ossie YAML 和 Semantic Views 之间导入和导出定义</a>，而语义查询仍在 Snowflake 内部执行。听到任何关于互操作性的说法，都值得把**迁移定义**和**执行查询**分开核实。

### 2. 平台原生语义

Snowflake Semantic Views 和 Databricks Metric Views 都把业务定义和各自的数据、治理系统放在同一个平台内。<a href="https://docs.snowflake.com/en/user-guide/views-semantic/semantic-view-yaml-spec" rel="nofollow noopener">Snowflake 文档</a>介绍了 Semantic Views 中的指标、维度和逻辑表。<a href="https://docs.databricks.com/aws/en/uc-semantics/metric-views/yaml-reference" rel="nofollow noopener">Databricks 文档</a>介绍了如何用数据源、度量和维度定义可复用的指标视图。

如果团队的数据和访问策略已经集中在一个平台上，这样做可以简化语义定义的日常管理。如果团队跨多个引擎工作，还得弄清楚同一套定义怎么在引擎间迁移、哪些部分可以导出、哪些 Agent 工作流依赖平台的运行环境。这里讨论的是集成问题，无关两个平台的优劣。

### 3. 指标即代码

dbt Semantic Layer 和 Cube 都允许团队用代码定义分析概念，两者采用的模型和接口各不相同。<a href="https://docs.getdbt.com/docs/use-dbt-semantic-layer/dbt-sl" rel="nofollow noopener">dbt Semantic Layer</a> 的核心是 dbt 项目中的 MetricFlow 定义。<a href="https://docs.cube.dev/reference/data-modeling/cube" rel="nofollow noopener">Cube 的模型</a>在 cube 中描述度量、维度、表关联和访问策略，再通过接口把这些定义提供给应用和 Agent。

这条路从一个很常见的业务问题出发。两个团队算“收入”，用的却是两套算法。有了统一治理的模型，双方就能查看和复用同一个公式。当分歧从“用哪种聚合方式”变成“*答案里说的究竟是哪位客户、哪家供应商*”时，就可能涉及本体了。有些指标模型本身就包含实体和关系。所以，最好拿自己业务域里的真实问题来测试，单看厂商架构图上的标签很难判断。

### 4. 知识图谱与形式化本体

<a href="https://www.w3.org/TR/owl-primer/" rel="nofollow noopener">W3C OWL</a> 技术栈为团队提供了一套描述类、属性和逻辑约束的形式化语言。Stardog 等平台把这套方法用在知识图谱上。Stardog 的文档既介绍了如何<a href="https://docs.stardog.com/virtual-graphs/" rel="nofollow noopener">在现有数据上构建虚拟图</a>，也介绍了如何根据模型中定义的关系进行<a href="https://docs.stardog.com/inference-engine/" rel="nofollow noopener">推理</a>。

当 Agent 需要跨系统区分实体、追踪关系时，这种方法就派上了用场。供应商、它对应的法律实体、一份合同和一家母公司，可能是四个不同的节点，各自适用不同的规则。团队仍要把这些概念映射到源系统里的最新记录，并决定 Agent 该如何计算用户要查的各项指标。当这些区别会影响答案或决策时，形式化表示最有价值。

### 5. 面向业务操作的对象模型

有些团队需要 Agent 更新工单、触发流程或记录决策。这就得把操作和权限也纳入模型。比如，<a href="https://www.palantir.com/docs/foundry/ontology" rel="nofollow noopener">Palantir 的 Foundry Ontology</a> 文档介绍了平台内的对象类型、链接、函数和操作类型。它的<a href="https://www.palantir.com/docs/foundry/action-types/overview/index.html" rel="nofollow noopener">操作模型</a>定义了获授权的用户或应用可以对对象做哪些更改。

问过“Agent 能解释这个实体吗？”之后，还得再问一句“它有权对这个实体做什么？”评估这类模型时，团队应该挑一项获准执行的操作，从对象定义开始，一路查到权限校验、数据写入和审计记录。以分析为主的模型未必需要这些能力，但只要 Agent 会改变业务状态，就少不了它们。

## 同一个问题，五种方法分别在哪一层解决？

采购人员问：**“我们向 Acme 采购花了多少钱？哪些合同需要复核？”** 订单里，同一家供应商用了两个名字。如果 Agent 只认得其中一个，哪怕把查到的每笔订单都加对了，总额还是会少。

### 本体驱动的 Agent 如何使用模型

本体描述供应商、订单和合同之间的关系。采购团队确认哪些名称属于 Acme，语义层定义哪些款项计入支出。这样，Agent 才能找全订单，并按采购人员认可的口径计算。

### 五种方法如何分配这些职责

- **开放交换标准**让不同工具共用同一套支出定义。
- **平台原生模型**把定义和订单数据一起放在数仓里。
- **指标即代码**让团队可以审阅计算公式的每一次修改。
- **知识图谱**把 Acme 的不同名称关联到同一家供应商，再找到它签订的合同。
- **面向业务操作的对象模型**规定谁可以发起合同复核。

这些方法可以配合使用。图谱找出 Acme 的订单，指标算出支出总额，操作模型决定下一步由谁发起复核。

## 五种方法都绕不开的决策

**谁对定义负责？** 机器可读的模型能把业务含义写清楚，但哪些采购应计入支出，仍得有人拍板。指标可能归财务部门管，供应商身份归采购部门管，合同状态归法务部门管。几方意见不一致时，Agent 得知道该把问题交给谁来裁决。只有每个术语的负责人都能审核和修改相应定义，模型才能成为大家共同认可的依据。

**怎么让模型跟上业务变化？** 表结构会变，供应商会合并，定义会修订，权限也会调整。上线时完全准确的一张图，半年后拿来写提示词，就可能把 Agent 带偏。无论选哪种方法，都要有一套维护流程，对模型变更做版本管理、核对源数据、准备带有预期答案的示例。“自我改进”是个好目标。更实际的问题是，需要哪些证据，才能把一项修改建议正式纳入可信的业务定义？

**什么可以迁移？** 可移植性分好几个层次。模型文件可以迁移，执行引擎、访问策略或操作流程却可能仍然依赖特定平台。反过来，即使平台使用原生运行环境，也可能支持导出模型中有用的一部分。如果团队看重可移植性，就把需要迁移的指标、维度、关系、同义词、权限或操作定义逐一列出来，挨个测试。笼统地说“支持互操作”，回答不了这么具体的问题。

![引文：模型文件可以迁移，执行引擎、访问策略或操作流程却可能仍然依赖特定平台。](/images/ontology-for-ai-agents-five-approaches/quote-portability-zh.svg)

**业务含义不明确时，Agent 该怎么办？** 很多时候，与其猜，不如先问清楚。“Acme”可能指好几个实体，“本季度”既可能指财季，也可能指自然季度。职责范围明确的 Agent 应该说明自己采用了哪些假设，或是请用户来选。本体和语义元数据能减少歧义，但对业务语言中仍然说不清的地方，团队还得专门设计处理方式。

**上下文和操作的分界线在哪里？** 只读分析和改变业务状态涉及不同的责任。Agent 有权读取经过治理的指标，发起合同复核却可能需要单独授权。面向业务操作的本体可以把操作写进模型，但哪些操作需要审批、如何审计，仍得由团队决定。这条边界取决于使用场景，跟哪类产品更好无关。

## 从哪里入手？

先找一道你的 Agent 目前答不对的题，顺着答案往回查，看看错在哪儿。

1. **数字算错了？** 检查指标定义、筛选条件、粒度和表关联。可以先从语义层或“指标即代码”模型入手。
2. **实体认错了？** 列出区分这些实体需要的类型、标识符和关系。本体或图模型可能帮得上忙。
3. **答案对了，却给了不该看的人？** 检查查询入口和 Agent 接口这两处是否都落实了权限控制。
4. **今天答对了，下个月答案就变了？** 给模型变更指定负责人，测试 Agent 能否拿到更新后的上下文。
5. **Agent 还得执行操作？** 给业务对象建模时，把允许的状态变更、审批流程和审计记录也纳入模型。

走完这一遍，通常比泛泛争论“该选本体还是语义层”更容易看清该用哪种架构。大多数企业的数仓模型、文档、BI 定义和业务系统里，已经各自有了一部分答案。值得花力气的，是把这些零散的定义连起来，形成一套 Agent 真能用、团队也能持续维护的约定。

## 用 Datus 将本体应用到业务中

Datus 是一个开源的数据工程 Agent，帮助团队把业务知识转化为可复用的上下文。Datus 把本体和语义层连接起来。**本体说明业务概念各自的含义和彼此的关系，语义层定义指标怎么算。** 这些业务含义由人来审核，Agent 则复用它们来回答业务问题。

DOSI 基于 Apache Ossie 开放标准构建，为 Datus 提供语义基础。Datus 和 DOSI 都不依赖特定厂商。团队可以在受支持的不同数据源和 Agent 接口之间复用审核过的定义。随着定义不断演进，业务负责人也能持续参与。

[了解 Datus 如何使用本体](/solutions/ontology/)，或[**试用 Datus Studio**](https://studio.datus.ai/overview?utm_content=zh_blog_ontology_five_approaches_conclusion)。从一个业务问题开始，把大家对业务的共同理解写进模型，让下一个 Agent 也能用上。

## 写在最后

当 AI Agent 需要明确识别业务实体、理解实体之间的关系时，本体就有了价值。语义层让度量和查询路径有据可查。知识图谱可以连接具体的实体，面向业务操作的模型则能把实体与获准执行的操作关联起来。五种方法的主要区别在于**把这套约定建立在哪一层**。先看你能复现哪种错误，据此选择合适的方法，再让业务含义始终和团队实际使用的数据、工作流程保持一致。

## 常见问题

### 在业务分析中，“Agent 本体”指什么？

这里说的是 Agent 查阅的业务模型，其中有供应商、合同等概念，也有它们的属性和彼此之间的关系。在其他语境下，“Agent 本体”也可以用来描述 Agent 自身，包括它的角色和能力。评估系统时，要问清楚它给哪一类对象建模，以及模型如何与真实数据和可执行的查询关联起来。

### AI Agent 需要本体还是语义层？

要看它回答什么问题。要统一指标、粒度、筛选条件和表关联，最直接的工具是语义层。本体则帮助 Agent 理解实体类型、识别实体身份、厘清实体关系。要回答“按供应商统计支出”这样的问题，Agent 可能两者都需要。一套定义说明支出怎么算，另一套说明哪些记录应归到同一家供应商名下。可以先看一个答错的例子，找出缺的是哪一部分。

### 知识图谱和本体是一回事吗？

不是。本体定义一个领域里的类型和规则，知识图谱把具体的实体和事实连接起来。图谱可以用本体来定义自身的结构。团队也可以用类似本体的方式为业务概念建模，无须把所有数据都搬进图数据库。关键在于 Agent 能不能沿着预期的关系找到答案，并解释自己是怎么得出结论的。

### 开放语义标准能替代运行环境吗？

有了交换标准，不同系统就可以互通定义。但仍要有具体的系统来验证模型、落实访问控制、生成查询计划，再对实际数据执行查询。Apache Ossie 规定了可移植的语义元数据该怎么描述，如何读取这些定义并据此执行查询则由各个产品决定。评估可移植性时，既要测试定义的导入和导出，也要在目标系统上跑一条真实查询，看看它的实际表现。

### 预置的行业本体能帮到 AI Agent 吗？

能。它可以提供一套基础词汇。比如，<a href="https://edmcouncil.org/frameworks/industry-models/fibo/" rel="nofollow noopener">金融行业业务本体（FIBO）</a>定义了金融领域的概念及其关系。团队仍要选出相关概念，把它们映射到源数据，并厘清企业自己的业务定义。即便大家对“合同”有共同的定义，也推不出你公司的可管理支出该怎么算、谁有权查看合同。采用行业模型之前，先检查它的许可条款、维护情况和支持的格式，再拿一个真实问题测试。复用行业模型可以省下一部分建模工作，但模型本身不能直接提供分析服务。

### 允许 Agent 访问业务数据之前，团队应该测什么？

选一小组答案已知的问题来测试。题目里要有一个带筛选条件的指标、一个有歧义的实体名称、一种可能导致行数成倍增加的关联关系，以及一条权限边界。记下 Agent 用了哪些定义，分别由谁维护。如果 Agent 还要执行操作，就加一项测试，检查授权和审计记录。这样，在大范围推广之前，就能看出哪一层还需要改进。

如果你正在做平台选型，可以参考我们对 [Snowflake Business Ontology 和 Databricks Unity Ontology 的评估](/blog/snowflake-business-ontology-vs-databricks-genie-ontology/)。文中说明了业务定义如何与实现它的指标关联。

## 延伸阅读

- [数据上下文层：购买前要做的五项检查](/blog/data-context-layer-evaluation/)——通过一个客户案例，了解如何检验业务含义、计算、访问权限、变更和可移植性。

- [什么是本体？](/blog/what-is-ontology/)——本体的定义及其与分类体系、图谱的关系。
- [语义层与本体](/blog/semantic-layer-vs-ontology/)——深入了解指标计算和实体含义如何配合。
- [从语义层到本体](/blog/from-semantic-layer-to-ontology/)——Datus 如何把经过治理的模型与 Agent 的上下文连接起来。
- [Apache Ossie 与 DOSI](/blog/first-native-apache-ossie-engine/)——一份开放规范和一个执行引擎。
