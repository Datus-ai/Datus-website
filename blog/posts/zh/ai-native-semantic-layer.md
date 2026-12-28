---
title: "怎样才算真正的 AI 原生语义层？"
description: "我们为什么做 DOSI？AI 原生语义层需要开放的语义规范、确定性的规划器、编译器和运行时，还需要专为 Agent 设计的原生工具接口。"
lastmod: 2026-12-18
heroImageAlt: "同一个 Apache Ossie 模型编译成多种 SQL 方言，通过 CLI、REST API、Arrow IPC 和 MCP 服务器供应用和 Agent 调用。"
---

# 怎样才算真正的 AI 原生语义层？

*——我们为什么做 DOSI*

> **Apache Ossie（也叫 OSI）。** **Open Semantic Interchange（OSI）** 于 2026 年 7 月进入 [Apache 孵化器](https://incubator.apache.org/clutch/ossie.html)时更名为 **Apache Ossie**。开放标准、社区和项目使命都没有变。DOSI 是原生实现这一标准的执行引擎之一。想了解标准本身，可以看 [Open Semantic Interchange，现名 Apache Ossie](/apache-ossie/)。文中的 **Apache Ossie 和 OSI** 指的是同一个项目。

## 内容摘要

在我们看来，优先为 AI 设计的语义层应该具备以下能力。

- 它首先是一个**面向业务语义的 SQL 查询规划器**。仅仅把 YAML 放进提示词里当上下文还不够。
- 当调用方从 BI 变成 Agent，语义层就**进入了推理循环**，编译性能也随之变得重要。
- **开放规范**定义语义，**运行时**校验模型，针对不同数据库生成正确的 SQL。
- **确定性**的指标计算和归因交给工具，开放式探索交给模型。
- 一个好的指标体系应该让**指标更少，也更容易组合**，避免不断增加固定的指标定义。

![同一个 Apache Ossie 模型，一边编译为多种 SQL 方言并下推到对应的数据库执行，另一边通过 CLI、REST API、Arrow IPC 和 MCP 服务器提供服务。](/images/ai-native-semantic-layer/osi-model-compile-and-serve.png)

*一份 Apache Ossie 模型，针对不同的数据库编译，应用和 Agent 都按同一套接口约定调用。*

> 本文的早期版本首发于 <a href="https://medium.com/@linux.hust/what-makes-a-semantic-layer-truly-ai-native-cc3a8939305e" rel="nofollow noopener">Medium</a>。

## 语义层有了规范，还需要运行时

从做 <a href="https://github.com/Datus-ai/Datus-agent" rel="nofollow noopener">Datus Agent</a> 的第一天起，我们就把[语义层](/blog/what-is-semantic-layer/)看作[数据 Agent](/blog/what-is-data-agent/) 最重要的上下文来源之一。去年，我们选了 <a href="https://github.com/dbt-labs/metricflow" rel="nofollow noopener">MetricFlow</a> 作为 Datus Agent 的默认语义层。过去一年，我们在客户的实际环境里边用边优化，对 AI 原生语义层该是什么样子有了更清晰的认识。

先澄清一点。我这里说的语义层，指的是 MetricFlow 或 <a href="https://cube.dev/product/ai-context-layer" rel="nofollow noopener">Cube</a> 这样的系统。指标平台通常是一个 Web 应用，可以在里面配置、管理、查询和可视化指标，指标规范往往藏在产品内部。语义层则完全可以没有前端界面。最基本的语义层只需要一套定义指标的规范，再加一个把这些定义翻译成 SQL 的规划器或编译器。它可以通过 CLI 或 API 对外提供服务，到了 AI 时代，还应该提供 <a href="https://modelcontextprotocol.io/" rel="nofollow noopener">MCP</a> 工具。

到了 2025 年，对开放规范的需求已经很明显了。<a href="https://docs.snowflake.com/en/user-guide/views-semantic/overview" rel="nofollow noopener">Snowflake Semantic Views</a> 和 <a href="https://docs.databricks.com/aws/en/uc-semantics/metric-views" rel="nofollow noopener">Databricks metric views</a> 把语义能力直接做进了各自的平台，<a href="https://www.tableau.com/products/tableau-next" rel="nofollow noopener">Tableau Next</a> 也重构了 Tableau 的语义能力。大家都认同语义很重要，可指标定义又开始各自为政。2025 年 9 月，Snowflake、dbt 和 Salesforce 共同提出了 [Open Semantic Interchange（OSI）](/blog/open-semantic-interchange-osi/)，希望用它作为通用规范。2026 年 7 月 10 日，这个项目进入 Apache 孵化器，更名为 [Apache Ossie](https://github.com/apache/ossie)，成为一项厂商中立、由社区治理的开放标准。规范和项目使命都没有变。

语义层需要开放标准，所以 Apache Ossie 是很重要的一步。但现阶段，这个项目主要还是一套 YAML 规范和一些 Python 转换脚本。如果只是把指标定义搬到另一个 YAML 文件里，再把文件塞进大模型的提示词，根本问题依然没有解决。定义可以跨系统迁移了，却还不能直接执行。

真正好用的语义层，两部分都得有。规范负责定义业务语义，运行时负责校验模型、规划查询，把 DSL 编译成目标数据库对应的 SQL 方言，并保证不同引擎上的结果一致。还得有一套简洁的接口，让不同的数据 Agent 反复调用时也能稳定工作。

这就是 <a href="https://dosi.datus.ai/" rel="nofollow noopener">DOSI</a> 要做的事。[DOSI](/blog/introducing-dosi/) 是 Apache Ossie 的执行引擎。它处理各种 SQL 方言之间的细微差别，把同一份 Ossie 模型编译成适用于不同数据库的 SQL。目前，DOSI 支持 <a href="https://dosi.datus.ai/connectors/" rel="nofollow noopener">16 种 SQL 方言</a>，提供 <a href="https://dosi.datus.ai/arrow/" rel="nofollow noopener">Arrow 原生 API</a>，还为不同的 Agent 生态提供通用的 <a href="https://dosi.datus.ai/mcp/" rel="nofollow noopener">MCP 服务</a>。

**AI 原生语义层 = 开放的语义规范 + 确定性的规划器、编译器和运行时 + 专为 Agent 设计的原生工具接口**

## 为什么性能很重要

过去一年，我们对 MetricFlow 做了不少改动。我们解除了它对 dbt 的强依赖，支持了更复杂的关联，也扩展了指标表达式。不过到了今年，我们遇到了明显的性能瓶颈。

对传统的语义层服务来说，2 秒和 20 毫秒的差别可能没那么重要。对话式 BI 的用户问一个问题，服务编译一次查询，等待时间大多花在其他环节。Agent 的工作方式就不同了。语义层一旦进入推理循环，Agent 为了给出一个答案，可能要先列出指标、查看维度、编译好几条查询，再下钻、做归因、检查中间结果。

在使用本体的场景里，这一点更明显。一套指标体系可能有 10 个核心指标，每个指标都关联几十个维度。当基于[本体](/blog/what-is-ontology/)的 Agent 用这套指标体系做深入探索时，查询频率远高于一次普通的对话式 BI 会话。这样一来，Agent 每推理一步，都要花时间等 MetricFlow 做转换。

与此同时，数据库的响应时间已经开始进入亚秒级。Snowflake、Databricks、StarRocks、ClickHouse 和 Trino 都在不断突破各自的性能极限，很多客户也直接在 PostgreSQL 或 Oracle 上做分析。如果数据库很快就能返回结果，Python 规划器却要花 2 秒编译查询，语义层就成了瓶颈。

所以我们用 <a href="https://rust-lang.org/" rel="nofollow noopener">Rust</a> 重写了引擎。在我们<a href="https://dosi.datus.ai/benchmarks/" rel="nofollow noopener">最新的基准测试</a>中，DOSI 的 CLI 冷启动速度接近 MetricFlow 的 200 倍，主要是因为 Python 导入模块很耗时。即使两个引擎都以常驻服务的方式运行，DOSI 的速度依然是 MetricFlow 的 约 10 到 20 倍。

在 BI 时代，语义层是查询路径上的一个服务。到了 Agent 时代，它成了推理循环的一部分。性能已经是必须解决的问题，尽管这并非我们做 DOSI 的主要原因。

![在 BI 和 ChatBI 时代，用户按固定的指标定义查询一次。到了 Agent 时代，语义层会在一个包含六个步骤的推理循环里被反复调用。](/images/ai-native-semantic-layer/bi-era-vs-agent-era-semantic-layer.png)

## 我们不需要成千上万个指标

说个可能不太讨喜的观点。如果一家公司说自己有几千甚至几万个指标，那它的指标体系大概该重构了。

指标定义动辄几千个，往往是因为团队把维度、时间窗口和其他参数的不同取值都固化成了单独的指标。7 日留存率是一个指标，14 日留存率是另一个，30 日留存率又是一个。近 7 天收入和近 30 天收入再加两个。再按国家、渠道和产品线分别定义一遍，指标目录很快就会膨胀到几千条。

这在传统 BI 时代很常见。看板大多是静态的，或者只有一部分可以配置，所以每张报表都需要一套固定的定义，方便各个 BI 工具复用。但每多一个固定定义，也就多了一道限制，Agent 能探索的范围随之缩小。有位 Cube 用户跟我们说过，他们定义了 7 日留存率和 30 日留存率，可有人想看 3 月份的留存率，指标体系却表达不了。最后只好让模型直接写 SQL。

企业应该围绕少数几个北极星指标，以及能解释它们的支撑指标，来组织自己的指标体系。到了 AI 时代，N 日留存率应该是一个<a href="https://dosi.datus.ai/parameterized-metrics/" rel="nofollow noopener">参数化指标</a>，没必要分别定义 `retention_7d`、`retention_14d` 和 `retention_30d` 三个指标。好的指标体系应该把派生指标、组合指标和参数化指标组织成一张紧凑的有向无环图（DAG），而不是列出一长串指标。

![好的指标体系是一张紧凑的 DAG。图中一侧把 retention_7d、retention_14d 和 retention_30d 分别列为独立指标，另一侧用 active_users 和 cohort_users 组合出一个参数化指标 retention(N)。](/images/ai-native-semantic-layer/compact-metric-dag-vs-metric-list.png)

### 语义层内部不做 RAG

好的语义层配合设计合理的指标体系，天然就能按需逐步展示信息。如果一家公司能把几千个指标精简到几十个，Agent 就可以先调用 `list metrics`，再查看相关维度，最后调用 `query metrics`。另一种做法是调优一套 [RAG](/blog/rag-data-engineering/) 系统，让它在成千上万的表和指标定义里做检索。对 AI 来说，前一种方式更自然。

这并不意味着 RAG 没有价值。Agent 层依然可以把语义模型组织成树或图，数据目录很大时也可以用混合检索。但检索逻辑不应该写死在语义层里。不同的 Agent 需要用不同的方式组织上下文，语义层应该专注于定义、规划、执行，以及保证结果正确。

这是我们做 DOSI 的第二个目标。增强语义层的表达能力，让指标体系本身保持精简、可组合、可信，再为本体层和 Agent 层提供稳定的数据。

### 结构化错误和清晰的归因边界

模型越来越强，除了看它能不能调用语义层，我们还得问一句，语义层给它的工具好用吗？

用 MetricFlow 时，我们经常遇到工具调用失败后返回一大段 Python 堆栈跟踪的情况。可要是把堆栈去掉，剩下的有用信息又寥寥无几。函数调用的输出里混进了大量无关信息，白白占用上下文。无论在校验、规划、编译还是查询阶段出错，语义层都应该返回稳定的错误码、简短的解释，以及有用的下一步建议。所以我们把<a href="https://dosi.datus.ai/errors/" rel="nofollow noopener">结构化错误</a>定为 DOSI 的一条基本要求。听起来很简单，但很多成熟产品到现在也没做好。我做了很多数据库方面的工作，知道这件事比看上去难。可一旦做好，Agent 和工具之间的交互就清爽多了。

**归因**也需要同样清楚的约束。问模型某个指标为什么变了，跑两次，它可能往两个方向探索，给出截然相反的解释。归因工具的边界必须明确。以维度归因为例，我们把它叫作 <a href="https://dosi.datus.ai/attribution/" rel="nofollow noopener">TermWise Attribution</a>。工具只检查支持下钻的维度，找出对指标变化量贡献最大的维度值，不会盲目地把所有维度扫一遍。

对于比率指标，可以用 LMDI 分解出分子和分母的变化各自对最终结果的贡献。其他算术表达式和基于窗口派生的指标，也需要各自的确定性方法。因果推断、A/B 测试、从本体图中提取特征、回归建模，解决的都是另外的问题，应该放在归因工具的上层来做。

这里说的归因，指的是贡献度分析。它回答不了所有的“为什么”。能确定怎么算的部分交给工具，方向还不明确的探索留给模型。模型依然可能有意外发现，但探索的起点应该是一张稳定的指标 DAG 和一组可信的结果。

## 指标要算对，也要靠人来判断好坏

这也是我们在客户环境中部署时学到的一课。有了好的语义层，Agent 就能帮忙写出格式正确、前后一致、可以执行的 Ossie YAML。过去每配一个指标，都要打开网页填 10 个字段，这套流程现在已经显得过时了。但 YAML 写对了，指标体系未必就设计得好。

哪些指标真正能指导业务？语义模型该用星型模型还是雪花模型？一个模型里应该放多少张表？Agent 和语义层能减少写 SQL 和 YAML 的工作量，可要做这些取舍，目前还替代不了人的判断。对于在企业内部发展了多年的 BI 系统，尤其如此。很多取舍都跟系统一路走来的历史有关。

我们开始向正在解决这类问题的团队开放 <a href="https://studio.datus.ai/overview" rel="nofollow noopener">Datus Studio</a> 的概念验证（POC）。这是一个基于 Datus Agent 和 DOSI 构建的 AI 原生数据开发平台。

## 总结与展望

在我们看来，优先为 AI 设计的语义层应该具备以下能力。

- 它首先是一个面向业务语义的 SQL 查询规划器。仅仅把 YAML 放进提示词里当上下文还不够。
- 当调用方从 BI 变成 Agent，语义层就进入了推理循环，编译性能也随之变得重要。
- 开放规范定义语义，运行时校验模型，针对不同数据库生成正确的 SQL。
- 确定性的指标计算和归因交给工具，开放式探索交给模型。
- 一个好的指标体系应该让指标更少，也更容易组合，避免不断增加固定的指标定义。

![AI 原生语义层的核心能力包括高性能 Rust 引擎、开放标准、可组合的指标、专为 Agent 设计的原生接口、归因工具、结构化错误、对多种 SQL 方言的支持和信息的渐进式展示。](/images/ai-native-semantic-layer/ai-native-semantic-layer-capabilities.png)

这就是我们做 DOSI 的原因。

最近，Apache Ossie 也在 `0.2.0.dev0` 版本中加入了[本体规范草案](https://github.com/apache/ossie/blob/main/ontology/ontology.md)。草案引入了业务概念、关系、规则，以及从逻辑模型到本体的映射。这个方向很重要，因为[本体](/blog/semantic-layer-vs-ontology-difference/)需要语义层作为可信的基础设施，仅仅用它给模型补充上下文还不够。

我们一直在密切关注这份草案，也已经开始把它用在客户的实际场景里。随着规范和我们的实现逐渐成熟，我们会分阶段发布 DOSI 的相关能力。

## 常见问题

### 什么样的语义层才算 AI 原生？

开放的语义规范，确定性的规划器、编译器和运行时，以及专为 Agent 设计的原生工具接口，这三者缺一不可。单有规范，定义可以迁移，却还不能执行。把 YAML 放进提示词，只能提供上下文，完成不了计算。校验模型、规划查询、把查询编译成正确的 SQL 方言，以及保证不同引擎上的结果一致，这些都是运行时的工作。

### 只有 Apache Ossie 还不够吗？

语义层需要开放标准，所以 Ossie 是很重要的一步。但现阶段，这个项目主要还是一套 YAML 规范和一些 Python 转换脚本。把指标定义搬到另一个 YAML 文件里，解决不了根本问题。定义可以迁移了，却还不能执行。详见[为什么 OSI 需要执行引擎](/blog/why-osi-needs-execution-engine/)。

### 为什么语义层的编译性能很重要？

因为调用方变了。对话式 BI 的用户问一个问题，服务编译一次查询，2 秒和 20 毫秒的差别，用户通常感觉不到。Agent 为了给出一个答案，可能要列出指标、查看维度、编译好几条查询、下钻、做归因，再检查中间结果。基于本体的探索，查询频率还要更高。语义层一旦进入推理循环，每一步都要花时间做转换。

### 为什么指标少一些反而更好？

指标目录之所以庞大，往往是因为把参数的不同取值固化成了独立指标。比如，原本用一个参数化指标就能表达的 7 日、14 日和 30 日留存率，被拆成了三个定义。看板还是静态的时候，这么做很合理，但每个固定定义也都限制了 Agent 能探索的范围。有位 Cube 用户定义了 7 日和 30 日留存率，等有人问起 3 月份的留存率，指标体系就表达不了了，只能回去直接写 SQL。用派生指标、组合指标和参数化指标构成一张紧凑的 DAG，就能用更少的定义回答更多问题。

### 语义层应该负责检索指标定义吗？

不应该。设计合理的指标体系本身就能逐步呈现信息。先调用 `list metrics`，再查看相关维度，最后调用 `query metrics`。对 AI 来说，这比针对数千张表和指标定义调优一套 RAG 系统更自然。检索、树、图和混合检索依然有价值，应该放在 Agent 层，因为不同的 Agent 需要用不同的方式组织上下文。

### 哪些事 Agent 还不能替我做？

哪些指标真正能指导业务，语义模型该用星型模型还是雪花模型，一个模型里应该放多少张表，这些还得人来决定。Agent 配合好的语义层，可以省去大部分手写 SQL 和 YAML 的工作，生成格式正确、前后一致、可以执行的 Ossie YAML。但 YAML 写对了，指标体系未必就设计得好，尤其是在企业内部发展了多年的 BI 系统里。

## 延伸阅读

- [为什么 OSI 需要执行引擎：语义交换与运行时](/blog/why-osi-needs-execution-engine/)——详细讨论规范与运行时各自的职责。
- [认识 DOSI：面向指标的 OSI 原生语义层](/blog/introducing-dosi/)——引擎编译什么，又该怎么调用。
- [Apache Ossie + DOSI：10 分钟为 AI Agent 搭建语义层](/blog/apache-ossie-dosi-quickstart/)——动手跑一遍本文介绍的方案。
- [DOSI 与 MetricFlow：OSI 原生运行时与以 dbt 为中心的运行时](/blog/dosi-vs-metricflow/)——同一份 OSI 模型，该怎么选运行时。
- [什么是语义层？](/blog/what-is-semantic-layer/)——了解语义层的基本定义。
- [为什么 AI Agent 需要语义上下文才能可靠地工作](/blog/why-ai-agents-need-semantic-context-to-work-reliably/)——为什么 Agent 的分析需要有语义依据。
- [基于语义层的本体：用 Apache Ossie 为 Agent 提供上下文](/blog/semantic-layer-based-ontology/)——在上述要求的基础上构建本体层。
- [Datus 九月更新：让语义层进入 Agent 的工作循环](/blog/semantic-layer-in-the-agent-loop/)——语义层如何在 Agent 的分析循环里做确定性校验。
