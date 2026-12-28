---
title: "怎么用 DeepSeek Harness 查团队的指标？"
description: "把 DeepSeek Harness 接入 Datus Studio，找到团队共用的指标，核对它的业务规则，再在一个本地示例中验证政策变化会如何影响结果。"
lastmod: 2026-12-28
heroImageAlt: "一条蓝鲸举着一枚紫色透镜，对准一本账本，让其中一行业务指标清晰地聚焦出来。"
---

# 怎么用 DeepSeek Harness 查团队的指标？

## 内容摘要

**给 DeepSeek Harness 一个与发布这个数字的分析师相同的起点。** 把 DOSI 插件连接到 Datus Studio，让它找到你团队的指标，并把统计规则复述出来。定义达成一致后，再用已配置的数据源核对一段你已经熟悉的时期。你也可以在连接公司账号之前，先用三笔示例订单试跑下面的计算。

## 从你会写进报告的那个数字开始

假设一位区域负责人来问上个季度的净销售额。能访问订单数据的 Agent 可以扣掉退款，算出一个看似合理的总数。更难的问题是：那个季度的员工购买算不算在内？财务甚至可能在中途改过政策。能看到更多订单行，可以告诉 Agent 谁买了什么；而哪些购买应当计入，得靠业务定义来判断。

这是 Harness 很适合入手的第一项任务。把大家实际在用的名称、负责这份报告的团队，以及一个你熟悉的时期交给它，让它在计算之前先找到定义。如果它发现有两个都叫「净销售额」的指标，最有用的回答或许是一个问题：*你指的是按订单日期统计的销售额，还是按收入确认日期统计的收入？* 在要图表之前，值得先厘清这个区别。

## 连接你想查询的项目

在你使用的 Harness profile 中打开 **Plugins → Add plugin**，输入 `https://github.com/Datus-ai/dosi-plugins`。安装需要 `pnpm` 在 PATH 中可用。重启 Harness，在你的项目文件夹中打开一个会话，然后在右侧边栏寻找 **Dosi**。如果本地有模型，它的项目视图会显示本地模型的指标和数据集。做本地工作时，Agent 会在该会话的目录下运行 DOSI CLI。[DOSI 安装指南](https://dosi.datus.ai/agents/deepseek-harness/)

如果你要用团队维护的定义，请在 Harness 0.3 或更高版本中搭配更新过的插件，打开 **Dosi → Datus Studio**。对照你团队使用的地址，确认 Studio 地址无误。点击 **Sign in**，在同一台电脑的浏览器中查看权限，然后回到 Harness。确认界面上显示的账号，尤其是当你使用多个 Studio 工作区时。修改地址也会改变这台电脑上 Codex 和 Claude Code 使用的 DOSI 传输目标。 <a href="https://github.com/Datus-ai/dosi-plugins/blob/main/docs/studio-mcp.md#deepseek-harness" rel="nofollow noopener">插件指南：登录 Studio</a>

<section id="try-harness" class="northstar-cta" aria-labelledby="harness-prompt-title">
<h3 id="harness-prompt-title">找到团队已经在用的指标</h3>
<p>把下面的提示词复制到已连接插件的 Harness profile 中的一个会话里。把「净销售额」换成你自己报告里的名称。把提示词粘贴到已安装的桌面应用，或一个已打开的 Harness 浏览器标签页中。刚接触 Harness？请先按 <a href="https://dosi.datus.ai/agents/deepseek-harness/">插件设置指南</a>完成设置。</p>

```harness-prompt
使用我的 Datus Studio 连接，调用 get_current_user 确认 Studio 服务器。如果有多个工作区或项目，问我该用哪一个。找到我团队称为「净销售额」的已发布指标。展示它的准确名称、报告日期、对退款和排除项的处理方式，以及你在哪里找到了这个定义。把模型没有明确说明的规则标记出来。如果匹配到多个结果，说明它们的区别并让我选择。读完定义后就停下。
```

</section>

有用的回答会给你能拿去和报告核对的东西：一个有明确名称的指标、它的来源，以及决定一笔退货算在本月还是上月的规则。如果搜索结果为空，检查插件中显示的账号和项目。如果能看到多个定义，去问各自的负责人，报告用的是哪一个。登录成功，只确定了 Harness 能读取谁的指标目录。要真正执行计算，还需要有一个模型映射到运行时能够访问的数据源。

## 看看一条规则能把答案改变多少

不用 Studio 工作区，你也能验证这个区别。下载[三笔订单示例](/examples/agent-memory-approved-metrics/example.zip)，解压到一个空文件夹，然后在那里打开一个 Harness 会话。这个示例包包含模型、订单行、参考 SQL 和一个 Python 校验脚本。唯一的政策选择，就是员工购买从何时起不再计入。

| 如果财务采用这项政策 | Q4 净销售额 | 原因 |
| --- | ---: | --- |
| 员工购买在整个季度都计入 | $570 | 两笔员工订单都计入，另有一笔扣除退款后为 $270 的普通销售。 |
| 从 11 月 1 日起排除员工购买 | $470 | 10 月的员工订单贡献 $200，11 月的员工订单贡献为零。 |
| 按新规则重述整个季度 | $270 | 只剩那笔普通销售扣除退款后的金额。 |

问 Harness：**「在这个示例文件夹里，检查 DOSI 版本并运行 `python3 verify.py`。展示三个基准情形的合计。哪一笔订单解释了旧政策与 11 月 1 日生效的规则之间 $100 的差额？引用生成 SQL 中的那个条件。」**

我们用 Python 3 和 DOSI 0.2.3 运行了这个示例。脚本用 DOSI 编译出面向 PostgreSQL 的 SQL，在内存中的 SQLite 数据库里原样执行这段 SQL，并独立校验了 $470 的结果。$100 的差额来自 11 月 5 日的那笔员工订单。脚本还额外加入了紧邻生效日的前一天和生效当天的订单，用来检验边界。脚本会打印 SQL 和结果，所以即使你直接在终端运行，也能同时检查这两者。

## 把这项检查带回你自己的报告

挑一个已经关账的月份，以及一笔你清楚其处理方式的交易。让 Harness 找出已批准的模型版本、对应的指标、日期字段，以及该期间的筛选条件。如果有已授权的数据连接，再问它要结果和生成的 SQL。把它们与已发布的报告对照。如果总数对不上，沿着规则追踪那一笔交易，通常比比较两个总数更能给你线索。把指标名称和版本连同答案一起保存，这样下一次政策变化后，同事也能重复这项检查。

## 常见问题

### 运行本地示例需要 Datus Studio 吗？

这个示例用 Python 3 和 DOSI CLI 就能运行。如果你希望 Harness 找到团队工作区里共享的定义，登录 Studio 会很有用。

### 可以在普通的 DeepSeek 聊天网站中使用这段提示词吗？

这段提示词使用的是 DeepSeek Harness 中 DOSI 插件提供的工具。请打开已安装的 Harness 应用，或你正在运行的 Harness web profile，并在已加载该插件的会话中使用。

### 为什么我能看到一个指标，却还是取不到结果？

Studio 可以提供定义。要拿到实时结果，需要检查会话使用的是哪个项目文件夹、模型映射到哪个数据源，以及那个连接是否能访问底层数据。本地示例自带订单行，因此你可以单独验证这一部分。

### 怎么检查 Agent 正在使用哪个 Studio 账号？

查看 Dosi 侧边栏上显示的账号，并让 Harness 运行 `get_current_user`。把返回的服务器与你团队的 Studio 地址进行对比。如果需要换一个身份，使用 **Switch account**。Studio 使用的是授权时在浏览器中登录的账号。

## 相关文章

- [AI 编程 Agent 如何访问业务数据？](/blog/local-vs-remote-mcp-for-business-data/)
- [当 Agent 记忆与已批准的指标冲突时](/blog/agent-memory-approved-metrics/)
- [新建指标前，先看看已有定义能不能复用](/blog/reuse-or-create-a-metric/)
