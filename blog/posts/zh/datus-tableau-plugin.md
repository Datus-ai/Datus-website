---
title: "Datus Tableau 插件：同步 Tableau 数据源，用 DOSI 重建仪表板"
description: "实验性的 Datus Tableau 插件把 Tableau Server 数据源同步为带校验和的源包，并为仪表板重建执行只读的 DOSI 绑定预检。"
lastmod: 2026-12-29
heroImageAlt: "编辑插图：Tableau 仪表板卡片流经带校验和的源包，进入受治理的指标图。"
---

# Datus Tableau 插件：同步 Tableau 数据源，用 DOSI 重建仪表板

## 内容摘要

- **Datus Tableau 插件**是一个面向 DOSI 驱动仪表板重建的实验性、只读 Tableau Server 集成。它把选中的 Tableau 资产整理成带校验和的源包，并检查其中的图表能否绑定到 Datus 项目中的真实指标。
- 它会发现站点、项目、工作簿、仪表板、已发布的数据源和 Prep 流程，然后用 `datus tableau sync run` 对选中的仪表板、项目或整个站点创建快照。
- 源包是证据，不是已经完成的迁移。`sync inspect --summary` 离线校验它；`context export-dashboard` 把一个仪表板的来源复制为参考 SQL 上下文；`plan` 从已下载的原生 Prep 流程推导可审阅的 SELECT 模型。
- `datus tableau rebuild` 是一次只读的绑定预检。`ready_for_metric_validation` 表示提议的图表到指标绑定以及提议的工具调用通过了这项检查。它不表示指标已经运行、仪表板已经渲染，或任何内容已经发布。
- 插件绝不会向 Tableau 发布内容、删除内容、运行流程或刷新提取。Metadata 权限、部分快照、LOD 表达式、表计算和未知转换都可能阻断图表，因此并非每个仪表板都能干净地转换。

**Datus Tableau 插件**是 Datus 的实验性插件，它会读取 Tableau Server 定义，把范围明确的选择变成带校验和的源包，并在任何可视化重建开始之前评估显式的“来源到指标”绑定。它的输出是来源证据和预检结果，不是转换后的 Tableau 工作簿，也不是生成的仪表板。

<figure><picture><source media="(max-width: 600px)" srcset="/images/datus-tableau-plugin/source-sync-flow-zh-mobile.svg"><img src="/images/datus-tableau-plugin/source-sync-flow-zh.svg" alt="Datus Tableau 插件的流程：发现站点与确切资产，用 sync run 写出带校验和的源包，离线检查，再用 rebuild 做只读的 DOSI 绑定预检。同一个源包也可以供 context export-dashboard 生成 Reference SQL，或用 plan 把下载的 Prep 流程转成 SELECT 模型。插件对 Tableau 只读。ready_for_metric_validation 只表示预检通过，不等于已渲染或已发布仪表板。源包不是数值等价的证明。" loading="lazy" decoding="async"></picture><figcaption>图 1. Datus Tableau 插件的读取路径：发现、带校验和的源快照、离线检查，然后做只读的 DOSI 绑定预检。源包是证据；预检不等于已渲染或已发布的仪表板。来源：Datus Tableau 插件 README 与 skill references，v0.1.10，2026 年 12 月。</figcaption></figure>

## 1. 一个能用的 Tableau 仪表板，不只是一份工作簿文件

Tableau 仪表板看上去是视觉产物，但它的数字来自一连串图上几乎看不出来的决定。视图会使用特定的字段实例、聚合层级、筛选范围、日期部分、排序顺序和参数，有时还有依赖标记或表格位置的计算。两张同名的度量工作表，可能因为一个在聚合前应用筛选、一个把离散的月份跨年分组，或者以不同方向计算累计值，而返回不同结果。重建若只复制图表类型和字段标签，却丢掉这些选择，就可能做出一个看起来很笃定、答案却不同的仪表板。

这正是 [headless BI](/blog/what-is-headless-bi/) 让目标与来源不同的地方。在 headless BI 设计中，语义层持有指标定义，展示层向它请求数据。Tableau 通常在工作簿里承载了更多分析意图：布局、标记编码、LOD 表达式、表计算的计算依据方向，以及数据源背后的连接或 Custom SQL，全都贴近工作表。迁移到[语义层](/blog/what-is-semantic-layer/)，意味着判断这些意图里哪些应成为受治理的指标定义，哪些只是展示。

在做这些决定之前，必须先有人搞清楚原始视图究竟在问什么。这正是插件针对的问题。它不会先画一张相似的图。它先捕获选中的来源定义、依赖图、查询以及已知的覆盖缺口，并保留足够的标识信息，以区分一个工作簿的“Sales”工作表和另一个工作簿的同名工作表。

## 2. 发现从选择站点开始，而不是从猜一个仪表板开始

Tableau Server 托管多个站点，几乎每个资产都属于某一个站点。插件不会悄悄替你选一个。它的 `status` 命令会报告认证、协商得到的 REST 版本、Metadata API 可用性，以及是否已配置站点。`site_content_url` 未设置意味着「尚未选择」：在你选好之前，站点级命令会拒绝执行并给出配置指引，而 `status` 和 `sites list` 仍会登录默认站点，让你发现可选项。

第一轮发现刻意保持小范围。运行 `sites list` 需要 Server Administrator 权限；没有这项权限的账号会被告知向管理员索取内容 URL，而不是拿到一个猜测值。任何远程命令上的 `--site CONTENT_URL` 都会只为该次调用选择站点，`--site ""` 选择默认站点。随后，`projects list`、`workbooks list`、`dashboards list`、`datasources list` 和 `flows list` 逐步缩小范围。一个工作簿可以包含多个仪表板，而工作表或普通视图不会自动被当成仪表板。插件全程使用接口返回的标识符，而不是猜测的名称或显示名。

```bash
datus tableau status
datus tableau sites list
datus tableau projects list --site Sales
datus tableau dashboards list --project-id PROJECT_LUID
datus tableau sync run --dashboard-id 'dashboard:WORKBOOK_LUID:DASHBOARD_NAME'
```

同步只使用一种选择模式。`sync run --dashboard-id` 选择一个仪表板，`--project-id` 选择一个项目，`--all` 选择整个站点；最后一项只留给明确要求全站范围的请求。该命令把源包写到 `bi_sources/tableau/` 下，并打印实际的 `output_dir`。目录名由服务器、站点和选择范围推导而来，因此不同的选择不会互相覆盖。已有快照需要用 `--overwrite` 才能替换。部分快照会保存下来供检查，命令返回退出码 `1`；更新失败时会保留先前可用的快照。这已经足以指导一次迁移：你可以查看实际捕获了什么，包括缺口，而不必假装快照已经完整。

## 3. 源包记录了哪些证据，又有哪些无法证明

一次 Tableau Server 同步依赖的不只是凭据。Metadata API 必须启用且可访问；要拿到完整的布局、计算和处理定义，还需要原生下载权限。缺少这些时，源包会记录缺失的权限和覆盖缺口，而不是把无法访问的对象变成一份空的依赖列表。一次不完整的 GraphQL 响应，并不能证明某个数据源不存在。

源包把几类证据分开存放。`manifest.json` 记录来源标识、选择范围、状态、摘要和文件 SHA-256 哈希。`assets.json`、`dependencies.json`、`queries.json` 和 `coverage.json` 保存带版本的来源图、查询血缘和对象级覆盖发现。`native/` 与 `metadata/` 携带脱敏后的原生定义和观测到的血缘。`sql/` 保存检索到的来源 SQL，而 `transforms/`、`models/`、`pipeline.json` 和 `validation.json` 包含推导出的处理产物。这一区分很重要：检索到的来源查询是证据；生成的 SELECT 模型是重建；两者都没有被同步过程在数仓上执行过。

| 源包记录 | 它提供什么 | 它不能确定什么 |
| --- | --- | --- |
| `manifest.json` | 来源标识、选择范围、状态和文件 SHA-256 哈希 | 每个依赖是否都已下载 |
| `assets.json` 和 `dependencies.json` | 带版本的来源图、对象标识与边 | 不支持的计算能否被重建 |
| `queries.json` | 查询血缘和来源标识 | Tableau 的运行时图表 SQL 是否已经恢复 |
| `coverage.json` | 对象级覆盖发现和显式缺口 | 一份“全部健康”的证明 |
| `native/`、`sql/`、`models/` | 脱敏定义、检索到的 SQL 和生成的模型 | 执行、物化或数值等价 |

README 把界限写得很直白：源包不是完整运行时 SQL 已恢复的证明，也不是数值等价的证明。一张图表可以带有 `query_status=runtime_sql_unavailable`。数据集的 Custom SQL 是一个来源关系，不是对它上面每张图表的聚合查询单独做过验证。缺失的上游定义、无法下载的内容和不支持的计算会一直保持显式。`sync inspect` 校验校验和、schema、标识与依赖边，但不认证分析上的完整性。团队应把源包当作推理所依据的证据记录，而不是重建正确的证书。

## 4. 三种离线读取：inspect、export 与 plan

第一种离线读取是为分诊而设计的。`datus tableau sync inspect bi_sources/tableau/SNAPSHOT --summary` 不需要凭据，就会验证每个 manifest 文件的校验和，并校验源包的 schema、资产和查询标识以及依赖边。有界的 JSON 摘要会报告资产和查询数量、资产类型、图表 ID 和名称、覆盖代码计数，以及 pipeline 和 validation 的计数。它还会记录列表或显示字符串何时被截断。被截断的标识只是显示提示：绑定必须使用完整且已校验的记录。该命令不返回来源 SQL、公式、图表布局或行数据，因此适合在任何人打开大型原生 XML 或 SQL 文件之前先看一眼。

第二种读取为项目上下文导出一个仪表板。`datus tableau context export-dashboard 'dashboard:WORKBOOK_LUID:DASHBOARD_NAME'` 通过同一套经验证的同步机制，把一个仪表板的可审阅来源快照到 `reference_sql/tableau/` 下。这是共享的 BI 插件约定，用于把参考 SQL 和 DOSI 指标上下文放进一个 Datus 项目。它适用于上下文初始化或参考 SQL 这类任务，不适用于编写可视化仪表板。如果只需要上下文，先把宿主的 `dashboard-bootstrap` 工作流加载起来，然后由 Tableau skill 选择和导出源。

第三种读取处理尚未与仪表板血缘关联的处理过程。已下载的原生 Prep 流程可以在没有 Tableau 连接的情况下做规划：

```bash
datus tableau plan --flow downloaded.tfl --flow-id local --output prep-plan --dialect duckdb
```

规划器会写一个新的工作区目录，其中有脱敏后的原生证据、资产、依赖、覆盖、转换、SQL 模型、pipeline 和 validation 报告，以及带有文件校验和与原始定义哈希的 `plan-manifest.json`。这是离线的规划，与服务器源包格式分开，而且永远不会被执行或部署。原生文件输入需要显式的目标绑定：CSV 文件名、Excel 关系或连接属性，绝不会被当成数仓表。用 `--source-bindings bindings.json` 把完整的来源转换 ID 映射到带限定名的表，并可选择断言精确的列顺序。缺失的映射会出现在 `pipeline.json.source_bindings_required` 中，并阻断受影响的模型。规划之后，物理 schema、类型和真实数据仍未被验证。

## 5. rebuild 步骤是一次只读的 DOSI 绑定预检

当源包和一份真实的指标目录就绪后，`datus tableau rebuild` 会比较二者。绑定会固定来源 manifest 的 SHA-256、每张图表的精确来源 ID、指标的完整主题标识、它的数据源，以及真实的模型版本。指标目录必须来自实际的 DOSI 发现；一个空的或无关的项目模型，不能证明目标指标存在。该命令离线运行并打印 JSON。它不执行任何指标查询，不写目标 SQL，也不创建仪表板产物。

```bash
datus tableau rebuild \
  --bundle bi_sources/tableau/SNAPSHOT \
  --bindings bi_rebuild/bindings.json \
  --metric-catalog bi_rebuild/metric-catalog.json
```

对每张图表，预检会比较来源目标与已发现指标在聚合、去重计数、分子与分母、时间轴与粒度、时区、NULL 策略、筛选及其阶段、LOD 行为以及窗口或表计算上的差异。差异会被记录下来，而不是被抹掉。名称相似不足以选中一个指标。当维护中的定义行为不同时，绑定需要显式的 `differences`；不明确的指标标识、缺失的维度、无效的粒度或不支持的计算，会阻断受影响的图表。其他彼此独立的图表仍然可能就绪。

对于已就绪的图表，评估器会打印建议的 `save_metric_query_template` 调用。真正的 Datus 产物工具负责编译、查询执行和捕获模型快照。如果安装的运行时没有这个工具，重建工作流就无法完成。状态 `ready_for_metric_validation` 表示预检接受了绑定和建议的调用。它不表示指标引擎已经执行了它们、仪表板已经渲染，或任何内容已经发布。可视化工作流仍需运行指标试验、验证以指标为底的结果、生成视觉内容，并使用现有的 SaaS 发布流程。[语义模型校验](/blog/semantic-model-validation/)是对目标指标关于数仓的声明所做的一项单独检查。

评估器里有一个刻意收得很窄的例外。如果一张图表缺失的历史上游 ETL 定义，可由一个独立完整、已经存在的 DOSI 目标满足查询，并且缺口解决项指出准确的来源资产、绑定证据具体，那么有时可以绕过这个缺失定义。来源快照仍保持部分完成，历史定义仍未同步，引擎验证仍未完成。未知转换、LOD、安全语义、Metadata 或下载失败，以及尚未构建的目标依赖，都不在这个例外覆盖范围内。

## 6. 仪表板会在哪里停下：LOD、表计算与未知转换

插件在设计上就是保守的，而这正是它最重要的边界。Tableau 的<a href="https://help.tableau.com/current/pro/desktop/en-us/functions_functions_tablecalculation.htm" rel="nofollow noopener">表计算函数</a>包括 `TOTAL`、`PREVIOUS_VALUE`、running 和 window 函数、排名函数、预测模型函数，以及 analytics extension 调用。这些计算依赖视图的分区、寻址和计算依据设置，而不只是一个字段名和一个 SQL 聚合。有界的转换器不能靠挑一个看似合理的窗口子句就保留这种语义。一个间接的 LOD 或表计算会阻断使用它的图表。未被使用的计算元数据不会阻断其他图表，因此一张不支持的工作表未必会让本来独立的模型停下。

更小的细节也需要同样的谨慎。带引号的字符串、日期和数字字面量以及注释遵循 Tableau 的<a href="https://help.tableau.com/current/pro/desktop/en-us/functions_operators.htm" rel="nofollow noopener">计算语法</a>，字面量文本不会创建字段引用。日期层级同样携带含义：离散的 Month 字段会把不同年份的一月分到一组，除非还有单独的年份字段参与，所以用年月桶替换它，即使合计碰巧一致，也可能改变问题。Tableau 的<a href="https://help.tableau.com/current/pro/desktop/en-us/dates_levels.htm" rel="nofollow noopener">日期层级文档</a>解释了这个区别，[DOSI 粒度指南](/blog/dosi-datus-agent-level-of-detail/)则说明了为什么在目标中粒度是一个业务决定。单位也需要同样的谨慎：如果没有证据给出货币代码或单位，重建应让它保持未知，而不是根据字段标签推断成美元。

Prep 流程会带来另一类阻断。规划器对受支持的原生流程形态中的 source、projection、rename、derivation、filter、join、union、aggregation 和 columns-to-rows pivot 操作有显式映射。它把容器、loader 操作和 super-node 注解展开为有作用域的操作，并根据原生端口保留连接输入侧和右侧字段后缀。未知变体、不明确的端口、缺失的字段引用、混合类型的 union、未解析的字符串到日期转换以及脚本，都会保持阻断。不支持的支路及其下游消费者会被报告，同时独立的模型继续生成。生成的模型是可审阅的定义，不是物化后的表；需要尚未构建的上游依赖的目标查询应该停下，而不是退回旧的来源 SQL。

## 7. 可视化重建仍由宿主工作流负责

插件提供解释和预检；它不拥有目标仪表板。这一区分在 skill 设计中被明确写出。当请求是把一个 Tableau 仪表板转换为 Datus 项目中的可视化大盘时，宿主的 `external-bi-dashboard-conversion` skill 会先加载，并负责输出选择、指标策略、任务顺序和验收。随后 Tableau skill 提供原生来源解释、覆盖规则和 DOSI 绑定输入。如果转换 skill 不可用，只有在已安装的宿主 skill 仍然记录了可视化重建流程时，才适用旧的 `dashboard-bootstrap` 工作流。权限被拒绝会终止转换；缺少可视化工作流支持会被报告为宿主能力缺口。

这种分离决定工作顺序。来源选择与同步不会和指标编写混在一起。转换工作流决定是复用现有指标，还是为必要的加性指标新建定义，并在生成视觉内容之前验证它们。来源 SQL 始终是证据，绝不会自动成为目标查询的回退。可视化 Agent 负责指标试验、图表生成和最终确认；发布使用现有的 Datus SaaS 流程。插件的 README 提醒，一个项目如果没有有效的指标目录和显式绑定，即使来源包完整，也仍然处于阻断状态。

0.1.10 版把随包提供的指引收敛为两个入口：`tableau` 负责发现、同步和解释，`tableau-setup` 负责可变的 profile 配置。旧的 `tableau-sync` 和 `tableau-rebuild` 名称现在是 `tableau` skill 内部的参考文档。自定义节点 skill 列表如果写了这两个已退役入口中的任意一个，必须改用 `tableau`；匹配 `tableau` 的通配模式仍然有效。该版本还要求 CLI、提示词和 skill 使用同一个发布版本，因此当已安装命令与观察到的 skill 版本不一致时，应该停止运行，而不是当场修补。

## 8. 它与 Tableau 语义层和文件转换的关系

有两个相邻的问题需要不同的工具。[Tableau 语义层](/blog/tableau-semantic-layer/)文章解释的是概念层：把 Tableau 的分析意图表达为受治理的指标，而不是工作表逻辑，意味着什么。插件是从在线站点为这项工作提供输入的操作性证据路径。它不是语义层本身，也不决定一个指标的业务定义。

[将 Tableau 转换为 Apache Ossie](/blog/convert-tableau-to-ossie/)转换器又是另一种迁移：它是针对 `.tds` 和 `.twb` 文件的经典文件转换器。它从这些产物出发，不是仪表板转换。插件则从 Tableau Server 的对象标识、限定范围的下载和依赖图出发，其结果是一个带校验和的源包，加上一次只读的 DOSI 预检。这两个工具不会让彼此多余：只有来源文件的团队有一条文件转换路径；需要重建服务器仪表板的团队，需要来源同步以及宿主的可视化工作流。官方 [Tableau 集成页面](/integrations/tableau/)是产品概览，[Datus-Plugins 仓库](https://github.com/Datus-ai/Datus-Plugins)保存插件源码及其 [README](https://github.com/Datus-ai/Datus-Plugins/blob/main/datus-tableau-plugin/README.md)。

插件也如实说明自己的成熟度。仓库把这些插件称为实验性的，写作时这个包的版本是 0.1.10，仓库的成熟度说明也说命令表面和配置 schema 仍可能变化。测试套件是确定性的，使用 SDK 替身和原生来源 fixture；在目标环境经过验证之前，不会声称已兼容生产 Tableau Server，也不声称已真实部署到 SaaS。skill 把 Server 2023.3 及更高版本作为设计基线，所以在假设某项能力可用之前，先用 `status` 报告实际的 REST 和 Metadata 版本。对来源同步来说，这是一种合理的姿态：可以在离线检查的部分有强校验，而依赖客户站点的部分则保持显式。

## 结论

最好把 Datus Tableau 插件理解为一个检查点，而不是转换器。它让迁移中的未知项尽早可见：捕获了哪些 Tableau 对象、哪些定义没有下载、哪些计算阻断了图表、每张图表能绑定到哪个指标，以及还有什么需要运行时试验。这个检查点的价值，恰恰在于一张看起来干净的图表，并不能证明它的数字在迁移后还是同一个。对于 Metadata 可访问、聚合也普通的简单仪表板，这条路径可以缩短收集证据的工作。对于满是 LOD 表达式、表计算和下游 Prep 依赖的工作簿，则应预期部分覆盖、尚未解决的阻断，以及关于语义模型的人工决定。为这种区别做好计划，插件就能给重建一个可审计的起点。

## 常见问题

### Datus Tableau 插件已经正式可用了吗？

没有。官方 Datus-Plugins 仓库把这些插件标为实验性，写作时 Tableau 插件包的版本是 0.1.10。仓库的成熟度说明也说命令表面和配置 schema 仍可能变化。离线测试套件使用确定性的 SDK 替身和原生来源 fixture；真实 Server 访问、真实数仓查询和 SaaS 渲染需要一个已配置的目标环境，这些测试并不声称覆盖它们。依赖它之前，请在目标 Tableau Server 版本和权限下验证插件。

### `ready_for_metric_validation` 是否意味着仪表板已经重建完成？

不是。`ready_for_metric_validation` 是只读绑定预检的结果：图表到指标的绑定及其提议的产物工具调用通过了这项检查。该命令不执行任何指标查询，也不写目标 SQL 或仪表板。真正的 Datus 产物工具仍需编译并运行提议的指标查询，可视化工作流仍需生成并渲染仪表板，发布也仍走现有的 SaaS 流程。

### 插件会在 Tableau 中改动任何内容吗？

不会。插件读取 metadata 和原生定义。它不发布、不删除、不运行 Prep 流程，也不刷新提取；它的 `api call` 逃生通道只发出同源的 GET 请求。`sync run` 在本地写带校验和的快照；`context export-dashboard` 在本地写参考 SQL 上下文；`plan` 写本地的规划目录；`rebuild` 打印只读的预检报告。快照、导出和规划的写入通过插件的权限规则发生，运行这些命令之前会先征求确认。

### 既然已经保存了快照，为什么 `sync run` 仍返回退出码 1？

部分快照仍有价值。退出码 `1` 表示至少一个请求的对象或依赖不完整，并不是每个对象都失败了；保存下来的源包会记录覆盖缺口供检查。失败更新会保留先前可用的快照。退出码 `3` 是配置问题，例如尚未选择站点；退出码 `2` 是用法错误。用 `sync inspect` 查看实际捕获了什么，不要为了掩盖缺口而改写校验和。

### 这项 Tableau 集成需要什么访问权限？

`status` 会报告认证、REST 版本、Metadata 可用性和 `site_configured`。Metadata API 必须启用且可访问；要取得完整的布局、计算和处理定义，还需要原生下载权限。Tableau Cloud 和启用 MFA 的服务器只接受 token（Personal Access Token）认证方式；用户名与密码登录适用于允许它的服务器。列出站点需要 Server Administrator 权限。没有该权限时，向管理员索取站点内容 URL。

### 插件能证明重建后的仪表板返回相同的数字吗？

不能。源包是证据，不是完整运行时 SQL 已恢复或数值等价的证明。一张图表可能缺少运行时 SQL，数据集的 Custom SQL 不是该图表的聚合查询，生成的 SELECT 模型不是已执行的结果。因此重建路径把指标校验、结果比较、渲染检查和发布保留为分开的阶段。在把重建视为验收通过之前，先拿一个已知时期做比较，并沿着单条来源计算追踪到目标指标。

## 相关文章

- [Tableau 语义层](/blog/tableau-semantic-layer/) — 概念层如何重新界定 Tableau 迁移必须保留什么。
- [将 Tableau 转换为 Apache Ossie](/blog/convert-tableau-to-ossie/) — 经典的 `.tds` 和 `.twb` 文件转换器覆盖了什么，又没有覆盖什么。
- [什么是语义层？定义、架构与示例](/blog/what-is-semantic-layer/) — DOSI 重建背后的目标模型。
