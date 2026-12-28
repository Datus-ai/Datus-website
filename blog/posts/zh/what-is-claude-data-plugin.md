---
title: "Claude Data 插件是什么？安装方法与数据接入"
description: "了解如何用 Claude Data 插件编写 SQL、制作图表和看板，如何接入数据，以及哪些业务分析需要共享指标定义。"
lastmod: 2026-12-28
heroImageAlt: "紫色背景上，层层抽象线条围绕着一个中心节点。"
---

# Claude Data 插件是什么？安装方法与数据接入

## 要点速览

**Claude Data 插件**将编写 SQL、探索数据、制作图表和 HTML 看板、复核分析等工作整理成可复用的流程。它既能分析文件，也能调用已连接的工具。对于反复使用的业务指标，除了看结果如何呈现，还要核对指标定义、查询以谁的身份执行，以及数据来自哪里。

## Claude Data 插件是什么？

Claude Data 插件是 Anthropic 为使用 Claude 的分析人员提供的工作流工具包。它提供可复用的指令，指导 Claude 调查数据、编写查询、制作可视化，并在分享前检查分析结果。在 <a href="https://claude.com/marketplace/plugins/data" rel="nofollow noopener">Claude Marketplace</a> 中，它以经过验证的 **Data** 插件上架。

可以先问：“Claude 能分析我手头的数据吗？”上传文件或粘贴查询结果后，它可以帮你探索这批数据。如果配置了合适的连接，它还可以调用工具取数。做一次性调查时，一份导出文件可能就够了；如果同事每期都要用这个数字，还要求不同报表对得上，取数方式就很重要。

插件负责指导 Claude 怎样开展分析。连接数据库、提供已保存的数据摘录、接入可执行查询的指标服务，三种方式提供的上下文各不相同。选连接方式前，先想清楚任务是查看陌生记录、设计新算法，还是复用已经确认的业务口径。

## 插件提供哪些功能？

插件提供的是分析 Skills，无须为此引入新的数据库。其<a href="https://github.com/anthropics/knowledge-work-plugins/tree/main/data/skills" rel="nofollow noopener">当前 Skills 目录</a>涵盖以下任务：

| Skills | 可以帮你做什么 | 需要核对什么 |
| --- | --- | --- |
| `analyze` | 调查问题，整理答案 | 数据来源、统计对象和支撑结论的计算 |
| `explore-data` | 了解数据集概况，查找质量问题 | 覆盖范围、缺失值和意料之外的类别 |
| `write-query` | 针对可用数据库编写 SQL 草稿 | 关联条件、筛选条件、数据粒度和执行权限 |
| `create-viz` | 根据分析结果绘图 | 标签、坐标轴刻度和作图所用数值 |
| `build-dashboard` | 制作可交互的 HTML 看板 | 内嵌数据、刷新方式和分享方式 |
| `validate-data` | 复核方法、计算和结论 | 实际执行的检查和尚未解决的问题 |

即使熟悉 SQL，这套流程也能派上用场。例如，你可能已经知道怎么算试用转化率，但还想比较不同群体，检查哪些同期群尚未走完整个观察期，再把结果展示出来。把这些任务放进同一套流程，就不用在每次请求里重复交代分析方法。

另有一个 `data-context-extractor`，用于收集公司内部知识、维护参考文件，适合记录术语、表的含义和常用查询模式。书面说明可以帮助 Claude 选定分析思路，可执行的指标定义则让使用方能直接调用同一套算法。团队可以同时采用两者。

## 安装插件并确认可用工具

在当前 Claude 环境的插件市场中安装 Anthropic 的 **Data** 插件。对于 Claude Code，<a href="https://github.com/anthropics/knowledge-work-plugins/blob/main/data/README.md" rel="nofollow noopener">官方代码仓库</a>给出了以下命令：

```bash
claude plugin marketplace add anthropics/knowledge-work-plugins
claude plugin install data@knowledge-work-plugins
```

安装后，查看当前版本实际提供了哪些 Skills。市场介绍里用的是 `/analyze`、`/validate` 等简短命令，当前仓库中的校验功能则叫 `validate-data`。示例可能来自不同版本，请在客户端的命令或 Skills 选择器中找到实际安装的条目。

运行环境也会影响工具的可用性。Anthropic 的<a href="https://support.claude.com/en/articles/13837440-use-plugins-in-claude" rel="nofollow noopener">插件使用指南</a>介绍了插件在 Claude 聊天、Desktop、Cowork 和 Claude Code 中的用法，以及各环境运行本地组件的区别。Claude Code 能访问的本地 MCP 服务器不会自动变成云端可以访问的连接器。请确认选用的客户端能连上目标服务器并通过身份验证。

安装插件本身不会授予数仓访问权限。需要分别核对服务端点、凭据、可见工具和允许的操作。插件的<a href="https://github.com/anthropics/knowledge-work-plugins/blob/main/data/CONNECTORS.md" rel="nofollow noopener">连接器指南</a>明确将 Snowflake 和 Databricks 两项标为占位配置，两者都没有配置 MCP URL。看到这些名称，只能说明这里需要配置，不能据此认定已连上自己的账户。

## Claude 获取分析数据的三种方式

**数据接入方式决定了 Claude 能看到哪些记录、复用哪些算法。** 分析文件、查询数仓、调用指标都能回答业务问题，但各自可供核对的依据不同。应根据问题选择取数方式，并在答案中说明数据范围。

<picture><source media="(max-width: 640px)" srcset="/images/what-is-claude-data-plugin/data-paths-mobile-zh.svg"><img src="/images/what-is-claude-data-plugin/data-paths-zh.svg" alt="Claude 分析数据有三条路径：上传数据快照，通过数仓 MCP 服务器执行 SQL，或通过 DOSI 查询已审查的语义模型中的指标。三种方式都能为图表和报表提供数据。" loading="lazy" width="1200" height="690"></picture>

### 文件和粘贴的查询结果

调查范围明确时，从文件入手很方便。无须实时连接数仓，就能检查 CSV、对比各列、查看分布并绘图。分析依据是提供的这份数据，因此导出前做过的筛选和转换也会影响结论。

给出答案时，请同时注明取数时间和统计对象。如果文件只包含已经转化的试用记录，就得另行补齐未转化的记录，才能算出所有试用的转化率。一张刚绘制的图也可能用的是很久以前的快照。即使文件内的计算完全正确，这些输入条件仍须核查。

### 通过数仓 MCP 服务器执行 SQL

连上数仓后，Claude 可以使用服务器实际开放的元数据和查询工具，探索表结构，也能为尚无现成指标的问题编写 SQL。要核对实际执行的查询、使用的角色或凭据，以及数据库返回的结果。

MCP 规定的是工具接口，没有统一规定指标定义或权限模型。如果工具允许执行任意 SQL，Claude 可能要自行编写计算逻辑。如果工具只开放经过筛选的查询或指标，服务器就能限制可选范围。应查看具体工具支持哪些输入和操作，不能假定所有数仓 MCP 连接都一样。

### 通过语义服务查询指标

指标服务允许客户端按名称请求一项计算，并指定定义中支持的维度和筛选条件。服务负责编译或执行模型中的算法，Claude 可以协助选择查询参数、解读结果并呈现答案。[语义 MCP 架构指南](/blog/dosi-mcp-semantic-layer-for-agents/)详细介绍了这种分工。

仍有几个问题要检查：Agent 选对了指标、地区、时段和明细粒度吗？查询执行时是否落实了预期的访问规则？共享定义减少了重复编写计算逻辑的工作，但客户端仍可能选错统计范围，或给出超出数据解释能力的结论。

## 实例：试用转化率

**同一个业务问题，只有统计对象和观察窗口一致，答案才有可比性。** 假设要分析一项订阅业务：“1 月开始试用的客户中，有多少比例在十四天内成为付费客户？”下面以此说明该做哪些检查，示例并非客户实际业绩。

先约定怎样算一次试用、怎样算成功付款。`paid_at` 非空，可能是观察期外才付款，也可能是测试账户付款，或款项后来已被撤销。1 月开始的试用也都要留够约定的观察时间。如果在观察期结束前出报表，应注明哪些同期群还没观察完整。

使用 CSV 时，先确认文件既有已转化的试用，也有未转化的试用。请 Claude 在绘制百分比图表前列出分母、排除规则和同期群的截止时间。如果文件缺少必要的付款事件，应说明还需要补充哪些输入，或明确限定分析范围，只回答现有数据能回答的问题。

使用数仓 SQL 时，检查试用记录如何关联付款记录。如果一次试用有多条付款记录，而查询统计的是关联后的行数，同一次试用就可能被重复计数。保存实际执行的 SQL，选几条情况已知的记录核对。查询顺利运行后，仍需要这一步业务核验。

使用语义模型时，请求经过审查的转化率指标，并选用该指标支持的同期群维度。在分析中保留指标版本、筛选条件、观察窗口和返回结果。如果模型没有表达所需的观察窗口或排除条件，应先请负责人复核定义，不能拿一个方便查询的近似指标当作原指标。

<section id="try-trial-conversion" class="northstar-cta" aria-labelledby="try-trial-conversion-title">
<h3 id="try-trial-conversion-title">有多少试用在 14 天内转为付费？</h3>
<p>先<a href="/examples/trial-conversion/trial-conversion.zip" download>下载并解压试用转化率示例</a>，里面有模拟数据、语义模型和本地 DuckDB。用 Claude 网页版时，在自己的终端运行它给出的命令，再把 result.json 交给 Claude；已获本地终端权限的 Claude Code 可以直接运行。若新会话里提示词为空，请用「复制提示词」。</p>

```claude-prompt 用 Claude 运行本地 DOSI 示例
请带我在本机用 DOSI 实算 14 天试用转化率。使用文章里的 trial-conversion.zip（https://datus.ai/examples/trial-conversion/trial-conversion.zip），先确认我已解压并进入包含 model.yaml 的目录。如果你有权限访问该本地终端，请在这里运行；如果是网页会话，请逐步给我终端命令，并等我提供 result.json。

先运行 dosi --version。示例用 0.2.3 验证。若未安装，请先确认操作系统，在 macOS 或 Linux 上按示例 README 中的命令将 DOSI 0.2.3 装入示例目录、设置 PATH 并复查版本。其他环境先参考 https://dosi.datus.ai/install/ 确认安装方式。

在解压目录运行：
dosi validate --model model.yaml
dosi query --model model.yaml --connections local.yaml --db trials.duckdb --metrics converted_trials,mature_trials,pending_trials,conversion_rate --execute --format json > result.json

根据实际输出的 rows 和 sql，用中文报告已转化、已满观察期、待观察的试用数及转化率。结合 seed.sql 解释重复付款和第 14 天付款的处理。若命令失败，先排查错误。最后问我是否要用自己的试用和付款字段复用这套口径。
```

</section>

这段请求说明了分析要求。哪些操作被允许，必须由工具和执行环境落实。审查者则可以对照这段说明，判断答案是否切合原问题。

## 分析校验能查什么，HTML 看板能说明什么？

**插件的校验流程用于辅助复核分析。** 从其源文件可以看到，它要求 Claude 检查前提假设、统计对象的选取、表关联、尚未结束的时段、聚合方式，以及结论的依据。输出会列出发现和局限，不能充当指标正确或权限边界有效的独立认证。

以试用分析为例，可以要求做一项具体检查：核对几条已知的试用记录，分别复算分子和分母，或者检查某笔延迟付款是否被算进了错误的同期群。记下查过什么、哪些情况还没测试。哪怕只核对少量记录，只要别人能复现，也比一句“分析看起来合理”更有说服力。

HTML 改变的是展示和分享结果的方式。如果看板把查询结果嵌入文件，又没有实现刷新机制，它展示的就是一份快照。即使后来调整线上数据库的角色，已复制进 HTML 文件的数据也不会消失。如果报表执行实时查询，则要检查其认证方式，以及后端用谁的身份取数。分发前可以先了解 [HTML 看板的数据与权限](/blog/html-dashboard-data-permissions/)。

用于生产时，应随结果保留四项信息：数据来源及提取时间、计算方法或指标版本、实际统计范围，以及做过的检查。这样日后复核时，就不必让别人仅凭一张图重建整个分析过程。

## Datus 在其中起什么作用？

**Datus 帮助团队构建可供分析类 Agent 复用的业务上下文。** Datus Agent 协助团队利用已有知识和数据资产创建语义模型，定义经过人工审查后再共享。DOSI 可以执行兼容的 Apache Ossie 模型，受支持的 Agent 因而能直接请求已定义的指标，无须每次都重新编写算法。

对于 Claude Code，<a href="https://dosi.datus.ai/agents/claude-code/">DOSI 插件指南</a>介绍了 Datus 提供的插件及其 MCP 工具。这和 Anthropic 的 Data 插件是两项独立的集成，功能可以互补：分析指令负责指导工作，配置好的 DOSI 连接则用于发现模型和查询指标。安装任一插件都不能保证 Claude 会选中预期工具，仍要查看它实际调用了什么、返回了哪些依据。

团队也可以在 Datus Studio 中使用这些共享上下文。[Datus 语义层解决方案](/solutions/semantic-layer/)介绍了整体做法。Datus Agent 按 Apache 2.0 协议开源，DOSI 使用 Elastic License 2.0，Datus Studio 是商业产品。开放的 Apache Ossie 标准与这些产品各自的许可证是两回事。

如果只调查一份文件，Data 插件加上一份来源和范围交代清楚的数据摘录可能就够了。当多个 Agent 或多份报表需要共用同一个定义时，则要评估共享模型及其执行路径。可以[带上一个指标和现有技术栈，预约 Datus 演示](/book-a-demo/)，一起讨论这套工作流程。

## 小结

从提出问题、编写查询，到制作图表和复核结果，Claude Data 插件可以帮助组织整个分析过程。按任务选择数据接入方式，并保留足够的依据，让结果可以核对。对于需要定期开展的业务分析，指标定义应经过审查，也要弄清楚由谁执行查询、具有什么权限，以及数据如何刷新。

## 常见问题

### Claude Data 插件是什么？

这是 Anthropic 为 Claude 提供的 Data 插件，包含一组分析 Skills，可用于编写 SQL、探索数据集、制作可视化和 HTML 看板，以及复核分析。它能获取哪些数据，取决于所在客户端提供了哪些文件、配置了哪些工具。

### 不连接数仓，也能用 Claude 分析数据吗？

可以。上传 CSV 或电子表格，或直接粘贴查询结果，就能请 Claude 分析这批数据。要确认文件覆盖了所需的统计对象和字段，并注明提取时间。未包含在输入中的记录或后续更新，不会出现在分析里。

### 安装插件后，就连上我的 Snowflake 或 Databricks 账户了吗？

还没有。你仍须配置连接、完成身份验证并取得适当权限。仓库中这两个数仓的条目都是占位配置。请先确认当前环境实际可用的端点和工具，再让 Claude 执行查询。

### 运行校验功能能保证答案正确吗？

不能。它指导 Claude 复核方法、计算和展示方式。要看实际做了哪些检查，用参考数据核对重要结果，并注明仍未验证的假设。业务口径的审批和访问控制的执行仍需分别落实。

### Claude 可以查询已有的语义模型吗？

可以，前提是能访问的工具服务开放了相应模型或指标。请确认支持的模型格式、客户端连接、身份验证方式和可用的查询工具。使用 DOSI 时，应核对选中的指标、筛选条件和结果，不能假定每个数据问题都会自动通过语义模型查询。

### 生成的 HTML 看板会沿用数仓权限吗？

取决于看板怎样取数和分享数据。嵌入查询结果的 HTML 文件自带这些数值的副本。实时看板则依赖后端认证和查询策略。应以目标读者的身份测试部署后的实际访问路径，HTML 格式本身不提供权限控制。

## 相关文章

- [什么是数据 Agent？](/blog/what-is-data-agent/)
- [语义 MCP：让 Agent 共享指标](/blog/dosi-mcp-semantic-layer-for-agents/)
- [AI 分析中的行级安全控制](/blog/row-level-security-ai-analytics/)
