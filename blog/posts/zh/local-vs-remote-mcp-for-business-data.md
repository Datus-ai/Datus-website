---
title: "AI 编程 Agent 如何访问业务数据？"
description: "对比 Claude、ChatGPT 和编程 Agent 访问 Excel 与数仓数据的方式，了解团队如何用 Datus 跨部门共享指标定义。"
lastmod: 2026-12-24
heroImageAlt: "示意图：编程 Agent 通过 Studio 获取一份经批准的销售定义，再借助 DOSI 和已配置的数据源执行该定义；工作区访问权限和数据库访问权限相互独立。"
---

# AI 编程 Agent 如何访问业务数据？

要让 AI 助手访问业务数据，需要先做两个决定。第一是它该在哪里读取和计算：是在现有工作簿里、在编程工作区中的某个文件上，还是通过连接到数仓的服务。第二是它把这些记录变成业务数字时该遵循谁的规则。访问方式回答第一个问题，经批准的指标定义回答第二个问题。

从手头已有的工作入手。如果你需要理解一个工作簿，公式和单元格就是证据的一部分。如果你需要从数仓获得当前的答案，相关证据就包括查询、数据源，以及执行查询的身份。如果多个部门需要就结果达成一致，他们还需要一份可以一起检查和修改的定义。

## Claude 和 ChatGPT 已经能用我的数据做什么？

| 工作所在的位置 | 一种可行的方式 | 你可以检查的内容 |
| --- | --- | --- |
| 希望继续使用其中的 Excel 工作簿 | Claude for Excel 或 ChatGPT for Excel 会在工作簿内加入一个助手。可以请它追踪公式，或说明某个总计是如何由各项输入得出的。 | 工作表、引用的单元格、公式，以及建议的修改。 |
| 只想临时查看一次的导出文件 | 把受支持的电子表格上传到 Claude 或 ChatGPT 进行文件分析。可以请它做一次计算、细分统计或生成图表。 | 基于该文件这一特定副本得到的结果，以及所用到的列。 |
| 可重复进行分析的项目目录 | 给 Claude Code 或 Codex 一份已获授权的工作副本，并让它使用读取电子表格的库。Agent 可以编写可检查和重新运行的脚本。 | 工作簿路径、选定的工作表或区域，以及代码中的计算。 |
| 在线数仓 | 在编程环境中使用经批准的数据库客户端，或者通过 MCP 把助手连接到已配置的服务。例如，Snowflake 可以通过其托管的 MCP 服务器暴露 Cortex Analyst 或 SQL 执行工具。 | 该连接可用的角色、对象和工具，以及它返回的查询或结果。 |

当问题针对电子表格本身时，工作簿加载项很有用。Claude for Excel 可以在解释中指明对应的单元格。ChatGPT for Excel 可以协助排查公式链并提出修复方案。只想要一份快照时，上传导出文件就很合适。对于在线数仓，要确认管理员启用了哪些工具：生成 SQL 的工具和执行 SQL 的工具提供的是不同类型的访问能力。[Claude for Excel](https://claude.com/docs/office-agents/excel) · [ChatGPT for Excel](https://help.openai.com/en/articles/20001063-chatgpt-for-excel-and-google-sheets) · [Claude 文件分析](https://support.claude.com/en/articles/12111783-create-and-edit-files-with-claude) · [ChatGPT 数据分析](https://help.openai.com/en/articles/9213685-extracting-insights-with-chatgpt-data-analysis) · [Snowflake 托管的 MCP](https://docs.snowflake.com/en/user-guide/snowflake-cortex/cortex-agents-mcp)

## 编程 Agent 在 Excel 中可能漏掉什么？

电子表格常常把业务决策藏在它的布局里。对外发布的总计可能引用了一张调整表，排除了标为暂定的行，或者使用了某人在上一次结账期间改过的公式。一个只读取最大的工作表、对某个看起来合理的列求和的脚本，就可能把这一切都绕过去。取决于所用的库，它也可能直接读取保存的公式结果，而不重新计算整个工作簿。

从同事实际使用的那个数字开始。让 Agent 找出它背后的工作表、单元格、源数据区域和调整项。拿一个已经关账的期间，把 Agent 的计算结果与那个对外发布的单元格做对比。如果工作簿是一份导出文件，要记录导出日期。一项计算可以分毫不差地复现这份文件，回答的却是更早时点的问题。

## 当 Agent 查询数仓时，会有什么不同？

数仓为 Agent 提供了结构化的表和实时查询执行能力，同时也给了它更多选择。计算该从订单、发货还是付款出发？一次关联会不会为同一张订单带进多行？该用哪个时间戳把事件归到某个月？数据库可以执行多条都合法的查询，而它们回答的是这个问题的不同变体。

使用专供分析的角色，让 Agent 展示数据来源、关联、筛选条件和时间字段。拿一个报告期间与一份可信的报告做对比。如果已经有经过批准的数仓指标或语义视图规定了业务规则，就让 Agent 直接使用那个对象。它的负责人已经完成了相关工作，否则这些工作还得从列名里重新拼出来。

## 为什么销售和财务都能得到一个说得通的答案？

销售团队可能想要客户下单时记录的价值。财务团队可能想要按照其报告政策确认的金额。即便给两个团队同样的表、客户端和提示词，仍有一个业务决策悬而未决：「月度收入」应该回答谁的问题？

先就要计入哪个事件、用什么单位、报告日期是哪天、取消和退款怎么处理，以及变更由谁负责，达成一致。如果两个团队指的是同一件事，他们可以采用同一个定义，再用维度做各自的细分。如果确实既需要订单额也需要确认收入，就给这两个度量起不同的名字，并记录各自什么时候用。所谓对齐，也可能是就两个数字为什么应该不同达成明确的一致。

## Datus 如何让 Agent 用上已经达成一致的定义

团队可以用 Datus Studio 的 Semantic Hub 审核和共享指标定义。启用 Studio MCP 并具备合适的访问权限后，使用 Codex 或 Claude Code 的人就能找到本部门所用的模型，并查看它的计算方式和依赖关系。DOSI 可以针对已配置的数据源执行一份兼容的定义。下载下来的模型仍需要连接到与它的源映射相匹配的数据。[Datus Studio MCP 指南](https://github.com/Datus-ai/dosi-plugins/blob/main/docs/studio-mcp.md) · [DOSI MCP 工具](https://dosi.datus.ai/mcp/)

![编程 Agent 可以通过 Studio 获取一份经批准的销售定义，再借助 DOSI 和已配置的数据源执行它。工作区访问权限和数据库访问权限是分开的。](/images/local-vs-remote-mcp-for-business-data/model-and-query.svg)

拿一个团队已经在发布的数字试一试。选一个已关账的月份。让销售和财务分别说出他们预期的指标，然后请 Agent 展示定义、报告日期、数据源和结果。如果数字对不上，就沿着同一张订单在两份报告里追查一遍。这样你就能判断，是该修正查询、刷新电子表格，还是该把相关负责人带到一起，把规则定下来。

## 相关文章

- [在 DeepSeek Harness 中查找团队的指标](/blog/deepseek-harness-business-metrics/)
- [通过 MCP 将 DOSI 用作 Agent 的语义层](/blog/dosi-mcp-semantic-layer-for-agents/)
- [结合语义层进行 ChatGPT 数据分析](/blog/chatgpt-data-analysis-semantic-layer/)
- [Claude Code 集成](/integrations/claude-code/)
