import type { FaqItem } from "../../components/FAQ";
import type { Locale } from "../../i18n/config";
export const modelsFaq: Record<Locale, FaqItem[]> = {
  "en": [
    {
      "q": "What does Datus add to an LLM for data analysis?",
      "a": "Datus connects the analysis to company-specific data context: the meaning of business metrics, the relationships between concepts, and calculations people can inspect. Your team can ask follow-ups and reuse the agreed definitions in later work."
    },
    {
      "q": "What are the semantic model and ontology for?",
      "a": "The semantic model records how metrics are calculated. Ontology connects business concepts such as customers, orders and returns. Together they help the workflow use the business meaning your team agreed on."
    },
    {
      "q": "Do we need to model the whole business before starting?",
      "a": "Start with one recurring business question and the data it needs. Datus can help draft definitions from existing knowledge, SQL and table structures. Review the model with the people who own the business meaning, then expand it as useful questions emerge."
    },
    {
      "q": "Can we keep using our preferred LLM?",
      "a": "Datus Agent supports configured providers including OpenAI, Claude, Gemini and DeepSeek. Explore the model list on this page and check the documentation for your deployment. Review answers against the business definition whichever model you use."
    }
  ],
  "zh": [
    {
      "q": "Datus 为大模型数据分析补充了什么？",
      "a": "Datus 将分析与企业自己的数据上下文连接起来，包括业务指标的含义、概念之间的关系，以及可以核查的计算。团队可以继续追问，并在后续工作中复用约定的定义。"
    },
    {
      "q": "语义模型和 ontology 分别有什么作用？",
      "a": "语义模型记录指标怎样计算；ontology 连接客户、订单、退货等业务概念。两者共同帮助工作流采用团队约定的业务含义。"
    },
    {
      "q": "开始前，需要先把整个业务建模吗？",
      "a": "可以从一个反复出现的业务问题和所需数据开始。Datus 帮助团队从已有知识、SQL 与表结构中起草定义。由业务含义负责人审核后，再随着有价值的问题逐步扩展。"
    },
    {
      "q": "可以继续使用团队偏好的大模型吗？",
      "a": "Datus Agent 支持已配置的 OpenAI、Claude、Gemini、DeepSeek 等模型厂商。可查看本页支持列表，并参照实际部署的文档。无论使用哪个模型，都应按业务定义审核分析结果。"
    }
  ]
};
