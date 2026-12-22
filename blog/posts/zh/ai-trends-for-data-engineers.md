---
title: "2027 年，数据工程师值得关注的 10 个 AI 趋势"
description: "回顾 2026 年，从管道故障排查、指标口径到权限与成本，AI 接手了哪些工作？展望 2027 年，数据工程师又该把哪些判断留在自己手里？"
heroImageAlt: "2027 年数据工程师值得关注的 10 个 AI 趋势。一只手将紫色弯管对准管道的缺口。"
lastmod: 2026-12-21
---

# 2027 年，数据工程师值得关注的 10 个 AI 趋势

## 要点速览

**2026 年，AI 已经很会写数据管道了。这恰好让我们看清，代码跑通之后，数据工程师还有多少事要做。** 今天的数据和昨天表达的是同一个意思吗？这次修复能放心上线吗？为了得到一个答案，花这么多钱值得吗？

数字算错了，更大的模型也许能把原因解释得更像那么回事。想在数字交到用户手里之前就把错误找出来，靠的又是另一番工程功夫。

回看 2026 年，再往 2027 年看一步，有十个变化尤其值得留意。

## 1. AI 开始和工程师一起值班

今年，**AI ETL** 的一项重要进展发生在上线之后。过去要等告警响起、工程师打开电脑才开始做的事，现在 Agent 已经能接手一部分。

<img class="trend-plate" src="/images/ai-trends-for-data-engineers/on-call-zh.svg" alt="管道告警后，短暂超时可以按规则重试，字段含义变化则交给负责人审核。" width="800" height="320" loading="lazy" decoding="async">

到 2026 年底，<a href="https://docs.cloud.google.com/bigquery/docs/data-engineering-agent-pipelines" rel="nofollow noopener">BigQuery 的数据工程 Agent</a> 已能按自然语言要求修改 Dataform 管道。11 月，Databricks <a href="https://www.databricks.com/blog/genie-zeroops-now-public-beta-autonomous-agent-fixes-data-pipelines-lessons-80000-customer" rel="nofollow noopener">开放了 Genie ZeroOps 的公开测试</a>。它能排查管道故障和数据质量异常，还能拟出修复方案，交给工程师审核。

写转换逻辑，得先知道想要什么结果。修复线上的管道，还得弄清楚出错前哪些步骤已经跑完，哪些下游任务读过不完整的数据，以及再跑一遍会发生什么。

最后这个问题，让一项老本领重新受到重视。**幂等性**意味着同一个操作重复执行，效果不会跟着叠加。已经知道怎样安全地重跑失败任务的团队，做自动化自然更有底气。

我猜，2027 年真正好用的自动化管道，**允许自行修复的问题清单会很短**。短暂超时可以按规则重试。如果字段含义变了，还是值得先找负责人聊聊。

<aside class="field-note">
<a href="https://www.reddit.com/r/dataengineering/comments/1rdv80s/am_i_missing_something_with_all_this_agent_hype/" target="_blank" rel="nofollow noopener">
<span class="field-note__byline"><span>Reddit · r/dataengineering</span><span>346 分 <span aria-hidden="true">↗</span></span></span>
<strong>重跑之前，得先知道什么会被算两遍。</strong>
<span>一位工程师质疑，用 Agent 的数量能衡量生产力吗？讨论随后转向了文档、可观测性，以及一次没有触发告警的错误会带来多大的代价。</span>
</a>
</aside>

> 最适合交给 AI 自动处理的管道，往往是你已经知道怎么安全重跑的那一条。

## 2. 编程 Agent 开始带着数据差异来提审

看代码，知道转换逻辑改了什么。看**数据差异**，才知道这几行代码到底影响了哪些记录。2026 年，后面这件事也开始由 Agent 来做。

<img class="trend-plate" src="/images/ai-trends-for-data-engineers/data-diff-zh.svg" alt="示意图中，模型变更后，新版本比原来多计入一条记录。" width="800" height="320" loading="lazy" decoding="async">

10 月，dbt 团队<a href="https://docs.getdbt.com/blog/wizard-agent-harness" rel="nofollow noopener">介绍了 Wizard 如何验证变更</a>。它可以复用生产环境现有的上游表，在开发环境构建修改后的模型，比较前后结果，再检查下游影响。审核人有了可以直接核对的证据，团队也省下了重建所有依赖的成本。

各家平台对 Agent 的分工各有取舍。<a href="https://docs.snowflake.com/en/user-guide/cortex-code/code-mode" rel="nofollow noopener">Snowflake 的 Cortex Code</a> 将编程任务与操作数仓数据的工具分开。微软在 <a href="https://learn.microsoft.com/en-us/fabric/data-engineering/data-engineering-agent-best-practices" rel="nofollow noopener">Project Osmos 预览版指南</a>里建议，工程师要写清楚 Agent 如何证明任务完成，具体到重复键、被拒收的记录，以及汇总数能否对上。

最近，有客户向我们 Datus 团队提出，希望 Agent 从收集需求时就参与进来，接着帮忙开发、测试，最后在合并前和工程师一起审阅代码。我觉得，这会改变我们这些做工具的人设计产品的方式。**最初的需求应该跟着代码一起送审。** 比如，看到上图里多出来的那一行，我想知道，这是不是当初提需求的人希望算进去的那一行？

<img id="agent-workflow" class="trend-plate" src="/images/ai-trends-for-data-engineers/agent-workflow-zh.svg" alt="客户希望 Agent 参与需求收集、开发测试和合并前的代码审阅，让审核人能对照最初的验收标准检查数据差异。" width="800" height="320" loading="lazy" decoding="async">

这里容易踩一个坑。把模糊的需求交给 Agent，再让它自己写测试，同一个误解可能贯穿代码和所有检查项。测试全绿，需求却理解错了。

我预计，到 2027 年，**独立审核验收标准**会占据更多工作时间。Agent 可以在隔离环境里跑测试，带回差异。审核人还应当能看出，哪些检查在提出这次变更之前就已经存在。

<aside class="field-note">
<a href="https://www.linkedin.com/posts/baraa-khatib-salkini_ive-built-three-real-data-engineering-projects-activity-7458791460767703042-zrku" target="_blank" rel="nofollow noopener">
<span class="field-note__byline"><span>LinkedIn · Baraa Khatib Salkini</span><span>64 条评论 <span aria-hidden="true">↗</span></span></span>
<strong>会生成测试，离让审核人放心还有多远？</strong>
<span>Salkini 肯定了 AI 辅助代码审查和生成测试的价值，同时对 Agent 报出的数字持保留态度。其他工程师也谈到了自己还掌握着多少架构决策权。</span>
</a>
</aside>

> 一份 PR 里最有价值的那一行，可能正好列出了哪些数据行发生了变化。

## 3. 交付数据时，也要交付业务上下文

今年数据工程圈有场很热闹的讨论。这份工作到底有没有变得更有意思？大家的分歧，恰好落在语义层上。

<aside class="field-note">
<a href="https://www.reddit.com/r/dataengineering/comments/1xdu912/i_lament_my_work_has_shifted_from_building/" target="_blank" rel="nofollow noopener">
<span class="field-note__byline"><span>Reddit · r/dataengineering</span><span>356 分 <span aria-hidden="true">↗</span></span></span>
<strong>当搭建语义层成了每天的主要工作</strong>
<span>有工程师开始怀念做 ETL 的日子，也有人高兴自己终于能多想一想数据背后的业务含义。同样的职责变化，带给人的感受很不一样。</span>
</a>
</aside>

这部分工作为什么越来越显眼？表结构能告诉 Agent 有哪些列。可面对几张相似的表，团队究竟信哪张？口径从什么时候变了？哪些历史查询还符合今天的做法？表结构里很少有这些答案。

OpenAI 在 1 月<a href="https://openai.com/index/inside-our-in-house-data-agent/" rel="nofollow noopener">介绍了内部数据 Agent 的工作方式</a>。它会用到元数据、血缘、使用习惯、代码和人工注释。光是让这些上下文跟上变化，就得有一条持续运转的数据管道。

我预计，2027 年会有更多团队像管理表结构一样，**给业务定义做版本管理**。每条定义都有负责人、版本和下游影响记录。Agent 也就有机会找回当初生成某份结果时生效的口径。

更难的是决定该忘掉什么。旧 SQL 对解释历史结果很有价值。如果今天提问时，系统依旧优先召回它，就可能把业务团队早已弃用的口径重新带回来。检索系统需要知道一条规则何时生效、何时失效，光有发布日期还不够。

团队还得分清哪些知识该进入[共享语义层](/blog/what-is-semantic-layer/)，哪些先留在对话里。前者是大家已经决定复用的规则，后者是大家还在争论的那些。

我的检验办法很简单。**另开一次对话，换一个 Agent，它还能用上同一条规则吗？**

<img id="datus-business-context" class="trend-plate" src="/images/ai-trends-for-data-engineers/business-context-zh.svg" alt="本体把业务概念与审核过的语义模型关联起来。DOSI 根据模型为支持的请求生成数仓 SQL。" width="800" height="320" loading="lazy" decoding="async">

在 Datus，我们通常从团队已经信任的 SQL 入手。[Datus Agent 可以根据这些查询起草语义模型](/solutions/semantic-layer/#modeling-workspace)，工程师再和口径负责人一起审核计算逻辑。[本体（Ontology）](/solutions/ontology/#build-context)把这些定义与业务概念和关系连起来，供 Agent 探索。当 Agent 请求查询受支持的指标时，DOSI 根据审核过的模型生成可供团队检查的数仓 SQL。下一个 Agent 无须翻看上一段聊天记录，就能沿用同一套规则。

> 口径一变，所有使用这份数据的人，看到的其实都已经是另一份数据。

## 4. 湖仓解决了数据迁移的一半难题

2026 年湖仓带来的好处里，有一项格外实在。你终于可以删掉一个导出任务了。

<img class="trend-plate" src="/images/ai-trends-for-data-engineers/portability-zh.svg" alt="两个引擎读取同一份快照。比较计算结果，核对指标口径是否随数据一起迁移。" width="800" height="320" loading="lazy" decoding="async">

10 月，Amazon Redshift <a href="https://aws.amazon.com/blogs/big-data/materialize-once-query-anywhere-introducing-iceberg-materialized-views-in-amazon-redshift/" rel="nofollow noopener">推出了 Iceberg 物化视图</a>。团队可以在 Redshift 里算出结果，再让 Athena、Spark 等兼容引擎读取存储下来的结果。这样，每增加一个使用方，就少了一个单独维护导出任务和数据副本的理由。

问题在于时间点。两个引擎可能读的是同一张表，却看到了不同快照。即便锁定同一份快照，过滤条件、日历和空值处理规则也可能不同。降低延迟能让数据更新鲜，口径上的分歧还得另想办法解决。

这也是今年另一件事值得关注的原因。Open Semantic Interchange <a href="https://ossie.apache.org/" rel="noopener">以 Apache Ossie 的名字进入 Apache 孵化器</a>。它的<a href="https://github.com/apache/ossie/blob/main/core-spec/spec.md" rel="noopener">规范</a>为不同工具描述数据集、关系和指标提供了一套通用格式。具体到每个消费端，引擎仍要自行解释它支持的定义。

区分两者也有现实意义。<a href="https://digital-strategy.ec.europa.eu/en/factpages/data-act-explained" rel="nofollow noopener">欧盟《数据法案》</a>涉及数据处理服务之间的切换。<a href="https://eur-lex.europa.eu/eli/reg/2022/2554/oj" rel="nofollow noopener">《数字运营韧性法案》（DORA）第 28 条第 8 款</a>要求适用的金融实体为支持关键或重要职能的信息通信技术服务制定退出计划。换个引擎后，同一个指标能不能算出相同的数值，这两项规定都没有替工程团队作保证。

在我看来，2027 年评估**可迁移性要过两关**。换个引擎，能读到数据吗？用同一份快照，能复现团队认可的结果吗？第二个问题更能说明迁移究竟要花多少代价。

<aside class="field-note">
<a href="https://joereis.substack.com/p/do-data-roles-have-a-future" target="_blank" rel="nofollow noopener">
<span class="field-note__byline"><span>Substack · Joe Reis</span><span>113 个赞 <span aria-hidden="true">↗</span></span></span>
<strong>两个团队算出的指标不同，谁来拍板？</strong>
<span>Reis 把产出数据、解释数据和对结果负责区分开来。这也说明了为什么能在工具之间迁移定义，只解决了一部分问题。</span>
</a>
</aside>

> 共享同一张表，大家知道去哪儿查。共享同一套定义，大家才知道该算什么。

## 5. 数据血缘可以追到 PDF 里的一句话

过去看血缘图，往往能准确追到某一列是由哪步转换生成的。再往前问一句，这个值是从哪里来的？线索可能就断了。碰到文档类数据源，这个问题尤其棘手。

<img class="trend-plate" src="/images/ai-trends-for-data-engineers/document-lineage-zh.svg" alt="示例中的 30 天付款期限可以追溯到 PDF 第 4 页的原文。" width="800" height="320" loading="lazy" decoding="async">

11 月，Snowflake <a href="https://docs.snowflake.com/en/release-notes/2026/other/2026-11-18-ai-extract-citations" rel="nofollow noopener">开放了 AI_EXTRACT 引用功能的预览</a>。用 SQL 从文档中提取的值，可以同时带回页码和依据所在段落的坐标。12 月，<a href="https://docs.snowflake.com/en/release-notes/2026/other/2026-12-10-ai-extract-accuracy-ga" rel="nofollow noopener">提取函数再次更新</a>，开启跨区域推理后，文档页数上限提高到 1,000 页。

对审核人来说，能跳到对应页，可能比能处理多少页更重要。找到原文，才能核对标题、单位和脚注有没有读对。只有一个置信度分数，审核人还是得在长文档里从头找起。

模型升级时，团队要保存的东西也变了。同一批文件再跑一次，提取结果可能不同。如果只留下最新一版，就很难说清差异是怎么来的。

**2027 年值得关注的是字段级溯源。** 我预计，文档处理管道会为重要字段一并保留源文档版本、提取程序版本和原文位置。即使当初的模型已经换掉，团队依然有办法追查争议。

> 一个提取值最有用的附件，可能就是支持它的那句原文。

## 6. GraphRAG 的价值，取决于图里的每一条关系

向量检索擅长找出和问题相似的内容。可有些问题的答案，取决于两件事之间究竟有什么联系。

<img class="trend-plate" src="/images/ai-trends-for-data-engineers/graph-retrieval-zh.svg" alt="向量检索找到相似记录，再沿高亮的关联路径找到相似记录之外的证据。" width="800" height="320" loading="lazy" decoding="async">

2026 年，在一条数据库查询里把这两步串起来更容易了。Neo4j 在 1 月发布的版本中加入了<a href="https://neo4j.com/docs/cypher-manual/current/clauses/search/" rel="nofollow noopener">通过 Cypher 的 SEARCH 子句进行向量检索</a>的能力。它的 <a href="https://neo4j.com/docs/neo4j-graphrag-python/current/user_guide_rag.html" rel="nofollow noopener">GraphRAG 检索库</a>可以先通过相似度搜索找到起点，再沿明确的关系补充上下文。

当最相关的记录和问题几乎没有共同用词时，这种组合特别有用。沿着归属或依赖关系，图谱能把检索系统带到正确的记录上。但如果其中一条关系几个月前就失效了，系统也可能一路走错。

对数据工程师来说，**GraphRAG** 最费工夫的部分可能是判断两个标识符何时指向同一个实体，谁来维护这条关系，以及何时该把它删除。每多走一跳，过期数据就多了一次混进答案的机会。

我的判断是，2027 年团队会**有选择地使用图谱**。有可靠关系数据的团队，会让图谱与向量索引协作。如果多数问题选对一段原文就能回答，那就有充分的理由把检索过程做得简单些。

> Agent 能沿着哪条关系往下查，背后就得有人负责维护哪条关系。


## 7. 权限检查走出提示词

Agent 能调用的工具越多，只靠一段提示词约束它，越让人心里没底。2026 年，这份担心开始影响 Agent 平台的架构设计。

<img class="trend-plate" src="/images/ai-trends-for-data-engineers/policy-check-zh.svg" alt="独立的权限检查放行授权范围内的查询，在执行前拦截越权操作。" width="800" height="320" loading="lazy" decoding="async">

12 月 1 日，AWS <a href="https://aws.amazon.com/about-aws/whats-new/2026/12/aws-greenlight-preview/" rel="nofollow noopener">宣布推出 Greenlight 预览版</a>。团队可以先审核拟议规则，再由 Agent 之外的系统执行获批规则，在每次操作发生前做检查。即使模型中途改变计划，工程师依然能查到系统依据什么作出了授权决定。

两个人可以使用[同一个指标定义](#datus-business-context)，却只能看到各自有权查看的数据行。**如果 Agent 忘了加过滤条件，会发生什么？**

在 Datus Studio 中，这项检查由 [SQL Policy](/blog/row-level-security-ai-analytics/#how-datus-implements-row-level-access) 负责。服务端读取当前登录用户的访问属性，对受支持的 SQL 查询和 DOSI 指标请求应用配置好的行过滤和列脱敏规则。即使 Agent 写的 SQL 漏掉了 `WHERE` 子句，规则依然生效。

把查询结果分享出去，又是一个需要单独考虑的问题。读取数据集和发送消息这两项权限加在一起，可能就多出了一条没人打算开通的数据外发渠道。

2027 年，我会留意请求在系统之间流转时，**用的究竟是谁的身份**。权限按谁的算？重试时，上一次批准还有效吗？结果能转交给另一个工具吗？在设计周全的系统里，查访问控制规则和日志就能回答这些问题。

> 一条重要的规则，即使 Agent 忘了，也应该照常生效。

## 8. 算 AI 成本，账要一直查到数仓

查一个 token 的标价，只要几秒钟。想算清一个有用的答案花了多少钱，得把好几个系统的账对起来。2026 年，这两笔账之间的差距开始受到重视。

<img class="trend-plate" src="/images/ai-trends-for-data-engineers/costs-zh.svg" alt="加总模型、数仓查询和审核的成本，算上重试开销，再除以被采纳的结果数。" width="800" height="320" loading="lazy" decoding="async">

FinOps Foundation 在<a href="https://www.finops.org/wg/total-cost-of-ai-tca/" rel="nofollow noopener">关于 AI 总成本的研究</a>中建议，把共用资源的费用分摊到具体产品，再对照实际成果衡量支出。对数据 Agent 来说，这一点尤其重要。有时一次执行用的 token 很少，却反复扫描大表、重建中间结果，最后还占去审核人一整个下午。

模型费用本身也有节省空间。Amazon Bedrock 的<a href="https://docs.aws.amazon.com/bedrock/latest/userguide/prompt-routing.html" rel="nofollow noopener">智能提示词路由</a>可以在同一系列受支持的模型中进行选择。<a href="https://docs.aws.amazon.com/bedrock/latest/userguide/prompt-caching.html" rel="nofollow noopener">提示词缓存</a>能降低重复读取输入的成本，不过写入缓存的单价可能高于常规输入 token。

如果便宜的模型得多试几次，账就得重新算。每试一次，都可能多做一轮检索、再跑一遍 SQL、再请人复核。单个 token 降价，完成整件事的总费用反倒可能上涨。

<aside class="field-note">
<a href="https://news.ycombinator.com/item?id=48839984" target="_blank" rel="nofollow noopener">
<span class="field-note__byline"><span>Hacker News · 开发者讨论</span><span>363 条评论 <span aria-hidden="true">↗</span></span></span>
<strong>一个人能同时审核多少条任务线？</strong>
<span>同时使用多个 Agent 的工程师提到了一项云账单上看不到的开销。每个 Agent 完工的时间都不一样，每次发来审核请求，手头的事就得停一次。</span>
</a>
</aside>

**2027 年我会跟踪的指标，是每个被采纳结果的成本。** 没跑成的尝试也要算进去。团队得把每次 Agent 执行与对应的数仓任务关联起来，还得知道最终结果有没有人用。

> 数仓会为每次尝试计费，团队从中受益的却只有用得上的结果。

## 9. 评估 Agent，越来越像一项数据工程工作

执行结束时，Agent 发来一句“任务成功”。这说明它认为自己做成了。想知道究竟做成了什么，还有个更好的地方可查。

<img class="trend-plate" src="/images/ai-trends-for-data-engineers/agent-evaluation-zh.svg" alt="两种方案得到相同的结果。查看执行步骤后才能发现其中一次越权读取。" width="800" height="320" loading="lazy" decoding="async">

1 月，Anthropic 在<a href="https://www.anthropic.com/research/demystifying-evals-for-ai-agents" rel="nofollow noopener">评估 Agent 的指南</a>里区分了两种证据。一种是执行记录，写下 Agent 走过的每一步。另一种是执行结果，也就是任务结束时系统实际处于什么状态。

这正是数据工程师熟悉的领域。比较两个版本的表、检查约束、发现意外改动，我们都有经验。新的难题是，两套合理的方案都能达到相同结果，执行过程允许有多大差异？

如果测试要求工具调用顺序一模一样，更好的方案可能反而被判错。如果只核对最终数字，又可能漏掉中途的一次越权读取。两类证据回答的问题不同，评估时都得拿得到。

到了 12 月，Databricks <a href="https://www.databricks.com/blog/building-self-improving-agents-issue-detection-powered-mlflow" rel="nofollow noopener">介绍了如何利用生产环境的执行记录</a>，发现固定测试集容易漏掉的反复故障。2027 年值得留意的是，谁来负责维护**评估数据**？总得有人把真实故障变成回归测试，再把依照过期业务规则写成的用例淘汰掉。

<aside class="field-note">
<a href="https://news.ycombinator.com/item?id=50538303" target="_blank" rel="nofollow noopener">
<span class="field-note__byline"><span>Hacker News · 工程实践讨论</span><span>471 条评论 <span aria-hidden="true">↗</span></span></span>
<strong>做代码审查时，我们到底在审什么？</strong>
<span>一些参与讨论的工程师相信，Agent 可以互相检查代码缺陷。另一些人担心，真正理解系统、能发现设计错误的人会越来越少。这两类审核需要的能力并不相同。</span>
</a>
</aside>

> 给 Agent 留出调整计划的空间，把成功的标准定清楚。

## 10. 资深工程师的判断力更值钱了，也更难教了

常有人说，AI 最大的作用是帮新人赶上来。2026 年有一项调查让这个说法多了一点悬念。在 <a href="https://newsletter.pragmaticengineer.com/p/ai-tooling-2026" rel="nofollow noopener">The Pragmatic Engineer 的调查</a>中，超过 900 人参与作答。Staff 及以上职级的工程师中，63.5% 表示经常使用 Agent。调查中归入普通工程师一组的受访者，这一比例是 49.7%。

<img class="trend-plate" src="/images/ai-trends-for-data-engineers/judgment-zh.svg" alt="资深工程师指出改动的风险，新人把这条经验写成回归测试。" width="800" height="320" loading="lazy" decoding="async">

这组数字描述的是该调查样本里的使用差异。更有意思的问题还没回答。资深工程师究竟掌握了什么，能让他们更放心地把事情交出去？

经验就藏在一些很小的选择里。先查哪里，哪个结果值得怀疑，什么时候该放弃一条思路。过去，工程师在日常工作中慢慢积累这些判断。看过足够多的正常结果，才知道哪个数字看着不对劲。现在，Agent 接走了不少这样的日常任务。

<aside class="field-note">
<a href="https://news.ycombinator.com/item?id=47388646" target="_blank" rel="nofollow noopener">
<span class="field-note__byline"><span>Hacker News · Ask HN</span><span>616 条评论 <span aria-hidden="true">↗</span></span></span>
<strong>同一套工具，既能让人放开手脚，也能让人疲惫不堪。</strong>
<span>开发者一边感叹试验速度快了，一边发现审核负担变重了。意见分歧最大的人，往往也对最终交付承担着不同程度的责任。</span>
</a>
</aside>

**2027 年招人时，团队要想清楚如何培养下一代审核人。** 我预计资深工程师会花更多时间解释为什么退回某次变更。自动生成的补丁可能干净利落，新人却看不到这段判断过程。

能写进检查清单的经验毕竟有限。还有一些，只能靠一起做事来学，值得专门留出时间。

> 如果第一稿都交给 Agent，新人去哪里攒最初那一百个小时的练习？

## 写在 2027 年之前

2026 年，Agent 开始接手过去能填满工程师一天的工作。我们也由此看清，里面藏着多少个判断。哪套口径仍然有效？这个任务能跑两次吗？谁有权批准结果？

我相信，到了 2027 年，出色的团队会让下一个接手的人，或下一个 Agent，更容易把这些判断做对。

**当 Agent 已经会搭建数据管道，优秀的数据工程师会知道该追问什么？**

## 常见问题

### 2026 年，AI 给数据工程师带来的最大变化是什么？

Agent 开始承担代码变更前后的工作。到年底，一些数据平台已经能辅助排查故障、检查下游依赖，并在接受变更前比较数据。不同产品的开放范围和自动化程度有差异。

### 2027 年，自动运行和修复的 ETL 会成为默认选择吗？

我预计各团队的进度会有很大差别。自动诊断即使出错，代价通常较低。如果重跑会影响其他系统，或者业务规则还在变化，团队对自动修复会更加谨慎。

### GraphRAG 会取代向量检索吗？

GraphRAG 本身就可以把向量检索作为第一步。关键在于，沿关系继续查找带来的收益，能否抵得上维护图谱准确性的投入。很多团队会按问题选择合适的组合。

### 开放格式能让切换数据平台变得容易吗？

它能省下一部分工作。共享表格式让不同引擎读取相同的数据，语义规范让工具交换定义。要让执行行为、访问控制和历史结果保持一致，仍需要单独验证。

## 相关阅读

- [2027 年，业务团队值得关注的 10 个 AI 趋势](/blog/ai-trends-for-business-professionals/)
- [不同数据平台内置的数据工程 Agent 有何差异](/blog/platform-native-data-agents-compared/)
- [Agent 参与 ETL 后，哪些工作变了](/blog/agentic-etl-what-changes-beyond-traditional-etl/)
- [数据团队如何与 Agent 分工](/blog/the-operating-model-of-an-agentic-data-team/)

<small>讨论热度取自 2026 年 12 月 21 日核对的公开数据。点击卡片可阅读原帖。文中的引语块为作者总结。</small>
