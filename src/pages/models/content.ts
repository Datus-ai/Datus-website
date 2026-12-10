import type { Locale } from "../../i18n/config";
export const PROVIDER_DOCS = "https://docs.datus.ai/dev/configuration/agent/";
export type Provider = { key: string; name: string; type: string; notes: string };
export type Scenario = { title: string; question: string; outcome: string; href: string; link: string };
export type SourceNote = { title: string; body: string; links: { label: string; href: string }[] };
export interface ModelsCopy { hero: { eyebrow: string; heading: string; lead: string }; question: string; catalog: { title: string; lead: string }; providers: Provider[]; scenarios: Scenario[]; }
const en: ModelsCopy = {
  hero: { eyebrow: "LLMs + Datus", heading: "Analyze business data with the LLM you use.", lead: "Ask questions, explore what changed, and turn findings into something your team can use. Datus connects supported LLMs to your data, shared metric definitions and business relationships." },
  question: "Which customers should we prioritize after returns and service costs?",
  catalog: { title: "Keep the LLM your team prefers.", lead: "Use supported models with Datus Agent. Explore the Claude and OpenAI workflows, or see the documentation for other model options." },
  providers: [
    { key: "openai", name: "OpenAI", type: "openai", notes: "GPT models" },
    { key: "claude", name: "Anthropic Claude", type: "claude", notes: "Sonnet / Opus / Haiku" },
    { key: "gemini", name: "Google Gemini", type: "gemini", notes: "Pro / Flash" },
    { key: "deepseek", name: "DeepSeek", type: "deepseek", notes: "Chat & Reasoning" },
    { key: "qwen", name: "Alibaba Qwen", type: "openai", notes: "Qwen models" },
    { key: "kimi", name: "Moonshot Kimi", type: "kimi", notes: "Kimi models" },
    { key: "minimax", name: "MiniMax", type: "minimax", notes: "MiniMax models" },
    { key: "glm", name: "GLM (Zhipu)", type: "glm", notes: "GLM models" },
    { key: "azure", name: "Azure OpenAI", type: "openai", notes: "Enterprise deployments" },
    { key: "codex", name: "OpenAI Codex", type: "codex", notes: "Codex models" },
    { key: "openrouter", name: "OpenRouter", type: "openrouter", notes: "Multi-model gateway" },
  ],
  scenarios: [
    { title: "Ask about a business metric", question: "What is our margin after refunds and operating costs?", outcome: "Start with the agreed calculation and the period your question needs.", href: "/solutions/semantic-layer/", link: "Explore shared metrics" },
    { title: "Investigate a change", question: "Which customers or regions should we look at next?", outcome: "Follow up with a breakdown and inspect the data behind the result.", href: "/solutions/ai-bi/", link: "Explore AI/BI" },
    { title: "Turn findings into a report", question: "Can you turn this analysis into a team briefing?", outcome: "Use the reviewed findings in a chart, HTML report or dashboard.", href: "/solutions/composable-analytics/", link: "Explore reports and dashboards" },
  ],
};
const zh: ModelsCopy = {
  hero: { eyebrow: "大模型 + Datus", heading: "用团队熟悉的大模型，分析自己的业务数据。", lead: "提问、追查变化，再把发现整理成团队可以使用的结果。Datus 将受支持的大模型与数据、共享指标定义和业务关系连接起来。" },
  question: "考虑退货与服务成本后，我们应该优先关注哪些客户？",
  catalog: { title: "继续使用团队偏好的大模型。", lead: "在 Datus Agent 中使用受支持的模型。了解 Claude 与 OpenAI 的分析场景，其他模型选项可查看文档。" },
  providers: [
    { key: "openai", name: "OpenAI", type: "openai", notes: "GPT 系列" },
    { key: "claude", name: "Anthropic Claude", type: "claude", notes: "Sonnet / Opus / Haiku" },
    { key: "gemini", name: "Google Gemini", type: "gemini", notes: "Pro / Flash" },
    { key: "deepseek", name: "DeepSeek", type: "deepseek", notes: "对话与推理模型" },
    { key: "qwen", name: "阿里 Qwen", type: "openai", notes: "Qwen 系列" },
    { key: "kimi", name: "月之暗面 Kimi", type: "kimi", notes: "Kimi 系列" },
    { key: "minimax", name: "MiniMax", type: "minimax", notes: "MiniMax 系列模型" },
    { key: "glm", name: "智谱 GLM", type: "glm", notes: "GLM 系列" },
    { key: "azure", name: "Azure OpenAI", type: "openai", notes: "企业部署" },
    { key: "codex", name: "OpenAI Codex", type: "codex", notes: "Codex 模型" },
    { key: "openrouter", name: "OpenRouter", type: "openrouter", notes: "多模型接入" },
  ],
  scenarios: [
    { title: "查询业务指标", question: "扣除退款和经营成本后，我们的利润是多少？", outcome: "按团队约定的计算口径与问题所需的时间范围分析。", href: "/solutions/semantic-layer/", link: "了解共享指标" },
    { title: "调查变化", question: "接下来应该重点查看哪些客户或地区？", outcome: "继续追问分组与趋势，并核查结果背后的数据。", href: "/solutions/ai-bi/", link: "了解 AI/BI" },
    { title: "将发现整理成报告", question: "可以把这次分析整理成团队简报吗？", outcome: "将已审核的发现用于图表、HTML 报告或看板。", href: "/solutions/composable-analytics/", link: "了解报告与看板" },
  ],
};
export const modelsPage: Record<Locale, ModelsCopy> = { en, zh };
