import type { Locale } from "../../i18n/config";

const en = {
  eyebrow: "Business meaning, shared across models",
  title: "Give your LLM the definitions behind the question.",
  lead: "Datus gives the analysis a shared view of your business: agreed calculations, connected business concepts and a basis people can review.",
  source: "Your data and business knowledge", sourceBody: "Connected data · documents · team knowledge",
  semantic: "Semantic model", semanticBody: "Use the metric definitions your team agreed on.",
  semanticExample: "Finance and sales can work from the same margin definition.",
  ontology: "Ontology", ontologyBody: "Connect the business concepts behind a question.",
  ontologyExample: "Understand how customers, orders and returns belong together.",
  consumer: "Your LLM + Datus Agent", consumerBody: "Ask questions, explore follow-ups and prepare useful analysis.",
  execution: "Review the data and calculation behind the answer", review: "Your team reviews the definitions and the result.",
  semanticLink: "Explore the semantic layer", ontologyLink: "Explore ontology",
  catalogTitle: "Works with the models your team uses.",
  catalogLead: "Choose a supported provider for Datus Agent. Keep business definitions in the configured context and model files as you evaluate models.",
  providerCta: "Explore this workflow", modelLabel: "Configured model examples",
};
const zh: typeof en = {
  eyebrow: "让不同大模型共享业务含义",
  title: "让大模型用上问题背后的业务定义。",
  lead: "Datus 让分析基于团队共享的业务含义：约定的计算口径、相互关联的业务概念，以及可以核查的依据。",
  source: "数据与团队的业务知识", sourceBody: "已连接的数据 · 文档 · 团队知识",
  semantic: "语义模型", semanticBody: "采用团队已经约定的指标定义。",
  semanticExample: "财务和销售可以使用同一套利润口径。",
  ontology: "Ontology", ontologyBody: "连接业务问题背后的相关概念。",
  ontologyExample: "理解客户、订单与退货之间的业务联系。",
  consumer: "你的大模型 + Datus Agent", consumerBody: "提问、继续追查，并整理有用的分析结果。",
  execution: "核查答案背后的数据与计算", review: "业务定义与分析结果由团队审核。",
  semanticLink: "了解语义层", ontologyLink: "了解 ontology",
  catalogTitle: "配合团队正在使用的大模型。",
  catalogLead: "为 Datus Agent 选择受支持的模型厂商。评估不同大模型时，继续在已配置的上下文和模型文件中维护业务定义。",
  providerCta: "查看具体使用流程", modelLabel: "模型配置示例",
};
export const MODEL_CONTEXT: Record<Locale, typeof en> = { en, zh };
