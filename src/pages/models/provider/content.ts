import type { Locale } from "../../../i18n/config";
export type ProviderKey = "claude" | "openai";
export const MODEL_GUIDE = "https://docs.datus.ai/dev/configuration/agent/";
export const SEMANTIC_GUIDE = "https://docs.datus.ai/dev/subagent/semantic_modeling/";
export const ONTOLOGY_GUIDE = "https://docs.datus.ai/dev/subagent/ontology_analyst/";
const common = {
  en: {
    eyebrow: "Shared business context", semanticCta: "Explore the semantic layer", guide: "Read the model setup guide",
    sample: "Illustrative Northstar business model", tabs: ["Calculation", "Business meaning"],
    metric: "Contribution margin", formula: "Sales − refunds − product costs + recovered costs − shipping − payment fees − return handling",
    rule: "Premier Rule A", criteria: "Margin ≥ $3,000 · Orders ≥ 6 · Order return rate ≤ 20%",
    concepts: ["Customer", "Order", "Return"], roles: ["places", "has a return"],
    mapping: "Map concepts and relationship roles to the reviewed semantic model.",
    contextTitle: "The business meaning stays in the shared model.",
    contextLead: "Datus helps turn documents, existing SQL and table structures into an initial semantic model. Your team reviews the calculations and business relationships before using them in analysis.",
    workflowTitle: "From expert knowledge to an answer you can review.",
    steps: [
      { title: "Build and review", body: "Use Datus to draft the model. Agree on measures, relationship roles and a reference answer with the people who own the business definition." },
      { title: "Use the configured tools", body: "Datus Agent can discover semantic definitions and call supported DOSI queries. Ontology mappings give concept and relationship context to the configured workflow." },
      { title: "Check the evidence", body: "Inspect the selected definition, time range, relationship path and generated SQL. Review the result before using it in a report or business decision." },
    ],
    supportTitle: "Connect the model to the workflow you need.", catalog: "Model catalog examples", provider: "Datus provider type", auth: "Configure credentials for the provider and account you use.",
    availability: "Model access depends on your account and provider. Check the current model catalog when configuring a deployment.",
    definitionsTitle: "Keep the business model reviewable", definitionsBody: "Use semantic models for calculations and ontology mappings for concepts and relationships. Keep version history in Git and validate changes against reference results.",
    semanticGuide: "Semantic modeling guide", ontologyGuide: "Ontology query guide", databases: "See supported data sources",
    closing: "Bring a business question and the model you use.", closingLead: "Discuss your data, metric definitions and deployment with Datus. Start with one reviewed use case, then expand the workflow.",
  },
  zh: {
    eyebrow: "可复用的业务上下文", semanticCta: "了解语义层", guide: "阅读大模型配置指南",
    sample: "Northstar 业务模型示意", tabs: ["如何计算", "业务含义"],
    metric: "贡献利润", formula: "销售额 − 退款 − 商品成本 + 回收成本 − 配送费用 − 支付手续费 − 退货处理费用",
    rule: "Premier 规则 A", criteria: "贡献利润 ≥ 3,000 美元 · 订单数 ≥ 6 · 订单退货率 ≤ 20%",
    concepts: ["Customer", "Order", "Return"], roles: ["下单", "发生退货"],
    mapping: "将业务概念与关系角色映射到已审核的语义模型。",
    contextTitle: "让业务含义保存在共享模型中。",
    contextLead: "Datus 帮助团队将文档、现有 SQL 与表结构转为语义模型初稿。团队先核对计算口径与业务关系，再将模型用于分析。",
    workflowTitle: "从专家知识，走到可以核查的答案。",
    steps: [
      { title: "构建并审核", body: "借助 Datus 起草模型，与业务定义负责人一起核对指标、关系角色和参考结果。" },
      { title: "通过已配置的工具使用", body: "Datus Agent 查找语义定义，并调用受支持的 DOSI 查询。Ontology 映射为已配置的工作流提供概念与关系上下文。" },
      { title: "核查分析依据", body: "检查选用的定义、时间范围、关系路径和生成的 SQL，再审核结果是否适合用于报告或业务决策。" },
    ],
    supportTitle: "将大模型接入所需的业务工作流。", catalog: "模型目录中的配置示例", provider: "Datus 厂商类型", auth: "按实际使用的模型厂商与账号配置认证信息。",
    availability: "模型可用范围取决于实际账号和模型厂商。配置部署时，请核对当前模型目录。",
    definitionsTitle: "保留可以审核的业务模型", definitionsBody: "用语义模型定义计算，用 ontology 映射描述概念与关系。借助 Git 管理版本，并用参考结果验证变更。",
    semanticGuide: "语义建模指南", ontologyGuide: "Ontology 查询指南", databases: "了解支持的数据源",
    closing: "带上业务问题与团队使用的大模型。", closingLead: "与 Datus 团队讨论数据、指标定义和部署要求。从一个已审核的场景开始，再逐步扩展工作流。",
  },
};
const en = {
  claude: {
    name: "Claude", title: "A semantic model and ontology for Claude.",
    lead: "Use Claude with Datus Agent and shared business definitions. Give the workflow explicit metrics, business concepts and relationship roles, then inspect the semantic query behind the answer.",
    question: "Which customers qualify as Premier after refunds and delivery costs?",
    consumer: "Claude + Datus Agent", modelIds: ["claude-sonnet-4-6", "claude-opus-4-6"], type: "claude",
    support: "Datus has an Anthropic Claude provider. Its catalog includes the Sonnet 4 family, Opus and Haiku. Configure an available model for your account; the examples here are catalog entries, not a model-quality comparison.",
    faqs: [
      { q: "Does Datus support Claude Sonnet 4?", a: "Datus Agent has a Claude provider. Its current catalog includes claude-sonnet-4-6 alongside Haiku and Opus options. Select an available model ID for your account and verify the configured workflow." },
      { q: "How do a semantic model and ontology help Claude?", a: "The semantic model defines measures, dimensions and calculations. Ontology mappings add business concepts and relationship roles. Datus Agent can use configured semantic tools to discover and query those definitions, while you review the meaning of the question and the result." },
      { q: "Is this the same as installing a Claude Code plugin?", a: "This page describes using Claude as a model provider in Datus Agent. Claude Code is a separate client: DOSI also documents a plugin for it. The client, model files, data connection and access configuration must be set up for the path you use." },
      { q: "Will Claude always give the same answer as another model?", a: "A shared definition makes the calculation reusable. Models may still select different measures, time ranges or relationship paths. Compare those choices and the executed query when evaluating answers." },
    ],
  },
  openai: {
    name: "OpenAI GPT", title: "A semantic model and ontology for OpenAI GPT.",
    lead: "Connect GPT models to Datus Agent for analysis grounded in your business. Reuse named metrics and business relationships across questions, with inspectable semantic queries and results.",
    question: "Use our contribution-margin definition in this report and the next customer analysis.",
    consumer: "OpenAI GPT + Datus Agent", modelIds: ["gpt-5.5", "gpt-5.4"], type: "openai",
    support: "Datus Agent connects to OpenAI through your configured provider credentials. Its catalog includes GPT-5 model IDs. Azure OpenAI and Codex use their own authentication paths; select the deployment you actually use.",
    faqs: [
      { q: "Which OpenAI GPT models can I configure?", a: "The current Datus catalog includes GPT-5.5 and GPT-5.4 entries, with configuration support for GPT-5 models. Model availability depends on your OpenAI account and deployment. Use the current configuration guide when selecting an ID." },
      { q: "How is this different from uploading a file to ChatGPT?", a: "This integration uses OpenAI as a model provider for Datus Agent. Business definitions live in configured semantic models and ontology mappings, which the workflow can discover and query. ChatGPT is a separate application with its own integrations and account settings." },
      { q: "Can reports reuse the same business definition?", a: "Use the same configured model and semantic query path when preparing reports or follow-up analyses. Compare the metric, filters, time range and relationship choices, and retain the returned SQL and evidence for review." },
      { q: "Does an OpenAI-compatible endpoint mean identical behavior?", a: "Datus also supports configured OpenAI-compatible endpoints. Authentication, tool support and model behavior depend on the endpoint and deployment. Verify the intended workflow with reference questions before wider use." },
    ],
  },
};
const zh: typeof en = {
  claude: {
    name: "Claude", title: "让 Claude 用上语义模型与 ontology。",
    lead: "在 Datus Agent 中使用 Claude，复用团队的业务定义。为工作流提供明确的指标、业务概念与关系角色，并核查答案背后的语义查询。",
    question: "扣除退款和配送成本后，哪些客户符合 Premier 资格？",
    consumer: "Claude + Datus Agent", modelIds: ["claude-sonnet-4-6", "claude-opus-4-6"], type: "claude",
    support: "Datus 提供 Anthropic Claude 接入实现，模型目录包含 Sonnet 4 系列、Opus 和 Haiku。按账号实际可用范围选择模型；这里展示的是配置示例。",
    faqs: [
      { q: "Datus 支持 Claude Sonnet 4 吗？", a: "Datus Agent 提供 Claude 接入，当前目录包含 claude-sonnet-4-6，以及 Haiku 与 Opus 选项。请按账号实际可用范围选择模型 ID，并验证所配置的工作流。" },
      { q: "语义模型和 ontology 如何帮助 Claude？", a: "语义模型定义指标、维度与计算。Ontology 映射补充业务概念与关系角色。Datus Agent 可通过已配置的语义工具查找和查询这些定义，问题的业务含义与结果仍需审核。" },
      { q: "这与安装 Claude Code 插件一样吗？", a: "本页介绍在 Datus Agent 中将 Claude 作为模型厂商使用。Claude Code 是另一种客户端，DOSI 也提供相应插件。请分别配置实际使用路径中的客户端、模型文件、数据连接与访问范围。" },
      { q: "Claude 与其他模型一定会给出相同答案吗？", a: "共享定义让计算可以复用，但不同模型仍可能选用不同的指标、时间范围或关系路径。评估答案时，应对照这些选择与实际执行的查询。" },
    ],
  },
  openai: {
    name: "OpenAI GPT", title: "让 OpenAI GPT 用上语义模型与 ontology。",
    lead: "将 GPT 模型接入 Datus Agent，让分析基于团队的业务定义。在不同问题中复用已命名的指标与业务关系，并核查语义查询和结果。",
    question: "在这份报告和下一次客户分析中，使用同一套贡献利润定义。",
    consumer: "OpenAI GPT + Datus Agent", modelIds: ["gpt-5.5", "gpt-5.4"], type: "openai",
    support: "Datus Agent 通过已配置的厂商认证信息接入 OpenAI，模型目录包含 GPT-5 系列型号。Azure OpenAI 与 Codex 使用各自的认证路径，应按实际部署选择。",
    faqs: [
      { q: "可以配置哪些 OpenAI GPT 模型？", a: "Datus 当前模型目录包含 GPT-5.5 与 GPT-5.4，OpenAI 实现会处理 GPT-5 系列的模型设置。实际可用范围取决于 OpenAI 账号与部署方式，选择模型 ID 时请参照当前配置指南。" },
      { q: "与直接向 ChatGPT 上传文件有什么区别？", a: "这里是在 Datus Agent 中将 OpenAI 作为模型厂商使用。业务定义保存在已配置的语义模型和 ontology 映射中，供工作流查找与查询。ChatGPT 属于另一种应用，有独立的集成与账号设置。" },
      { q: "报告可以复用同一套业务定义吗？", a: "准备报告和后续分析时，使用相同的已配置模型与语义查询路径。核对指标、筛选条件、时间范围及关系选择，并保留返回的 SQL 和依据，方便审核。" },
      { q: "OpenAI 兼容端点的行为一定相同吗？", a: "Datus 也支持已配置的 OpenAI 兼容端点。认证、工具支持与模型行为取决于实际端点和部署，应先用参考问题验证目标工作流，再扩大使用范围。" },
    ],
  },
};
export const PROVIDER_COPY: Record<Locale, typeof en> = { en, zh };
export const PROVIDER_COMMON = common;
