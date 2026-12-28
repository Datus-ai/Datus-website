---
title: "在 Excel 中修改预测，再回到 Perplexity 继续分析"
description: "在 Excel 或 Google Sheets 中修改 Perplexity Computer 工作簿，回传新版本，并查清预测变化中有多少来自修订后的续约率。"
lastmod: 2026-12-28
heroImageAlt: "示意图：续约率调整后，预测从 $80,000 升至 $85,000；计入 2 月合同后达到 $102,000。"
---

# 在 Excel 中修改预测，再回到 Perplexity 继续分析

## 要点速览

**在 Perplexity Computer 中打开工作簿，用 Excel 或 Google Sheets 修改，然后回到 Computer 点击“完成编辑”。** 在同一个会话中，让 Computer 把新版本与原始版本进行比较，并基于相同的合同重新计算预测。在下面的 1 月示例中，工作簿的总额增加了 $22,000，但其中只有 $5,000 应计入 1 月预测。你可以用示例输入复现这笔计算。编辑步骤来自 Perplexity 的文档，示例使用的是虚构合同。

<aside class="forecast-kit" id="forecast-starter-kit" aria-labelledby="forecast-kit-title">
<div class="forecast-kit__content">
<strong id="forecast-kit-title">试用 1 月续约预测</strong>
<p>从 Excel 中的 120 份虚构合同开始。修改续约率，再用随附的 DOSI 模型检查哪些合同属于 1 月。</p>
<div class="forecast-kit__actions">
<a class="forecast-kit__download" href="/examples/perplexity-forecast-workbook/forecast-starter.zip" download>下载入门工具包 <span aria-hidden="true">↓</span></a>
<a class="forecast-kit__open" href="https://www.perplexity.ai/computer" target="_blank" rel="nofollow noopener noreferrer">打开 Perplexity Computer <span aria-hidden="true">↗</span></a>
</div>
</div>
<div class="forecast-kit__art" aria-hidden="true"><i></i><i></i><i></i></div>
</aside>

## 如何修改工作簿并继续分析

如果你下载了工具包，请先解压，然后在网页版 Computer 中附加 <code>january-renewals.xlsx</code>。让它创建一个可编辑的工作簿，保留 Forecast 和 Contracts 工作表及其公式。检查 Forecast!B6 是否显示 $80,000。如果你已经有 Computer 工作簿，请在它原来的会话中打开。使用 Google Sheets 需要连接 Google Drive；使用 Excel 需要连接 Microsoft 365。Perplexity 在其<a href="https://www.perplexity.ai/help-center/en/articles/2026102801-what-are-artifacts" rel="nofollow noopener">产物编辑指南</a>中介绍了外部副本、回传操作和版本菜单。

1. **建立基线。** 在 Computer 中打开工作簿。记录它的版本、预测总额、续约率以及不重复的符合条件合同 ID 数量。记下总额所在的单元格。在本练习中，基线是 100 份 1 月合同，续约率 80%，预期续约价值为 $80,000。
2. **在编辑器中打开同一个工作簿。** 使用产物标题栏中的 **在 Excel 中编辑**（Edit in Excel）或 **在 Google Sheets 中编辑**（Edit in Google Sheets）。也可以点击 **编辑**（Edit）旁的箭头选择编辑器。Perplexity 会在 OneDrive 或 Google Drive 中打开一份临时副本。
3. **进行规划调整。** 在假设工作表中，把续约率从 80% 改为 85%。添加一条备注，例如“根据 1 月续约沟通结果修订”。离开编辑器前检查总额。如果只改动了续约率，应看到 $85,000。
4. **将修改回传到 Computer。** 切回 Perplexity，点击 **完成编辑**（Finish editing）。点击工作簿名称旁的版本号，确认两个草稿都可以选中。在回传的版本上，检查 85% 的输入值和你刚刚添加的备注。
5. **在同一个会话中继续。** 使用你看到的两个版本号提一个后续问题。分别请求每个版本的合同数量、总额及背后的公式。如果 Computer 无法检查较早版本的公式，请自行选中该版本，在工作簿查看器中点击总额单元格，并在下结论前提供公式。

## 当 Agent 重新打开预测时，哪些合同仍然应计入？

当有人修改工作簿后预测上升时，规划会上的第一个问题通常是“什么变了？”做了这次修改的分析师可能记得自己上调了续约率。接手工作簿的 Agent 在解释这次增长前，还需要多一条信息：这项续约率适用于哪些合同？两个版本算的是不是同一批合同？

2026 年 12 月 22 日，Perplexity 宣布，使用网页版 Computer 的用户可以在 Google Sheets 或 Excel 中打开工作簿、进行编辑，然后选择 **完成编辑**。Computer 会将结果保存为同一会话中的新版本，较早的草稿仍然可用。该公告面向所有已连接相关账户的 Computer 网页版用户。对电子表格来说，相关账户即 Google Drive 或 Microsoft 365。<a href="https://www.perplexity.ai/changelog/perplexity-for-engineering-gemini-helium-and-editing-in-google-workspace-and-office" rel="nofollow noopener">Perplexity 发布说明</a>

这段版本历史让团队有两个版本可以比较。要解释两者的差异，既需要指标定义，也需要情景假设。定义说明业务已经商定应计入什么；假设则体现对这批合同将会发生什么的判断。规划者应当能够修改对客户的判断，同时让与会者仍然能看清这份预测覆盖了哪些客户。

在 Datus 看来，Agent 应该能够查询指标定义。对于一份预测，我们会把资格规则、日期字段和单位放在共享定义中，再在工作簿的假设工作表中引用它。规划者可以在那里记录续约率，并写一句话说明修订原因。这样，下一位分析师就有足够信息检查公式是否仍然实现了这条规则。[Datus 语义层集成](/integrations/)

## 多出来的 $22,000 从哪来？

下面是一个有意为之的第二次修改，你可以用它来检验复核过程。以下数字是一个计算示例，独立于 Perplexity 计算得出。

假设财务团队要预测预计在 1 月续约的合同价值。其规则是按合同约定的续约日期所在月份，将每份合同计入一次。恰有 100 份合同在 1 月到期，每份在该续约期的价值为 $1,000。按 80% 的假定续约率计算，预测为 100 × $1,000 × 0.80 = $80,000。

与客户沟通后，规划者在 Excel 中把续约率提高到 85%。如果 1 月的合同范围保持不变，预测应达到 $85,000。但回传的工作簿显示 $102,000。它的公式现在把 1 月列表下方行中的 20 份 2 月合同也算了进去。复核者可以用 120 × $1,000 × 0.85 复现这个总额。在 $22,000 的增幅中，更新后的展望解释 $5,000；把新的续约率应用到 2 月合同行，则解释了另外 $17,000。

### 在工作表中复现这两个总额

新建名为 `Contracts` 的工作表，在 A 到 C 列中依次填入表头 `contract_id`、`renewal_date` 和 `term_value_usd`。每行使用不同的合同 ID。在第 2–101 行输入日期 2027 年 1 月 15 日和数值 1000；在第 102–121 行输入 2027 年 2 月 15 日和 1000。将续约率放在 `Assumptions!B2`，并在一个空白的汇总单元格中输入以下公式。

```excel
=SUMIFS(Contracts!C2:C121,Contracts!B2:B121,">="&DATE(2027,1,1),Contracts!B2:B121,"<"&DATE(2027,2,1))*Assumptions!B2
```

<a href="https://support.microsoft.com/en-gb/excel/functions/sumifs-function" rel="nofollow noopener">Excel</a> 和 <a href="https://support.google.com/docs/answer/3238496?hl=en" rel="nofollow noopener">Google Sheets</a> 的文档都说明了 `SUMIFS` 的这一参数顺序。该公式汇总从 1 月 1 日到 2 月开始之前这一日期区间内的合同期价值。它假定每份合同占一行。如果某个合同 ID 出现两次，请先处理重复项再使用这个总额。

| 计算 | 合同数 | 续约率 | 预期续约价值 |
| --- | ---: | ---: | ---: |
| 原始 1 月预测 | 100 | 80% | $80,000 |
| 采用修订假设的 1 月预测 | 100 | 85% | $85,000 |
| 采用修订假设的 1 月和 2 月预测 | 120 | 85% | $102,000 |

要复现第三行，请把不含端点的上界改为 `DATE(2027,3,1)`，并将续约率设为 85%。比较前两行，衡量仅 1 月的续约率变化影响；再比较后两行，衡量按修订后续约率计入的额外合同。顺序很重要，因为 2 月合同同样适用较高的续约率。

### 用 DOSI 检查 1 月预测

财务团队从其合同记录中会得到哪个总额？使用与原始工作簿相同的数据快照。每份合同只计一次，归入其合同约定续约日期所在的月份，并以美元汇总其合同期价值。规划者的续约率应保留为单独输入项。

我们在本地使用 DOSI 0.2.3 和 DuckDB，对上述 120 份虚构合同运行了这项检查。要重现检查，请将[续约模型](/examples/perplexity-forecast-workbook/renewals.yaml)和[合同测试数据](/examples/perplexity-forecast-workbook/contracts.sql)保存到一个空目录，并在已安装 DuckDB 与 DOSI CLI 的情况下，在该目录运行以下命令。

```sh
duckdb forecast.duckdb < contracts.sql
dosi query --model renewals.yaml --db forecast.duckdb \
  --metrics eligible_contracts,eligible_value \
  --start-time 2027-01-01 --end-time 2027-02-01 --execute
```

DOSI 返回了 **100 份合同，价值 $100,000**。结束日期不包含在内。用 `--end-time 2027-03-01` 重复查询即可纳入 2 月，结果为 **120 份合同，价值 $120,000**。把规划者给出的 85% 续约率应用到 1 月总额，得到 **$85,000**。2 月合同多出的 $20,000 价值，解释了编辑后的工作簿在该续约率下剩余的那 **$17,000** 增幅。

将 1 月检查结果粘贴到回传工作簿所在的同一个 Perplexity 会话中，然后提问：

> 财务团队按合同约定的续约月份，将每份合同只计入一次。我们的 1 月检查在应用续约率之前，返回了 100 份合同，价值 $100,000。请将其与我刚刚回传的版本进行比较。该版本预测中计入的合同 ID 里，哪些不在 1 月？请列出它们的续约日期、合同期价值，以及你使用的工作表或单元格。按 85% 的续约率，这些行增加了多少？我应该报告怎样的 1 月预测？请标明所有你无法核实的数据行。

## 可以粘贴到 Computer 的后续问题

**从证据入手。** 即使你不知道是哪个单元格发生了变化，这个问题也适用。

> 请将我刚刚回传的工作簿版本，与这次编辑之前紧邻的版本进行比较。你检查了哪些版本？请分别列出续约率、日期窗口、不重复的合同数量、符合条件的合同期价值之和以及预测总额，并注明每个数字所依据的工作表和单元格或区域。标明任何你无法检查的内容。

**单独衡量规划者的决策。** 找到两个续约率输入值和原始合同范围后，再使用这个问题。

> 请将新的续约率应用到原始的 1 月合同 ID 及其原始合同期价值上。这会使预测变化多少？请把其余差异归因于新增或移除的 ID、变化的合同期价值或公式，并逐项核对。请单独列出所有无法解释的金额。

**准备会议纪要。** 检查完公式后，请让 Computer 给出一个财务团队可以采用的答案。

> 如果已批准的规则仍然按合同约定的续约月份，将每份合同只计入一次，财务团队应报告怎样的 1 月预测？请给出原始总额、修订后的 1 月总额以及变化原因。如相关，请单独列出两个月情景，并标明规划者仍需做出的任何决定。

## 结论

现在，Agent 可以给财务团队一个可据以行动的答案。保留规划者提出的 85% 假设，恢复 1 月的日期筛选条件，并报告 $85,000。如果规划者本意是纳入 2 月，就把结果标注为两个月预测，并与两个月基线比较。无论哪种情况，阅读预测的人都能从一次客户沟通，追溯到一项修改后的假设，再追溯到页面上呈现的具体金额。

## 常见问题

### 在哪里点击“完成编辑”？

在 Excel 或 Google Sheets 中完成修改后，回到 Perplexity。在那里点击**完成编辑**，再用产物名称旁的版本号检查回传的工作簿。修订后的假设和你添加的编辑备注，是你正在查看目标副本的两个快速检查点。

### 如果我想放弃一次试改怎么办？

回到 Perplexity，选择**放弃**（Discard），并确认**放弃更改**（Discard changes）。Perplexity 的编辑指南称，这会移除临时副本。如果你已经完成了编辑，可以从**选择版本**（Select version）中打开较早的草稿。

### 只比较两个总额就够了吗？

两个总额只能告诉你变化的规模。要解释变化的来源，还需要符合条件的合同 ID 及其价值。即使行数一致，也可能隐藏了替换，例如一份 1 月合同退出，而一份 2 月合同顶替进来。

### Computer 是在实时会话中得出 $102,000 这个结果的吗？

这个结果是我们根据 120 份虚构合同和 85% 的假设计算出来的。操作步骤采用 Perplexity 文档中描述的编辑流程。那些问题是供你在自己的工作簿上尝试的提示词，表格中的数字则是这些示例输入的预期结果。

## 相关文章

- [当 Agent 记忆与已批准的指标冲突时](/blog/agent-memory-approved-metrics/)：跟踪一条业务规则的变化如何影响现有报告。
- [AI Agent 在执行前如何验证业务规则](/blog/validate-business-rules-ai-agents/)：探讨 Agent 在依赖一条规则前可以检查哪些内容。
- [什么是语义层？](/blog/what-is-semantic-layer/)：解释团队如何在不同工具之间共享指标定义。
