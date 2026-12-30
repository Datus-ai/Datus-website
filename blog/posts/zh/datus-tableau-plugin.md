---
title: "Datus Tableau 插件：用 DOSI 重建 Tableau 仪表板"
description: "实验性的 Datus Tableau 插件把 Tableau 仪表板的定义转换为兼容 Ossie 的 YAML 语义模型，并把仪表板重建为 Datus 报告或仪表板。"
lastmod: 2026-12-29
heroImageAlt: "编辑插图：Tableau 仪表板卡片流经 Datus Tableau 路径，进入受治理的指标图。"
---

# Datus Tableau 插件：用 DOSI 重建 Tableau 仪表板

如果你们团队还在用 Tableau，大概都碰过这种事：仪表板跑得好好的，大家也信它，然后有人问：这个指标能不能在另一份报告里看？能不能换个工具查？或者直接丢给 AI Agent？图在哪很好找，但图背后的逻辑——关联、计算、筛选和指标定义——都埋在工作簿里。

这个插件要搬的是两层，不只是画面。Datus Tableau 插件会读一个 Tableau 仪表板以及它背后的定义，把指标定义和语义模型转成**兼容 Ossie 的 YAML 模型**，再把仪表板本身重建为**跑在这个模型上的 Datus 报告或仪表板**。模型是你能审阅、能复用的那一层；视觉体验是在 Datus 里重建的，不是塞进 Ossie 文件里。下面就说清楚它到底怎么做、和官方 Apache 文件转换器差在哪，以及怎么先拿一个仪表板试水，而不是一上来就搞大迁移。

## 内容摘要

- **两个绑在一起的输出。** Tableau 仪表板背后的指标定义和语义模型变成兼容 Ossie 的 YAML 模型；仪表板本身则重建为跑在这个模型上的 Datus 报告或仪表板。
- **Datus Tableau 插件是入口。** 它从 Tableau Cloud 或 Server 读取仪表板及其支撑定义，让重建从一开始就基于真实的来源逻辑，而不是猜。
- **Tableau 只读。** 不会回写、不删除、不运行流程、不刷新提取。
- **它不是官方 Apache 转换器。** 那个工具处理经典 Tableau 数据源文件，产出 Apache Ossie 模型和一份分类损失报告，不重建仪表板。
- **它是实验性的，要验证。** 复杂计算、缺失的定义或权限都可能卡住图表。用重建结果和 Tableau 对一下，再决定能不能信。

## 1. Datus Tableau 插件是拿来干什么的

先把问题说白：一个 Tableau 仪表板把两样东西绑在一起，而这两样东西迁移时走的路不一样。一是定义层——数据源里的表、关联、字段、计算和指标定义，它们决定一个数字到底是什么。二是视觉层——布局、标记、筛选器、操作和工作表行为，它们决定这些定义怎么变成人看得懂的东西。只复制画面，数字的含义就变了。只复制定义，你手里就没有仪表板了，只剩一个模型。

插件干的是把两层都带过来。你把它指向一个 Tableau Cloud 或 Server 仪表板，它会读取背后的定义。这些定义会变成一个[兼容 Ossie 的语义模型](/blog/what-is-semantic-layer/)——一层你能审阅、复用、继续往上搭的受治理定义。然后仪表板被重建成跑在这个模型上的报告或仪表板。很多团队缺的正是这一下：指标逻辑不再只活在某一个工作簿里，同时你还得到一个大家能用的视图。Tableau 那一侧的背景可以看 [Tableau 语义层指南](/blog/tableau-semantic-layer/)，[Tableau 集成页面](/integrations/tableau/)是产品概览。

<figure><picture><source media="(max-width: 600px)" srcset="/images/datus-tableau-plugin/datus-dashboard-flow-zh-mobile.svg"><img src="/images/datus-tableau-plugin/datus-dashboard-flow-zh.svg" alt="Datus 的 Tableau 路径：带有指标定义和语义模型的 Tableau 仪表板经过 Datus Tableau 插件，生成兼容 Ossie 的 YAML 语义模型，再成为建立在该模型上的 Datus 报告或仪表板。该路径对 Tableau 只读，并以验证收尾。" loading="lazy" decoding="async"></picture><figcaption>图 1. Datus 的 Tableau 路径读取一个 Tableau 仪表板及其定义，产出兼容 Ossie 的语义模型，并在该模型上把仪表板重建为 Datus 报告或仪表板。该路径对 Tableau 只读，必须经过验证。来源：Datus Tableau 插件 README，2026 年 12 月。</figcaption></figure>

## 2. 这条路径从头到尾怎么走

先给结论：

1. 读取 Tableau 仪表板及其背后的定义。
2. 把这些定义转成兼容 Ossie 的 YAML 语义模型。
3. 在这个模型上，把仪表板重建成 Datus 报告或仪表板。
4. 拿重建结果和 Tableau 对数字、对视图。

Datus Studio 2026 年 11 月的发布视频把这条路径实际跑了一遍。下面这段 22 秒的节选里，一张 Jaffle Shop Tableau 仪表板一键变成 Datus 仪表板，在对话里回答“哪家门店的净销售额最高？”，再变成一份 Weekly Store Brief 报告草稿，最后发布给团队。

<figure><video controls playsinline preload="metadata" poster="/images/datus-tableau-plugin/tableau-plugin-demo-poster.jpg" style="width:100%;height:auto;aspect-ratio:16/9;border-radius:8px" aria-label="Tableau 仪表板演示：一键转换到 Datus，在对话里探索，预览报告草稿，然后发布。"><source src="/images/datus-tableau-plugin/tableau-plugin-demo.mp4" type="video/mp4">你的浏览器无法播放这段视频。</video><figcaption>图 2. 节选自 Datus Studio 2026 年 11 月发布视频（源视频 00:07–00:29）。一张 Jaffle Shop Tableau 仪表板走完 Datus 流程：转换后的模型、对话提问、Weekly Store Brief 报告草稿，然后发布。真实迁移仍需验证。</figcaption></figure>

每一步都会留下可检查的东西：读到的来源、模型、重建后的报告或仪表板，以及一份比较记录。最后一步别省。一个看起来干净的重建结果，本身证明不了什么。

**读取仪表板及其定义。** 插件连到 Tableau Cloud 或 Server，定位你选定的站点、项目或仪表板。它读的不只是图表，还包括背后的指标定义、数据源和语义模型——视图依赖的字段和计算，以及给这些字段赋予含义的关系。默认不会扫整个资产库。读取过程对 Tableau 只读；读不到的东西——少权限、拿不到定义——会作为缺口留在那里。别把“没读到”当成“依赖不存在”，这两回事。

同步完成后，`datus tableau sync inspect <snapshot> --summary` 可以先做一次检查：它会给出快照状态、资产数量、图表名、依赖数和覆盖代码。但它不会列出公式。要回答“这张仪表板到底用了哪些计算字段”，得从选中的工作表出发，沿着真实的字段引用往下走。

### 如何列出一张 Tableau 仪表板实际用到的计算字段？

“工作簿定义了这个字段”和“这张工作表用了这个字段”是两回事。插件的测试样例给了一对很合适的例子：在 `local` 工作表里，行架绑定的是 `[sales].[usr:Local:qk]`，通过一个 column-instance 映射到 `[Local]`；同一份工作表局部定义里还放着 `[Unused]`，但没有任何架位绑定指向它。只有第一个在活跃路径上。

先看 `assets.json` 里的 chart 记录：读工作表绑定和 `column-instance` 映射，再看局部的 `datasource-dependencies`。然后按作用域找到每个被引用字段的数据源定义，用 `dependencies.json` 跟踪依赖边。插件就是这样从 `[Local]` 追到上游字段的——也是在这里，“有定义”变成了“确实被用”。

| 计算字段 | 原始公式 | 引用的字段 | 所选工作表中的使用证据，或待复核项 |
| --- | --- | --- | --- |
| `[Local]` | `[Scaled] + 1` | `[sales].[Scaled]` | 已使用：`rows` 绑定通过 column-instance `[usr:Local:qk]` 指到 `[Local]`。继续沿依赖走：`[sales].[Scaled]` → `[sales].[Shared]` → `[sales].[Amount]`。 |
| `[sales].[Scaled]` | `[Shared] * 2` | `[sales].[Shared]` | 在活跃路径上。这张工作表还引用了 `other`，那里也有一个 `[Scaled]`；按工作表局部依赖的作用域，这里解析到 `sales`。 |
| `[sales].[Shared]` | `{FIXED : SUM([Amount])}` | `[sales].[Amount]` | 待复核：活跃依赖链走到这个 `FIXED` 表达式。插件会记录 `tableau_calculation`，并把 `local` 图表标为不支持，直到这层语义被映射。 |
| `[Unused]` | `TOTAL(SUM([Amount]))` | `[sales].[Amount]` | 在工作表局部定义里存在，但没有任何架位或 column-instance 指向它。它不在使用路径上，所以不阻断 `local` 图表。 |

最有用的正是最后两行的对照：`[Local]` 自己的公式只是普通的 `[Scaled] + 1`，但依赖链撞上了 `FIXED`；`[Unused]` 单看是个很吓人的表计算，却因为没被这张工作表使用而不构成阻断。审阅快照时，两件事都要看。不要把“有公式”当成“视图依赖它”的证据，也别看到一个简单公式就跳过它的引用链。

包含上游字段的完整四列盘点在 [calculated-field-inventory.csv](/images/datus-tableau-plugin/calculated-field-inventory.csv)。它整理自插件的 `test_worksheet_local_calculations_instances_and_datasource_scope` 测试样例；字段名、公式和图表结果都来自那条测试。信任重建结果前，把其中的待复核项拿回 Tableau 工作表对一遍。


**把定义转成兼容 Ossie 的 YAML 模型。** 这一步的主要产物是模型，不是图表。插件会把仪表板的指标定义和语义模型写成兼容 Ossie 的 YAML 模型——指标、维度、关系、筛选器，以及仪表板用到的其他语义。你可以打开它、审阅它。它会成为下一份报告、下一个仪表板或下一个 Agent 共用的定义层。但先拿它和来源对一遍。Tableau 的字段可能依赖上下文：一个聚合、某个阶段才生效的筛选、一个日期分桶，或者另一层级的计算。如果哪里缺了，或者超出了这条路径能表达的范围，它应该作为待确认项跳出来，而不是悄悄变成一个看着合理的指标。

**把仪表板重建成 Datus 报告或仪表板。** 现在是视觉部分。Datus 根据读到的 Tableau 来源和语义模型，把仪表板重建成一个 Datus 报告或仪表板，指标来自那个模型。结果有自己的布局、筛选器和交互。Tableau 仪表板只是参考——它的布局不会被序列化进 Ossie。这就是大家说“重建”而不是“转换”的意思：你拿到的是 Datus 里能用的东西，不是换了个扩展名的 Tableau 文件。

**验证结果。** 这一步最容易被跳过，但它决定迁移有没有成。用相同的粒度、筛选、日期处理和时区，对比代表性的 Tableau 数字和重建结果。然后看报告或仪表板本身：标签、默认筛选器、日期分组、谁能看到什么。模型能解析、图表能渲染，数字仍然可能是错的。[语义模型校验指南](/blog/semantic-model-validation/)讲了模型这一侧的检查。被卡住的图表就是待办，不要当成已通过。

## 3. 什么会变，什么不会变

真正值得留下的是定义。Tableau 仪表板的指标定义和语义模型变成兼容 Ossie 的 YAML 模型之后，你可以审阅、做版本、重复使用。重建后的报告或仪表板只是消费它。这就是它和一次性同步的区别：重要的产物不是一张抄过来的图，而是一份之后的报告、仪表板或 Agent 都能共用的受治理定义。

| 元素 | Datus 路径中的变化 |
| --- | --- |
| 指标定义与语义模型 | 转换为兼容 Ossie 的 YAML 语义模型，然后审阅并验证 |
| 仪表板布局、标记与交互 | 在该模型上重建为 Datus 报告或仪表板；Tableau 布局不会被序列化进 Ossie |
| Tableau 资产 | 仍然是只读来源；Datus 不写入 Tableau |
| 数字与行为 | 在验收前与代表性的 Tableau 结果和视图比较 |

不是所有东西都能自动搬过来。一个 Tableau 仪表板里可能有这样的计算：结果取决于标记、表格位置或计算依据设置。它也可能依赖插件取不到的定义，或者你的读取账号没有的访问权限。这些情况可能卡住一个图表，或者需要人来拍板。很正常。它们应该作为显眼的待确认项出现，而不是被压成一个看起来没问题的指标。这里不承诺每个仪表板都能干净转换；承诺的是，你拿到的是一个能验证的重建结果。

边界说白了就三条。Tableau 只读：插件从它读数据，从不回写、不删除、不跑流程、不刷新提取。Tableau 的布局是重建的输入，不会被序列化进模型。而你在目标里用的是跑在语义模型上的报告或仪表板，不是一个新的 Tableau 工作簿。这三条想清楚，后面的路径就好判断了。

## 4. Datus Tableau 插件和官方 Apache 转换器，区别在哪

两条路都提 Ossie，也都从 Tableau 开始，所以特别容易混。它们解的是不同的问题。

| | 官方 Apache Tableau 转换器 | Datus Tableau 插件路径 |
| --- | --- | --- |
| 工作单位 | 一个经典 Tableau 数据源文件 | 一个 Tableau Cloud 或 Server 仪表板及其语义定义 |
| 输入 | 经典 `.tds`、`.twb`、`.tdsx` 或 `.twbx` 数据源定义 | 一个在线仪表板及其背后的定义 |
| 输出 | 每个数据源生成一份 Apache Ossie YAML，加一份分类损失报告 | 一个兼容 Ossie 的 YAML 语义模型，以及建立在其上的重建 Datus 报告或仪表板 |
| 仪表板 | 不读取也不重建仪表板 | 把仪表板重建为 Datus 报告或仪表板 |
| 最适合 | 把经典定义导出为 Ossie 模型 | 把仪表板体验迁移到基于受治理模型的 Datus 中 |

官方转换器是个文件工具。给它一个经典 Tableau 数据源文件，它写出一个 Apache Ossie 模型和一份分类损失报告。就这些。它不读也不重建仪表板。这条路不一样：它从线上的仪表板开始，把指标定义和语义模型转成兼容 Ossie 的 YAML 模型，再把仪表板重建成跑在该模型上的报告或仪表板。[Tableau 转 Ossie 对比](/blog/convert-tableau-to-ossie/)里有官方转换器的完整说明。

两个都可以用，谁也不会让谁多余。你可以用官方转换器转一个经典数据源，再用这条路重建一套仪表板体验。只是别让文件转换器去重建仪表板——它做不到。也别指望这条路交给你一个装得下 Tableau 布局的 Ossie 文件。布局不会被序列化。模型是兼容 Ossie 的，视觉结果活在 Datus 里。

还有一点值得说清：Ossie 模型不是仪表板。如果你只是要从经典数据源定义拿到一个 Ossie 文件，官方转换器更直接。如果你要的是仪表板本身能跑起来，文件路线在视觉重建之前就停了。这里的目的地是一个能用的报告或仪表板；模型兼容 Ossie，但视觉结果不是 Ossie 文件。

## 5. 什么时候选它，怎么开始

该选这条路的场景，是你需要的东西最终是 Datus 里一个能跑的报告或仪表板，而且它底下的定义要有人能审。你们已经有一个负责人明确、问题也明确的 Tableau 仪表板，希望这些指标变成报告、仪表板和 Agent 共用的上下文——那就合适。如果只是要把经典数据源文件导出成 Apache Ossie，先别上这条路，用官方转换器。如果仪表板里堆满了工作表级计算，定义也没人写下来，那就要有心理准备：审阅会更久，先挑个小一点的仪表板。

先拿一个你已经知道答案的仪表板开始。把仪表板负责人和指标负责人拉进来，写下业务问题和预期数字。读仪表板、读定义，然后检查生成的模型：指标、维度、关系和筛选器的含义对不对？有没有标为不完整的项？重建报告或仪表板，再拿相同的粒度、筛选、日期处理和时区跟 Tableau 对。小地方也要看——标签、默认筛选器、日期分组、访问权限。等评审确认了，再迁下一个。比起一口气迁所有仪表板，这样稳得多。

插件需要对 Tableau 站点和仪表板背后定义的读权限。权限不够会卡住模型的一部分；这种缺口要写进试点记录，别当没看见。[官方插件仓库](https://github.com/Datus-ai/Datus-Plugins)和[插件 README](https://github.com/Datus-ai/Datus-Plugins/blob/main/datus-tableau-plugin/README.md)是当前实验版本的参考。第一个仪表板用来验证定义，不是用来演示。一个小试点，把什么迁过来了、什么变了、什么还卡着记清楚，比一次没有共识答案的大范围转换有用得多。

## 结论

一句话说完：Datus 的 Tableau 路径把 Tableau 仪表板的定义层和视觉层拆开处理，最后给你两个绑在一起的输出——一个是指标定义和语义模型对应的兼容 Ossie 的 YAML 模型，另一个是跑在该模型上的 Datus 报告或仪表板。Tableau 的布局不会被序列化进 Ossie 文件；被重建的是 Datus 里的那个仪表板。

Datus 能把 Tableau 仪表板转成 Ossie 吗？如果你说的是这两个绑定的输出，答案是能。如果你期待布局直接变成 YAML，那答案是不能。也要记住边界：这条路径还是实验性的，Tableau 始终只读，验证不能跳过。把这几件事说清楚，你最后拿到的是耐用的一层——一个受治理的语义模型——加上一个团队真能用的报告或仪表板。

<div class="post-cta"><a class="btn btn-primary btn-lg" href="/zh/integrations/tableau/#demo">看 22 秒 Tableau 演示</a></div>

## 常见问题

### Datus Tableau 插件已经正式可用了吗？

没有，它还是实验性功能，不是正式可用的产品。官方 Datus-Plugins 仓库就是这么标的，写作时的当前版本是 0.1.10。它对 Tableau 只读，而且你还是得拿输出和来源核对。命令和配置细节可能还会变。先用一个答案已知的仪表板试：审阅生成的模型和重建后的报告或仪表板，把对比结果记下来，再决定能不能依赖。最新状态和要求看官方 README。

### Datus 能把 Tableau 仪表板转成 Apache Ossie 吗？

能，但要分两部分说。Datus 会把仪表板的指标定义和语义模型转成兼容 Ossie 的 YAML 模型，同时把仪表板本身重建成建立在该模型上的 Datus 报告或仪表板。Tableau 的布局不会被序列化进 Ossie 文件；视觉产物是在 Datus 里重建的。这是一条经由 Tableau Cloud 或 Server 的解决方案级路径，不是官方的 `.tds`/`.twb` 文件转换器。覆盖范围还是实验性的，重建结果要验证。

### Tableau 的布局会怎样？

布局不会进入模型。工作表结构、标记、筛选器和交互，是重建新 Datus 报告或仪表板的素材；那个新东西跑在语义模型上。重建后的视图有自己的布局，所以除了数字，也要检查标签、默认筛选器、日期分组和访问权限。指标定义进了兼容 Ossie 的 YAML 模型；视觉体验是在 Datus 里重建的，不是复制成一份 Ossie 文档。

### 插件会往 Tableau 写东西吗？

不会。这条路径对 Tableau 只读。Datus 从 Tableau Cloud 或 Server 读仪表板及其支撑定义，不会发布、删除、运行 Prep 流程或刷新提取。原仪表板原地不动，重建后的报告或仪表板跑在 Datus 里。权限或定义缺失时，能读到的东西会受影响。把这些缺口当成待办，而不是“依赖不存在”的证据。

### Datus 路径和官方 Apache 转换器是一回事吗？

不是。官方 Apache Tableau 转换器是面向经典数据源定义的文件级工具：它写出 Apache Ossie YAML 和一份分类损失报告，不读也不重建仪表板。Datus 路径从线上的 Tableau Cloud 或 Server 仪表板开始，把指标定义和语义模型转成兼容 Ossie 的 YAML 模型，再把仪表板重建成 Datus 报告或仪表板。两者可以一起用，选哪个看你需要的产物。

### 重建后的仪表板能证明数字一样吗？

不能。模型能解析、报告能渲染，并不代表数字没算错。Tableau 的计算上下文、粒度、筛选顺序和时区，都很容易对不上。用相同的粒度、筛选和时区对比代表性指标，再检查重建后的视图和筛选器。被卡住的图表还是待办。重建成功只是进入评审，不是数值等价的证明。

## 相关文章

- [从 Tableau 迁移到 Datus，怎么确认指标还算得对？](/blog/tableau-to-datus-migration-validation/)：用五笔交易验收门店净销售额占比。
- [什么是 Tableau 语义层？Tableau Semantics 指南](/blog/tableau-semantic-layer/) — Tableau 仪表板所依赖的定义。
- [将 Tableau 转换为 Ossie：官方转换器与 Datus 路径](/blog/convert-tableau-to-ossie/) — 文件级转换器与这条解决方案级仪表板路径的对比。
- [什么是语义层？定义、架构与示例](/blog/what-is-semantic-layer/) — 重建后的报告或仪表板所运行的受治理层。
