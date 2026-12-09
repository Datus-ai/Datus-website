import type { Locale } from "../../../i18n/config";
import type { Scenario, SourceNote } from "../content";
export type ProviderKey = "claude" | "openai";
export type ProviderStory = { name: string; title: string; lead: string; question: string; consumer: string; source?: SourceNote; scenarios: Scenario[]; faqs: {q:string;a:string}[] };
const en: Record<ProviderKey, ProviderStory> = {
  claude: {
    name: "Claude", title: "Use Claude to analyze your business data.",
    lead: "Use Claude in Datus Agent to ask questions about company performance and explore the follow-ups. Datus brings your data, agreed metrics and business relationships into the analysis, with a basis your team can review.",
    question: "Which customers should our team prioritize—and why?", consumer: "Claude + Datus",
    scenarios: [
      { title: "Understand a business number", question: "What is our margin after returns and service costs?", outcome: "Use the team's margin definition, then explore the customers and orders behind it.", href: "/solutions/semantic-layer/", link: "Explore shared metrics" },
      { title: "Follow up on a finding", question: "Do our highest-spending customers also generate the most margin?", outcome: "Compare related measures before deciding which customers need attention.", href: "/solutions/ai-bi/", link: "Explore conversational analysis" },
      { title: "Prepare a team briefing", question: "Summarize this customer analysis for our account team.", outcome: "Turn reviewed findings into a report with the business meaning and supporting numbers.", href: "/solutions/composable-analytics/", link: "Explore reports and dashboards" },
    ],
    faqs: [
      { q: "What business questions can I ask Claude through Datus?", a: "Ask about business metrics, customer groups, trends or changes in performance using connected data. You can follow up with another breakdown, inspect the basis of a number, and prepare findings for your team." },
      { q: "What does Datus add to Claude?", a: "Datus supplies company-specific data context: shared calculations, business concepts and the relationships between them. This helps the workflow use the definitions your team agreed on and makes the resulting analysis easier to review." },
      { q: "Can I check how an answer was calculated?", a: "You can inspect the metric definition and the SQL behind supported semantic queries. Check the period, filters and business interpretation before using an answer to make a decision." },
      { q: "Does Datus support Claude Sonnet?", a: "Datus Agent supports configured Claude models, including Sonnet options. See the setup documentation for the models available through your account and deployment." },
    ],
  },
  openai: {
    name: "OpenAI GPT", title: "Analyze your business data with OpenAI GPT.",
    lead: "Use GPT models in Datus Agent to answer business questions, investigate changes and prepare analysis for your team. Datus adds the shared metrics and business relationships that connect the conversation to your company's data.",
    question: "Prepare a shortlist of customers who qualify for our Premier program.", consumer: "OpenAI GPT + Datus",
    source: {
      title: "OpenAI recommends a semantic layer for business analysis.",
      body: "OpenAI’s Data plugin guide recommends a semantic layer with authoritative definitions and queries. Its in-house data-agent account also describes how joins, filters and missing context can lead to incorrect results.",
      links: [
        { label: "OpenAI Data plugin guide", href: "https://help.openai.com/en/articles/20001518-using-the-data-plugin-in-chatgpt-work-and-codex" },
        { label: "Inside OpenAI’s in-house data agent", href: "https://openai.com/index/inside-our-in-house-data-agent/" },
      ],
    },
    scenarios: [
      { title: "Create a business overview", question: "Summarize customer performance using our agreed margin definition.", outcome: "Start from a consistent measure and show the customer groups that matter to the question.", href: "/solutions/semantic-layer/", link: "Explore shared definitions" },
      { title: "Investigate the next question", question: "Which regions or customer groups should we review next?", outcome: "Break the analysis down and compare the results using the same business meaning.", href: "/solutions/ai-bi/", link: "Explore AI/BI" },
      { title: "Share an analysis", question: "Turn these findings into a report for the weekly review.", outcome: "Build a report or dashboard from reviewed results, with definitions available for follow-up.", href: "/solutions/composable-analytics/", link: "Explore reports and dashboards" },
    ],
    faqs: [
      { q: "How can GPT analyze my company's data with Datus?", a: "Use an OpenAI model within Datus Agent and connect the data needed for your questions. Datus brings shared metrics and business relationships into the analysis so you can ask follow-ups and review how a result was obtained." },
      { q: "Do I need to explain each metric in every conversation?", a: "Keep agreed calculations and business concepts in a shared semantic model and ontology. Datus can reuse that context across questions. The period, filters and purpose of a new question still need to be clear." },
      { q: "Can I turn the analysis into a report?", a: "Use Datus to prepare a chart, HTML report or dashboard from the analysis. Review the findings and their definitions, and use the sharing and data-access setup appropriate to your deployment." },
      { q: "Can I keep my existing data warehouse?", a: "Datus works with supported data sources and database adapters. Review the supported-database pages for your stack and discuss the business model and access requirements for your use case." },
    ],
  },
};
const zh: typeof en = {
  claude: {
    name: "Claude", title: "用 Claude 分析业务数据。",
    lead: "在 Datus Agent 中使用 Claude，询问业务表现并继续追查。Datus 将数据、团队约定的指标与业务关系带入分析，让团队可以核查结果依据。",
    question: "我们应该优先关注哪些客户？为什么？", consumer: "Claude + Datus",
    scenarios: [
      { title: "理解业务数字", question: "考虑退货与服务成本后，我们的利润是多少？", outcome: "按团队的利润定义计算，再查看背后的客户与订单。", href: "/solutions/semantic-layer/", link: "了解共享指标" },
      { title: "继续追查发现", question: "消费金额最高的客户，贡献利润也最高吗？", outcome: "结合相关指标比较，再判断哪些客户需要重点关注。", href: "/solutions/ai-bi/", link: "了解对话式分析" },
      { title: "准备团队简报", question: "把这次客户分析整理成客户团队的简报。", outcome: "将已审核的发现整理成报告，保留业务含义与支撑数字。", href: "/solutions/composable-analytics/", link: "了解报告与看板" },
    ],
    faqs: [
      { q: "通过 Datus，可以向 Claude 询问哪些业务问题？", a: "可以基于已连接的数据询问业务指标、客户分组、趋势或业绩变化，继续追问其他分组，核查数字依据，并整理团队需要的分析结果。" },
      { q: "Datus 为 Claude 补充了什么？", a: "Datus 提供企业自己的数据上下文：共享计算口径、业务概念及其关联关系。工作流可以采用团队约定的定义，分析结果也更便于核查。" },
      { q: "可以检查答案是怎样计算的吗？", a: "可以查看受支持语义查询的指标定义和 SQL。用于业务决策前，仍应核对时间范围、筛选条件与业务解释。" },
      { q: "Datus 支持 Claude Sonnet 吗？", a: "Datus Agent 支持已配置的 Claude 模型，包括 Sonnet 选项。具体账号和部署可用的型号，请参照配置文档。" },
    ],
  },
  openai: {
    name: "OpenAI GPT", title: "用 OpenAI GPT 分析业务数据。",
    lead: "在 Datus Agent 中使用 GPT 模型回答业务问题、调查变化，并为团队整理分析。Datus 补充共享指标与业务关系，让对话用上企业自己的数据与定义。",
    question: "整理符合 Premier 计划资格的客户名单。", consumer: "OpenAI GPT + Datus",
    source: {
      title: "OpenAI 也建议为业务分析提供语义层。",
      body: "OpenAI 在 Data 插件指南中建议配置提供权威定义与查询的语义层。其内部数据 Agent 实践也说明，关联或筛选出错、业务上下文不足，都可能使分析结果出错。",
      links: [
        { label: "OpenAI Data 插件指南", href: "https://help.openai.com/en/articles/20001518-using-the-data-plugin-in-chatgpt-work-and-codex" },
        { label: "OpenAI 数据 Agent 工程文章", href: "https://openai.com/index/inside-our-in-house-data-agent/" },
      ],
    },
    scenarios: [
      { title: "整理业务概况", question: "按团队约定的利润定义，总结客户表现。", outcome: "从一致的指标口径出发，展示问题所需的客户分组。", href: "/solutions/semantic-layer/", link: "了解共享定义" },
      { title: "继续调查问题", question: "接下来应该审核哪些地区或客户分组？", outcome: "进一步拆解分析，并按同样的业务含义比较结果。", href: "/solutions/ai-bi/", link: "了解 AI/BI" },
      { title: "分享分析结果", question: "把这些发现整理成周会报告。", outcome: "用已审核的结果准备报告或看板，保留定义供后续追查。", href: "/solutions/composable-analytics/", link: "了解报告与看板" },
    ],
    faqs: [
      { q: "如何用 GPT 和 Datus 分析企业数据？", a: "在 Datus Agent 中使用 OpenAI 模型，并连接问题所需的数据。Datus 将共享指标和业务关系带入分析，方便继续追问，并核查结果怎样得出。" },
      { q: "每次对话都需要重新解释指标吗？", a: "将团队约定的计算与业务概念保存在共享语义模型和 ontology 中，Datus 可以在不同问题中复用这些上下文。新问题的时间范围、筛选条件与用途仍需明确。" },
      { q: "可以将分析整理成报告吗？", a: "可以使用 Datus 将分析整理成图表、HTML 报告或看板。分享前审核发现与业务定义，并按实际部署使用相应的分享和数据访问设置。" },
      { q: "可以继续使用现有数仓吗？", a: "Datus 可以连接受支持的数据源与数据库适配器。查看对应数据库页面，核对数据栈，并讨论场景所需的业务模型与访问要求。" },
    ],
  },
};
export const PROVIDER_COPY: Record<Locale, Record<ProviderKey, ProviderStory>> = { en, zh };
