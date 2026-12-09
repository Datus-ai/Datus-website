import type { FaqItem } from "../../components/FAQ";
import type { Locale } from "../../i18n/config";

export const modelsFaq: Record<Locale, FaqItem[]> = {
  "en": [
    {
      "q": "What do a semantic model and ontology each provide?",
      "a": "The semantic model defines calculations, dimensions and relationships needed for supported queries. Ontology mappings add business concepts, relationship roles and meaning constraints. Datus helps build and review the definitions; DOSI executes compatible semantic queries."
    },
    {
      "q": "Which models can Datus Agent use?",
      "a": "Datus supports configured OpenAI, Anthropic Claude, Google Gemini, DeepSeek, Qwen, Kimi, MiniMax, GLM, Azure OpenAI, Codex and OpenRouter integrations. The available model IDs and authentication depend on the provider and account. The Claude and OpenAI guides on this page cover those workflows."
    },
    {
      "q": "Can I keep my business definitions when I change LLMs?",
      "a": "Keep the semantic models and ontology mappings in the configured context, and make them available to the selected workflow. A shared definition can be reused, but each model may interpret a question differently. Compare the selected measure, time range, relationship path and executed query against reference results."
    },
    {
      "q": "Is a model provider the same as an Agent client?",
      "a": "A provider supplies the LLM used by Datus Agent. Claude Code, ChatGPT and Codex can also be separate clients with their own integrations. Configure the client, model files, tools, data source and access for the workflow you use; selecting a provider alone does not establish all of those connections."
    }
  ],
  "zh": [
    {
      "q": "语义模型与 ontology 分别提供什么？",
      "a": "语义模型定义受支持查询所需的计算、维度与关系。Ontology 映射补充业务概念、关系角色与含义约束。Datus 帮助团队构建和审核定义，DOSI 执行兼容的语义查询。"
    },
    {
      "q": "Datus Agent 可以使用哪些大模型？",
      "a": "Datus 支持已配置的 OpenAI、Anthropic Claude、Google Gemini、DeepSeek、Qwen、Kimi、MiniMax、GLM、Azure OpenAI、Codex 和 OpenRouter 接入。具体模型 ID 与认证方式取决于模型厂商及账号。本页提供 Claude 与 OpenAI 的具体说明。"
    },
    {
      "q": "切换大模型后，可以继续使用已有业务定义吗？",
      "a": "将语义模型与 ontology 映射保存在已配置的上下文中，并提供给所选工作流。共享定义可以复用，但不同模型仍可能对问题作出不同理解。请用参考结果核对指标、时间范围、关系路径与实际执行的查询。"
    },
    {
      "q": "模型厂商与 Agent 客户端是一回事吗？",
      "a": "模型厂商为 Datus Agent 提供大模型。Claude Code、ChatGPT、Codex 也可以作为独立客户端，有各自的集成方式。需要为实际工作流配置客户端、模型文件、工具、数据源与访问范围，单独选择模型厂商并不会自动完成这些连接。"
    }
  ]
};
