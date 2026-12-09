import type { Locale } from "../../i18n/config";
import { UI } from "../../i18n/ui";

export const PROVIDER_DOCS = "https://docs.datus.ai/dev/configuration/agent/";

/* -------------------------------------------------------------------------- */
/*  Page copy — shared business context and supported model integrations.                  */
/* -------------------------------------------------------------------------- */

export type Provider = { key: string; name: string; type: string; notes: string };

export interface ModelsCopy {
  hero: { eyebrow: string; heading: string; lead: string };
  providers: Provider[];
  providerTable: { provider: string; type: string; notes: string };
  auth: {
    eyebrow: string;
    title: string;
    lead: string;
    columns: [string, string, string, string];
    /** Auth / Azure / self-host cell text, keyed by provider. */
    matrix: Record<string, { auth: string; azure: string; selfHost: string }>;
    cardLabel: string;
  };
  strategy: { eyebrow: string; title: string; lead: string; items: { title: string; body: string }[] };
  embeddings: {
    eyebrow: string;
    title: string;
    lead: string;
    items: { name: string; type: string; notes: string }[];
  };
  observability: {
    eyebrow: string;
    title: string;
    lead: string;
    purposeLabel: string;
    envLabel: string;
    items: { key: string; name: string; purpose: string; env: string }[];
  };
  routing: { eyebrow: string; heading: string; lead: string; tags: string[] };
  faqLead: string;
  closing: { heading: string; lead: string; signupCta: string; databasesCta: string; githubCta: string };
}

export const pipelineYaml = `pipeline:
  schema_linking:
    provider: openai
    model: gpt-5.4-mini
  sql_generation:
    provider: claude
    model: claude-sonnet-4-6
  validation:
    provider: gemini
    model: gemini-3.1-pro-preview`;

const EN: ModelsCopy = {
  hero: {
    eyebrow: "LLM integrations",
    heading: "A semantic model and ontology for your LLM.",
    lead: "Bring business definitions and relationships to OpenAI, Claude and other supported models. Use Datus to build and review the context, then let Datus Agent work with it through configured semantic tools.",
  },
  providers: [
    { key: "openai", name: "OpenAI", type: "openai", notes: "GPT models" },
    { key: "claude", name: "Anthropic Claude", type: "claude", notes: "Sonnet / Opus / Haiku" },
    { key: "gemini", name: "Google Gemini", type: "gemini", notes: "Pro / Flash" },
    { key: "deepseek", name: "DeepSeek", type: "deepseek", notes: "Chat & Reasoning" },
    { key: "qwen", name: "Alibaba Qwen", type: "openai", notes: "OpenAI-compatible" },
    { key: "kimi", name: "Moonshot Kimi", type: "kimi", notes: "Kimi models" },
    { key: "minimax", name: "MiniMax", type: "minimax", notes: "MiniMax models" },
    { key: "glm", name: "GLM (Zhipu)", type: "glm", notes: "GLM models" },
    { key: "azure", name: "Azure OpenAI", type: "openai", notes: "Enterprise deployments" },
    { key: "codex", name: "OpenAI Codex", type: "codex", notes: "OAuth, no API key" },
    { key: "openrouter", name: "OpenRouter", type: "openrouter", notes: "Multi-model gateway" },
  ],
  providerTable: { provider: "Provider", type: "Type", notes: "Notes" },
  auth: {
    eyebrow: "Authentication",
    title: "Authentication matrix",
    lead: "How each provider authenticates, and whether it works through Azure or a self-hosted OpenAI-compatible endpoint.",
    columns: ["Provider", "Authentication", "Azure", "Self-Hosted"],
    matrix: {
      openai: { auth: "API Key", azure: "✔ via Azure OpenAI", selfHost: "✔ any OpenAI-compatible" },
      claude: { auth: "API Key · Subscription Token", azure: "—", selfHost: "—" },
      gemini: { auth: "API Key", azure: "—", selfHost: "—" },
      deepseek: { auth: "API Key", azure: "—", selfHost: "✔" },
      qwen: { auth: "API Key (OpenAI-compatible)", azure: "—", selfHost: "✔" },
      kimi: { auth: "API Key (OpenAI-compatible)", azure: "—", selfHost: "✔" },
      minimax: { auth: "API Key", azure: "—", selfHost: "—" },
      glm: { auth: "API Key", azure: "—", selfHost: "—" },
      azure: { auth: "Azure Key + endpoint + deployment", azure: "✔ native", selfHost: "—" },
      codex: { auth: "OAuth (local Codex credential)", azure: "—", selfHost: "—" },
      openrouter: { auth: "API Key", azure: "—", selfHost: "—" },
    },
    cardLabel: "Auth",
  },
  strategy: {
    eyebrow: "Strategy",
    title: "Keep the meaning clear as you change models.",
    lead: "Decide what belongs in a shared business definition and what the Agent needs to resolve for each question.",
    items: [
      { title: "Define the calculation", body: "Record the metric, filters and grain in the semantic model. Review the definition against a known business result." },
      { title: "Connect the business concepts", body: "Map concepts and relationship roles to semantic models, so a customer, an order and its role have an explicit meaning." },
      { title: "Review the answer", body: "Check the selected metric, date range, relationship path and SQL. Reusing a definition still requires reviewing the question and result." },
    ],
  },
  embeddings: {
    eyebrow: "Embeddings",
    title: "Embedding Models for Context Recall",
    lead: "Vectorize text and queries for semantic search, retrieval, and context matching.",
    items: [
      { name: "OpenAI Embeddings", type: "text-embedding-3-*", notes: "1536 / 3072 dim, hosted" },
      { name: "sentence-transformers", type: "all-MiniLM-L6-v2", notes: "384 dim · ~100MB · default" },
      { name: "Multilingual E5", type: "e5-large-instruct", notes: "1024 dim · ~1.2GB · multilingual" },
      { name: "BGE (zh)", type: "bge-large-zh-v1.5", notes: "1024 dim · Chinese optimized" },
      { name: "BGE (en)", type: "bge-large-en-v1.5", notes: "1024 dim · English optimized" },
    ],
  },
  observability: {
    eyebrow: "Observability",
    title: "LLM Observability",
    lead: "Trace every prompt in production or debug locally as YAML — pick the surface that fits your workflow.",
    purposeLabel: "Purpose",
    envLabel: "Env",
    items: [
      { key: "langsmith", name: "LangSmith", purpose: "LLM call tracing & debugging", env: "LANGSMITH_TRACING=true · LANGSMITH_API_KEY" },
      { key: "langfuse", name: "Langfuse", purpose: "Agent + tool full-chain traces (OTel / OpenInference)", env: "LANGFUSE_PUBLIC_KEY · LANGFUSE_SECRET_KEY · LANGFUSE_HOST" },
      { key: "llmtrace", name: "LLM Trace", purpose: "Local YAML dump of prompts & completions", env: "--save_llm_trace" },
    ],
  },
  routing: {
    eyebrow: "Per-node routing",
    heading: "Per-Node Model Assignment",
    lead: "Use different providers for different workflow steps. Route schema linking to a cheaper model, SQL generation to a stronger one — all within the same pipeline.",
    tags: ["Schema linking → fast/cheap", "SQL generation → strong", "Validation → balanced"],
  },
  faqLead: "Shared definitions, model support and the boundaries of reuse.",
  closing: {
    heading: "Bring shared business meaning to your LLM workflow.",
    lead: "Build and review the semantic model and ontology your team needs. Use them with a supported model in Datus, and inspect the evidence behind the answer.",
    signupCta: UI.en.common.tryStudio,
    databasesCta: "Explore databases",
    githubCta: "View on GitHub",
  },
};

const ZH: ModelsCopy = {
  hero: {
    eyebrow: "大模型集成",
    heading: "让你的大模型用上语义模型与 ontology。",
    lead: "让 OpenAI、Claude 等受支持的大模型用上业务定义与关系。借助 Datus 构建和审核上下文，再由 Datus Agent 通过已配置的语义工具开展分析。",
  },
  providers: [
    { key: "openai", name: "OpenAI", type: "openai", notes: "GPT 系列" },
    { key: "claude", name: "Anthropic Claude", type: "claude", notes: "Sonnet / Opus / Haiku" },
    { key: "gemini", name: "Google Gemini", type: "gemini", notes: "Pro / Flash" },
    { key: "deepseek", name: "DeepSeek", type: "deepseek", notes: "对话与推理模型" },
    { key: "qwen", name: "阿里 Qwen", type: "openai", notes: "OpenAI 兼容" },
    { key: "kimi", name: "月之暗面 Kimi", type: "kimi", notes: "Kimi 系列" },
    { key: "minimax", name: "MiniMax", type: "minimax", notes: "MiniMax 系列模型" },
    { key: "glm", name: "智谱 GLM", type: "glm", notes: "GLM 系列" },
    { key: "azure", name: "Azure OpenAI", type: "openai", notes: "企业部署" },
    { key: "codex", name: "OpenAI Codex", type: "codex", notes: "OAuth 认证，无需 API Key" },
    { key: "openrouter", name: "OpenRouter", type: "openrouter", notes: "多模型接入" },
  ],
  providerTable: { provider: "厂商", type: "类型", notes: "说明" },
  auth: {
    eyebrow: "认证方式",
    title: "认证方式对照表",
    lead: "每家厂商如何认证，以及它是否支持走 Azure 或自部署的 OpenAI 兼容端点。",
    columns: ["厂商", "认证方式", "Azure", "自部署"],
    matrix: {
      openai: { auth: "API Key", azure: "✔ 通过 Azure OpenAI", selfHost: "✔ 任意 OpenAI 兼容端点" },
      claude: { auth: "API Key · 订阅 Token", azure: "—", selfHost: "—" },
      gemini: { auth: "API Key", azure: "—", selfHost: "—" },
      deepseek: { auth: "API Key", azure: "—", selfHost: "✔" },
      qwen: { auth: "API Key（OpenAI 兼容）", azure: "—", selfHost: "✔" },
      kimi: { auth: "API Key（OpenAI 兼容）", azure: "—", selfHost: "✔" },
      minimax: { auth: "API Key", azure: "—", selfHost: "—" },
      glm: { auth: "API Key", azure: "—", selfHost: "—" },
      azure: { auth: "Azure Key + endpoint + deployment", azure: "✔ 原生支持", selfHost: "—" },
      codex: { auth: "OAuth（本地 Codex 凭据）", azure: "—", selfHost: "—" },
      openrouter: { auth: "API Key", azure: "—", selfHost: "—" },
    },
    cardLabel: "认证",
  },
  strategy: {
    eyebrow: "策略",
    title: "切换大模型时，保留明确的业务含义。",
    lead: "明确哪些内容属于共享业务定义，哪些问题需要 Agent 在本次分析中澄清。",
    items: [
      { title: "明确计算方式", body: "将指标、筛选条件与粒度记录在语义模型中，并用已知业务结果核对口径。" },
      { title: "连接业务概念", body: "将概念与关系角色映射到语义模型，明确客户、订单以及所选关系的含义。" },
      { title: "审核分析答案", body: "检查选用的指标、时间范围、关系路径与 SQL。复用定义后，仍需审核问题与结果。" },
    ],
  },
  embeddings: {
    eyebrow: "Embedding",
    title: "用于上下文召回的 Embedding 模型",
    lead: "把文本和查询向量化，用于语义检索、召回与上下文匹配。",
    items: [
      { name: "OpenAI Embeddings", type: "text-embedding-3-*", notes: "1536 / 3072 维，托管服务" },
      { name: "sentence-transformers", type: "all-MiniLM-L6-v2", notes: "384 维 · 约 100MB · 默认选项" },
      { name: "Multilingual E5", type: "e5-large-instruct", notes: "1024 维 · 约 1.2GB · 多语言" },
      { name: "BGE（中文）", type: "bge-large-zh-v1.5", notes: "1024 维 · 针对中文优化" },
      { name: "BGE（英文）", type: "bge-large-en-v1.5", notes: "1024 维 · 针对英文优化" },
    ],
  },
  observability: {
    eyebrow: "可观测性",
    title: "大模型可观测性",
    lead: "既能在生产环境追踪每一次 prompt，也能在本地导出 YAML 排查——挑适合你工作流的那种。",
    purposeLabel: "用途",
    envLabel: "环境变量",
    items: [
      { key: "langsmith", name: "LangSmith", purpose: "大模型调用链路追踪与调试", env: "LANGSMITH_TRACING=true · LANGSMITH_API_KEY" },
      { key: "langfuse", name: "Langfuse", purpose: "Agent + 工具的全链路追踪（OTel / OpenInference）", env: "LANGFUSE_PUBLIC_KEY · LANGFUSE_SECRET_KEY · LANGFUSE_HOST" },
      { key: "llmtrace", name: "LLM Trace", purpose: "把 prompt 与 completion 导出成本地 YAML", env: "--save_llm_trace" },
    ],
  },
  routing: {
    eyebrow: "按节点路由",
    heading: "按节点分配模型",
    lead: "不同的工作流步骤用不同的厂商。Schema Linking 路由到便宜的模型，SQL 生成路由到更强的模型——都在同一条流水线里完成。",
    tags: ["Schema linking → 快且便宜", "SQL 生成 → 能力强", "校验 → 折中"],
  },
  faqLead: "业务定义如何复用、支持哪些模型，以及需要核对的使用边界。",
  closing: {
    heading: "让大模型工作流复用同一套业务含义。",
    lead: "构建并审核团队需要的语义模型与 ontology，在 Datus 中配合受支持的大模型使用，并核查答案背后的依据。",
    signupCta: UI.zh.common.tryStudio,
    databasesCta: "了解支持的数据库",
    githubCta: "在 GitHub 上查看",
  },
};

export const modelsPage: Record<Locale, ModelsCopy> = { en: EN, zh: ZH };
