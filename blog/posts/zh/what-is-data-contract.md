---
title: "什么是数据契约？从定义、表结构校验到实际示例"
description: "数据契约让机器校验生产方与使用方对表结构、语义、质量和 SLA 的约定。了解常用工具、如何在写入前执行校验，以及数据工程 Agent 如何利用这些约定。"
lastmod: 2026-07-10
heroImageAlt: "介绍数据契约、表结构校验与应用示例的文章封面"
---

# 什么是数据契约？从定义、表结构校验到实际示例

## 要点速览

- **数据契约**为数据集明确规定接口，有版本记录，并由机器强制执行。除了表结构，它还涵盖语义、质量、SLA 和责任归属。
- 数据契约**将数据质量责任前移到生产方**，让下游使用方不再被迫为突如其来的变更善后。
- 校验发生在**问题数据落地之前**。可以在 CI/CD 中检查表结构，在数据流上使用 Schema 注册中心，或让输出结构发生偏移的 `dbt` 构建直接失败。
- 主流标准是 **Open Data Contract Standard（ODCS，开放数据契约标准）**，这是一套 YAML 规范，目前归属 Linux 基金会的 Bitol 项目。实践中还常用到 `dbt` 模型契约和 `datacontract.com` 规范。
- 契约描述**接口承诺提供什么**。Agent 还需要持续变化、因事而生的知识，例如已验证的查询、弃用说明和团队在实践中摸索出的连接规则。这两类信息相互补充。

**数据契约**是数据集生产方与使用方之间可由机器校验的约定，明确规定数据集的**表结构、语义、质量规则、数据新鲜度 SLA 和责任归属**。实际数据偏离承诺时，构建或数据管道就会失败。如果上游团队重命名某一列，或悄悄改变了“活跃”的定义，契约可以及早报错，避免问题悄无声息地传到下游。本文通过具体示例说明什么是数据契约、常用工具有什么区别，以及如何在引入 Agent 的数据技术栈中使用契约。

## 1. 怎样才算一份数据契约？

人们对这个词的用法很宽泛，有时指一份 JSON Schema 文件，有时甚至只是 Confluence 上记录愿望的页面。放到生产环境中，定义要严格得多：

> **数据契约**是一份有版本、机器可读的规范。它定义数据集的**结构**（字段和类型）、**语义**（每个字段的含义）、**质量要求**（是否允许空值、取值范围、唯一性）、**服务水平**（新鲜度、可用性、完整性）以及**责任归属**（谁生产数据，出问题联系谁），并接受**自动校验**，以便在使用方受到影响前发现违约情况。

其中最重要的是*可由机器校验*和*接口*。如果一份文档描述了表，却无法让不合规的构建失败，它就只是说明文档。契约治理的是生产方与使用方之间的**边界**：生产方可以自行决定如何构建表，但必须兑现对外承诺。这就像 API 契约把服务的内部实现与对外提供的接口分开。

| 数据契约*是什么* | 哪些东西*不算*数据契约 |
| --- | --- |
| 可由机器校验、能让构建失败的接口约定 | Wiki 页面或 Slack 上的口头约定 |
| 由**生产方**负责并发布的承诺 | 由使用方维护的数据清洗规则 |
| 表结构**加上**语义、质量、SLA 和责任归属 | 单独一条 `CREATE TABLE` DDL 语句 |
| 有版本管理和弃用策略的规范 | “当前有哪些列”的一次性快照 |

## 2. 为什么需要数据契约？从一次不兼容变更说起

一种典型的故障是，上游服务团队为了上线自己的功能，把 `user_status` 改名为 `account_state`，或把字符串状态值（`active`、`churned`）改为整数编码（`1`、`7`）。他们并不知道，有三个仪表盘、一个客户流失模型和一项财务对账任务都在读取这一列。数据管道照常加载新结构，没有报错。几天后，董事会材料中的数字对不上，问题才浮出水面。

数据契约就是为了让这条边界清晰可见，并让约定能够执行。“数据契约”一词大约在 2021 至 2022 年间流行起来。<a href="https://andrew-jones.com/blog/data-contracts/" rel="nofollow noopener">Andrew Jones</a> 于 2021 年 12 月撰文介绍 GoCardless 的实践，随后于 2023 年 6 月出版《Driving Data Quality with Data Contracts》。<a href="https://medium.com/paypal-tech" rel="nofollow noopener">PayPal</a> 于 2022 年介绍了数据网格项目中的契约实践，并在 2023 年 5 月将其数据契约模板开源，这也成为 ODCS 的起点。<a href="https://www.gartner.com/en/documents/hype-cycle-for-data-management" rel="nofollow noopener">Gartner《2025 年数据管理技术成熟度曲线》</a>把数据契约列为一种新兴机制，帮助逐渐去中心化的平台建立信任、落实治理要求。

根本变化在于**由生产方承担责任**。过去，数据团队在下游被动清理问题，既没完没了，又容易引发责任争议。数据契约把保障移到源头：生产方承诺数据结构和质量底线，平台在数据产出时执行校验。

## 3. 一份数据契约包含什么？看一个例子

一份完整的契约通常包含几个固定部分。下面按 **Open Data Contract Standard（ODCS）** 的风格给出一个精简示例，使用 YAML 编写，有明确版本，也可由机器校验。

```yaml
apiVersion: v3.1.0
kind: DataContract
id: orders-fact-v2
info:
  title: fact_orders
  version: 2.1.0
  owner: revenue-platform-team
  contact:
    channel: "#revenue-data"
schema:
  - name: fact_orders
    physicalName: fact_orders
    properties:
      - name: order_id
        logicalType: string
        required: true
        unique: true
      - name: net_revenue_usd
        logicalType: number
        description: "Order revenue after refunds, excluding tax and test accounts."
        required: true
      - name: order_status
        logicalType: string
        description: "One of: placed, shipped, refunded, cancelled."
quality:
  - property: net_revenue_usd
    rule: "value >= 0"
  - property: order_id
    rule: duplicateCount
    mustBe: 0
slaProperties:
  - property: freshness
    value: 24
    unit: hours
  - property: availability
    value: 99.5
    unit: percent
```

不同标准通常都包含以下内容：

- **表结构**：字段名、类型、是否必填及键。
- **语义**：每个字段*具体表示什么*。例如，`net_revenue_usd` 是扣除退款后的收入，不含税费，也不计入测试账户。单看 DDL 总是缺少这一层，而最昂贵的误读往往就发生在这里。
- **质量规则**：是否允许空值、取值范围、唯一性和引用完整性。
- **SLA / 服务水平**：数据新鲜度（例如每 24 小时内更新一次）、可用性和完整性。ODCS v3.1.0 新增了*可执行的* SLA，可以定时检查并监控结果。
- **责任归属与支持**：生产数据的团队、联系渠道，以及弃用和版本管理策略。

## 4. 怎样强制校验表结构？

契约只有在违规时能*让某个环节失败*才有意义。按介入时间从早到晚来看，常见的校验场景有三种。

### 构建时校验（转换层）

应用最广的例子是 `dbt` **模型契约**。在模型上设置 `contract: enforced: true`，并在 YAML 中声明列及其 `data_type`。构建时，dbt 首先执行**预检**，确认模型查询返回的列名和类型与声明完全一致，不要求列顺序相同。然后，它把列名、类型和约束写进提交给数仓的 DDL。如果转换的输出结构与声明不符，构建会在写表之前失败。

```yaml
models:
  - name: fact_orders
    config:
      contract:
        enforced: true
    columns:
      - name: order_id
        data_type: string
        constraints:
          - type: not_null
      - name: net_revenue_usd
        data_type: numeric
```

一个常见的误区是忽视了**约束能否强制执行取决于平台**。在 Snowflake、Redshift、BigQuery 和 Databricks 上，`not_null` 可以声明，也会执行；但 `primary_key`、`foreign_key` 和 `unique` *可以声明，却不会强制执行*。dbt 仅将它们记录为元数据，数仓不会拦截违规数据。Postgres 会执行上述全部约束；而 `check` 约束只有 Postgres 和 Databricks 会执行。模型契约也不适用于 Python 模型，以及 `ephemeral` 或 `materialized view` 物化方式。在指望 `unique` 保护数据之前，先查平台支持矩阵。

### 摄取时校验（流数据与 Schema 注册中心）

对于事件流，**Schema 注册中心**可以通过 Avro、Protobuf 或 JSON Schema 配合兼容性规则进行校验。一旦生产方消息的结构不符合已注册的 Schema，消息就会被拒绝；无效载荷不会进入消息主题，使用方自然也读不到。这是将检查“左移”得最彻底的方式：数据刚产出就接受校验。

### CI/CD 与监控中的校验（主动拦截与事后检测）

使用 <a href="https://datacontract.com/" rel="nofollow noopener">Data Contract Specification 及其 CLI</a>（由 INNOQ 发布、采用 MIT 许可证的规范）等工具，可以对契约运行 `lint`、`test` 和 `export`。把测试接入 CI，可能破坏契约的拉取请求就无法通过检查，这是**主动拦截**。<a href="https://www.soda.io/" rel="nofollow noopener">Soda</a> 或 <a href="https://greatexpectations.io/" rel="nofollow noopener">Great Expectations</a> 等工具则能根据契约阈值监控已经落地的数据，通过**事后检测**发现前面漏掉的问题。成熟的团队通常两者并用。

## 5. 数据契约与几个容易混淆的概念

| 概念 | 管什么 | 何时生效 | 谁负责 |
| --- | --- | --- | --- |
| **数据契约** | 生产方对使用方的完整接口（表结构、语义、质量、SLA） | 问题数据落地前 | 生产方 |
| **数据质量测试** | 对已有数据的一条断言 | 写入后 | 使用方或平台团队 |
| **Schema 注册中心** | 流消息传输格式的兼容性 | 消息产生时 | 平台团队 |
| **数据目录** | 数据发现：有哪些数据、存放在哪里 | 数据产生后 | 中央团队或共同维护的用户群体 |
| **语义层** | 业务指标的计算口径 | 查询时 | 分析工程团队 |

最值得分清的是**契约和测试**。[数据质量测试](/blog/what-is-data-catalog/)检查表中已有的数据，天然属于事后检测。契约则*在写入前检查结构和规则*，治理的是整个接口，范围超出单一列。测试在下游不可或缺，而契约把保障前移到了上游。

契约与[语义层](/blog/what-is-semantic-layer/)也有区别。契约承诺 `net_revenue_usd` 这一列存在、数值非负，含义是“扣除退款后的收入”。语义层规定不同查询*应如何计算*净收入，并在读取时统一执行这一口径。两者都涉及语义，但生效的边界不同：契约管表的交付，语义层管查询。契约也不同于[数据目录](/blog/what-is-data-catalog/)：目录帮助人们*找到*表，契约*约束*这张表必须兑现的承诺。

## 6. 2026 年的常用工具与标准

| 工具或标准 | 用途 | 执行方式 | 说明 |
| --- | --- | --- | --- |
| **ODCS（Bitol）** | 开放数据契约标准，使用 YAML 编写 | 由读取规范的引擎执行 | Linux 基金会 AI & Data 项目，源自 PayPal 模板；v3.1.0 发布于 2025 年 12 月 |
| **dbt 模型契约** | 在 dbt 模型上配置契约 | 构建时预检，并写入 DDL | 约束能否强制执行取决于平台 |
| **datacontract.com** | Data Contract Specification 及其 CLI | 在 CI 中运行 `lint` / `test` | 由 INNOQ 发布，采用 MIT 许可证；可导出到 dbt、JSON Schema 和 Avro |
| **Schema 注册中心** | 面向流数据的 Confluent、Apicurio 等工具 | 消息产生时校验 | 对事件而言，能最早拦截问题 |
| **Soda / Great Expectations** | 数据质量框架 | 写入后监控 | 负责事后检测，与契约配合可覆盖写入前后 |

目前影响最大的标准是 **Open Data Contract Standard**。它源自 PayPal 的数据契约模板，该模板于 2023 年 5 月开源。2023 年 11 月，**Bitol**（Linux 基金会 AI & Data 旗下采用 Apache-2.0 许可证的项目）发布了 ODCS 的首个版本。v3.0.0（2024 年 10 月）增强了对数据质量规则的支持。v3.1.0（2025 年 12 月）又加入属性间关系、更严格的 JSON Schema 校验和可执行的 SLA。由于契约是普通的 YAML 文件，团队可以在 Git 中管理版本，像治理代码一样治理契约，Agent 等自动化系统也就能直接读取和使用。

## 7. 数据契约与数据工程 Agent

数据契约与[数据工程 Agent](/blog/what-is-data-engineering-agent-2026/) 的交集很明确：契约提供关于数据集的**权威、机器可读的上下文**。Agent 要可靠地生成 SQL 或构建数据管道，恰好需要这些信息。

例如，Agent 在做 [Schema Linking](/blog/what-is-schema-linking/) 时，要把“上季度收入”映射到实际的数据列。如果契约已经说明 `net_revenue_usd` 是收入字段、该字段不计入测试账户，并且 `order_status = 'refunded'` 是有效的筛选条件，Agent 就有据可依，无须猜测。在引入 Agent 的[数据网格](/blog/what-is-data-mesh/)中，领域[子代理](/blog/subagents-domain-specific-data-agents/)可以直接把职责范围内的数据集契约作为核心上下文。例如，收入分析子代理读取 `fact_orders` 的契约后，就能知道每个返回数字对应的数据结构、业务含义，以及数据多久更新一次。

也要看到契约的边界。它记录的是接口中**稳定、已正式确定**的部分。实际生产中，一些变化快、针对具体问题的经验同样决定答案是否正确，却很难写进契约。例如，用哪段已验证的 Reference SQL 查“调价后流失的重度用户”，为什么 3 月后不能再用 `legacy_id` 连接表，或者为什么团队在两条连接路径中更信任其中一条。这些知识存在于契约之外，正是**可演进的上下文引擎**要保存的内容。这也是[上下文数据工程](/blog/contextual-data-engineering/)的观点：契约提供受治理的基础，团队积累的查询、弃用说明和反馈则在其上持续更新。可靠的 Agent 需要同时读取两者，通过契约了解正式承诺，通过积累的上下文判断组织今天真正信任哪些做法。

两者相互补充。契约明确生产方的交付边界，并让承诺可强制执行；上下文引擎让团队能够检索不断积累、持续更新的知识。数据契约不能替代可演进的上下文，有了可演进的上下文也仍然需要契约。

## 8. 如何引入数据契约：一份实践清单

1. **从最容易出问题的交付环节入手。** 先找出一个曾因上游变更给团队造成损失的数据集，为它写第一份契约，不必一开始就覆盖全部 4,000 张表。
2. **对外约定接口，给内部实现留出空间。** 把使用方依赖的内容纳入治理，生产方仍可以重构背后的实现。
3. **写明语义，补足类型信息。** `data_type` 能发现结构变化，字段说明则能避免代价高昂的误读。逐项写清每个字段的含义。
4. **尽早执行校验。** 优先考虑生产时的 Schema 注册中心校验，或构建时的 dbt 契约校验，同时保留事后监控作为兜底。
5. **明确版本与弃用规则。** 如果没有弃用策略，契约只是让不兼容变更换个地方发生。要明确旧版本的兼容期限。
6. **从第一天起就采用机器可读的格式。** 用 YAML（ODCS 或 Data Contract Specification）编写契约并纳入 Git，让 CI 和下游 Agent 都能读取。

## 结语

**数据契约**把生产方和使用方之间心照不宣的约定变成明确、有版本、可由机器强制执行的接口。表结构、语义、质量、SLA 和责任归属都能在问题数据扩散之前得到核对。它将责任前移，也为自动化系统提供了急需的权威、机器可读的上下文。不过，契约只能治理接口中已经正式确定的部分。一个答案是看起来合理，还是真正正确，往往取决于那些因事而生、不断变化的知识，这些知识也需要有地方保存。因此，在采用 Agent 的技术栈中，数据契约和可演进的上下文共同保障结果可靠。

## 常见问题

### 数据契约与数据质量测试有什么区别？

**数据质量测试**对已有数据作出断言，例如“`email` 不允许有空值”或“收入非负”。它在数据*写入后*运行，属于事后检测。**数据契约**范围更广，介入也更早：它规定生产方交付给使用方的整个接口，包括表结构、类型、语义、SLA 和责任归属，并在问题数据*落地前*执行。比如，让 `dbt` 构建失败、拒收流消息，或阻止拉取请求合入。测试可以查出错误的值，契约可以防止错误的结构和未经告知的变更。多数团队两者并用，用测试落实契约中的质量规则。

### 数据契约就是一份表结构定义吗？

不只是表结构。Schema（例如 `CREATE TABLE` 语句或 JSON Schema）描述字段名和类型。数据契约还规定语义（各字段的含义）、质量规则、新鲜度和可用性 SLA、责任归属，以及版本和弃用策略。尤为重要的是，这些约定会得到自动校验。表结构告诉你 `order_status` 是字符串；契约还告诉你哪些值有效、生产方承诺每天更新，以及出问题该联系谁。表结构只是契约的一部分。

### ODCS 是什么？由谁维护？

**ODCS** 全称 Open Data Contract Standard，是用 YAML 编写数据契约的规范。它源自 PayPal 的数据契约模板，于 2023 年 5 月开源，现由 **Bitol** 维护。Bitol 是 Linux 基金会 AI & Data 旗下采用 Apache-2.0 许可证的项目。Bitol 于 2023 年 11 月发布首版 ODCS，2024 年 10 月发布 v3.0.0，2025 年 12 月发布 v3.1.0，新增属性间关系、更严格的校验和可执行的 SLA。ODCS 使用普通 YAML 文件，能做版本管理，因此可以像代码一样治理，CI 管道和 Agent 也都能使用。

### 数据契约可以取代语义层或数据目录吗？

不能，它们分别作用于不同的边界。**数据契约**治理数据集的对外接口，即生产方承诺交付什么。**语义层**治理查询时如何计算业务指标。**数据目录**帮助人们发现有哪些数据可用。三者在语义上略有重叠，解决的问题却不同。成熟的平台通常同时使用三者：用目录发现数据，用契约落实生产方承诺，用语义层保持指标口径一致。

### 数据契约如何帮助 AI Agent 做自然语言转 SQL？

契约提供机器可读的权威上下文。Agent 在做自然语言转 SQL 或 Schema Linking 时，可以从契约中得知收入字段是 `net_revenue_usd`、该字段排除了测试账户，以及哪些状态值有效。有了这些依据，就不用猜测。实践中，契约覆盖的是上下文中*稳定*的部分；已验证的 Reference SQL、弃用说明、连接路径偏好等随业务变化的经验，则保存在可演进的上下文引擎中。可靠的 Agent 会读取两者：通过契约了解生产方的承诺，通过上下文引擎了解组织当前信任的做法。

## 相关文章

- [什么是数据网格？](/blog/what-is-data-mesh/)——了解契约如何落实“数据即产品”。
- [什么是数据目录？](/blog/what-is-data-catalog/)——区分数据发现与接口治理。
- [什么是语义层？](/blog/what-is-semantic-layer/)——比较指标治理与接口契约。
- [什么是 Schema Linking？](/blog/what-is-schema-linking/)——了解契约如何帮助 Agent 将业务概念映射到数据列。
- [什么是变更数据捕获（CDC）？](/blog/what-is-cdc/)——了解 Schema 漂移从何处发生，以及为何需要契约守住交付边界。
- [上下文数据工程](/blog/contextual-data-engineering/)——了解建立在契约基础之上、可持续演进的上下文。
