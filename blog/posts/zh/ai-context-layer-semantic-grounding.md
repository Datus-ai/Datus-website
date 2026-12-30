---
title: "AI Context Layer（AI 上下文层）：为什么 AI Agent 需要语义锚定"
description: "原始 text-to-SQL 靠猜。AI 上下文层（AI context layer）把 Agent 的答案建立在受治理的指标、关系和权限之上。读懂这套框架，也看清 Datus 在其中的位置。"
author: "Joanna He"
date: 2026-12-30
lastmod: 2026-12-30
heroImageAlt: "概念插画：一道发光的紫色透镜把散乱的数据碎片汇聚成一个清晰、可信的答案。"
head:
  - - meta
    - name: keywords
      content: "AI 上下文层, AI context layer, 语义锚定, semantic grounding, AI Agent, text-to-SQL, 语义层, 指标治理, Datus"
  - - meta
    - property: og:title
      content: "AI Context Layer（AI 上下文层）：为什么 AI Agent 需要语义锚定"
  - - meta
    - property: og:description
      content: "原始 text-to-SQL 靠猜。AI 上下文层（AI context layer）把 Agent 的答案建立在受治理的指标、关系和权限之上。读懂这套框架，也看清 Datus 在其中的位置。"
  - - meta
    - property: og:type
      content: article
  - - meta
    - property: og:url
      content: https://datus.ai/blog/ai-context-layer-semantic-grounding/
  - - meta
    - property: og:image
      content: https://datus.ai/logo_dark.svg
  - - meta
    - name: twitter:card
      content: summary_large_image
  - - link
    - rel: canonical
      href: https://datus.ai/blog/ai-context-layer-semantic-grounding/
---

# AI Context Layer（AI 上下文层）：为什么 AI Agent 需要语义锚定

## 要点速览

- **原始 text-to-SQL 让模型从表结构里猜你的业务规则。** 表结构只列出表、列和类型，却不会告诉你财务批准的是哪一种收入定义、哪条关联可用，或这个用户能看哪些行。
- **大多数问题出在三类失败上。** 指标歧义造出不同公式，粒度不匹配会通过关联扇出重复计数，权限边界则在所有查询共用一个数据库账号时悄悄失效。
- **AI 上下文层是语义层加上外围上下文。** 核心包含已认证的指标、维度、显式关联和访问策略；外层再加上业务词表、自然语言指引、已知排除项、血缘和外部上下文。
- **语义锚定换了模型的活儿。** 模型不再从零写 SQL，而是从受治理的对象里选择。编译器接着套用公式、粒度规则，以及（在支持的路径上）调用者的权限。
- **交付和评估把闭环补上。** MCP 给 Agent 一个标准入口，但它本身不执行权限；评估和回归测试则告诉你，这次模型或定义的改动有没有真的变好。

**AI 上下文层**是数据与 AI Agent 之间有治理的一层。它把已批准的指标和维度定义、可用的关联、当前调用者能看的行，以及理解答案所需的业务上下文交给 Agent。它要做的不是“根据这些表自由写 SQL”，而是“选出正确的受治理对象，编译，按策略执行，再把答案和依据一起带回来”。

<div id="1.-why-raw-text-to-sql-fails-in-enterprise-ai" class="legacy-heading-anchor" aria-hidden="true"></div>

## 原始 text-to-SQL 为什么会在企业 AI 中失败

原始 text-to-SQL 是问题到数字之间最短的路。Agent 拿到提示词和物理元数据——表、列、类型、键——自己写 SQL、跑查询。做 demo 时，它往往看起来很聪明。到了生产环境，面前是一大堆表、同一指标的几种说得通的算法，以及一个自信错误答案带来的真实后果。

核心问题很简单：表结构告诉你数据怎么存，不告诉你数据是什么意思。列名和类型不会说明财务批准了哪种收入定义，哪些客户算活跃 logo，或这个用户该套哪条地区过滤条件。模型可以把整张 schema 背下来，仍然漏掉所有让数字可信的业务决定。

<div id="1.1-when-the-model-fills-in-the-rules" class="legacy-heading-anchor" aria-hidden="true"></div>

### 模型怎么替你补上规则

没有一个可信的来源来回答这些问题，模型就会在每次请求里自己补。它挑一张表、拼一个公式、猜一条关联、编一个范围。同一个提示词跑两次，可能得到不同的 SQL；两个人用稍微不同的说法问同一个问题，可能拿到回答两个不同问题的数字。这就是我们说的“不受治理的推断”：每次回答，都是对从未写进表结构的规则重新解释一遍。这些[失败模式](/blog/why-text-to-sql-fails-without-a-semantic-layer/)不是模型不够强，而是结构问题。

<div id="1.2-three-ways-the-number-goes-wrong" class="legacy-heading-anchor" aria-hidden="true"></div>

### 数字出错的三种常见方式

有三类失败会反复出现。它们的机制不同，但都有一个很麻烦的共同点：SQL 能跑通，数字却是错的。

**指标歧义与公式漂移。** “收入”可能出现在好几个地方。bookings 表里也许放的是订单金额，`recognised_revenue` 台账记的是某个期间确认的收入，预先算好的 ARR 表里又是另一个数。三个都是真实存在、Agent 也拿得到的数据。没有一份已批准的定义，模型就可能挑错，或者把几种口径拼成一个新东西。就算今天挑对了，公式也会漂：模型、看板、两份提示词版本各自算出来的“收入”慢慢变成不同的东西。然后销售 VP 和财务 VP 对着相差几百万的两个数字，谁也拿不出一份能让对方信服的定义。

**粒度不匹配和错误的关联。** 粒度指的是一行到底代表什么。subscriptions 表可能是一个账户一个月一行；`invoice_items` 是每个发票行一行，而一张发票可以有很多行。直接关联，每个订阅行就会按匹配到的发票行数重复。对订阅收入做 `SUM`，同一个账户的同一个月的收入就被加了好几遍。查询照样能跑，结果看起来也挺合理，错误还能通过评审，因为每个表名和列名都是真的。

**权限边界失败。** 原始 text-to-SQL 用的，是 Agent 背后那个数据库连接的身份。这个账号可能看得到所有租户、地区和薪资行，即使提问的人没有这个权限。行级安全（row-level security，RLS）会加一个过滤条件，让调用者只读到自己范围内的行。可提示词里写“只显示我所在地区”，那还只是对模型的请求，不是访问控制。模型可以跳过它，也可以被绕过去。后果可能是一起隐私事故、一次跨租户泄露，以及一条说不清“谁看到了什么”的审计记录。

<div id="2.-what-an-ai-context-layer-is" class="legacy-heading-anchor" aria-hidden="true"></div>

## 什么是 AI 上下文层

AI 上下文层是原始数据和提问接口之间有治理的执行与上下文边界。这些接口包括 Agent、BI 工具、编码助手和 MCP 客户端。它把语义核心、业务上下文和交付方式放在一起。它不负责替这些客户端回答；它给它们一把把答案说清楚的工具。

数据源在下面，上下文层在中间，消费者在上面。好处是只有一条受治理的路径：Agent、BI 看板、API 和 MCP 客户端用的是同一批定义，不用各自从表结构里再猜一遍。

<figure><picture><source media="(max-width: 600px)" srcset="/images/ai-context-layer-semantic-grounding/context-layer-map-zh-mobile.svg"><img src="/images/ai-context-layer-semantic-grounding/context-layer-map-zh.svg" alt="示意图：原始数据源进入 AI 上下文层。该层包含语义层核心（指标、维度、显式关联、访问策略），外围还有业务词表、自然语言指引、排除项与规则、数据血缘和外部上下文；再交付给 AI Agent、BI 看板、编码助手和应用。" loading="lazy" decoding="async"></picture><figcaption>图 1. 语义层是确定性的核心。AI 上下文层在外面包上上下文、交付方式和业务规则，让 Agent 选对定义。</figcaption></figure>

<div id="2.1-the-semantic-layer-core-and-the-context-around-it" class="legacy-heading-anchor" aria-hidden="true"></div>

### 语义层核心，以及它外面的上下文

语义层核心是确定性的部分。它以代码持有已认证的指标和维度定义、合法的关联路径和访问策略：哪个表达式定义 `recognised_revenue`，哪个字段是 `region`，哪条关联可以用，哪条行过滤生效。语义层可以没有 Agent 也独立存在；[什么是语义层](/blog/what-is-semantic-layer/)讲的就是这一层。

AI 上下文层，则是自主 Agent 真正需要的那套更大包。它在核心之外加上业务词表、帮助选对指标的自然语言指引、测试账号和员工购买等已知排除项、数据血缘，以及通过 MCP 拿到的外部上下文。MCP 是 Model Context Protocol（模型上下文协议），一个开放标准，让 AI 客户端发现并调用工具或上下文服务。有了它，Agent 可以在发起指标查询的同一轮里读一条 Jira 工单或事故日志，所以它解释的不只是“变了什么”，还包括“为什么”。

| | 语义层核心 | AI 上下文层 |
| --- | --- | --- |
| 职责 | 定义并编译受治理的指标和维度 | 提供 Agent 选择、执行并解释受治理答案所需的一切 |
| 包含 | 已认证指标、维度、显式关联、访问策略 | 语义核心，加上词表、自然语言指引、排除项、血缘和外部上下文 |
| 范围 | 结构化的数仓查询 | 结构化查询、解释、发现与说明 |
| 边界 | 执行模型里的内容 | 不替代语义层，而是在其外包裹更宽的上下文 |

<div id="2.2-what-semantic-grounding-gives-the-model" class="legacy-heading-anchor" aria-hidden="true"></div>

### 语义锚定给了模型什么

语义锚定把“自由写 SQL”变成一道选择题：模型从一小套有类型的选项里挑。指标是受治理的定义，比如 `recognised_revenue` 或 `logo_churn_rate`；维度是标准属性，比如 `subscription_tier`、`region` 或 `created_at_day`；显式关联规定哪些关系路径合法，以及基数是多少；访问策略则在编译时按调用者加上过滤和掩码。

<figure><picture><source media="(max-width: 600px)" srcset="/images/ai-context-layer-semantic-grounding/semantic-grounding-flow-zh-mobile.svg"><img src="/images/ai-context-layer-semantic-grounding/semantic-grounding-flow-zh.svg" alt="示意图：用户提问；Agent 选择已认证的指标和维度；语义引擎编译公式、粒度与允许的关联路径；执行调用者的行列访问策略；返回带 SQL 和来源信息的结果。" loading="lazy" decoding="async"></picture><figcaption>图 2. 语义锚定把“从零写 SQL”换成“选受治理对象”。公式、关联路径、粒度和访问策略由语义引擎负责。</figcaption></figure>

| 原语 | 示例 | 它约束什么 |
| --- | --- | --- |
| 指标 | `recognised_revenue`、`logo_churn_rate` | 公式、过滤条件、聚合与时间逻辑 |
| 维度 | `subscription_tier`、`region`、`created_at_day` | 指标的合法切片、分组或过滤方式 |
| 显式关联 | 通过已批准路径把订阅与发票行关联 | 关系、基数与粒度变换 |
| 访问策略 | 根据调用者属性评估的行过滤或列掩码 | 一次请求能触及哪些记录和字段 |

当问题能对上这些对象，模型就选指标和维度，把编译交给引擎。这比从列名硬猜窄得多，也给出一个清楚的失败方式：如果没有已认证指标能匹配，正确做法是说清楚或请人补定义，而不是用原始列临时造一个。

<div id="3.-raw-text-to-sql-vs-semantic-metric-grounding" class="legacy-heading-anchor" aria-hidden="true"></div>

## 原始 text-to-SQL 与语义指标锚定：差别在哪

原始 text-to-SQL 和语义锚定，最后都可能落到数仓里的一条 SQL。区别不在于模型写不写 SQL，而在于定义和变换归谁管：是模型看着表结构即兴发挥，还是语义引擎按审阅过的定义编译。

| 维度 | 基于表结构的原始 text-to-SQL | 语义指标锚定 |
| --- | --- | --- |
| 主要机制 | 模型阅读表、列和样本，然后每次请求从头写查询 | Agent 选择已认证指标和维度；引擎用已声明的关联、粒度规则和策略编译 |
| 指标一致性 | 每条提示词、模型和运行都会重新推导公式；两个答案可能都是合法 SQL，却互相矛盾 | 一份已审阅定义服务所有消费者，`recognised_revenue` 和 `logo_churn_rate` 在每个客户端含义相同 |
| 执行准确率 | 取决于任务集、模型、表结构文档和查询；错误可能执行成功而不报错 | 在模型覆盖范围内的基准题上通常更高；衡量的是所选指标、过滤与粒度是否贴合问题，不是普适保证 |
| 安全执行 | 数据库连接能读什么就读什么；提示词指令不是控制 | 可以在编译期根据调用者属性解析策略；覆盖率取决于运行时与路径，数仓策略仍然重要 |
| 失败特征 | 有显眼的语法错误，也有沉默的错误逻辑；关联和过滤每次都要重算 | 仍可能选错指标或用过时定义；凡是编译器能证明安全的路径，结构化猜测和扇出会减少 |

### 独立研究和基准给出了什么证据

独立研究开始直接量化这个差距了。2026 年 IEEE Cloud Summit 的一篇论文，用合成企业 SaaS schema 上的 60 个业务问题，测了四个 LLM。在加入三层语义层——业务元数据词表、schema 关系映射、整理好的指标定义——之后，四个模型的执行准确率提高了 15.0–18.3 个百分点，结果在统计上显著（<a href="https://doi.org/10.1109/CloudSummit68932.2026.00049" rel="nofollow noopener">Ortiz et al., 2026</a>）。同年一篇 arXiv 预印本在 ClickHouse 的 Contoso 零售 schema 上做了配对实验：99 个问题，加上一份手写的语义层文档，三个前沿模型的分析判定通过率从 45.5–50.5% 升到 67.7–68.7%（<a href="https://arxiv.org/abs/2604.25149" rel="nofollow noopener">Rumiantsau 与 Fokeev，2026</a>）。具体的数字会随 schema、提示词、模型和评分方式变，但两项研究指向同一个方向。

不过先看清楚它们比的是什么。两项研究加的都是写在提示词里的语义上下文，不是可执行的语义层。arXiv 实验里的“语义层条件”，其实是一份 4 KB 的手写 markdown 文档，不是编译后的指标，也没有强制执行的关联。IEEE 论文里的语义层，也是元数据词表、关系映射和整理过的定义。把它们当作“语义上下文能减少歧义”的证据可以；别当成对编译期治理的测试。

原始表结构这边，最常被引用的基准是 BIRD。它经过同行评审，用的是又大又乱的真实数据库，只有原始表结构，没有语义层。论文里 GPT-4 的执行准确率是 54.89%，人类是 92.96%（<a href="https://arxiv.org/abs/2305.03111" rel="nofollow noopener">Li et al., 2023</a>）。截至 2026 年 12 月，<a href="https://bird-bench.github.io/" rel="nofollow noopener">BIRD 榜单</a>测试集最高是 83.62%——进步很快，但仍低于人类基线。这说明原始表结构的系统在快速变好。它说明不了模型选中的是不是你公司批准的那个业务定义。

<a href="https://spider2-sql.github.io/" rel="nofollow noopener">Spider 2.0</a>（ICLR 2025）测的任务更难，也更像企业里真实的工作。它有 632 个真实 text-to-SQL 工作流问题，数据库常常超过 1,000 列，分布在 BigQuery、Snowflake 等系统上。模型得自己探索 schema，处理不同的 SQL 方言和很长的上下文，读项目代码，还要真的执行查询。它跟 BIRD 不是同一种任务，别把两个榜单的分数摞在一起比。

此外还有一些独立测试，各自盯一个风险。TrustSQL 看模型该回答时回答、该拒答时会不会拒答；Dr.Spider 通过对数据库、问题和 SQL 做扰动来测稳健性；ScienceBenchmark 用的是复杂的真实科学数据库；LiveSQLBench 不断更新数据库和任务以减少数据污染，还覆盖 CRUD 和分析查询。按你在意的风险挑基准。上线前，再用自己的一批代表性问题跑一遍。

合起来看，这些证据支持的结论其实更窄：当一个问题真的落在受治理模型覆盖的范围内，把任务从“写 SQL”换成“选指标”，能绕开好几类错误。它没有给出一个通用准确率，也没有说明语义层能修好一个错误的模型。你需要问的是任务集、评分规则、覆盖率的分母，以及失败到底长什么样。

<div id="4.-what-has-to-hold-up%3A-definitions%2C-joins-and-security" class="legacy-heading-anchor" aria-hidden="true"></div>

## 哪些东西必须站得住：定义、关联和安全

上下文层要在三件事上站得住：定义说清楚这个数字是什么意思；关联规则说清楚哪些行能合、按什么粒度合；访问策略说清楚谁能读。三样缺一不可。指标定义得再漂亮，关联没管住，数也能被放大；关联写得再对，查询都跑在同一个共享账号下，也可能把别的租户的行露出来。

<div id="4.1-certified-metrics%2C-dimensions-and-ai_context" class="legacy-heading-anchor" aria-hidden="true"></div>

### 已认证的指标、维度与 ai_context

已认证的指标和维度，把业务里的说法变成机器能执行的定义。比如 `recognised_revenue` 或 `logo_churn_rate`，它们写在受版本控制的模型里，由负责的团队评审，然后被每个消费者复用。“已认证”说的是一种评审和归属状态，不是什么特殊的 YAML 关键字。表达式、过滤条件和时间逻辑放在同一个地方，而不是藏在某段提示词或某个看板的私有查询里。

模型还会带着一份“该怎么用这个定义”的说明。`description` 是给人看的一句话定义。`ai_context.instructions` 划出使用边界：算哪类客户，排除哪些账号，哪个相邻指标看起来很像但其实不对。同义词和验证过的示例问题也可以放在这里。这些元数据是在帮模型选对。它不负责执行过滤，过滤还是得由指标表达式实现。

[Apache Ossie](/apache-ossie/) 是这类语义模型的开放规范。下面这段遵循它的指标结构，只作示意，不是完整可执行模型：

```yaml
metrics:
  - name: logo_churn_rate
    description: >-
      Share of customer accounts (logos) active at the start of the period
      that are no longer active at the end of it.
    ai_context:
      instructions: >-
        A logo is a customer account, not a user or a contract. Use the
        approved monthly account snapshot and the opening active base.
        Exclude internal, employee and test accounts. Do not count a failed
        payment as churn until the subscription status is inactive.
```

一段 YAML 语法正确，也可能写进一条没人批准的规则。所以评审时不能只问“能不能解析？”，还要问“对这个客户范围、这个粒度，负责的人同不同意它叫 logo churn？”指标名只是个名字；定义、说明和测试才让它能被 Agent 可靠地使用。[一段完整的上下文搭建过程](/blog/build-ai-context-layer/)会让你看到来源和决定是怎么被记下来的，不只是最后的表达式。

<div id="4.2-explicit-joins-and-grain-protection" class="legacy-heading-anchor" aria-hidden="true"></div>

### 显式关联，挡住粒度陷阱

粒度（grain）是一行到底代表什么。还是前面的例子：subscriptions 是账户月粒度，一个账户一个月一行；`invoice_items` 是发票行粒度，一张发票好几行。按月订阅收入求和的指标，是定义在订阅粒度上的。不先聚合就直接 join 到发票行，分析的单位就变了。

问题叫扇出（fan-out）。一个账户有三张发票行时，按 `account_id` 直接 join，原来的一行订阅会被复制成三行。这时 `SUM` 会把同一份月收入算三遍。SQL 语法没错，数还是错的。除非模型说明了这段关系会把行数放大、指标必须先聚合，否则引擎根本没机会知道。

显式关联把这些知识写了进去。模型会声明哪些关系路径可用、两边分别是什么基数、合并前编译器要做哪种粒度变换。这样就不再依赖从外键名字猜关联键。而且这个决定可以审：关联写错还是会产生错 SQL，但这个错来自一个有名字、有版本的模型对象，而不是每次提示词现场拼出来的东西。

<div id="4.3-compile-time-security-and-multi-tenancy" class="legacy-heading-anchor" aria-hidden="true"></div>

### 编译期安全与多租户

编译期安全，就是在查询生成的时候、执行之前把策略加上。面对一个请求，引擎读取可信的调用者属性——租户、地区、角色或权限——再注入过滤条件或掩码。行级安全会加一条 `tenant_id = 'org_8921'` 这样的条件，列掩码把敏感字段遮住，租户隔离通过限定范围的连接、schema 或行策略，把一个客户的数据和其他客户分开。还有一个容易忘记的点：过滤要在聚合之前生效。公司整体的百分比算出来以后，再按地区筛是没用的。

真正麻烦的是身份。如果所有请求都跑在同一个共享服务账号上，按数据库用户评估的数仓策略，过滤的是那个服务账号，不是提问的人。应用或执行网关必须把可信的调用者身份传到执行点；或者让数仓通过一种受支持的方式拿到最终用户的身份。无论如何，租户 ID 都不该由模型自己选。

覆盖率也要说清楚。访问控制能管到哪，取决于工作负载和运行时路径：经过策略引擎编译的指标可能被过滤，但原始 SQL、看板、缓存结果、定时任务或导出可能走别的路。数仓策略仍然重要，最小权限凭据也仍然重要。每条读取路径，都拿两个本该看到不同数据的用户测一遍。

| 环节 | 需要回答的问题 | 控制示例 | 光靠它保证不了什么 |
| --- | --- | --- | --- |
| 已认证的指标与维度 | 这个数字是什么意思？ | 已评审的指标表达式、`description` 与 `ai_context` 指引 | 定义是否由正确的负责人批准，或源数据是否正确 |
| 显式关联与粒度 | 哪些行以什么粒度合并？ | 关系与基数声明，以及能识别粒度的聚合 | 声明的关系反映了业务流程；仍需负责人判断 |
| 编译期安全与租户隔离 | 谁可以读哪些行和字段？ | 根据调用者属性施加的行过滤、列掩码与租户范围 | 覆盖每一条运行时路径，或数仓策略可以省略 |

<div id="5.-delivery-and-verification%3A-mcp%2C-provenance-and-evals" class="legacy-heading-anchor" aria-hidden="true"></div>

## 交付与验证：MCP、来源信息与评估

<div id="5.1-mcp-standardizes-the-interface%2C-not-the-control" class="legacy-heading-anchor" aria-hidden="true"></div>

### MCP 统一的是接口，不是权限

MCP 给 AI 客户端提供了一条统一的路，去发现并调用上下文服务，不用给每个助手单独写一套集成。有了它，一个受治理的模型可以同时服务 IDE 里的 Agent、聊天助手或内部应用，谁都不用再自己找一遍模型。共享的是接口；内容和策略仍然在服务端。

具体有哪几个工具、叫什么名字，是实现细节。`pickModel`、`pickTopic`、`getData` 只是某一种设计，不是必须实现的端点。一个有用的服务应该让客户端看到自己授权范围内的模型和主题，再缩小到相关指标，执行一个受支持的请求，并把来源信息带回来。

来源信息（provenance）应该是答案的一部分，不是一条可有可无的日志。一份有用的响应会写清楚用了哪些指标、模型版本、维度、过滤条件、SQL 方言，以及服务端能报告的任何策略决定。有了这些，分析师才能复现数字，评审的人才能检查定义，Agent 才能解释失败。

MCP 还有一层安全提醒。传输方式统一了，不代表一个已接入的客户端就会自动继承另一条路径的权限边界。服务端仍然要验证调用者，检查对方能用哪些工具和模型，套上行列策略，拿不准的时候直接拒绝执行（fail closed）。客户端还是取决于自己出示的身份和凭据，数仓策略也还是最后一道防线。

<div id="5.2-evals-and-regression-before-merging-a-model-change" class="legacy-heading-anchor" aria-hidden="true"></div>

### 在合并模型变更之前做评估与回归

会回答企业数据问题的 Agent 已经是生产系统了，所以每项改动都得测。评估（evals）就是自动化的回归套件：一批有代表性的自然语言问题，配上已知正确答案或参考 SQL，再注明应该得到的指标、过滤条件、粒度和行范围。不能只测正常问题，也要放含糊的问题，和系统本来就该拒绝的问题。

当有人改了语义模型、动了 `ai_context` 或调了工具，就用这个分支去跑套件。把结果和基线对比，再看要不要合并。每个失败按类型归类：指标选错、漏了过滤、粒度错、同义词没映射、缺关联路径，或者权限边界没守住。

要检查答案对不对，也要检查有没有用对已认证定义、时间窗口和调用者范围。再加一些超出模型覆盖范围的问题——遇到这种题，正确的反应是追问或报告缺少定义。不然测试反而会奖励“自信瞎猜”。模型、提示词、连接器或策略一改，就要重跑。

评估只能对一个样本负责，不能当证明。每次有人纠正了一个答案，就把它收成候选用例，和基线比一比，并且把失败的例子留着。上下文就是这样一点点变好的，而不是变成一堆没人验证过的断言。

<div id="6.-what-an-ai-context-layer-does-not-fix" class="legacy-heading-anchor" aria-hidden="true"></div>

## AI 上下文层解决不了什么

它不会让源数据变正确，也不会替团队决定归谁管。比如 bookings 表和收入台账因为管道漏掉了迟到事件而差了一截，把定义管好只会让这个缺口更容易看见，不会自动补上。一个 logo 到底算取消、没续约，还是只是逾期未付，总得有人拍板。`ai_context` 可以把这个决定写下来，不能代替做决定。数据质量检查、对账和明确的负责人，仍然是另外的工作。

它也不能覆盖所有问题，或者让安全工作消失。大多可能被问到的问题，根本不会有已认证指标。这时候正确的回答是承认缺口、请人澄清，或者转给分析师。访问控制能覆盖到哪里，取决于运行时和路径。每多一个 Agent、看板、导出或 API，就多一条要测的路。

它也不能把模型这一层拿掉。提示词写得差、模型偏弱，或者术语有歧义，还是可能选中错的已认证指标。评估、受限制的工具面，以及一条明确的“答不了”路径，能降低风险。它们不能把解释这件事变得完全自动。

<div id="7.-how-datus-maps-to-the-ai-context-layer" class="legacy-heading-anchor" aria-hidden="true"></div>

## Datus 如何对应 AI 上下文层

Datus 是本文这套架构的一种实现，不是唯一的做法。它给自己的定位，是建在客户自有数仓上的企业数据上下文层：底层是 Apache Ossie 语义模型和本体。Apache Ossie 提供数据集、关系、维度、指标和 `ai_context` 的开放模型，本体则在上面加了业务概念和关系。数仓还是客户自己的，受支持的查询也还是在数仓里执行。

Datus Agent 是 Apache 2.0 开源组件，帮分析工程师利用已有知识——数仓元数据、SQL 历史、文档——来建模和改模型。它的任务是辅助编写，不是自动给你一个正确答案：对外提供的定义，仍要有人看过。Dosi 校验兼容的 Apache Ossie 模型，把受支持的指标请求编译成 16 种方言的原生 SQL。校验和编译能减少瞎猜结构的情况，但证明不了选中的指标就是正确的业务定义。

上下文引擎比语义层走得更远。物理目录（catalog）和逻辑主题树——领域、主题、子主题——把“有哪些数据”和“团队平时问什么”组织起来。Reference SQL、业务规则和用户反馈，记下团队实际上是怎么回答问题的。这些东西会变：一次被纠正的查询、一条审过的规则、一个被否掉的建议，都可以影响下一次请求，而不是留在某段聊天记录里。

外部 Agent 通过 Dosi 的 MCP server 和 Datus 的 MCP 支持来访问定义。客户端可以找一个模型或主题、请求一个指标，然后拿到结果以及对应的 SQL 和来源信息。[Dosi MCP 指南](/blog/dosi-mcp-semantic-layer-for-agents/)展示了服务端开放的工具面。具体工具会随版本不同而变化。关键是：选哪个模型、指标范围是什么、在哪执行查询，这些决定都发生在连接的服务端这一边。

Datus Studio 的 SQL Policy 用服务端解析出来的用户属性，给受支持的 SQL 和 Dosi 指标查询加行过滤与列掩码。在这些路径上，这是一个真实的控制点，但不等于每条连接、每个产物都被覆盖了。覆盖率取决于运行时和路径，数仓策略也还得复核。[行级安全指南](/blog/row-level-security-ai-analytics/)讲了怎么拿直接查询、指标请求、看板和导出，针对你想要的边界做测试。

校验和评估也属于同一个循环。Datus 支持语义模型校验，也让反馈和 Reference SQL 回到上下文里。[语义模型校验](/blog/semantic-model-validation/)的示例说明了，一个模型就算能解析，也未必和数仓里的数据对得上。这些都不构成什么通用准确率承诺：结果取决于定义、问题、数据和运行时路径。

Datus 是已有语义层的补充，不是替代。如果你们已经用 Cube、MetricFlow 或数仓自带的语义视图在提供指标，完全可以保留那条路，只在需要更多上下文、建模协助或 MCP 交付的地方试试 Datus。如果 BI 需求很小、很临时，可能还不需要一个完整的上下文层项目。更适合先找一个反复出现、定义又有争议的问题，从那里开始。

<div id="8.-the-ai-context-layer-mental-model" class="legacy-heading-anchor" aria-hidden="true"></div>

## AI 上下文层的思维模型

整个论证，说到底就是分工。模型负责理解问题、在受治理的选项里做选择。语义层负责公式、维度、关系和编译。访问层负责调用者能看什么。数仓负责执行。评估负责检查结果。少了哪一层，模型就会用自信的猜测把那段补上。

原始 text-to-SQL 把所有这些决定都塞进一条提示词。上下文层把它们摊开来：不只有指标目录，还有业务词表、排除项、血缘、外部上下文和调用者自己的范围。安全是执行时生效的控制，不是模型的某种属性。MCP 是交付接口，评估则把学到的东西送回定义。

| 关注点 | 要记住的检查 |
| --- | --- |
| 原始 text-to-SQL 的风险 | Agent 在写 SQL 之前，能否说出已批准的指标、关联和行范围？ |
| 上下文层是超集 | 除了可执行定义，我们有没有词表、指引、排除项、血缘和外部上下文？ |
| 语义锚定 | 请求是否映射到已认证指标和维度，而不是临时发明的公式？ |
| 安全 | 调用者的行列范围，是否在这条具体路径上被强制执行并测试过？ |
| MCP 交付 | 客户端拿到的是否是限定范围的模型，服务端是否按调用者做了授权？ |
| 评估 | 在模型、提示词或策略变更发布前，有代表性的测试集是否通过？ |

从请求到可验证答案，最短的流程是这样：请求带着可信的调用者身份进来；Agent 选一个模型和主题；它把问题映射到已认证指标和维度，找不到匹配就直说；语义引擎按显式关联和粒度规则编译；访问层算出范围；数仓执行查询；服务端把来源信息一起返回。评估里拿结果和已知正确答案比，再把纠出来的问题变成新的上下文和测试。

只要有一步缺了，系统还是能给你一个看起来挺合理的数字。上下文层要做的，是让这一步“看得见”：报错、反问、一个没过的评估。别让模型悄悄替你补上。

一句话：语义层不只是文档。对 AI 分析里结构化的那部分，在它覆盖的范围内，它是确定性的控制平面。

## 结论

讨论到这里，其实不是在选原始 text-to-SQL 还是完全不要 SQL。真正的问题是：业务含义、粒度和权限放在哪里。用原始表结构提示词，这些决定就交给模型，而它们出错时，答案可能藏在一段跑得通的查询里。AI 上下文层把它们放进一个有治理的边界，用 Agent 需要的上下文包住语义核心，再用证据和测试把这些东西亮出来。该在哪里建？就建在那些重复出现、又真正有后果的问题上。同时，对它到底覆盖了什么，要说清楚。

## 常见问题

### AI 上下文层和语义层是一回事吗？

不是一回事。语义层是核心：已认证的指标、维度、显式关联和访问策略。AI 上下文层是围在它外面的更大一层，补上业务词表、自然语言指引、排除项、血缘和外部上下文，再把这些交给 Agent。已经有语义层的团队，已经拿到了核心；上下文层是在它外面搭起来的那一层。

### 原始 text-to-SQL 总是错的吗？

不是。schema 简单又熟悉、问题只是低风险探索时，能干的模型也可能写出正确的 SQL。风险会在这些问题上变高：问题反复出现、定义有争议、关联跨了粒度，或者访问规则要看提问者是谁。这种时候，原始表结构提示词会把业务规则留给每一次请求现场推断。应该用自己的问题测一测，别假设某个基准数字会自动搬到你这里。

### 只靠 MCP 就能执行权限控制吗？

不能。MCP 是让客户端和服务端交换上下文、调用工具的接口标准。它能帮一个受治理的模型同时服务多个客户端，但服务端仍然要验证调用者、授权工具、限定返回范围并附上来源信息。一个接进来的客户端，不会自动继承另一条路径上的所有控制。数仓策略也仍然重要。

### 团队该怎样衡量语义锚定是否有效？

先准备一套有代表性的评估题，里面有已知答案或参考 SQL，并且覆盖正确的指标、过滤条件、粒度和访问行为。拿它跑一遍基线，再跑一遍改了模型的分支。然后重点看失败的类型，而不是一个总分。模型、提示词、连接器或策略变了，就重跑。结果取决于具体任务和模型，所以没有一个放之四海而皆准的准确率。

### Datus 适合放在哪里？

Datus 是这套架构的一种实现。它把客户数仓之上的 Apache Ossie 语义模型和本体，与 Datus Agent 的辅助建模、Dosi 的校验与 SQL 编译、更宽的上下文引擎（目录、主题树、Reference SQL 与反馈）、MCP 交付、SQL Policy、验证与评估放在一套系统里。它和已有的语义层互补，不是替代。

### BI 需求很小，也需要完整的上下文层项目吗？

不一定。负责的人、定义、血缘、测试和策略评审都要花精力，得值回这份成本。如果问题很少、很临时、风险也低，更简单的表结构上下文加人工评审可能就够了。可以先从那个反复出现、又关系到财务或合规的问题入手。等定义和控制证明有用，再扩展。

## 相关文章

- [为什么 text-to-SQL 离不开语义层](/blog/why-text-to-sql-fails-without-a-semantic-layer/)——更详细的失败模式与基准解读。
- [什么是语义层？](/blog/what-is-semantic-layer/)——指标、维度和关联如何构成确定性核心。
- [用 SQL、文档和数据模型搭建 AI 上下文层](/blog/build-ai-context-layer/)——从来源证据组装上下文的一整套步骤。
- [面向 Agent 的 Dosi MCP 语义层](/blog/dosi-mcp-semantic-layer-for-agents/)——Dosi MCP 服务如何向 Agent 暴露语义模型。
- [面向 AI 分析的行级安全](/blog/row-level-security-ai-analytics/)——跨查询路径、看板和导出测试 RLS。
- [语义模型校验：数仓和模型说的是同一件事吗？](/blog/semantic-model-validation/)——用底层数据检验模型自己的声明。
