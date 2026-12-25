---
title: "我们为什么从 MetricFlow 转向 Apache Ossie"
description: "传统语义层为 BI 的单次查询而生，Agent 需要的却是一套支持连续分析、可组合、可验证的语义计算。本文从四个断点出发，介绍 Apache Ossie、Dosi 编译器、推理循环工具与 Ontology。"
lastmod: 2026-12-25
heroImageAlt: "层层嵌套的圆角方框围绕中央加号，示意同一个语义运行时在 Agent 的每一步分析中沿用同一份业务定义。"
---

# 我们为什么从 MetricFlow 转向 Apache Ossie

> <strong>“传统语义层为 BI 的单次查询而生，Agent 需要的却是一套支持连续分析、可组合、可验证的语义计算”</strong>
>
> —— QCon 上海 2026

中文正文完整复用<a href="https://mp.weixin.qq.com/s/2ctiOqaF5Apo7rpbe2aT9A" rel="nofollow noopener">数据杂货铺原文</a>；图表来自演讲的英文幻灯片。

前两周在 QCon 做了一场关于<strong>《如何构建 AI Native 的数据语义层》</strong>的分享。这里做一个简单的总结。
从一年多前开始做 Datus Agent，我们就<strong>把语义层作为核心上下文之一</strong>，最初使用 MetricFlow，后来自己维护了一个增强版本，直到今年初开始<strong>基于 Apache Ossie 构建 Dosi</strong>。这个过程中，随着模型能力提升和客户场景的深入，我们对语义层的理解也发生了很大的变化。
这次分享主要讨论四个问题：传统语义层在 Agent 场景下遇到了什么挑战？为什么我们选择 Apache Ossie 并重新实现了一个 <strong>Semantic Runtime</strong>？如何让语义层进入 Agent 的 <strong>Reasoning Loop</strong>？以及如何在语义层之上构建 <strong>Ontology</strong>，让 Agent 能够进一步理解业务？

## 内容摘要

<strong>📌 本文看点</strong>

- <strong>01</strong> 传统语义层的问题
- <strong>02</strong> 重写Semantic Runtime
- <strong>03</strong> Reasoning loop和本体

<strong>01 · CHALLENGES</strong>

## 1. 从查出指标到解释变化，语义层需要重新设计

Semantic Layer 已经不是一个新概念，从早期的 Kylin、Cube 通过<strong>预计算加速 BI</strong>，到 MetricFlow、Airbnb Minerva 这样的<strong>统一指标平台</strong>，再到现在几乎所有的数据平台都在尝试<strong>把 Semantic Layer 作为 AI 的核心上下文</strong>，语义层已经经历了几代产品形态的变化。

![三种消费者各写各的 SQL：BI 看板的收入为 124 万美元，分析师排除取消订单得到 119 万，AI Agent 乘汇率得到 131 万；语义层让三方共享同一份定义并得到 119 万。](/images/ai-native-semantic-layer-runtime/slides/05-redefining-revenue.webp)

> QCon 2026 幻灯片 5. 语义层解决了什么：每个人都在重新定义 revenue

在 Datus 的早期实践中，我们发现 NL2Metrics 相对于直接 NL2SQL，在<strong>准确率和指标口径一致性</strong>上有显著优势。但是随着 Agent 从简单的问数逐渐走向更复杂的数据分析，<strong>传统语义层的能力开始不够用了</strong>。

举个例子，用户问「为什么这个季度的收入下降了 18%？」Agent 需要先查询指标趋势，然后按照区域、渠道、商品等维度拆解，进一步查询异常订单明细，完成归因，最后验证分析结论。一个简单的问题往往需要 <strong>6～11 次工具调用</strong>，而<strong>每一步都可能产生新的 SQL</strong>。

![“收入为什么下降？”的五步分析地图：趋势查询、维度拆解、明细检查、归因和验证，一个问题约 6–9 次工具调用；四个断点分布在链路各步。](/images/ai-native-semantic-layer-runtime/slides/06-analysis-chain-map.webp)

> QCon 2026 幻灯片 6. 拆解一个分析任务：「收入为什么下降？」

![QCon 2026 幻灯片：一年 data engineering agent 实践。Day 1 就接入语义层，任务从查指标升级为解释变化，随后从 MetricFlow 转向 Ossie + Dosi。](/images/ai-native-semantic-layer-runtime/slides/04-a-year-of-data-engineering-agents.webp)

> QCon 2026 幻灯片 4. 一年 Data Engineering Agent 实践：Day 1 就有语义层

## 2. 传统语义层在 Agent 场景中的四个断点

这里有几个很容易被忽略的问题：

### 2.1 断点一：指标查对了，下钻就错了

首先是<strong>指标和明细查询之间的口径漂移</strong>。比如 revenue 定义中排除了 cancelled 订单，但是 Agent 在下钻明细时重新写了一条 SQL，<strong>忘记了这个过滤条件</strong>。两个查询单独看起来都没有问题，最终却<strong>无法对账</strong>。

![断点一：语义层编译的 revenue SQL 带 cancelled 过滤；Agent 手写的明细 SQL 丢失了这个过滤，粒度也从订单变成订单行。](/images/ai-native-semantic-layer-runtime/slides/07-breakpoint-metric-detail-gap.webp)

> QCon 2026 幻灯片 7. 断点一：指标查对了，下钻就错了

### 2.2 SQL 能执行，但结果不正确

其次是 <strong>SQL 能执行，但结果不正确</strong>。尤其是复杂 JOIN 带来的 fan-out、不同事实表的粒度错配，以及 AVG、COUNT DISTINCT 这类不可简单相加的指标。对于这些问题，大模型即使能够理解，也很难保证每次生成的 SQL 都正确。<strong>SQL 的执行成功并不意味着业务计算正确</strong>。

![断点二：三种能跑但算错的 SQL——join 扇出把延误分钟数从 120 放大到 360，AVG(AOV) 不等于总 AOV，收入与成本处于不同粒度。](/images/ai-native-semantic-layer-runtime/slides/08-breakpoint-query-can-be-wrong.webp)

> QCon 2026 幻灯片 8. 断点二：SQL 跑通了，数字错了

### 2.3 指标膨胀

还有一个普遍的问题是<strong>指标膨胀</strong>。我们在客户那里见过成千上万甚至几万个指标，其中很多只是 GMV 加上不同的国家、平台、用户类型过滤，或者 retention_7d、retention_14d、retention_30d 这样的不同窗口。指标越多，Agent 就越依赖 RAG 在一堆相似名字里寻找正确的定义，最终甚至可能<strong>比直接写 SQL 更困难</strong>。

![断点三：指标膨胀。US GMV、US iOS GMV、US iOS 新用户 GMV 和多个留存窗口不断组合出几千个指标，造成选不准、口径冲突、无法组合和难维护。](/images/ai-native-semantic-layer-runtime/slides/09-breakpoint-metric-sprawl.webp)

> QCon 2026 幻灯片 9. 断点三：衍生指标膨胀

### 2.4 错误处理

最后是<strong>错误处理</strong>。早期 MetricFlow 返回的 Python Traceback 对开发者可能还有用，但是对 Agent 并不友好。一个拼写错误可能返回几十行堆栈，模型只能猜测错误原因，然后反复重试，<strong>浪费大量 Token</strong>。

![断点四：MetricFlow 的堆栈报错和 Agent 的原样重试循环——生成 SQL、执行失败、猜原因、重复 3–5 轮，每次都要重新编译和执行。](/images/ai-native-semantic-layer-runtime/slides/10-breakpoint-retry-loop.webp)

> QCon 2026 幻灯片 10. 断点四：失败之后反复试 SQL

我觉得这些问题的核心是：

> <strong>「传统语义层主要围绕 BI 的单次指标查询设计，而 Agent 需要的是一套能够支持连续分析、可组合、可验证的语义计算能力。」</strong>

<strong>02 · RUNTIME</strong>

## 3. 构建一个 Apache Ossie Semantic Runtime

我们最终选择了 <strong>Apache Ossie</strong>，其中最重要的原因还是<strong>开放标准</strong>。

过去几年几乎每家数据库、BI 工具和指标平台都有自己的指标 DSL，<strong>定义之间无法交换</strong>。Apache Ossie 试图建立一个开放的指标定义规范，让用户能够<strong>用一份 YAML 描述业务语义</strong>，并在 Snowflake、dbt、Tableau 等不同系统之间交换。

这件事让我想到了 Iceberg。Iceberg 让不同的计算引擎能够访问同一份数据，而 Apache Ossie 希望让<strong>不同的数据库和 Agent 能够理解同一份指标定义</strong>。规范本身不负责执行，因此我们基于 Ossie 构建了一个轻量的 SQL 编译器 <strong>Dosi</strong>。

Dosi 的架构其实<strong>跟数据库的 Planner 非常相似</strong>，从 YAML 解析成 Semantic IR，生成 Logical Plan，再转换为 SQL AST，最终编译成不同数据库方言的 SQL。目前<strong>支持 16+ 种 SQL 方言</strong>，Agent 只需要指定指标、维度、过滤条件，就能得到稳定的查询结果。

— 从语义模型到 SQL：一条稳定的 SQL 生成旅程

![从 MetricFlow 到 Apache Ossie：实现限制、表达限制和开放标准需求，以及 SQL 标准 : 数据库引擎 ≈ Apache Ossie : Dosi 的类比。](/images/ai-native-semantic-layer-runtime/slides/11-metricflow-to-ossie.webp)

> QCon 2026 幻灯片 11. 从 MetricFlow 到 Apache Ossie：为什么换指标定义规范

## 4. 运行时必须负责的确定性检查

这里面有几个我认为比较重要的工程设计。

![编译链路：OSI YAML → Semantic IR → Logical Plan → SQL AST → 方言 SQL；下方是 DOSI 命令和生成的 TiDB SELECT 语句。](/images/ai-native-semantic-layer-runtime/slides/13-compiler-pipeline.webp)

> QCon 2026 幻灯片 13. 从语义模型到 SQL：一条稳定的 SQL 生成旅程

![语义模型校验：主键决定粒度，关系基数决定 join 安全性，表达式类型决定上卷能力，时间维度提供粒度和窗口语义。](/images/ai-native-semantic-layer-runtime/slides/14-semantic-model-validation.webp)

> QCon 2026 幻灯片 14. 语义模型解析与校验：错误尽量在编译期暴露

第一个：JOIN 和粒度的正确性

Semantic Model 中定义了 dataset 的<strong>主键、关联关系和基数</strong>，Planner 可以根据这些信息决定如何安全地生成 SQL。如果两个对象之间存在多条关联路径，比如 Flight 到 Airport 可以通过出发机场、到达机场或者 Route 关联，系统会<strong>明确返回所有候选路径</strong>，而不是猜测其中一条。

![关联路径选择：Flight 到 Airport 有四条路径——departs_from、arrives_at、follows_route.origin 和 follows_route.destination；规划器返回 ambiguous_join_path 和四个候选。](/images/ai-native-semantic-layer-runtime/slides/15-join-path-selection.webp)

> QCon 2026 幻灯片 15. 关联路径选择：歧义是错误，不是猜测

— 关联路径选择：歧义是错误，不是猜测

对于多个事实表的指标组合，Planner 会<strong>先在各自的粒度上完成聚合</strong>，再对齐粒度进行 JOIN，从而避免 fan-out。<strong>无法保证正确性的查询就直接拒绝</strong>，返回结构化错误。

![聚合规划的三种做法：单粒度直接聚合，按各自粒度拆成 CTE 对齐后再合并，或用 fan_out_risk 拒绝；右侧是 delay 与 passengers 的示例 SQL。](/images/ai-native-semantic-layer-runtime/slides/16-grain-fanout-planning.webp)

> QCon 2026 幻灯片 16. 聚合规划：粒度与 fan-out 的三条出路

第二个：指标代数（Metric Algebra）

不同的指标有不同的数学性质，SUM、COUNT 是可加的，AVG 可以通过 SUM/COUNT 重构，COUNT DISTINCT 则通常需要回到原始数据重新计算。这些能力<strong>可以从指标表达式中推导出来</strong>，让 Agent 在上卷、下钻、归因之前就<strong>知道哪些操作是合法的</strong>。

![指标代数：additive、rollupable、reconstructible、opaque 四种指标类型，以及由语义 IR 推导的 summable、rollup-safe、attributable、forecastable 能力。](/images/ai-native-semantic-layer-runtime/slides/17-metric-algebra.webp)

> QCon 2026 幻灯片 17. 指标代数：这个指标能不能这样用？

有了这套能力，我们就可以<strong>进一步压缩指标体系</strong>。比如 retention(7)、retention(14)、retention(30)，其实可以通过<strong>一个参数化 retention 指标</strong>来表达；同环比、滚动窗口、累计指标也可以通过窗口和组合算子生成。

「我们不需要几千个离散指标，而需要少量稳定、可组合、能够表达复杂业务逻辑的指标。」

这样不仅能<strong>降低维护成本</strong>，也能让 Agent 更容易找到正确的指标，并<strong>通过血缘完成多层次的分析</strong>。

![紧凑的参数化指标树与指标膨胀对比；五个窗口一次请求的耗时对比：Dosi 12ms、MetricFlow 220ms、Cube 1,920ms。](/images/ai-native-semantic-layer-runtime/slides/18-compact-metrics.webp)

> QCon 2026 幻灯片 18. 我们不需要几千个指标

第三个：性能

过去 BI 的一次查询可能只调用一次语义层，编译延迟并不明显，但 Agent 在 Reasoning Loop 中<strong>可能需要连续调用十几次</strong>，而现在 OLAP 数据库本身已经能实现亚秒级查询，<strong>语义层反而可能成为瓶颈</strong>。

我们<strong>用 Rust 重写了 Dosi</strong>，在同一套 DuckDB 数据集上进行了对比测试。Dosi 的冷启动约 60ms，而 MetricFlow 约 3 秒；在一个包含五个滚动窗口的查询中，Dosi 生成的 SQL 执行耗时 12ms，MetricFlow 为 220ms，Cube 为 1920ms。这里除了引擎的启动和编译性能，<strong>生成 SQL 的结构</strong>也带来了明显差异。

- <strong>12ms</strong> — Dosi · 五窗口查询
- <strong>220ms</strong> — MetricFlow
- <strong>1920ms</strong> — Cube


![Agent 高频调用的工程取舍：Dosi、MetricFlow、Cube 的 benchmark 表，以及语义层和数据库的职责划分。](/images/ai-native-semantic-layer-runtime/slides/19-agent-call-tradeoffs.webp)

> QCon 2026 幻灯片 19. 面向 Agent 高频调用的工程取舍

这些性能上的取舍，也是我们<strong>坚持让 Dosi 保持轻量</strong>的原因。它<strong>只负责语义编译和规划</strong>，数据计算仍然交给底层数据库，不引入额外的存储和缓存。

<strong>03 · REASONING LOOP</strong>

## 5. 让 Semantic Layer 进入 Agent 的 Reasoning Loop

有了一个好的编译器，接下来就是<strong>如何让 Agent 使用它</strong>。

我们为 Dosi 提供了 <strong>CLI、MCP、Python 和 API</strong> 接口，核心工具主要包括指标发现（list/describe）、SQL 编译、指标查询（query）、明细查询（select）、归因（attribute）和校验。

![一个问题 = 6–11 次调用：discover、compile、execute、validate 四组工具覆盖趋势、拆解、明细、归因和验证，共 14 个工具。](/images/ai-native-semantic-layer-runtime/slides/21-tool-map.webp)

> QCon 2026 幻灯片 21. 一个问题 = 6–11 次调用：工具如何覆盖完整分析过程

![工具接口：输入指标、维度、过滤和时间范围，输出行、SQL、定义与错误；语义模型之外的场景，Agent 仍然可以写 SQL。](/images/ai-native-semantic-layer-runtime/slides/22-tool-interface.webp)

> QCon 2026 幻灯片 22. 工具接口：输入是语义，输出带证据，边界是特性

![为什么在 Metrics Query 和 Detail Select 之间切换：聚合平面与明细平面共用同一语义模型，口径继承、粒度明确，字段名可以贴回下一次查询。](/images/ai-native-semantic-layer-runtime/slides/23-query-select-planes.webp)

> QCon 2026 幻灯片 23. 为什么要在 Metrics Query 与 Detail Select 之间切换

在工具设计上，我们<strong>没有在 Dosi 中集成复杂的 RAG</strong>，因为一个组织良好的指标体系，本身就可以通过 list、describe 和<strong>渐进式披露</strong>让 Agent 理解业务。复杂的搜索、权限和上下文管理可以交给上层 Agent。

同时我们也<strong>没有要求 Agent 完全放弃 SQL</strong>。对于已经定义好的指标，优先通过语义层生成稳定的 SQL；对于尚未建模的业务，依然可以使用 NL2SQL 进行探索，然后<strong>把有价值的 SQL 逐渐固化为语义模型</strong>。两种方式可以长期共存，用户可以在灵活性和确定性之间做权衡。

另一个重要的设计是<strong>让指标查询和明细查询共享同一套语义模型</strong>。传统 Semantic Layer 更多关注聚合查询，而 Agent 在完成指标分析之后，经常需要继续查看原始明细。通过 Dosi select，Agent 能够沿用相同的关联路径、字段定义和粒度，并显式选择是否继承指标过滤条件，<strong>避免下钻时丢失口径</strong>。

在归因方面，我们也提供了<strong>确定性的 attribute 工具</strong>。对于可加指标可以按照维度直接拆分，对于比率指标可以拆解结构变化和表现变化，对于复杂的乘积和嵌套指标则可以使用 Shapley 等算法。<strong>引擎负责计算与对账，Agent 负责根据业务上下文解释结果</strong>。

这里我觉得还有一个重要的方向，就是 Ontology。

> <strong>「本体可以理解为一种更确定性的 RAG，也是构建在语义层之上的业务导航。」</strong>

现在的 RAG 更多通过 Embedding 相似度寻找上下文，但是<strong>两个对象在文字描述上相似，并不代表它们在业务上存在关联</strong>。Ontology 则可以通过 Concept、Property、Relationship 和 Rule，<strong>把这些关系明确地描述出来</strong>。

比如一个 Flight 对象可以通过 departs_from 和 arrives_at 两个不同的关系连接到 Airport，这些关系有<strong>明确的方向、角色和基数</strong>。Ontology 还可以定义值域、业务规则，以及对象和指标之间的映射关系，让 Agent <strong>在探索之前就知道应该沿哪一条路径查询</strong>。

我们目前在 Apache Ossie 的 <strong>Ontology Working Group</strong> 中也参与了一些设计和实现。这里一个比较有价值的方向是<strong>跨 Semantic Model 的 Concept Mapping</strong>。通常一个 Semantic Model 对应一个业务域，由一个团队维护，但是很多真正有价值的业务问题往往存在于不同业务域之间，比如供应链、销售和运营的关联。人的业务理解边界是有限的，通过 Ontology 建立跨域关系以后，Agent 就能够<strong>在更大的业务范围里探索和发现问题</strong>。

在我们的实现中，<strong>Ontology 最终仍然会映射到已有的 Semantic Model</strong>，由 Dosi 的 Planner 生成 SQL。这样可以<strong>最大程度复用已经构建好的指标体系</strong>，而不需要重新建立一个庞大且独立的本体系统。

![连续分析：revenue → 归因 → 明细 → Customer 对象 → acquired_via Channel 关系 → 取消率指标；以及有无本体时的差别。](/images/ai-native-semantic-layer-runtime/slides/24-continuous-analysis.webp)

> QCon 2026 幻灯片 24. 从指标到业务对象的连续分析

![本体在加载期 lowering 到语义模型：对象→数据集，属性→维度，关系→角色名，值域→编译期校验，规则→路径等价表。](/images/ai-native-semantic-layer-runtime/slides/25-ontology-lowering.webp)

> QCon 2026 幻灯片 25. Ontology 如何参与查询执行：lowering 到语义模型

![describe、explain 和概念路径三个新增的本体工具面：约 300–500 token 的概念视图、两个概念之间的所有命名路径，以及可在 select/query 中使用的概念路径。](/images/ai-native-semantic-layer-runtime/slides/26-describe-explain-paths.webp)

> QCon 2026 幻灯片 26. describe / explain / 概念路径：三个新增的工具面

— Ontology：构建在语义层之上，提升确定性

![结构化错误合同：code、candidates、suggested_retry，以及 unknown_metric 和 fan_out_risk 两个示例；四类错误码包括 value_not_in_domain。](/images/ai-native-semantic-layer-runtime/slides/27-error-contract.webp)

> QCon 2026 幻灯片 27. 从失败中恢复：结构化错误合同

![归因作为工具：term_wise、mix_shift、factor_shapley 三种方法；West 贡献了 71.5% 的收入下降，取消率从 8.2% 升到 27.9%。](/images/ai-native-semantic-layer-runtime/slides/28-attribution-tool.webp)

> QCon 2026 幻灯片 28. 归因作为一个工具：方法随指标类型，结果对总量对账

<strong>04 · CASE STUDY</strong>

## 6. 从指标到业务分析：一个端到端的案例

分享的最后，我们用一个电商数据集演示了<strong>「为什么 Q2 收入下降」的完整分析过程</strong>。

Agent 首先查询 revenue，发现收入从 Q1 的 972 万美元下降到 Q2 的 797 万美元，<strong>降幅 18%</strong>。接着按照 Region 和 Category 拆分，通过归因工具发现 <strong>West 区域贡献了 71.5% 的下降</strong>。进一步查询明细后，发现这个区域的<strong>订单取消率从 8.2% 上升到了 27.9%</strong>，最后通过 SQL 和归因结果对账，验证了整个分析链路。

![构建案例所需的语义上下文：Schema、历史 SQL、指标平台和业务文档；抽取→校验→合并，再由人确认业务口径。](/images/ai-native-semantic-layer-runtime/slides/30-building-semantic-context.webp)

> QCon 2026 幻灯片 30. 构建案例所需的语义上下文

![完整分析链：7 次工具调用、0 条手写 SQL、0 次原样重试，归因分段对账通过。](/images/ai-native-semantic-layer-runtime/slides/31-full-analysis-chain.webp)

> QCon 2026 幻灯片 31. 完整分析链路：「收入为什么下降？」

![三条实现路径对比：直接生成 SQL、仅指标查询接口、完整 Semantic Runtime；同一个五步任务上的错误发现时机不同。](/images/ai-native-semantic-layer-runtime/slides/32-three-paths-compared.webp)

> QCon 2026 幻灯片 32. 三条实现路径对照：看不见的错误，更少的 Token 和更快的速度

我们还对比了直接 NL2SQL、只有指标查询接口、完整 Semantic Runtime 三种方式。比较有意思的是，现在 <strong>Claude 本身的 SQL 生成能力已经非常强</strong>，即使直接 NL2SQL，也能完成大部分查询。但是前两种方式依然会出现一些<strong>难以察觉的错误</strong>，比如漏掉 cancelled 过滤，或者时间窗口少了一天。这些 SQL 都可以成功执行，结果也非常合理，<strong>很可能直接进入最终报告</strong>。

完整 Semantic Runtime 的最大价值就在于<strong>把这些错误尽可能前移到编译和规划阶段</strong>，让 Agent 能够明确地发现并修正问题，而<strong>不是依赖模型碰运气</strong>。

另外一个案例是我们在 Datus Studio 中构建的 Ethereum 指标体系。仅使用 <strong>4 张物理表、15 个原子指标</strong>，通过组合与窗口计算构建出 <strong>50 个派生指标</strong>，并形成完整的指标血缘。Agent 可以<strong>沿着指标的计算关系逐层归因</strong>，最终追溯到原始数据。

我们甚至在客户实践中发现，原来几十张 ADS 表里有相当一部分<strong>只是为了方便人理解而提前加工出来的宽表</strong>。如果指标体系能够清晰表达这些关联和聚合逻辑，很多表可能都不需要被长期物化。未来<strong>由语义层反向驱动数仓的按需物化和优化</strong>，也是我们希望继续探索的方向。

> <strong>好的指标体系本身，就是对数据和业务逻辑的一种压缩</strong>

我越来越这样觉得。相比把成千上万条 SQL 全部交给模型理解，通过<strong>少量原子指标、组合规则和业务关系</strong>构建出来的语义体系，<strong>更容易被 Agent 消费，也更容易维护和验证</strong>。

![ethereum_chain_health 的指标血缘图：4 张物理表 → 5 个数据集 → 15 个原子指标 → 50 个派生指标，74 个节点、89 条边。](/images/ai-native-semantic-layer-runtime/slides/33-metric-lineage-compression.webp)

> QCon 2026 幻灯片 33. 指标体系是数据的压缩：少量原子指标，组合出深度归因

![语义层之上的 Ontology：概念映射、派生规则与命名的 Flight–Airport 关系；flight 示例有 9 个概念和 11 条关系。](/images/ai-native-semantic-layer-runtime/slides/34-ontology-on-semantic-layer.webp)

> QCon 2026 幻灯片 34. Ontology：构建在语义层之上，提升确定性

<strong>∞ · SUMMARY</strong>

## 总结

这次分享最后我用三句话总结了我们的思考：

<strong>01</strong>语义层已经成为 Data Agent 的共识，而语义层的质量决定了 Data Agent 的下限。

模型能力会持续提升，但是<strong>业务口径、计算正确性和数据之间的关系</strong>，仍然需要稳定的语义基础。

<strong>02</strong>Semantic Runtime 负责将业务语义编译为正确的 SQL，Agent 负责检索、调用和发现。

通过 Apache Ossie 的开放规范和 Dosi 的确定性执行能力，我们希望让<strong>任何 Agent 都可以在不同的数据系统上复用相同的业务定义</strong>。

<strong>03</strong>Ontology 是语义层之上的业务导航。

它能够<strong>把业务对象、关系和规则规范化</strong>，让 Agent 在更加可信、可控的基础上进行跨域分析，进一步<strong>从问数走向发现问题</strong>、探索业务规则和优化 Workflow。

最后，欢迎感兴趣的同学可以直接在 Claude Code、Codex 中体验Dosi

- <strong>[Datus Agent](https://github.com/Datus-ai/Datus-agent)</strong>
- <strong>[Dosi](https://dosi.datus.ai/)</strong>
- <strong>[Apache Ossie](https://ossie.apache.org/)</strong>

![三句总结：语义层是 Data Agent 的共识，Semantic Runtime 编译正确的 SQL，Ontology 是语义层之上的业务导航。](/images/ai-native-semantic-layer-runtime/slides/35-closing-statements.webp)

> QCon 2026 幻灯片 35. 总结：AI Native Semantic Layer 的三句话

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
