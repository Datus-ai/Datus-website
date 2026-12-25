---
title: "如何构建 AI Native 的数据语义层：为 Agent 打造可执行的 Semantic Runtime"
description: "传统语义层为 BI 的单次查询而生，Agent 需要的却是一套支持连续分析、可组合、可验证的语义计算。本文从四个断点出发，介绍 Apache Ossie、Dosi 编译器、推理循环工具与 Ontology。"
lastmod: 2026-12-25
heroImageAlt: "层层嵌套的圆角方框围绕中央加号，示意同一个语义运行时在 Agent 的每一步分析中沿用同一份业务定义。"
---

# 如何构建 AI Native 的数据语义层：为 Agent 打造可执行的 Semantic Runtime

> 传统语义层为 BI 的单次查询而生，Agent 需要的却是一套支持连续分析、可组合、可验证的语义计算。
>
> —— QCon 上海 2026

在 <a href="https://qcon.infoq.cn/2026/shanghai/speaker/10813" rel="nofollow noopener">QCon 上海 2026</a>，Datus AI 创始人赵恒（Harrison Zhao）分享了《如何构建 AI Native 的数据语义层：从 Data Agent 实践到可执行的 Semantic Runtime》。演讲的<a href="https://www.bilibili.com/video/BV1atC7zFEFi/" rel="nofollow noopener">录制视频</a>可在 B 站回看。这篇中文版根据团队在<a href="https://mp.weixin.qq.com/s/2ctiOqaF5Apo7rpbe2aT9A" rel="nofollow noopener">数据杂货铺</a>发布的整理稿编排；文中的图表来自演讲的英文版幻灯片。

从一年多前开始做 Datus Agent，我们就把语义层作为核心上下文之一，最初使用 MetricFlow，后来自己维护了一个增强版本，直到今年初开始基于 Apache Ossie 构建 Dosi。这个过程中，随着模型能力提升和客户场景的深入，我们对语义层的理解也发生了很大的变化。

这次分享主要讨论四个问题：传统语义层在 Agent 场景下遇到了什么挑战？为什么我们选择 Apache Ossie 并重新实现了一个 Semantic Runtime？如何让语义层进入 Agent 的 Reasoning Loop？以及如何在语义层之上构建 Ontology，让 Agent 能够进一步理解业务？

## 内容摘要

- **AI 原生语义层**是一套可执行的语义运行时，不是 prompt，也不是一份指标 YAML。它把一份业务定义编译成正确的 SQL，让 Agent 在整个分析过程中都能沿用。
- 传统语义层保护一次指标查询；完整调查还需要维度拆解、明细检查、归因和验证。每一跳都要使用同一份定义。
- 运行时必须识别会放大行数的 join，先对齐粒度再计算，并知道每个指标能不能上卷、能不能重构。
- 工具面要让 Agent 能 list、describe、compile、query、select、attribute；带候选的结构化错误让推理循环得以继续。
- Apache Ossie 是交换规范；把规范变成可执行 SQL 还需要编译器。语义层之上的 Ontology，是一条更确定的业务导航路径。

## 1. 一次分析的真正单位，是一条分析链

语义层已经不是一个新概念。从早期的 Kylin、Cube 通过预计算加速 BI，到 MetricFlow、Airbnb Minerva 这样的统一指标平台，再到现在几乎所有的数据平台都在尝试把 Semantic Layer 作为 AI 的核心上下文，语义层经历了几代产品形态的变化。

在 Datus 的早期实践中，我们发现 NL2Metrics 相对于直接 NL2SQL，在准确率和指标口径一致性上有显著优势。但是随着 Agent 从简单的问数逐渐走向更复杂的数据分析，传统语义层的能力开始不够用了。

![三种消费者各写各的 SQL：BI 看板的收入为 124 万美元，分析师排除取消订单得到 119 万，AI Agent 乘汇率得到 131 万；语义层让三方共享同一份定义并得到 119 万。](/images/ai-native-semantic-layer-runtime/slides/05-redefining-revenue.webp)

> QCon 2026 幻灯片 5. 语义层解决了什么：每个人都在重新定义 revenue

举个例子，用户问「为什么这个季度的收入下降了 18%？」Agent 需要先查询指标趋势，然后按照区域、渠道、商品等维度拆解，进一步查询异常订单明细，完成归因，最后验证分析结论。一个简单的问题往往需要 6～11 次工具调用，而每一步都可能产生新的 SQL。数字会随模型和问题变化，不变的是形状：一次分析是一条由相互依赖的问题组成的链路。

![“收入为什么下降？”的五步分析地图：趋势查询、维度拆解、明细检查、归因和验证，一个问题约 6–9 次工具调用；四个断点分布在链路各步。](/images/ai-native-semantic-layer-runtime/slides/06-analysis-chain-map.webp)

> QCon 2026 幻灯片 6. 拆解一个分析任务：「收入为什么下降？」

语义层保护的东西因此变了。在 BI 工作流里，它可以是一张图表前的最后一站；在 Agent 工作流里，它在推理中途被反复调用，手里只有不完整的信息。第一次聚合之后，Agent 可能要看另一个粒度，给刚出现的分组加一个过滤条件，查看这个分组下的明细，或者找一个能解释差值的公式。每一步都有可能重新回到原始表，发明一个 join。定义必须跟着工作走，而不是在第一次响应时结束。

![QCon 2026 幻灯片：一年 data engineering agent 实践。Day 1 就接入语义层，任务从查指标升级为解释变化，随后从 MetricFlow 转向 Ossie + Dosi。](/images/ai-native-semantic-layer-runtime/slides/04-a-year-of-data-engineering-agents.webp)

> QCon 2026 幻灯片 4. 一年 Data Engineering Agent 实践：Day 1 就有语义层

所以，[语义层在 Agent 工作循环中的角色](/blog/semantic-layer-in-the-agent-loop/) 是更准确的心智模型：它不只是查询指标的地方，而是推理循环里的一个确定性参与者，而循环的状态仍在被发现。

## 2. 传统语义层的四个断点

这次演讲列了四个断点。它们很有用，因为每一条都不是抽象抱怨：每一个都会生出一条看起来合理、实际能运行的查询。

### 2.1 指标查对了，下钻却错了

指标不只是一个公式。它携带过滤条件、可用维度、时间窗口，以及上卷到更高粒度的规则。这些都属于它的含义。当 Agent 从「按区域看 revenue」走到「看看 West 的订单」时，很多语义层只覆盖聚合查询。Agent 会照着表描述写一条明细 SQL，指标定义悄悄消失了：过滤条件变了，join 变了，日期也可能取自另一列。

![断点一：语义层编译的 revenue SQL 带 cancelled 过滤；Agent 手写的明细 SQL 丢失了这个过滤，粒度也从订单变成订单行。](/images/ai-native-semantic-layer-runtime/slides/07-breakpoint-metric-detail-gap.webp)

> QCon 2026 幻灯片 7. 断点一：指标查对了，下钻就错了

更具体地说，revenue 的定义排除了 cancelled 订单，但 Agent 下钻明细时重新写了一条 SQL，忘记了这个过滤条件。两个查询单独看都没有问题，最终却无法对账。

解决办法不是不让 Agent 看明细，而是让明细也成为同一个语义模型上的查询。粒度、join、过滤条件以及依赖粒度的计算，在聚合请求和行级请求里都受到同一套规则约束。否则就无法回答「这个数字为什么是它」：用来解释它的行，已经不属于同一个定义。

### 2.2 SQL 跑通了，数字却错了

SQL 执行成功，比业务含义正确容易得多。尤其是复杂 JOIN 带来的 fan-out、不同事实表的粒度错配，以及 AVG、COUNT DISTINCT 这类不可简单相加的指标。对于这些问题，大模型即使能够理解，也很难保证每次生成的 SQL 都正确。SQL 的执行成功并不意味着业务计算正确。

| 失败 | 会发生什么 | 运行时必须做什么 |
| --- | --- | --- |
| Join 扇出 | 一个重复的维度键把一条订单行变成多行 | 识别基数，先按正确粒度聚合，或者拒绝这个 join |
| 不可加指标 | 平均值的平均、直接上卷去重计数，都不是原指标 | 保留聚合语义，从支持的组成部分重算 |
| 粒度错配 | revenue 和 cost 在不同粒度上，直接相减 | 先对齐到共同粒度，再比较或组合 |
| 关联路径有歧义 | 一个 Flight 和一个 Airport 之间可能有多条关系 | 把有效路径交给 Agent，或者用本体上下文选定一条 |

![断点二：三种能跑但算错的 SQL——join 扇出把延误分钟数从 120 放大到 360，AVG(AOV) 不等于总 AOV，收入与成本处于不同粒度。](/images/ai-native-semantic-layer-runtime/slides/08-breakpoint-query-can-be-wrong.webp)

> QCon 2026 幻灯片 8. 断点二：SQL 跑通了，数字错了

前两种错误在 SQL 里往往看不出来。join 一张维度表看起来无害，直到重复键把行数放大；对一组平均值再求平均看起来合理，直到权重不同。`AVG` 不能直接上卷到区域，`COUNT(DISTINCT)` 也不能跨组简单相加。语义运行时必须把聚合类型带进它的计划：能从分子分母重构的比率就重构，不能保留语义的操作就拒绝。它不该让模型默默换一个公式。

后两种错误与对齐有关。成本表和收入表可能位于两个粒度；不先对齐就相减，会得到一个看起来合理但错误的数字。组合多个事实表也需要同样的纪律：先按请求的粒度各自聚合，再对齐 join，最后应用过滤。没有正确计划时，诚实的回答是一个错误。「查询跑了」不是「指标算对了」的证据。

### 2.3 指标在膨胀，而不是在组合

还有一个普遍的问题是指标膨胀。我们在客户那里见过成千上万甚至几万个指标，其中很多只是 GMV 加上不同的国家、平台、用户类型过滤，或者 `retention_7d`、`retention_14d`、`retention_30d` 这样的不同窗口。指标越多，Agent 就越依赖 RAG 在一堆相似名字里寻找正确的定义，最终甚至可能比直接写 SQL 更困难。

![断点三：指标膨胀。US GMV、US iOS GMV、US iOS 新用户 GMV 和多个留存窗口不断组合出几千个指标，造成选不准、口径冲突、无法组合和难维护。](/images/ai-native-semantic-layer-runtime/slides/09-breakpoint-metric-sprawl.webp)

> QCon 2026 幻灯片 9. 断点三：衍生指标膨胀

一个好的语义模型应当把变化组合起来：过滤条件改变人群，参数改变窗口或阈值，派生指标从已经批准的输入构造一个新的计算。「9 月的留存」和「10 月的留存」差别只是一个查询参数，不是每个月份都新造一个指标。[参数化指标](https://dosi.datus.ai/parameterized-metrics/)是其中一个实现；关键是把指标树做成一棵紧凑的 DAG，而不是一长串近义词。

紧凑的指标目录也让发现变简单，不需要检索系统。演讲者说，团队刻意没有把复杂 RAG 放进语义层：一个几十个指标、每个都有描述和可用维度的小目录，本身就可以浏览。Agent 先列指标，再描述看起来相关的一个，查看它接受哪些字段，然后查询。这就是渐进式披露。如果组织确实有几千个指标，搜索或更高的本体层可能有帮助，但它属于语义层之上，而不是每次查询的内部。

### 2.4 报错信息不能指导下一步

最后是错误处理。早期 MetricFlow 返回的 Python Traceback 对开发者可能还有用，但是对 Agent 并不友好。一个拼写错误可能返回几十行堆栈，模型只能猜测错误原因，然后反复重试，浪费大量 Token。

![断点四：MetricFlow 的堆栈报错和 Agent 的原样重试循环——生成 SQL、执行失败、猜原因、重复 3–5 轮，每次都要重新编译和执行。](/images/ai-native-semantic-layer-runtime/slides/10-breakpoint-retry-loop.webp)

> QCon 2026 幻灯片 10. 断点四：失败之后反复试 SQL

为推理循环设计的运行时应该返回结构化错误。一条有用的信息带有稳定错误码、简短说明，以及候选：查询可能想写的字段，或者允许的维度。它还应该区分可以重试的参数错误，和无论 SQL 怎么改都解决不了的模型问题。这是工具设计的一部分，而非日志细节。Agent 越快看清应该改哪一个决定，就越少浪费 token 和仓库查询。

## 3. 从 MetricFlow 到 Apache Ossie：有规范，还需要运行时

Datus 的数据工程 Agent 从第一天起就使用语义层，团队一开始用的是 MetricFlow。赵恒讲了一年多来对它的生产改造，以及今年初转向 Apache Ossie 的原因。他把限制分成三层。

第一层是标准。指标定义应该能跨工具、跨评审、跨更大的生态流动。第二层是运行时成本：一个 Python 进程可能要两三秒才能完成启动并导入依赖；这在看板请求里可以接受，但在数据库查询已经做到亚秒级的 Agent 循环里，每一轮都要重新付。第三层是表达能力：复杂的窗口、嵌套的派生指标、明细查询，以及与本体的连接，现有实现都覆盖不了。

![从 MetricFlow 到 Apache Ossie：实现限制、表达限制和开放标准需求，以及 SQL 标准 : 数据库引擎 ≈ Apache Ossie : Dosi 的类比。](/images/ai-native-semantic-layer-runtime/slides/11-metricflow-to-ossie.webp)

> QCon 2026 幻灯片 11. 从 MetricFlow 到 Apache Ossie：为什么换指标定义规范

我们最终选择了 [Apache Ossie](https://github.com/apache/ossie)，其中最重要的原因还是开放标准。过去几年，几乎每家数据库、BI 工具和指标平台都有自己的指标 DSL，定义之间无法交换。Apache Ossie 试图建立一个开放的指标定义规范，让用户能够用一份 YAML 描述业务语义，并在 Snowflake、dbt、Tableau 等不同系统之间交换。

这件事让人想到 Iceberg。Iceberg 让不同的计算引擎能够访问同一份数据，Apache Ossie 则希望让不同的数据库和 Agent 能够理解同一份指标定义。规范本身不负责执行：Apache Ossie 定义了如何描述数据集、关系和指标，却没有提供一个查询引擎。[为什么 OSI 需要一个执行引擎](/blog/why-osi-needs-execution-engine/) 讨论的正是这个缺口。

Dosi 就是补这个位置的运行时。Dosi 的架构跟数据库的 Planner 非常相似：从 YAML 解析成 Semantic IR，生成 Logical Plan，再转换为 SQL AST，最终编译成不同数据库方言的 SQL。目前支持 20 种 SQL 方言；Agent 只需要指定指标、维度、过滤条件，就能得到稳定的查询结果。它是一个编译器，而不是一个 prompt 层。

规范能让定义变得可移植；确定性的运行时才让定义在执行中可重复。YAML 文件适合评审，只有编译器才能拒绝一条会把订单重复计数的 join。

## 4. 运行时必须负责的确定性检查

如果 Agent 已经会写 SQL，为什么还需要一个运行时？因为模型是概率性的，而语义层应当负责那些有正确答案的问题。它应该判断哪一步操作正确、该怎样问，而不是指望模型每次都记得问。

![编译链路：OSI YAML → Semantic IR → Logical Plan → SQL AST → 方言 SQL；下方是 DOSI 命令和生成的 TiDB SELECT 语句。](/images/ai-native-semantic-layer-runtime/slides/13-compiler-pipeline.webp)

> QCon 2026 幻灯片 13. 从语义模型到 SQL：一条稳定的 SQL 生成旅程

![语义模型校验：主键决定粒度，关系基数决定 join 安全性，表达式类型决定上卷能力，时间维度提供粒度和窗口语义。](/images/ai-native-semantic-layer-runtime/slides/14-semantic-model-validation.webp)

> QCon 2026 幻灯片 14. 语义模型解析与校验：错误尽量在编译期暴露

**JOIN 和粒度的正确性。** Semantic Model 中定义了 dataset 的主键、关联关系和基数，Planner 可以根据这些信息决定如何安全地生成 SQL。如果查询会走一条多对多、放大事实表的路径，运行时应该先在正确粒度上计算，采用受支持的 level-of-detail 结构，或者拒绝请求。当同一对概念之间有多条关系路径时，它应该返回全部候选，而不是默默选一条。比如 Flight 到 Airport 可以通过出发机场、到达机场或者 Route 关联；本体之后可以记录业务实际指的是哪一条。

![关联路径选择：Flight 到 Airport 有四条路径——departs_from、arrives_at、follows_route.origin 和 follows_route.destination；规划器返回 ambiguous_join_path 和四个候选。](/images/ai-native-semantic-layer-runtime/slides/15-join-path-selection.webp)

> QCon 2026 幻灯片 15. 关联路径选择：歧义是错误，不是猜测

**粒度。** 粒度不是报告或看板的过滤条件，而是指标含义的一部分。数据集声明自己的键和时间维度，关系声明它们如何 join。要把 revenue 指标和 cost 指标放在一起比较，必须先对齐到同一粒度再相减。运行时之所以能强制执行这一点，是因为模型提供了这条信息。

![聚合规划的三种做法：单粒度直接聚合，按各自粒度拆成 CTE 对齐后再合并，或用 fan_out_risk 拒绝；右侧是 delay 与 passengers 的示例 SQL。](/images/ai-native-semantic-layer-runtime/slides/16-grain-fanout-planning.webp)

> QCon 2026 幻灯片 16. 聚合规划：粒度与 fan-out 的三条出路

**聚合语义。** 同一个「总计」背后是不同的运算。SUM 是可加的；AVG 或 COUNT DISTINCT 不是；比率必须从分子和分母重新计算。不同的指标有不同的数学性质：SUM、COUNT 是可加的，AVG 可以通过 SUM/COUNT 重构，COUNT DISTINCT 则通常需要回到原始数据重新计算。这些能力可以从指标表达式中推导出来，让 Agent 在上卷、下钻、归因之前就知道哪些操作是合法的。

![指标代数：additive、rollupable、reconstructible、opaque 四种指标类型，以及由语义 IR 推导的 summable、rollup-safe、attributable、forecastable 能力。](/images/ai-native-semantic-layer-runtime/slides/17-metric-algebra.webp)

> QCon 2026 幻灯片 17. 指标代数：这个指标能不能这样用？

有了这套能力，我们就可以进一步压缩指标体系。比如 `retention(7)`、`retention(14)`、`retention(30)`，其实可以通过一个参数化 retention 指标来表达；同环比、滚动窗口、累计指标也可以通过窗口和组合算子生成。我们不需要几千个离散指标，而需要少量稳定、可组合、能够表达复杂业务逻辑的指标。这样不仅能降低维护成本，也能让 Agent 更容易找到正确的指标，并通过血缘完成多层次的分析。

![紧凑的参数化指标树与指标膨胀对比；五个窗口一次请求的耗时对比：Dosi 12ms、MetricFlow 220ms、Cube 1,920ms。](/images/ai-native-semantic-layer-runtime/slides/18-compact-metrics.webp)

> QCon 2026 幻灯片 18. 我们不需要几千个指标

**性能。** 过去 BI 的一次查询可能只调用一次语义层，编译延迟并不明显；但 Agent 在 Reasoning Loop 中可能需要连续调用十几次，而现在的 OLAP 数据库本身已经能实现亚秒级查询，语义层反而可能成为瓶颈。我们用 Rust 重写了 Dosi，在同一套 DuckDB 数据集上做对比测试：Dosi 的冷启动约 60ms，MetricFlow 约 3 秒；在一个包含五个滚动窗口的查询中，Dosi 生成的 SQL 执行耗时 12ms，MetricFlow 为 220ms，Cube 为 1920ms。完整的方法和数据见[基准测试](https://dosi.datus.ai/benchmarks/)。

![Agent 高频调用的工程取舍：Dosi、MetricFlow、Cube 的 benchmark 表，以及语义层和数据库的职责划分。](/images/ai-native-semantic-layer-runtime/slides/19-agent-call-tradeoffs.webp)

> QCon 2026 幻灯片 19. 面向 Agent 高频调用的工程取舍

**明细与归因。** 这些检查不应该在聚合结果处停止。从语义模型发起的明细查询保留指标的过滤条件、字段和粒度；归因把指标沿其定义或按维度分解。答案仍然是同一个模型上的视图，所以最底下的一行计数也能追回最上面的那个数字。

这些检查并不能保证每一个数字都是真。它们保证的是，代码算的是团队达成一致的定义。这比要求 LLM 永不出错更现实。

## 5. 把语义层放进推理循环

有了一个好的编译器，接下来就是如何让 Agent 使用它。API 面不应该只是含糊的「问一个问题」函数。在演讲的设计里，工具沿着分析师的做事方式组织：从指标列表和描述开始发现；编译和查询工具返回 SQL、逻辑计划和结果；明细是一等公民，而不是逃生通道；归因回答哪些维度解释了一项变化。Dosi 提供了 CLI、MCP、Python 和 API 接口，把同一个模型开放给 Agent 调用。

![一个问题 = 6–11 次调用：discover、compile、execute、validate 四组工具覆盖趋势、拆解、明细、归因和验证，共 14 个工具。](/images/ai-native-semantic-layer-runtime/slides/21-tool-map.webp)

> QCon 2026 幻灯片 21. 一个问题 = 6–11 次调用：工具如何覆盖完整分析过程

![工具接口：输入指标、维度、过滤和时间范围，输出行、SQL、定义与错误；语义模型之外的场景，Agent 仍然可以写 SQL。](/images/ai-native-semantic-layer-runtime/slides/22-tool-interface.webp)

> QCon 2026 幻灯片 22. 工具接口：输入是语义，输出带证据，边界是特性

![为什么在 Metrics Query 和 Detail Select 之间切换：聚合平面与明细平面共用同一语义模型，口径继承、粒度明确，字段名可以贴回下一次查询。](/images/ai-native-semantic-layer-runtime/slides/23-query-select-planes.webp)

> QCon 2026 幻灯片 23. 为什么要在 Metrics Query 与 Detail Select 之间切换

**Agent 仍然可以写 SQL。** 演讲拒绝在自然语言到 SQL 和自然语言到指标之间二选一。还在搭建语义层的团队可以保留两种工具，并用 instructions 或 skill 先尝试受治理的路径。有些问题会落在模型之外，需要自由 SQL。这是准确性与灵活性之间的权衡；随着覆盖度提升，正确答案会变化。当模型足够完整时，团队可以移除通用 SQL 路径，或让某一类问题必须走语义查询。这是有意识的策略，不是副作用。同[MetricFlow 与 Dosi 的对比](/blog/dosi-vs-metricflow/)一样，关键在于为具体的模型和问题选运行时，而不是把迁移当成纯机械的替换。

**本体是导航，而不是又一层定义。** 指标回答「这个数字是多少？」本体补充围绕这个数字的对象、属性和关系。在演讲的航空例子里，同一对概念之间可能存在多条关系路径；本体说明业务指的是哪一条路径。它还可以补充指标目录表达不了的值域和业务规则。

![连续分析：revenue → 归因 → 明细 → Customer 对象 → acquired_via Channel 关系 → 取消率指标；以及有无本体时的差别。](/images/ai-native-semantic-layer-runtime/slides/24-continuous-analysis.webp)

> QCon 2026 幻灯片 24. 从指标到业务对象的连续分析

![本体在加载期 lowering 到语义模型：对象→数据集，属性→维度，关系→角色名，值域→编译期校验，规则→路径等价表。](/images/ai-native-semantic-layer-runtime/slides/25-ontology-lowering.webp)

> QCon 2026 幻灯片 25. Ontology 如何参与查询执行：lowering 到语义模型

![describe、explain 和概念路径三个新增的本体工具面：约 300–500 token 的概念视图、两个概念之间的所有命名路径，以及可在 select/query 中使用的概念路径。](/images/ai-native-semantic-layer-runtime/slides/26-describe-explain-paths.webp)

> QCon 2026 幻灯片 26. describe / explain / 概念路径：三个新增的工具面

现在的 RAG 更多通过 Embedding 相似度寻找上下文，但两个对象在文字描述上相似，并不代表它们在业务上存在关联。Ontology 通过 Concept、Property、Relationship 和 Rule 把这些关系明确地描述出来。我们目前也在参与 Apache Ossie Ontology Working Group 的设计和实现。一个有价值的方向是跨 Semantic Model 的 Concept Mapping：一个 Semantic Model 往往对应一个业务域，但真正有价值的业务问题经常跨越供应链、销售和运营。人的业务理解边界有限；通过本体建立跨域关系之后，Agent 可以在更大的范围里探索。在实现中，ONTOLOGY 最终仍然映射到已有的 Semantic Model，由 Dosi 的 Planner 生成 SQL，不需要重新建立一套庞大而独立的本体系统。关于不同做法，可以看[面向 AI Agent 的本体：五种方法](/blog/ontology-for-ai-agents-five-approaches/)。

**检索属于语义层之上。** 一个小的语义模型不需要为指标名建 embeddings。Agent 可以直接 list、describe 和渐进式披露；复杂的搜索、权限和上下文管理可以交给上层 Agent。把层分清楚，语义层就能保持为一个小的、可测试的定义和工具库，而不是又一个搜索产品。

最后，错误必须为循环而设计。模型根据一句对话推断出一个字段时，它需要一个候选字段，而不是 40 行 traceback；它同时请求两个粒度不兼容的指标时，需要知道哪一条约束失败了。这正是把一次可恢复的错误变成一次短修正的办法。工具面通过 [Dosi MCP](/blog/dosi-mcp-semantic-layer-for-agents/) 暴露给支持 MCP 的 Agent；同一个语义模型，通过 CLI、REST、MCP 和 Python 是同四扇门，而不是四套实现。结构化错误中的 `code` 便于分支，`candidates` 给出合法名字，`suggested_retry` 提示 shape 怎么改。

![结构化错误合同：code、candidates、suggested_retry，以及 unknown_metric 和 fan_out_risk 两个示例；四类错误码包括 value_not_in_domain。](/images/ai-native-semantic-layer-runtime/slides/27-error-contract.webp)

> QCon 2026 幻灯片 27. 从失败中恢复：结构化错误合同

![归因作为工具：term_wise、mix_shift、factor_shapley 三种方法；West 贡献了 71.5% 的收入下降，取消率从 8.2% 升到 27.9%。](/images/ai-native-semantic-layer-runtime/slides/28-attribution-tool.webp)

> QCon 2026 幻灯片 28. 归因作为一个工具：方法随指标类型，结果对总量对账

## 6. 端到端案例：从收入下降到可核对的答案

演讲最后回到了开头的分析链。分享用一个电商数据集演示了「为什么 Q2 收入下降」的完整过程：Agent 首先查询 revenue，发现收入从 Q1 的 972 万美元下降到 Q2 的 797 万美元，降幅 18%。接着按照 Region 和 Category 拆分，通过归因工具发现 West 区域贡献了 71.5% 的下降；进一步查询明细后，发现这个区域的订单取消率从 8.2% 上升到了 27.9%，最后通过 SQL 和归因结果对账，验证了整个分析链路。

![构建案例所需的语义上下文：Schema、历史 SQL、指标平台和业务文档；抽取→校验→合并，再由人确认业务口径。](/images/ai-native-semantic-layer-runtime/slides/30-building-semantic-context.webp)

> QCon 2026 幻灯片 30. 构建案例所需的语义上下文

![完整分析链：7 次工具调用、0 条手写 SQL、0 次原样重试，归因分段对账通过。](/images/ai-native-semantic-layer-runtime/slides/31-full-analysis-chain.webp)

> QCon 2026 幻灯片 31. 完整分析链路：「收入为什么下降？」

![三条实现路径对比：直接生成 SQL、仅指标查询接口、完整 Semantic Runtime；同一个五步任务上的错误发现时机不同。](/images/ai-native-semantic-layer-runtime/slides/32-three-paths-compared.webp)

> QCon 2026 幻灯片 32. 三条实现路径对照：看不见的错误，更少的 Token 和更快的速度

每一步需要不同的查询形状：时间序列、分组指标、明细选择、归因和验证。语义层让整条链保持一致，因为每个查询仍然从同一个 revenue 定义开始。手写 SQL 的模型必须在每一步重新决定 join、过滤和粒度；有语义运行时的模型，可以把推理集中在下一步要问什么。

这也是为什么一条成功的 text-to-SQL 并不足以测试数据 Agent。真正的测试更长：选一个带多个维度、明细在独立表里的指标，问一次变化，沿着链路走到底，并检查每个中间答案是否仍然使用同一份定义。运行时不能让推理变得不会犯错，但它给了推理一个稳定的对象。

我们还对比了直接 NL2SQL、只有指标查询接口、完整 Semantic Runtime 三种方式。现在 Claude 本身的 SQL 生成能力已经非常强，即使直接 NL2SQL，也能完成大部分查询；但是前两种方式依然会出现一些难以察觉的错误，比如漏掉 cancelled 过滤，或者时间窗口少了一天。这些 SQL 都可以成功执行，结果也非常合理，很可能直接进入最终报告。完整 Semantic Runtime 的价值，就在于把这些错误尽可能前移到编译和规划阶段。

另一个案例是我们在 Datus Studio 中构建的 Ethereum 指标体系：4 张物理表、15 个原子指标，通过组合与窗口计算构建出 50 个派生指标（74 个节点、89 条边），并形成完整的指标血缘。Agent 可以沿着指标的计算关系逐层归因，最终追溯到原始数据。4 张表承载 65 个指标，指标不再各自绑表、各写一遍 SQL。好的指标体系本身，就是对数据和业务逻辑的一种压缩。

![ethereum_chain_health 的指标血缘图：4 张物理表 → 5 个数据集 → 15 个原子指标 → 50 个派生指标，74 个节点、89 条边。](/images/ai-native-semantic-layer-runtime/slides/33-metric-lineage-compression.webp)

> QCon 2026 幻灯片 33. 指标体系是数据的压缩：少量原子指标，组合出深度归因

![语义层之上的 Ontology：概念映射、派生规则与命名的 Flight–Airport 关系；flight 示例有 9 个概念和 11 条关系。](/images/ai-native-semantic-layer-runtime/slides/34-ontology-on-semantic-layer.webp)

> QCon 2026 幻灯片 34. Ontology：构建在语义层之上，提升确定性

## 总结

这次分享最后用三句话总结了我们的思考。

**01 语义层是 Data Agent 的共识。** 语义层的质量决定了 Data Agent 的下限。模型能力会持续提升，但是业务口径、计算正确性和数据之间的关系，仍然需要稳定的语义基础。Agent 不会消除口径漂移，只会放大它；统一定义是 Day 1 的事，但只覆盖「查指标」的语义层，撑不住「解释变化」。

**02 Semantic Runtime 负责把业务语义编译为正确的 SQL，Agent 负责检索、调用和发现。** 开放规范（Apache Ossie）加上确定性的编译器 / 规划器（Dosi）：扇出、路径、粒度和方言由引擎证明，而不是由 prompt 提醒；少而可组合的指标，而不是几千个指标加 RAG。

**03 Ontology 是语义层之上的业务导航。** 它是更确定性的 RAG。它把业务对象、关系和规则规范化，让 Agent 在更可信、更可控的基础上进行跨域分析，进一步从问数走向发现问题、探索业务规则和优化 Workflow。

![三句总结：语义层是 Data Agent 的共识，Semantic Runtime 编译正确的 SQL，Ontology 是语义层之上的业务导航。](/images/ai-native-semantic-layer-runtime/slides/35-closing-statements.webp)

> QCon 2026 幻灯片 35. 总结：AI Native Semantic Layer 的三句话

好的指标体系本身，就是对数据和业务逻辑的一种压缩。相比把成千上万条 SQL 全部交给模型理解，用少量原子指标、组合规则和业务关系构建出来的语义体系，更容易被 Agent 消费，也更容易维护和验证。

## 常见问题

### 什么是 AI 原生语义层？

AI 原生语义层是为在 Agent 的推理循环中反复调用而设计的语义层。它把指标定义、粒度、关联和上卷规则保存在一个可执行模型里，并暴露发现、编译、明细查询和归因工具。它不是只服务于看板的指标目录：它必须在一条多步的分析链中，让同一份含义在每一跳都成立。

### 什么是语义运行时？

语义运行时是一个引擎：它读取语义模型，把一个指标请求转换成逻辑计划和对应数据库的 SQL。它校验模型，解析关系和粒度，应用聚合规则，运行或解释查询。Apache Ossie 定义模型格式；像 Dosi 这样的运行时补上了格式本身没有提供的执行能力。

### Agent 既然会写 SQL，为什么还需要语义层？

Agent 可以写出能跑的 SQL，却未必保留团队约定的定义。它可能选择另一条 join 路径，放大行数，对平均值再求平均，或者在不同粒度上相减两个指标。语义层把这些决定放在一份经过评审的模型里，由确定性的过程计算或拒绝请求。它把业务规则从每个 prompt 里搬出来，放进一个可以执行它们的编译器。

### 如何避免 join 扇出？

声明每个关系的键和基数，然后让规划器在执行前检查 join。遇到多对多路径，可以先把事实表聚合到相关粒度再 join，使用受支持的 level-of-detail 写法，或者直接拒绝这个操作。返回一个看起来正确的数字，比返回一个 Agent 可以据以修正的错误更糟。

### 语义层应该用 RAG 找指标吗？

不宜把它当作默认接口。一个紧凑的指标目录可以通过 list 和 describe 来探索，这种发现是确定的，也便宜。当目录很大或跨越很多业务域时，RAG 或语义搜索可以放在语义层之上。把检索留在外面，也能让指标模型保持足够小，便于评审。

### 什么情况下 MetricFlow 仍然是合适的选择？

当指标定义就在 dbt 里，而且 dbt 的语义层已经很好地服务团队时，MetricFlow 仍是成熟的选择。当很多 Agent 在长循环里反复调用语义层、定义需要跨多个 SQL 引擎、或者明细、复杂窗口和本体导航成为核心时，迁移的理由会变强。先把候选运行时放到你自己的真实模型上测试，不要把迁移当成机械替换。

## 相关文章

- [怎样才算真正的 AI 原生语义层？](/blog/ai-native-semantic-layer/) — 语义层需要满足哪些要求
- [为什么 OSI 需要一个执行引擎](/blog/why-osi-needs-execution-engine/) — 交换格式与运行时的区别
- [Datus 九月更新：让语义层进入 Agent 的工作循环](/blog/semantic-layer-in-the-agent-loop/) — 为什么分析过程中要反复调用语义层
- [Dosi vs MetricFlow](/blog/dosi-vs-metricflow/) — 什么时候值得考虑 OSI 原生运行时
- [面向 AI Agent 的本体：五种方法](/blog/ontology-for-ai-agents-five-approaches/) — 业务对象和关系如何补充指标
