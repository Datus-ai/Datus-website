---
title: "AI 生成的看板，分享前怎么测试？"
description: "让 Agent 加一张产品图，原来的东区签单额却涨了 100 美元。用 5 笔模拟商机、独立 SQL 和一张验收表，排查地区筛选失效和关联重复计数，再用 DOSI 复核指标。"
heroImageAlt: "放大镜在看板上照出一根重复的柱子，旁边是筛选控件。"
lastmod: 2026-12-31
---

# AI 生成的看板，分享前怎么测试？

周一早上，销售例会的看板已经做好了。你请 AI Agent 再加一张图，看看卖了哪些产品。新图挺好看，同事却指着上面的数字问，签单额怎么涨了？

偏偏这个数，你压根没让 Agent 动过。

测试 AI 生成的看板，先和团队约定一件事。**这次改完，哪些地方应该变，哪些数字必须原样保留？** 趁旧版本还在，把两边都写下来。这样即使每张图都能正常显示，你也有办法发现错误。

## 内容摘要

验收 AI 生成的看板时，先保留原看板和一份数据快照，独立核对几个关键数字，实际操作筛选器，遇到差异就追到原始记录。最后，站在要拿这份看板做决定的人的角度，把标题和结论再读一遍。

[下载 5 笔商机的示例，在本地复现两种错误](/examples/regression-test-ai-dashboard/dashboard-check.zip)。数据都是模拟的。你会看到，两处完全不同的改动，怎么都能把正确的 160 美元变成看似合理的 260 美元。

<div id="save-the-version-you-already-trust" class="legacy-heading-anchor" aria-hidden="true"></div>

## 让 AI Agent 修改看板前，需要保留哪些核对依据？

保留原看板、数据快照、查看者角色、时区和筛选条件，确保新旧版本可以在相同条件下比较。两次运行之间刚好签了一单，看上去也像是改坏了报表。

一位分析师在<a href="https://www.theinformationlab.co.uk/community/blog/dbt-charts-first-look/" rel="nofollow noopener">试用 dbt Charts</a> 时提到，AI 助手有时会重写整份 YAML，把他原本满意的图也删掉。所以，最好让 Agent 在副本里改。

如果和 <a href="https://www.getdbt.com/blog/dbt-charts-analytics-built-for-ai-agents" rel="nofollow noopener">dbt Charts</a> 一样，看板用代码定义，顺手看一遍文件差异。尤其要留意新图以外的共享筛选条件、表关联和指标定义有没有变化。

这次销售例会要加的是产品明细图。销售负责人先确认了原有签单额的口径，每个赢单的销售机会按整单金额计算一次，归到成交时所在的地区。口径定下来，再去看 SQL。

<div id="look-inside-the-total-that-changed" class="legacy-heading-anchor" aria-hidden="true"></div>

## 为什么加一张产品图会让看板签单额变高？

新增产品图后，如果地区筛选失效，其他地区的商机会被算进来。如果关联明细后重复计数，同一笔商机会出现多次。要分辨这两种情况，先看加总前的商机编号。

下面是示例里的全部商机。看板默认选中东区，时间是 2026 年 12 月。只有 A 和 B 应该计入签单额。

| 商机 | 地区 | 状态 | 关闭日期 | 金额（美元） | 产品明细行数 |
| --- | --- | --- | --- | ---: | ---: |
| A | 东区 | 赢单 | 12 月 1 日 | 100 | 2 |
| B | 东区 | 赢单 | 12 月 31 日 | 60 | 1 |
| C | 西区 | 赢单 | 12 月 18 日 | 100 | 1 |
| D | 东区 | 输单 | 12 月 18 日 | 90 | 1 |
| E | 东区 | 赢单 | 2027 年 1 月 1 日 | 70 | 1 |

改完以后，指标卡上写着 **260 美元**。只知道多了 100 美元，还是很难判断哪里错了，毕竟有两笔商机都是 100 美元。

<figure><picture><source media="(max-width: 600px)" srcset="/images/regression-test-ai-dashboard/check-zh-mobile.svg"><img src="/images/regression-test-ai-dashboard/check-zh.svg" alt="东区签单额应为 160 美元。多算一笔西区商机，或把一笔东区商机算两次，都会得到 260 美元。" loading="lazy" decoding="async"></picture><figcaption>两张看板可能刚好错了同样的金额。展开看一下，哪些销售机会编号进了汇总？</figcaption></figure>

如果看到 **A、B、C**，先查地区筛选条件。C 在西区。界面上可能还选着东区，指标卡的查询却已经把两个地区都算进来了。

如果看到 **A、A、B**，先看表关联。新图里 A 有两条产品明细，关联商机表后，每行都带上了整单的 100 美元。这时去重后的商机数仍然是 2，只核对商机数就会漏掉这处错误。

计算签单额时，保留每笔商机一行。如果需要明细条数，先按商机编号汇总再关联。要分产品展示签单额，还得有明细金额或双方认可的分摊规则。只看两个产品名，推不出这 100 美元该怎么分。

<div id="give-the-dashboard-an-independent-answer-to-match" class="legacy-heading-anchor" aria-hidden="true"></div>

## 如何用独立 SQL 核对看板指标？

用独立 SQL 按业务确认的规则从原始记录计算指标，再逐个切换筛选条件，对照查询结果和看板数值。截图能告诉你数字变了，但旧数字本身也可能有错。

```sql
select region, sum(amount) as won_bookings
from opportunities
where stage = 'won'
  and closed_on >= date '2026-12-01'
  and closed_on < date '2027-01-01'
group by region
```

商机表里已经有整单金额，所以核对时不必关联产品明细。本例使用日历日期。如果 CRM 存的是时间戳，先约定报表用哪个时区，再设起止时间。午夜刚过签下的单，在两地办公室可能归到不同的日期。

没有 SQL 权限也可以做这项检查。请销售负责人导出已核对的赢单记录，保留商机编号、地区和金额，按地区汇总即可。

现在到看板上实际操作一遍。把这张表和修改后的版本放在一起，逐项记下实测结果。

| 操作 | 预期结果 | 对不上时先查什么 |
| --- | --- | --- |
| 打开 12 月的东区看板 | A 和 B 共 160 美元 | D 是输单，E 在 1 月才成交。 |
| 切到西区 | 只有 C，共 100 美元 | 地区筛选器能控制这张指标卡吗？ |
| 选择两个地区 | A、B、C 共 260 美元 | 每笔商机是否都只算了一次？ |
| 切回东区 | 回到 160 美元 | 看看卡片有没有刷新，图表上的选中状态有没有保留。 |

同样是 260 美元，在一个视图里完全正确，换个视图就会误导读者。所以记录预期数字时，一定要把当时的筛选条件写在旁边。

<div id="keep-the-check-for-the-next-edit" class="legacy-heading-anchor" aria-hidden="true"></div>

## AI 反复修改看板，怎样保持签单额口径一致？

把签单额定义保存在图表代码之外，让每个新视图调用同一个指标。只为一次销售例会做核对，留好一条 SQL 和一份筛选验收表，通常就够了。

假设销售负责人每周要看板，每月要报告，平时还要在对话里追问。如果每次都让 Agent 重写 SQL，团队就要检查三份逻辑。其实需要共同确认的规则只有一句。**按成交日期和地区统计，每笔赢单只计一次整单金额。**

<figure><picture><source media="(max-width: 600px)" srcset="/images/regression-test-ai-dashboard/shared-metric-zh-mobile.svg"><img src="/images/regression-test-ai-dashboard/shared-metric-zh.svg" alt="看板、报告和 Agent 问答分别写 SQL 时要核对三份规则。共用 DOSI 指标后，三处可以使用相同的签单额口径。" loading="lazy" decoding="async"></picture><figcaption>共享指标能减少重复定义。地区切换后数字是否刷新、摘要是否同步，仍需在看板上检查。</figcaption></figure>

采用 [Datus AI/BI](/solutions/ai-bi/) 时，团队可以让 Agent 在报告和看板中复用已审核的指标，由 [DOSI](https://dosi.datus.ai/python/) 执行计算。Agent 可以调整布局，也可以按其他维度查询。要按产品拆分签单额，团队仍需先确认一笔商机包含多条明细时如何分摊金额。

## 如何用 DOSI 对看板指标做回归测试？

把已确认的签单额口径保存在 DOSI 中，每次改动看板后，用固定数据逐地区核对 DOSI 和独立 SQL 的结果。[下载 5 笔商机的示例](/examples/regression-test-ai-dashboard/dashboard-check.zip)。[DuckDB](https://dosi.datus.ai/connectors/duckdb/) 视图限定 12 月，`sales.yaml` 里的 `opportunities.won_bookings` 指标只汇总赢单金额。

解压下载包，进入 `dashboard-check` 目录，在 macOS 或 Linux 上使用 Python 3.12 运行以下命令。

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
python check.py
```

脚本先对照手算金额检查独立 SQL，再复现两种错误，核对修复后的关联结果，最后按地区比较 DOSI 生成的 SQL 和独立查询的结果。我们用 Python 3.12.14、DuckDB 1.5.6 和 dosi-engine 0.2.5 实测，得到**东区 160 美元，西区 100 美元**。

换到自己的看板上，选一个有已知赢单的地区，对照指标卡、独立 SQL 和 DOSI 的结果，再切换地区并切回来。两条查询一致，指标卡却没动，就检查筛选器绑定和缓存。下载包在本地复现的是查询错误，实际控件还要在浏览器里操作。

<div id="read-the-sentence-someone-will-repeat-in-the-meeting" class="legacy-heading-anchor" aria-hidden="true"></div>

## 切换筛选条件后，如何检查 AI 生成的看板摘要？

切换地区后，逐项核对摘要里的金额、地区和统计周期，确认它们与当前看板一致再分享。

假设图表上方的摘要写着「东区 12 月签单额为 260 美元」。即使指标卡已经改对了，这句话还可能留在文本框、导出的幻灯片或定时邮件里。

再核对一下坐标轴和单位。如果解读只针对一个视图，写清适用范围。把复核过的版本、数据截止时间和复核人一起记下来。

分享链接之前，再问负责这个数字的人一句。**假如周一会上有人只把看板里的一句话带走了，你能调出哪几条记录来证明它？**

## 常见问题

<div id="can-i-ask-the-same-agent-to-test-its-own-dashboard%3F" class="legacy-heading-anchor" aria-hidden="true"></div>

### 能让生成看板的 AI Agent 自己测试吗？

可以。把独立核对过的预期结果交给 Agent，让它列出每处差异背后的记录。如果计算和测试都由它从同一个假设推导，两边可能错得一模一样。

### 看不到 SQL，怎么测试看板？

能导出明细时，用已确认的报表核对编号、金额和筛选范围。如果只能导出汇总，验收前先请负责人提供一张指标卡背后的记录。

<div id="should-every-number-stay-the-same-after-an-edit%3F" class="legacy-heading-anchor" aria-hidden="true"></div>

### 修改图表后，所有看板指标都应该保持不变吗？

数据快照相同时，只要求改动范围外的指标保持不变。如果本来就要修改签单额定义，记录预计差多少、哪些卡片应该同步变化。负责人确认新版本前，保留旧的核对基准。

<div id="what-if-the-totals-match-but-the-chart-looks-different%3F" class="legacy-heading-anchor" aria-hidden="true"></div>

### 看板总额没变，为什么图表看上去不一样了？

坐标轴起点、分组方式或单位改变，都会影响展示效果。也要留意有没有遗漏类别。比如改成按月展示，月度总数没变，某一周的异常却可能被掩盖。

## 相关文章

- [HTML 看板背后的数据和权限归谁管？](/blog/html-dashboard-data-permissions/)
- [Agent 如何基于共享指标构建视图](/blog/composable-analytics-agent-built-dashboards/)
- [用已有 SQL 工作负载核对语义模型](/blog/dosi-workload-check/)
- [用已知结果验证语义模型](/blog/semantic-model-validation/)
