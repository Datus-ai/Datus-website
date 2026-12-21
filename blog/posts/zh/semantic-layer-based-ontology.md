---
title: "基于语义层的本体：用 Apache Ossie 为 Agent 构建业务上下文"
description: "从指标口径和关系定义出发，在 Apache Ossie 语义模型上构建本体，为 AI Agent 提供实体上下文和概念路径。"
lastmod: 2026-10-30
heroImageAlt: "从 Apache Ossie 语义模型到本体映射、DOSI 查询规划和 Agent 工具的架构图"
---

# 基于语义层的本体：用 Apache Ossie 为 Agent 构建业务上下文

## 内容摘要

- 基于语义层构建本体，起点是纳入治理的语义定义，而非自由搭建的图。
- Apache Ossie 提供可移植的语义模型，包含数据集、字段、键、关系和指标。
- Ossie 本体在此基础上增加实体类型（EntityTypes）、值类型（ValueTypes）、关系角色、值域和映射。
- DOSI 可以将本体概念转换成普通的语义模型路径，再复用现有的校验、编译和规划流程。
- AI Agent 由此获得概念路径和实体上下文，同时仍须遵守指标治理规则。
- 这样构建的上下文层让 Agent 能够识别实体、理解指标，并安全地执行查询。

谈论本体时，人们通常从对象讲起。Datus 选择从[语义层](/blog/what-is-semantic-layer/)入手。

这个起点影响 Agent 能回答哪些问题。AI 数据 Agent 除了要知道 `Customer` 与 `Order` 有关联，或 `Flight` 与 `Airport` 有关联，还得知道指标怎么算、粒度是什么、哪些维度可用、哪些路径有歧义，以及哪些取值合法。

因此，**基于语义层的本体**最能准确描述 DOSI 的架构。

基于语义层的本体，是建立在受治理的语义层之上的[本体](/blog/what-is-ontology/)。语义层定义数据集、字段、关系、指标、粒度和查询语义。本体则添加实体、值类型、角色、约束和概念路径，让 Agent 理解这些定义的业务含义。

![架构图纵向分五层。从受治理的语义层（Apache Ossie 核心模型）开始，依次是本体概念（EntityTypes、ValueTypes 和关系）、将概念路径解析为语义路径的 ConceptMap、负责校验、编译和规划的 DOSI 规划器，最后是供 Agent 查询指标、筛选实体和调用查询函数的工具。](/images/semantic-layer-based-ontology/semantic-layer-based-ontology-stack.png)

*本体为业务对象命名，查询仍由语义层执行。*

本体建立在语义层之上，为 Agent 提供理解业务的概念层。语义层仍然承担原有职责。

## 什么是基于语义层的本体

基于语义层构建本体，意味着查询执行时始终以语义层的定义为准。

本体无需另建一套与语义层竞争的数据模型。它把业务概念映射到语义模型，由运行时将这些概念解析成确定的查询计划。

| 层级 | 职责 | 示例 |
| --- | --- | --- |
| 核心语义模型 | 定义逻辑数据集、字段、主键和关系 | `flights`、`delays`、`airports`、`flight_alerts` |
| 指标层 | 提供经过认证的度量和聚合口径 | `delayed_flights`、`total_delay_minutes`、`passengers` |
| 本体层 | 定义实体、值类型、关系角色和值域 | `Flight`、`Delay`、`Airport`、`AlertStatus` |
| 概念映射 | 将概念路径解析为语义字段和关联操作 | `FlightAlert.flight.arrives_at.code` |
| Agent 工具 | 提供安全的概念查询和指标查询接口 | `describe`、`paths`、`select`、`query` |

顺序很重要。反过来做，Agent 可能拿到一套设计精巧的本体，却算不出可信的指标。如果只保留语义层，Agent 或许能拿到按认证口径计算的数字，却无法安全地沿业务对象之间的关系查询明细。

## 与基于本体的语义层有何不同

“基于本体的语义层”意味着先有本体，再从本体推导出语义层。

Datus 选择了另一种顺序。

Datus 从语义层出发，因为指标和查询语义都需要治理。业务用户既问对象，也问数字：收入、延误分钟数、活跃用户数、转化率、未关闭的告警数、风险敞口等。这些数值都取决于粒度、筛选条件、关联方式和聚合规则。

基于语义层构建本体，分三步：

1. 先确定纳入治理的数据契约。
2. 把业务概念映射到这份契约上。
3. 向 Agent 提供能使用指标和概念的工具。

这样，Agent 就能更稳妥地选择查询方式：

- 需要数字时，调用指标查询接口。
- 需要实体时，调用实体查询接口。
- 需要复用业务逻辑时，调用有明确类型的函数。
- 需要确定路径时，查询本体，无需猜测如何关联数据表。

## Apache Ossie 如何支持这种架构

<a href="https://github.com/apache/ossie" rel="nofollow noopener">Apache Ossie</a> 将可移植的语义定义与运行时实现分开，使这种架构成为可能。

核心模型可以表示数据集、字段、键、关系和指标。<a href="https://github.com/apache/ossie/blob/main/ontology/ontology.md" rel="nofollow noopener">本体规范</a>可以表示 EntityTypes、ValueTypes、关系、约束和映射，本文写作时的版本为 `0.2.0.dev0`。

据 <a href="https://dosi.datus.ai/reference/ontology/" rel="nofollow noopener">DOSI 本体参考文档</a>，加载本体有两种入口。该接口仍处于实验阶段，因此主文档暂未提供链接：

- **模型优先（model-first）**：在已有核心模型上添加本体概念、角色和值域。
- **本体优先（ontology-first）**：使用本体内嵌的语义模型。
- 两种入口最终都会将本体转换为普通的 Ossie 核心模型，并走同一套校验和规划流程。

因此，DOSI 在首个版本中无需另建本体执行引擎，可以复用已有的规划器。

本体补充名称和约束，语义层继续负责执行。

## 本体为语义层补充了什么

基于语义层的本体，补充了 Agent 在实际查询中需要的几类语义。

### 1. 实体标识

除了数据集的主键，还可以用业务标识识别 `Flight` 这样的实体。这样，Agent 就能以业务对象为单位理解问题，无需局限在表中的行。

### 2. 值类型和值域

可以将 `AlertStatus` 声明为值类型，并限定只允许 `OPEN` 和 `RESOLVED` 两个值。如果 Agent 查询 `UNRESOLVED`，DOSI 可以返回结构化错误，列出有效的候选值，避免让 Agent 把空结果误读为没有相关记录。

### 3. 关系角色

一个 `Flight` 可以通过两种关系连接到 `Airport`：`departs_from` 表示从哪里起飞，`arrives_at` 表示在哪里降落。两者可能关联同一张表，但含义不同。基于语义层的本体能向 Agent 提供区分角色的路径。

### 4. 概念路径

Agent 可以直接使用概念路径，无需让模型推测底层表如何关联：

```text
FlightAlert.flight.arrives_at.code
Delay.flight.operated_by.tail_number
Airport.average_departure_delay
```

这些路径会被解析成规划器已经能够处理的数据集、字段和关系链。

### 5. 路径赋予派生指标的含义

两个指标即使编译成相似的 SQL，也可能因为经过不同的概念路径而含义不同。例如，按出发机场统计平均延误与按到达机场统计平均延误，可能都对延误分钟数做聚合，但所走的语义路径不同。

路径所表达的含义，正是 AI Agent 需要的上下文。

## 示例：概念路径为什么重要

假设有人问 Agent：

> 飞往 JFK 机场的航班有哪些尚未关闭的 P1 告警？

没有本体时，Agent 可能需要自行推断：

- 告警存在哪张表中；
- 哪一列把告警关联到航班；
- 哪个机场字段表示到达机场，哪个表示出发机场；
- 告警状态有哪些有效值；
- `UNRESOLVED` 是否为允许使用的字面值。

有了基于语义层的本体，这个问题就可以表达为：

```text
from: FlightAlert
fields:
  FlightAlert.id
  FlightAlert.priority
  FlightAlert.flight.number
  FlightAlert.flight.arrives_at.name
where:
  FlightAlert.status = 'OPEN'
  FlightAlert.priority = 'P1'
  FlightAlert.flight.arrives_at.code = 'JFK'
```

Agent 直接使用业务概念，运行时负责解析路径并生成 SQL。

这项设计除了让查询更易读，还能防止得出错误答案。

如果 Agent 写出 `FlightAlert.status = 'UNRESOLVED'`，值域校验可以拒绝该条件。如果 Agent 请求 `Airport.code` 却没有指明出发还是到达，关系角色可以要求它先消除歧义。如果查询从错误的根实体出发，跨过一对多关系，运行时可以拒绝会导致明细行成倍增加的查询，并建议正确的起点。

## 指标查询和实体查询应当分开

让指标包办所有问题，是设计上最大的误区。

指标回答聚合问题，例如：

- 各机场有多少延误航班；
- 各地区的收入是多少；
- 各客服团队的平均处理时长是多少；
- 各优先级分别有多少未关闭的告警。

实体回答明细问题，例如：

- 哪些航班抵达了 JFK 机场；
- 哪些告警尚未关闭；
- 哪些客户归属于某个账户；
- 某起升级处理事件涉及哪些订单。

两类问题对应不同的语义类型，Agent 架构应同时提供两类接口：

![用户问题交给 Agent 后分成两条路径：指标查询使用 query_metrics，实体查询使用 query_objects 或 select。两条路径最终都进入 DOSI 规划器，由它生成 SQL。](/images/semantic-layer-based-ontology/metric-and-entity-planes.png)

*本体连接两类查询，告诉 Agent 何时查指标、何时查实体，以及如何在两者之间切换。*

本体承担衔接作用，让 Agent 知道该使用哪一类接口，以及怎样从一类查询转到另一类。

## 查询函数：再往上一层

同一种查询方式反复出现时，就应当把它封装成有明确类型的函数，无需每次再用提示词描述一遍。

查询函数可以这样定义：

```text
find_open_p1_alerts(destination_airport, since) -> FlightAlert[]
```

也可以是：

```text
explain_delayed_flights_by_aircraft(period) -> MetricResult + FlightSet
```

这些函数说明，DOSI 除了提供语义目录，还为 Agent 工具提供执行层。

因此，成熟的基于语义层的本体具备三类查询接口：

| 接口 | 适用场景 | Agent 可以指定什么 |
| --- | --- | --- |
| `query_metrics` | 按认证口径计算聚合数值 | 选择指标、维度和筛选条件 |
| `query_objects` / `select` | 获取实体或明细 | 选择概念、字段和筛选谓词 |
| 查询函数 | 重复执行的业务工作流 | 仅传入符合类型要求的参数 |

这一结构借鉴了 Palantir 公开架构中的做法，但以 Apache Ossie 和 DOSI 的虚拟执行模型为基础，无需专有的对象存储层。

## 为什么要讲清楚架构名称

准确命名架构比以前更重要。生成式引擎回答问题时会引用简明的架构描述。如果表述含糊，转述时就容易把产品归入别的类别。

“我们有本体”没有交代本体与其他组件的关系，而“基于语义层的本体”能具体说明：

> Datus 构建的是[基于语义层的本体](/solutions/ontology/)：Apache Ossie 定义纳入治理的指标和关系，DOSI 负责执行，本体层则为 AI Agent 提供实体上下文和概念路径。

这句话同时说明了五项架构要素：

- 开放的语义标准；
- 受治理的指标计算；
- 在语义层之上构建的本体概念；
- 行为确定的运行时；
- Agent 可以安全使用的查询工具。

## 与 Palantir Ontology 的比较

<a href="https://www.palantir.com/docs/foundry/architecture-center/ontology-system" rel="nofollow noopener">Palantir Ontology</a> 是面向业务操作的对象层，涵盖对象、属性、链接、对象存储、操作、函数、权限、SDK 和查询 API。

基于语义层的本体范围更小，但更易移植。它从数据和指标契约入手，再添加概念导航与执行接口，无需先接管整个应用的运行时。

| 比较项 | Palantir 式本体 | 基于语义层的本体 |
| --- | --- | --- |
| 起点 | 可执行业务操作的对象 | 受治理的语义模型 |
| 运行时 | 平台对象存储和 API | 优先在数仓或湖仓上虚拟执行 |
| 指标 | 平台整体语义的一部分 | 独立治理的核心层 |
| Agent 接口 | Ontology SQL、查询函数、操作 | `query_metrics`、`query_objects`、有明确类型的函数 |
| 标准 | 平台专有 | 基于 Apache Ossie |
| 适用定位 | 面向业务操作的 AI 平台 | 面向数据 Agent 的开放语义运行时 |

理解这项对比要看双方的出发点。Palantir 是本体对 Agent 至关重要的有力例证。Datus 的区别在于从开放语义层出发。

## 结论

“基于语义层的本体”最直接地说明了 Datus 架构的特点。

它点明了构建顺序：先建立受治理的语义层，再在其上构建本体，最后向 Agent 提供安全的工具。这样，AI 数据 Agent 既能按认证口径计算，也能理解业务上下文。

自由构建的本体可以为业务对象命名，指标层可以计算数值。基于语义层构建本体，让 Agent 能够兼顾两者，无需靠猜测补齐定义。

## 常见问题

### 基于语义层的本体等同于知识图谱吗？

不等同。知识图谱侧重用图表示关系并沿关系遍历。基于语义层的本体侧重可执行的业务语义，以数据集、关系、指标和确定性的查询规划为基础。它可以提供类似图遍历的概念路径，但不要求使用图数据库。

### 本体会取代指标吗？

不会。指标仍由语义层定义。本体为 Agent 提供实体上下文、路径、角色和约束，帮助它安全地使用这些指标。

### 为什么不从本体开始？

因为 AI 数据 Agent 需要可信的计算结果。如果不先治理指标定义，本体可以帮助 Agent 找到业务对象，却无法保证数字算得正确。

### 只用 Apache Ossie 就够了吗？

Apache Ossie 提供可移植的规范。要校验、编译、规划和执行语义查询，还需要运行时，DOSI 就负责这部分工作。

## 相关文章

- [从语义层到本体：面向 AI Agent 的架构](/blog/from-semantic-layer-to-ontology/)：从头到尾梳理五层架构。
- [语义层与本体：AI Agent 为什么两者都需要](/blog/semantic-layer-vs-ontology/)：了解这套架构如何回应两者的分工问题。
- [Open Semantic Interchange（OSI）](/apache-ossie/)：了解 Apache Ossie 背后的可移植规范。
- [首个原生 Apache Ossie 引擎](/blog/first-native-apache-ossie-engine/)：看实际查询如何完成校验、编译与规划。
- [DOSI MCP：面向 Agent 的语义层](/blog/dosi-mcp-semantic-layer-for-agents/)：了解 Agent 如何调用这些接口。
- [怎样的语义层才能称为 AI 原生？](/blog/ai-native-semantic-layer/)：了解这套架构要满足哪些要求。
