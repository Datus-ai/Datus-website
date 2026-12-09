import type { Locale } from "../../i18n/config";
const en = {
  how: "See how it works", sample: "Northstar · sample analysis", tabs: ["Example answer", "What Datus adds"],
  answer: "Three customers meet the shared Premier criteria.", answerBody: "Review contribution margin alongside purchase and return behavior when deciding who to prioritize.",
  columns: ["Customer", "Margin · USD", "Orders"],
  evidence: [
    { title: "The agreed business definition", body: "Margin accounts for refunds and relevant costs, using the definition your team reviewed." },
    { title: "The relationships behind the answer", body: "Connect each customer to the orders and returns that belong to them." },
    { title: "A basis your team can inspect", body: "Check the selected metric, period and query before acting on the shortlist." },
  ],
  scenariosTitle: "Start with the questions your team already asks.",
  workflowTitle: "How to analyze business data with an LLM.",
  workflowLead: "Start with one question. Datus supplies business context for the analysis, and your team can check the result.",
  steps: [
    { title: "Ask in business language", body: "Ask about a metric, a customer group or a change in performance. Continue the conversation as the question becomes clearer." },
    { title: "Analyze with shared meaning", body: "Datus brings the connected data, agreed metric definitions and business relationships into the workflow." },
    { title: "Review and share", body: "Inspect the basis of the answer, ask a follow-up, or use the reviewed findings in a report or dashboard." },
  ],
  valueTitle: "What Datus adds to the analysis.",
  valueLead: "Your LLM brings language and reasoning. Datus provides the company-specific data context: what a number means, how business concepts connect, and how the answer was calculated.",
  closing: "See what your business questions look like in Datus.", closingLead: "Bring a question, your data stack and the LLM your team uses. We can walk through how shared business context supports the analysis.",
  setupGuide: "Model support and setup documentation", models: "See all supported models",
};
const zh: typeof en = {
  how: "了解分析流程", sample: "Northstar · 分析示例", tabs: ["答案示例", "Datus 带来的价值"],
  answer: "3 位客户符合共享的 Premier 业务条件。", answerBody: "结合贡献利润、购买与退货情况，审核接下来应该优先关注的客户。",
  columns: ["客户", "贡献利润（USD）", "订单数"],
  evidence: [
    { title: "团队约定的业务口径", body: "利润计算考虑退款与相关成本，采用团队已审核的定义。" },
    { title: "答案背后的业务关系", body: "将客户与属于他们的订单、退货记录联系起来。" },
    { title: "团队可以核查的依据", body: "行动前核对指标、时间范围与查询依据，再审核客户名单。" },
  ],
  scenariosTitle: "从团队已经在问的业务问题开始。",
  workflowTitle: "怎样用大模型完成业务数据分析。",
  workflowLead: "从一个问题开始。Datus 为分析提供业务上下文，团队可以进一步核查结果。",
  steps: [
    { title: "用业务语言提问", body: "询问指标、客户分组或业绩变化。随着问题逐渐明确，继续对话与追问。" },
    { title: "基于共享的业务含义分析", body: "Datus 将已连接的数据、团队约定的指标定义与业务关系带入分析流程。" },
    { title: "核查并分享结果", body: "检查答案依据，继续追问，或把已审核的发现整理成报告与看板。" },
  ],
  valueTitle: "Datus 为分析补充了什么。",
  valueLead: "大模型提供语言理解与推理能力。Datus 补充企业自己的数据上下文：数字代表什么、业务概念如何关联，以及答案怎样计算得出。",
  closing: "看看你的业务问题，在 Datus 中如何分析。", closingLead: "带上一个问题、正在使用的数据栈与大模型，与我们一起了解共享业务上下文如何支持分析。",
  setupGuide: "模型支持与配置文档", models: "查看全部支持的模型",
};
export const ANALYSIS_COPY: Record<Locale, typeof en> = { en, zh };
