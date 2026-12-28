---
title: "用语义层支持 ChatGPT 数据分析"
description: "让 ChatGPT 按团队统一的指标口径分析数据。通过一个零售案例，了解 Datus 和 DOSI 如何提供经过审阅的业务定义，让 Data 插件据此生成报告和看板。"
lastmod: 2026-12-28
heroImageAlt: "ChatGPT 根据 DOSI 提供的统一指标定义进行数据分析的对话示意。"
---

# 用语义层支持 ChatGPT 数据分析

## 内容摘要

语义层让 ChatGPT 和业务团队用同一套口径分析数据。团队可以用 Datus 构建和审阅语义模型，由 DOSI 执行支持的查询。配置好经过授权的连接后，ChatGPT 的 Data 插件可以基于查询结果开展分析，生成报告和看板。

## 从业务问题到可以核查的答案

“哪些客户符合 Premier 会员计划的条件？”要回答这个问题，得先知道哪些订单算数、退货怎么影响利润，以及客户要满足哪些条件才有资格入选。单看数据库里的字段名，很难确定这些规则。OpenAI 在 Data 插件指南中建议，连接数仓时也配好语义层。

团队先把规则写入语义模型，核对后再交给语义引擎查询。ChatGPT 拿到结果，就能解释某位客户为什么入选、继续回答追问，或把结论整理成报告。即使把报告换成看板，背后的指标口径也应保持一致。

## 为什么连上数据库还需要业务定义

连接数据库解决的是数据访问问题。[语义层](/blog/what-is-semantic-layer/)则让团队约定指标、维度和业务对象之间的关系，并提供查询这些定义的方式。分析师每次向 ChatGPT 提出新问题时，都可以沿用已有的定义。

OpenAI 的 <a href="https://help.openai.com/en/articles/20001518-using-the-data-plugin-in-chatgpt-work-and-codex" rel="nofollow noopener">Data 插件指南</a>建议提供权威的业务定义和查询。OpenAI 还在<a href="https://openai.com/index/inside-our-in-house-data-agent/" rel="nofollow noopener">内部数据 Agent 的工程实践</a>中写到，表关联、筛选条件、空值处理和业务上下文缺失都可能让分析出错。这篇实践介绍的是 OpenAI 自用的工具。它给分析团队的启发是，即使 SQL 能运行，仍要检查其中隐含的业务假设。

以客户贡献利润为例，原始数据中可能同时有订单金额、退款金额、商品成本、运费和支付手续费。两条 SQL 都能运行，其中一条扣了运费，另一条没扣，或者两条 SQL 把退款归到了不同月份。两张图看起来都合理。要据此决定谁能获得会员权益，团队得先统一计算方式和统计范围。

“高价值客户”也有多种理解。业务团队可能关心销售额、贡献利润、未来潜力，或已有会员等级。即便算对了其中一项，也可能答错了问题。语义层能减少歧义，分析时仍要确认提问者的意图，以及所选指标是否合适。

## 分清业务建模、查询执行和结果展示

一份报告里的数值有争议时，可以沿着三条线索排查。业务定义是否符合要求？查询范围是否正确？报告是否准确解释了结果？此外，查询和分发各有自己的权限要求。

| 分工 | 提供什么 | 审阅时要确认什么 |
|---|---|---|
| 业务建模 | 指标名称、实体关系、适用范围和业务规则 | 模型是否准确表达了团队认可的口径？ |
| 语义执行 | 查找定义、发起查询、生成 SQL 并返回结果 | 指标和统计粒度是否符合本次问题？ |
| 分析与展示 | 解释、追问、报告和看板 | 结论是否有返回的数据支撑？ |
| 访问与分发 | 身份、数据源权限和分享范围 | 这个人能查询这些数据吗？能收到这份报告吗？ |

Datus 可以帮助团队把业务知识和数据源的表结构整理成可供审阅的语义模型。DOSI 负责语义执行，校验兼容 Apache Ossie 规范的定义，把支持的查询请求编译成数仓 SQL。ChatGPT、Datus Agent 和其他兼容的客户端都可以使用这份模型，无需各自维护一套 Premier 资格规则。

<picture><source media="(max-width: 600px)" srcset="/images/chatgpt-data-analysis-semantic-layer/shared-model-flow-mobile-zh.svg"><img src="/images/chatgpt-data-analysis-semantic-layer/shared-model-flow-zh.svg" alt="团队在 Datus 中把业务知识整理成语义模型，经审阅后由 DOSI 提供查询，ChatGPT Data 用结果生成报告和看板。" loading="lazy"></picture>

如果问题需要沿着业务关系查找数据，本体可以描述其中的概念和关系路径。例如，客户下单，订单包含商品明细，退货影响客户贡献利润。这些关系有助于 Agent 找到相关对象。至于某笔退款是否应计入本期，还要看指标定义中的计算规则。

## 用 Datus 构建和审阅模型

先选一个团队反复遇到的问题，找出回答它需要的证据。把业务文档、数据源表结构、已有 SQL 和数据转换脚本放在一起看，往往能发现同一条规则的不同侧面。文档写明政策，生产查询则能看出报表实际排除了哪些订单、统计周期在哪里截止。

Datus Agent 可以辅助起草模型，具体流程见<a href="https://docs.datus.ai/dev/subagent/semantic_modeling/" rel="nofollow noopener">语义建模指南</a>。当文档与历史查询的口径有出入时，应当把差异列出来，请业务负责人确认哪种解释适用于这次分析。

以虚构零售商 Northstar 为例。申请 **Premier A** 的客户需要同时满足三个条件。

- 客户贡献利润至少为 3,000 美元。
- 符合要求的已交付订单至少有 6 笔。
- 订单退货率不超过 20%。

模型按交付日期统计，从 2025 年 9 月 20 日起，截止到 2026 年 9 月 20 日之前。测试订单、员工购买和无法确认客户身份的订单不参与计算。相关数据也沿用这个范围。

有了这份定义，查询 Premier 客户时，可以直接核对取消的订单是否计入，避免用订单总额代替客户贡献利润。贡献利润还涉及退款、商品成本、可收回的商品成本、发货运费、支付手续费和退货处理费。业务负责人可以在团队采用候选名单前逐项审阅这些规则。

把审阅后的模型纳入版本管理，再与可信的基准结果对照。公开的 <a href="https://github.com/Datus-ai/Datus-website/tree/ec48ce6c39d066612d96ea290e435584fe05798d/blog/public/examples/dosi-northstar" rel="nofollow noopener">Northstar 示例</a>包含模拟数据表、语义模型、本体、独立的基准 SQL 和结果记录。复现时要留意，DOSI 负责筛选客户，示例另外用 DuckDB SQL 汇总入选客户的数据。

## 让 ChatGPT 使用审阅过的模型

ChatGPT 所在的工作区需要能够连接语义查询工具，用户也要有相应的数据源权限。仅把模型文件放在个人电脑上，云端对话无法直接读取。DOSI 的 <a href="https://dosi.datus.ai/agents/mcp-server/" rel="nofollow noopener">MCP Server 指南</a>介绍了本地 stdio 和 Streamable HTTP 两种接口，部署时要根据客户端选择。

按照 OpenAI 的<a href="https://help.openai.com/en/articles/12584461-connecting-custom-mcp-servers-in-chatgpt" rel="nofollow noopener">自定义 MCP 连接要求</a>，检查服务地址或隧道、身份验证和工作区审批。再用实际使用者的账号确认工具可见、数据源可访问。在本地编程 Agent 里安装插件，和在 ChatGPT 工作区中配置连接，是两项独立的操作。

<section id="try-northstar" class="northstar-cta" aria-labelledby="northstar-title">
<h3 id="northstar-title">用 ChatGPT 核对 Premier A 客户名单</h3>
<p>下载 <a href="/examples/data-ontology-example/northstar-ontology-example.zip" download>Northstar 示例包（ZIP）</a>，解压到新文件夹。先为 Python 3 安装 <code>duckdb</code> 包，再按<a href="https://dosi.datus.ai/install/">安装指南</a>配置 <a href="https://github.com/Datus-ai/dosi-dist/releases/tag/v0.2.2">DOSI CLI 0.2.2</a>，确保能在终端运行 <code>dosi</code>。</p>

```northstar-prompt
@Data 如果当前会话可以使用 Data，请直接开始下面的分析。如果还没安装，请先指导我打开插件目录（Plugins），找到 Data，点击「安装插件」（Install plugin），再提醒我回到会话选择 Data。如果工作区限制安装，请告诉我需要向管理员申请什么权限。等 Data 可用后再开始。

请用 Northstar 的模拟数据查出符合 Premier A 条件的客户。示例包：
https://datus.ai/examples/data-ontology-example/northstar-ontology-example.zip

进入本机刚解压的 northstar-ontology-example 目录。在 macOS 或 Linux 终端运行 dosi --version。如果找不到命令或版本不是 0.2.2，用以下命令把该版本安装到示例目录：
curl -fsSLo install-dosi.sh https://dosi.datus.ai/install.sh
DOSI_VERSION=0.2.2 DOSI_INSTALL_DIR="$PWD/.dosi/bin" XDG_DATA_HOME="$PWD/.dosi/share" sh install-dosi.sh
export PATH="$PWD/.dosi/bin:$PATH"
dosi --version

确认显示 dosi 0.2.2 后，在同一个终端继续。使用已安装 duckdb 包的 Python 3。如果当前工作区有权访问本地终端和示例目录，请运行：
python3 setup_demo.py --database northstar.duckdb
python3 verify.py --db northstar.duckdb

如果没有这些权限，请指导我在本地终端完成上述步骤，等脚本显示 PASS 后，提醒我上传刚生成的 verification.json。请根据其中的 eligible_query 结果列出每位入选客户的姓名、贡献利润、合格订单数和订单退货率，并注明查询依据。

请用中文回复。
```

<p>第一次使用 Data？打开插件目录（Plugins），选择 Data，点击<strong>「安装插件」（Install plugin）</strong>。如果工作区限制安装，请联系管理员为你的角色开放 Data。<a href="https://help.openai.com/en/articles/20001518-using-the-data-plugin-in-chatgpt-work-and-codex" rel="nofollow noopener">查看 OpenAI 安装指南</a>。</p>
<p>如果链接打不开，请在 ChatGPT Work 或 Codex 中新建会话，选择 Data。若输入框为空，复制上面的提示词并粘贴即可。</p>
</section>

DOSI 的 <a href="https://dosi.datus.ai/mcp/" rel="nofollow noopener">MCP 参考文档</a>列出了查找、预览和执行查询的工具。Agent 可以先找到指标或数据集，读懂定义，再发起支持的查询。如果配置了本体，概念描述和关系路径还可以帮助 Agent 判断问题涉及哪种关联。审阅者可以分别核对模型、查询和返回结果。

下表是 Northstar 在固定统计范围内的基准结果，使用虚构数据，供复现时对照。

| 客户 | 贡献利润 | 合格订单数 | 订单退货率 |
|---|---:|---:|---:|
| Maya Chen | $7,325.24 | 8 | 12.50% |
| Daniel Brooks | $3,308.16 | 7 | 0.00% |
| Sofia Rivera | $3,188.49 | 6 | 16.67% |

这时可以追问一句，“Lucas Martin 为什么没有入选？”他的贡献利润为 5,415.29 美元，合格订单有 9 笔，但订单退货率达到 33.33%，超过了 20% 的上限。一个有依据的回答应当指出这项差距。仅凭这张表，还无法解释 Lucas 退货的原因，也不足以建议团队修改会员政策。

## 用同一份结果生成报告和看板

OpenAI 的 <a href="https://help.openai.com/en/articles/20001518-using-the-data-plugin-in-chatgpt-work-and-codex" rel="nofollow noopener">Data 指南</a>介绍了如何生成交互式看板和报告，以及如何通过追问继续调整。给管理层看的报告可以先列出入选名单。运营团队则可能更希望在看板上逐个比较客户的贡献利润、订单数和退货率。

两种形式都要说明资格规则、统计窗口和筛选范围。只展示三位入选客户时，图表标题也要写清楚汇总值只覆盖这三人。

```text
请把核对过的 Northstar 结果整理成一份业务评审报告和一张看板。
两份材料都沿用相同的 Premier A 定义和统计窗口。

列出入选客户、贡献利润、订单数和退货率，解释 Lucas 未入选的原因。
附上指标定义和数据范围。采用浅色布局，以紫色突出重点。
请沿用模型中的计算方式，不要另行计算收入或利润。
```

<picture><source media="(max-width: 600px)" srcset="/images/chatgpt-data-analysis-semantic-layer/report-dashboard-example-mobile.png"><img src="/images/chatgpt-data-analysis-semantic-layer/report-dashboard-example.png" alt="同一组 Northstar 样例数据生成的报告和看板，都采用 Premier A 资格定义与相同的客户明细。" loading="lazy"></picture>

上图用示意界面展示两种排版。三位入选客户共有 21 笔合格订单，贡献利润合计 13,821.89 美元。换一种展示形式，仍要让读者看清这些数值代表谁。

汇总退货率时，应使用经过确认的分子和分母，直接对三位客户的退货率取算术平均会忽略订单数的差异。要看趋势，则需要按时间拆分数据。仅凭一份入选名单，画不出客户价值的变化轨迹。

报告样式也可以复用。财务评审适合用明细表和对账说明，运营看板可以突出差异和异常，管理层简报通常只需要简短的说明和几张关键图表。团队可以统一模板，保留语义层提供的计算结果。

## 分享前，检查权限、数据时效和分析依据

有权查询数据的人，未必有权把结果分享给所有人。OpenAI 在发布说明中提醒，生成的站点可能包含分析时复制的数据。分发报告前要检查收件人和报告里的字段。读者打开静态导出文件时，原数仓的访问权限不会自动重新校验。

对于实时查询或嵌入式看板，需要为每次请求配置适当的身份和服务端策略，并在实际部署环境中验证表级、行级和列级限制。[HTML 看板权限指南](/blog/html-dashboard-data-permissions/)进一步解释了这条边界。语义模型定义指标的业务含义，访问策略决定谁可以获取相关数据。

还要记录报告使用的定义版本、统计窗口以及查询或刷新时间。保存下来的报告反映的是某一时刻的分析。如果 Premier 资格政策变了，或有退款延迟入账，团队要判断是重新查询、更新定义版本，还是在报告中标注与上次结果的差异。

审阅结果时，先回看用户最初的问题。Agent 可能选错时间段、遗漏一类客户，或给出超出证据范围的解释。可以从团队熟悉的问题开始，与现有报表对账，再追问一次，改变统计范围，检查两轮回答是否都沿用了约定的定义。

<div id="7.-reuse-the-model-across-interfaces"></div>

## 让不同入口复用同一份模型

一位同事在 ChatGPT 里探索问题，另一位在 Datus Studio 里核对数据，工程师也可以使用兼容的编程 Agent。每个客户端都要分别配置连接和权限。要得到一致的结果，关键是它们选用了相同的指标定义和统计范围。

<picture><source media="(max-width: 600px)" srcset="/images/chatgpt-data-analysis-semantic-layer/cross-interface-reuse-mobile-zh.svg"><img src="/images/chatgpt-data-analysis-semantic-layer/cross-interface-reuse-zh.svg" alt="ChatGPT Data、Datus Studio 和编程 Agent 分别通过获准的连接和访问检查，经 DOSI 使用同一份业务模型。" loading="lazy"></picture>

Datus 可以帮助团队构建和审阅业务模型，DOSI 则为支持的客户端提供语义执行能力。Apache Ossie 提供开放的模型规范。DOSI 按 Elastic License 2.0 许可提供源代码，Datus Agent 按 Apache 2.0 许可开源。接入前还要确认各个客户端支持哪些接口和扩展。共享模型本身并不意味着可以任意跨数仓联合查询。

一次性分析的表格如果口径明确，直接使用文件并核对计算结果就够了。团队已有成熟的语义层时，也可以优先接入现有定义。当同一个指标反复出现在不同人的问题、报告和 Agent 对话中，维护共享模型的价值才更加明显。

换一种提问方式、换一个助手，或调整报告版式，团队依然可以回到同一份业务模型核查答案。[如何让语义模型和本体在数据系统中落地](/blog/operationalize-semantic-model-ontology/)介绍了起草、审阅、版本管理、共享和持续维护的完整过程。

## 结语

从一个反复出现的业务问题和一份团队信任的参考答案开始。Datus 可以帮助团队梳理和审阅语义模型，DOSI 通过支持的接口提供查询，ChatGPT 的 Data 插件再把结果整理成适合读者的报告或看板。

可以先了解 [Datus 的语义层方案](/solutions/semantic-layer/)，或带着这个问题[预约演示](/book-a-demo/)。在扩大使用范围前，依次核对第一次回答、后续追问和最终报告。

## 常见问题

### ChatGPT 能使用 Datus 构建的语义模型吗？

可以。前提是 ChatGPT 工作区能够通过兼容且获准的连接访问这份模型。DOSI 为支持的语义查询提供 MCP 工具。ChatGPT 的自定义 MCP 连接受账号和工作区设置限制，需要先配置并验证。仅在本地保存模型或在其他客户端安装插件，无法让 ChatGPT 自动访问模型。

### Data 插件能用语义查询结果制作报告和看板吗？

可以。查询后向 Data 说明受众、统计窗口、指标和期望的展示形式。分享前要检查标题、范围和解释是否准确。实际可用的发布方式和数据操作取决于工作区、已安装的工具和访问权限。

### 有了本体，还需要定义指标吗？

需要。本体描述业务概念及其关系，指标定义说明如何计算、统计哪些数据。在 Northstar 案例中，客户、订单和退货之间的关系帮助定位问题涉及的对象，贡献利润和退货率的定义决定具体计算方式。详见[语义层与本体的区别](/blog/semantic-layer-vs-ontology/)。

### 使用语义层后，ChatGPT 的答案一定准确吗？

不能保证。即使使用经过审阅的定义，Agent 仍可能选错指标、周期或筛选条件，也可能误读结果。模型本身也有可能出错。请对照可信的基准结果，检查问题、生成的 SQL 或可用的查询记录。重要决策仍然需要相应的业务审阅。

### 每次分析都要新建语义模型吗？

不用。已有语义层能够覆盖所需概念和指标时，可以直接复用。范围明确的一次性文件分析可能也用不到模型。当多个人需要在不同报告和 Agent 中长期复用同一套定义时，再构建或扩展共享模型，并指定负责审阅变更的人。

## 延伸阅读

- [什么是语义层？](/blog/what-is-semantic-layer/)
- [如何用 Datus 让语义模型和本体落地](/blog/operationalize-semantic-model-ontology/)
- [HTML 看板的数据、权限与生产运维](/blog/html-dashboard-data-permissions/)
- [语义层与本体为什么对 AI Agent 都重要？](/blog/semantic-layer-vs-ontology/)
