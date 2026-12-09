import type { Locale } from "../../i18n/config";

const en = {
  eyebrow: "Business meaning, shared across models",
  title: "Give your LLM the definitions behind the question.",
  lead: "A semantic model defines the calculation. An ontology names business concepts and relationship roles. Datus brings both into an Agent workflow, with DOSI executing supported semantic queries.",
  source: "Your team's knowledge", sourceBody: "Documents · existing SQL · table structures",
  semantic: "Semantic model", semanticBody: "Metrics, dimensions, filters and calculation rules.",
  semanticExample: "Contribution margin includes refunds and operating costs.",
  ontology: "Ontology", ontologyBody: "Business concepts, relationship roles and model mappings.",
  ontologyExample: "Which customer, which orders, and which relationship?",
  consumer: "Your LLM + Datus Agent", consumerBody: "Discover definitions, ask a focused question and inspect the basis of the answer.",
  execution: "DOSI → configured data source → results and SQL", review: "Your team reviews the definitions and the result.",
  semanticLink: "Explore the semantic layer", ontologyLink: "Explore ontology",
  catalogTitle: "Works with the models your team uses.",
  catalogLead: "Choose a supported provider for Datus Agent. Keep business definitions in the configured context and model files as you evaluate models.",
  providerCta: "Explore this workflow", modelLabel: "Configured model examples",
};
const zh: typeof en = {
  eyebrow: "让不同大模型共享业务含义",
  title: "让大模型用上问题背后的业务定义。",
  lead: "语义模型规定如何计算；ontology（业务本体）明确业务概念、关系角色与模型映射。Datus 将两者用于 Agent 工作流，由 DOSI 执行受支持的语义查询。",
  source: "团队已有的业务知识", sourceBody: "文档 · 现有 SQL · 表结构",
  semantic: "语义模型", semanticBody: "指标、维度、筛选条件与计算规则。",
  semanticExample: "贡献利润需要考虑退款与经营成本。",
  ontology: "Ontology", ontologyBody: "业务概念、关系角色与语义模型映射。",
  ontologyExample: "涉及哪个客户、哪些订单，以及哪一种关系？",
  consumer: "你的大模型 + Datus Agent", consumerBody: "查找定义，提出具体问题，再核查答案依据。",
  execution: "DOSI → 已配置的数据源 → 结果与 SQL", review: "业务定义与分析结果由团队审核。",
  semanticLink: "了解语义层", ontologyLink: "了解 ontology",
  catalogTitle: "配合团队正在使用的大模型。",
  catalogLead: "为 Datus Agent 选择受支持的模型厂商。评估不同大模型时，继续在已配置的上下文和模型文件中维护业务定义。",
  providerCta: "查看具体使用流程", modelLabel: "模型配置示例",
};
export const MODEL_CONTEXT: Record<Locale, typeof en> = { en, zh };
