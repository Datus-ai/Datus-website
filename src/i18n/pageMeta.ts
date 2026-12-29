import { MIRRORED_PATHS } from "./config";
import { CONVERTER_PATH, CONVERTER_FLOWS } from "../modules/semantic-converter/routes";
import { flowCopy } from "../pages/tools/semantic-model-converter/flows";

/**
 * Chinese `<head>` metadata for every mirrored marketing page.
 *
 * The English metadata lives in `src/seo/pages.json` / `src/seo/pages.ts`;
 * this file supplies only the Chinese overrides. The `/zh` shell generator
 * (scripts/lib/i18n-shells.mjs) reads it at build time
 * and rewrites the copied English shell, so there is exactly one place to edit
 * a Chinese title or description.
 *
 * OG images are shared with English on purpose — they are brand cards, not
 * localized copy.
 */
export type PageMeta = {
  title: string;
  description: string;
  ogTitle: string;
  ogDescription: string;
  twitterTitle?: string;
  twitterDescription?: string;
};

export const ZH_PAGE_META: Record<string, PageMeta> = {
  "/tools/row-level-security-test/": {
    title: "AI 分析行级权限测试与验收样例 | Datus",
    description: "切换四种身份，核对 AI 问答、实时看板和 CSV 导出时可见的订单。下载虚构订单、基准 SQL 和 12 项行级权限核查表，在自己的测试环境中复算。",
    ogTitle: "AI 分析行级权限测试与验收样例 | Datus",
    ogDescription: "用相同的复购率问题核查不同角色可见的订单，下载样例数据、基准 SQL 和权限核查表。",
  },
  "/newsletter/submitted/": {
    title: "请查收确认邮件 | Datus",
    description: "请打开 Datus 发来的确认邮件，通过邮件中的链接验证邮箱。",
    ogTitle: "请查收确认邮件 | Datus",
    ogDescription: "请通过邮件中的链接验证邮箱。",
  },
  "/newsletter/confirmed/": {
    title: "邮箱验证后的下一步 | Datus",
    description: "了解验证邮箱后如何查收白皮书或 DatusAI Newsletter。",
    ogTitle: "邮箱验证后的下一步 | Datus",
    ogDescription: "了解验证邮箱后如何查收白皮书或 DatusAI Newsletter。",
  },
  "/newsletter/": {
    title: "DatusAI Newsletter：业务上下文洞察与产品更新 | Datus",
    description: "订阅 DatusAI Newsletter，获取上下文层、语义模型与本体的行业洞察、活动资讯和 Datus 产品更新，可随时退订。",
    ogTitle: "订阅 DatusAI Newsletter",
    ogDescription: "了解业务上下文的行业观点与实践，获取活动资讯和 Datus 产品更新。",
  },
"/templates/retail-dashboard/": {"title": "零售 Dashboard 模板：销售、毛利与门店指标 | Datus", "description": "体验包含销售、毛利与门店运营的零售看板，用 DOSI 在本地运行 Lakeshore 示例，核查共享指标定义。", "ogTitle": "零售 Dashboard 模板：销售、毛利与门店指标 | Datus", "ogDescription": "体验包含销售、毛利与门店运营的零售看板，用 DOSI 在本地运行 Lakeshore 示例，核查共享指标定义。"},
"/templates/retail-inventory-analysis/": {"title": "零售库存分析报告模板 | Datus", "description": "通过 HTML 报告调查库存异常，分别核查库存、货运与设备证据。预览 Lakeshore 门店调查，并用 DOSI 在本地运行。", "ogTitle": "零售库存分析报告模板 | Datus", "ogDescription": "通过 HTML 报告调查库存异常，分别核查库存、货运与设备证据。预览 Lakeshore 门店调查，并用 DOSI 在本地运行。"},
"/templates/running-analytics-dashboard/": {"title": "跑步分析 Dashboard 模板：DOSI 与本地示例 | Datus", "description": "体验包含跑量、训练目标与可审阅建议上下文的跑步分析看板，用虚构数据、DuckDB 与 DOSI 指标定义在本地开始。", "ogTitle": "跑步分析 Dashboard 模板：DOSI 与本地示例 | Datus", "ogDescription": "体验包含跑量、训练目标与可审阅建议上下文的跑步分析看板，用虚构数据、DuckDB 与 DOSI 指标定义在本地开始。"},
"/solutions/embedded-analytics/": {"title": "嵌入式分析：把共享指标带入业务应用 | Datus", "description": "在业务应用中嵌入已审阅的看板与报告。体验 Lakeshore 参考应用，了解 Datus 的共享定义、访问方式与结果刷新。", "ogTitle": "嵌入式分析：把共享指标带入业务应用 | Datus", "ogDescription": "在业务应用中嵌入已审阅的看板与报告。体验 Lakeshore 参考应用，了解 Datus 的共享定义、访问方式与结果刷新。"},
"/templates/": {"title": "可运行的 HTML 报告与 Dashboard 模板 | Datus", "description": "用 DOSI 与 DuckDB 在本地运行零售和跑步分析示例，复制 Agent 提示词与 CLI 命令，在 GitHub 查看完整项目。", "ogTitle": "可运行的 HTML 报告与 Dashboard 模板 | Datus", "ogDescription": "用 DOSI 与 DuckDB 在本地运行零售和跑步分析示例，复制 Agent 提示词与 CLI 命令，在 GitHub 查看完整项目。"},

  "/resources/semantic-layer-whitepaper/check-email/": {
    title: "请查收邮件｜Datus 语义层选型指南",
    description: "请按邮件中的提示验证邮箱，再查收含有 Datus 语义层选型指南下载链接的邮件。",
    ogTitle: "请查收邮件｜Datus 语义层选型指南",
    ogDescription: "验证邮箱后，请在收件箱中查收白皮书下载链接。",
  },
  "/resources/semantic-layer-whitepaper/": {
    title: "面向 Agent 的语义层选型指南｜Datus 白皮书",
    description: "免费获取 16 页中文白皮书。对比四种语义层架构，通过零售补货案例了解如何验证 Agent 的分析结果、评估数据边界并规划 90 天试点。",
    ogTitle: "面向 Agent 的语义层选型指南｜Datus 白皮书",
    ogDescription: "从架构选型到验证分析结果，了解企业如何让 AI Agent 和 BI 统一指标口径。",
  },
  "/apache-ossie/": {
    title: "Apache Ossie：面向 AI 与 BI 的开放语义模型 | Datus",
    description: "了解 Apache Ossie（原名 OSI）的项目历史、社区治理、YAML 与 JSON 模型、跨工具转换路径，以及 DOSI 原生执行。",
    ogTitle: "Apache Ossie：语义模型的开放标准",
    ogDescription: "理解 Apache Ossie 的历史、社区、YAML 与 JSON 模型，以及兼容工具如何交换业务定义。",
  },
  "/databases/databricks/": {
    title: "Databricks 语义层：通过 DOSI 复用指标定义 — Datus",
    description: "将可审核的 Apache Ossie 语义模型用于 Databricks SQL Warehouse。DOSI 生成并执行原生 SQL，供团队、应用与 AI Agent 复用指标定义。",
    ogTitle: "Databricks 语义层 — Datus",
    ogDescription: "在 Databricks SQL Warehouse 上执行团队审核的语义模型。",
  },
  "/databases/bigquery/": {
    title: "BigQuery 语义层：共享指标与原生 SQL — Datus",
    description: "为 BigQuery Agent 共享已审核的语义指标。查看编译后的 GoogleSQL，对比 MCP 接入方式，并在试点前核对服务账号、权限与实验性连接器的配置。",
    ogTitle: "BigQuery 语义层 — Datus",
    ogDescription: "为 BigQuery 数据建立可审核的业务定义，并检查原生 SQL。",
  },
  "/databases/duckdb/": {
    title: "DuckDB 语义层：本地指标建模与分析 — Datus",
    description: "在本地 DuckDB 文件上创建和验证 Apache Ossie 语义模型。DOSI 默认执行构建支持进程内查询，Datus Agent 内置 DuckDB 适配器。",
    ogTitle: "DuckDB 语义层 — Datus",
    ogDescription: "用本地 DuckDB 数据审核指标定义，再复用到团队与 Agent 工作流。",
  },
  "/solutions/retail-analytics/": {
    title: "零售 AI 数据分析：客户资格与共享指标 — Datus",
    description: "用 Datus 分析客户、订单和退货数据。通过 Northstar 示例核查客户资格、利润与退货率，审核业务定义，并分享有依据的分析结果。",
    ogTitle: "零售客户分析与共享业务指标 — Datus",
    ogDescription: "从客户资格问题出发，核查指标定义与分析结果。",
  },
  "/solutions/manufacturing-analytics/": {
    title: "制造业 AI 分析：交付表现与共享业务指标 — Datus",
    description: "用 Datus Agent 调查交付延迟。通过订单、工单和发运示例核查按时率、承诺日期与源记录，建立可复用的指标定义，再用于报告和看板。",
    ogTitle: "制造业交付分析与共享业务定义 — Datus",
    ogDescription: "从延迟订单出发，检查交付口径，追溯业务记录，复用已审核的分析结果。",
  },
  "/solutions/financial-services-analytics/": {
    title: "金融服务 AI 支付分析：结算差额与共享指标 — Datus",
    description: "通过 Datus Agent 调查支付与结算差额，核查退款、争议扣款、手续费与结算批次。用共享业务定义建立可审核的分析，并明确币种和截止时间。",
    ogTitle: "金融服务支付分析与共享业务定义 — Datus",
    ogDescription: "从商户结算差额出发，核查计算输入与结算批次，复用团队审核的指标定义。",
  },
  "/book-a-demo/": {title: "预约 Datus 产品演示 — 与团队交流", description: "留下联系方式与业务需求，预约 Datus 产品演示。与团队交流数据分析、业务定义、部署方式及权限要求，了解适合你的使用流程。", ogTitle: "预约 Datus 产品演示", ogDescription: "与 Datus 团队聊聊业务场景和数据问题。"},
  "/solutions/ai-bi/": {
    title: "AI 商业智能与数据分析解决方案 — Datus",
    description: "使用 Datus Agent 和可审核的 DOSI 语义定义开展 AI 数据分析。提问、追查变化，并核查 SQL、指标定义与结果依据。",
    ogTitle: "基于业务上下文的 AI/BI — Datus",
    ogDescription: "从业务问题到可核查的答案：共享指标、Agent 辅助分析与可检查的 SQL。",
  },
  "/solutions/composable-analytics/": {
    title: "Composable Analytics：共享指标与灵活大盘 — Datus",
    description: "在 Datus Studio 连接数仓、复用经审核的指标，用 Agent 生成、修改并发布大盘。了解与现有 BI 工具的配合方式。",
    ogTitle: "Composable Analytics 解决方案 — Datus",
    ogDescription: "在 Datus Studio 中复用经审核的指标，生成灵活大盘，再按权限分享给团队。",
  },
  "/databases/snowflake/": {
    title: "面向 Snowflake 与 AI Agent 的语义层 — Datus",
    description: "为 Snowflake 数据增加共享业务上下文。创建可审核的 Apache Ossie 模型，通过 DOSI 生成原生 SQL，为团队与 AI Agent 提供可复用的业务定义。",
    ogTitle: "面向 Snowflake 与 AI Agent 的语义层 — Datus",
    ogDescription: "开放的定义，Snowflake 原生 SQL，团队与 Agent 共享的业务上下文。",
  },
  "/solutions/ontology/": {
    title: "面向 AI Agent 的本体：连接业务含义与数据 — Datus",
    description: "用 Datus 与 DOSI 将业务概念、关系角色连接到语义模型和源数据映射。了解本体与语义层、知识图谱和 RAG 的区别，以及审核与验证方法。",
    ogTitle: "让 AI Agent 理解业务 — Datus",
    ogDescription: "从业务概念与具名关系，到可检查的数据查询。",
  },
  "/solutions/semantic-layer/": {
    title: "面向团队与 AI Agent 的语义层解决方案 — Datus",
    description: "DOSI 是 Datus 的语义层引擎。团队可以在兼容的 Apache Ossie 模型中审阅指标定义，由 DOSI 将 AI Agent 和 BI 工具的指标请求编译为数仓 SQL。",
    ogTitle: "语义层解决方案 — Datus",
    ogDescription: "团队与 AI Agent 共享业务定义，通过 DOSI 执行兼容的 Apache Ossie 模型，并核查 SQL 与结果来源。",
  },
  [CONVERTER_PATH]: {
    title: "Apache Ossie 语义模型转换器 — Datus",
    description: "免费将 Cube、dbt、Omni 等平台模型导入 Apache Ossie，或将 Ossie / Dosi YAML 导出为其他格式。内置样例，支持多文件编辑、诊断与下载。",
    ogTitle: "免费语义模型转换器 — Datus",
    ogDescription: "选择导入或导出 Ossie，加载样例或上传源文件，检查诊断并下载转换结果。",
  },
  ...Object.fromEntries(CONVERTER_FLOWS.map((item) => {
    const copy = flowCopy.zh[item.slug];
    return [`${CONVERTER_PATH}${item.slug}/`, {
      title: `${copy.title} — Datus`, description: copy.description,
      ogTitle: `${copy.title} — Datus`, ogDescription: copy.description,
    }];
  })),
  "/policies/cookies/": {
    title: "Cookie 与本地存储政策 — Datus",
    description: "了解 Datus 官网与 Datus Studio 使用 Cookie 和本地存储的用途、保存时间，以及如何管理使用分析。",
    ogTitle: "Cookie 与本地存储政策 — Datus",
    ogDescription: "必要用途与使用分析：了解 Datus 的 Cookie 和本地存储，以及你的选择。",
  },
  "/support/": {
    title: "支持与帮助 — Datus",
    description: "查找 Datus Studio 的账号登录、数据库连接、模型配置、项目权限、报告与大盘、部署集成帮助，通过反馈、邮件或 Slack 联系 Datus 团队。",
    ogTitle: "支持与帮助 — Datus",
    ogDescription: "使用指南、常见问题与支持渠道：找到答案，继续你的工作。",
  },
  "/security/": {
    title: "安全与隐私 — Datus",
    description: "了解 Datus Studio 的模型与数据使用、凭据加密、访问控制、分享安全、部署边界，以及合规进展与安全联系方式。",
    ogTitle: "安全与隐私 — Datus",
    ogDescription: "模型由你选择，连接凭据加密保存，会话记录可自行删除。了解 Datus Studio 的安全实践。",
    twitterDescription: "模型由你选择，连接凭据加密保存，会话记录可自行删除。了解 Datus Studio 的安全实践。",
  },
  "/": {
    title: "Datus — 面向 AI Agent 的可信企业数据上下文",
    description:
      "Datus 为 AI Agent 提供开放的数据上下文，连接业务本体、受治理的指标与数据来源。团队可以审核语义定义，并检查 DOSI 的执行依据。",
    ogTitle: "Datus — 面向 AI Agent 的可信企业数据上下文",
    ogDescription:
      "面向 AI Agent 的开放数据上下文：关联业务含义，复用语义定义，通过 DOSI 检查执行依据。",
  },
  "/products/cli/": {
    title: "Datus Agent — 开源的数据工程与分析 Agent",
    description: "支持数据工程与分析的开源数据 Agent。使用自己的数仓与模型，处理 SQL、数据管道和可复用的业务上下文；语义建模是其能力之一。",
    ogTitle: "Datus Agent — 开源的数据工程与分析 Agent",
    ogDescription: "将可复用的业务上下文用于数据工程与分析，使用自己的数仓与模型。",
  },
  "/products/vscode/": {
    title: "Datus for VS Code — 编辑器里的数据 Agent 与上下文",
    description:
      "Datus VS Code 插件把数据工程 Agent 及其可演进的上下文引擎带进编辑器——行内生成经过校验的 SQL、感知表结构，并提供 Agent 对话面板。",
    ogTitle: "Datus for VS Code — 编辑器里的数据 Agent",
    ogDescription: "在 VS Code 中行内生成经过校验的 SQL、感知表结构，并带 Agent 对话面板。",
  },
  "/products/studio/": {
    title: "Datus Studio — Agent 驱动的数据工作空间",
    description: "在 Datus Studio 中整合文件、SQL、结果与 Agent 对话。团队协作开展 Agent 驱动的数据工程与分析，并审核共享业务上下文。",
    ogTitle: "Datus Studio — Agent 驱动的数据工作空间",
    ogDescription: "整合文件、SQL、结果与 Agent 对话，让团队协作开展数据工程与分析。",
  },
  "/products/enterprise/": {
    title: "Datus 企业版 — 私有部署与 BYOC",
    description:
      "在你的环境中部署 Datus，复用业务上下文、审核语义模型，配置身份与访问控制。通过范围明确的试点，核对数据流、模型服务和运维责任，讨论企业版与 BYOC 需求。",
    ogTitle: "Datus 企业版 — 私有部署与 BYOC",
    ogDescription: "在你的环境中部署 Datus，核对数据流、模型服务、访问策略，以及团队试点与运维安排。",
    twitterDescription: "私有部署 Datus，复用业务上下文、审核语义定义，并明确数据访问与运维边界。",
  },
  "/integrations/superset/": {
    title: "Apache Superset AI Agent 集成：指标、报告与看板 | Datus",
    description: "将 Superset 看板中的 SQL 和业务逻辑转为 Datus 指标与 Agent 上下文，了解看板重建、HTML 报告及交互看板的不同工作流程。",
    ogTitle: "Apache Superset AI Agent 集成 | Datus",
    ogDescription: "从已有 BI 知识到可复用指标、分析 Agent 与 Datus 报告和看板。",
  },
  "/integrations/tableau/": {
    title: "Tableau 集成：把数据源和看板迁移为 Agent 原生语义模型与 HTML 看板 | Datus",
    description: "Datus 将 Tableau 数据源和仪表板迁移为 Agent 原生语义模型，并把仪表板体验重建为 HTML 看板，让团队和 AI Agent 共用一套可复用的指标定义。",
    ogTitle: "Tableau 集成：把数据源和看板迁移为 Agent 原生语义模型与 HTML 看板 | Datus",
    ogDescription: "从 Tableau 数据源与仪表板到 Agent 原生语义模型和 HTML 看板；对 Tableau 只读，并用源结果验证重建结果。",
  },
  "/integrations/": {
    title: "集成 — Datus 接入你现有的数据栈",
    description:
      "Datus 可对接存储后端、Embedding 模型、语义层、BI 平台、MCP Server、Skill 市场与 LLM 链路追踪工具。",
    ogTitle: "集成 — Datus 接入你现有的数据栈",
    ogDescription:
      "存储、Embedding、语义层、BI Copilot、MCP、Skills 与可观测性——数据库和模型之外，Datus 还能接入这些。",
  },
  "/integrations/dbt/": {
    title: "在 Datus Agent 中复用 dbt MetricFlow 指标 | Datus",
    description: "保留 dbt 语义层，用同一批订单核对 MetricFlow 与 DOSI 的净销售额。下载可本地运行的 DuckDB 项目，查清总额相同、地区金额却不同的原因。",
    ogTitle: "在 Datus Agent 中复用 dbt 指标",
    ogDescription: "用可复现的订单样例核对 MetricFlow 与 DOSI 的指标定义、分组和 SQL。",
  },
  "/integrations/claude-code/": {
    title: "Claude Code 数据库分析：复用 Datus 与 DOSI 业务模型",
    description: "通过 DOSI 插件在 Claude Code 中查询数据库，复用 Datus 构建和审核的指标定义。查看 Northstar 可运行示例、计算结果与实际执行的 SQL。",
    ogTitle: "Claude Code 数据库分析 — Datus 与 DOSI",
    ogDescription: "让 Claude Code 复用业务模型，核查定义、查询结果与 SQL。",
  },
  "/databases/": {
    title: "支持的数据库 — Datus",
    description:
      "Datus 开箱支持 16+ 种数据库，包括 SQLite、DuckDB、PostgreSQL、MySQL、Oracle、TiDB、Snowflake、Amazon Redshift、Google BigQuery、StarRocks、Apache Doris、ClickHouse、ClickZetta、Hive、Spark 与 Trino。",
    ogTitle: "支持的数据库 — Datus",
    ogDescription:
      "把 Datus 接入你的数据栈，从嵌入式 SQLite 到 Snowflake、StarRocks 这样的云数仓。",
  },
  "/models/claude/": {
    title: "用 Claude 分析业务数据 — Datus",
    description: "使用 Claude 与 Datus 分析企业数据、继续追问并整理报告。复用团队约定的指标和业务关系，核查答案依据。",
    ogTitle: "让 Claude 用上业务定义 — Datus",
    ogDescription: "通过语义模型与 ontology，在大模型工作流中复用可以审核的业务含义。",
  },
  "/models/openai/": {
    title: "用 OpenAI GPT 分析业务数据 — Datus",
    description: "使用 OpenAI GPT 与 Datus 分析企业数据、继续追问并整理报告。复用团队约定的指标和业务关系，核查答案依据。",
    ogTitle: "让 OpenAI GPT 用上业务定义 — Datus",
    ogDescription: "通过语义模型与 ontology，在大模型工作流中复用可以审核的业务含义。",
  },
  "/models/": {
    title: "用大模型分析业务数据 — Datus",
    description:
      "用团队偏好的大模型分析业务数据。Datus 补充共享指标、业务关系与可以核查的依据，支持 OpenAI GPT、Claude 等模型。",
    ogTitle: "用大模型分析自己的业务数据 — Datus",
    ogDescription:
      "提问、追查变化，并用共享业务定义整理可以核查的分析。",
    twitterDescription:
      "借助 Datus，为大模型工作流提供可以审核的语义模型与 ontology。",
  },
  "/mcp/": {title: "Datus MCP Server：为 AI 客户端提供数据工具", description: "将 MCP 客户端连接到 Datus 的数据库与上下文工具，检查表结构、查找 Reference SQL，并在配置后查询语义指标。", ogTitle: "Datus MCP Server", ogDescription: "检查当前工具与数据范围，再验证分析结果。"},
  "/chatbot/": {
    title: "AI 数据分析聊天助手 | Datus",
    description: "用 Datus Agent 分析业务数据。体验零售会员筛选案例，追问客户落选的原因，比较按订单和按件数计算的退货率，下载示例 SQL 核查结果。",
    ogTitle: "AI 数据分析聊天助手 | Datus",
    ogDescription: "试着追问一位客户为什么落选，看看指标定义如何影响结果，下载示例 SQL 核查答案。",
  },
  "/pricing/": {
    title: "定价 — Datus 对个人免费，对企业按需定制",
    description:
      "Datus 定价：开源的 CLI 与 VS Code 插件基于 Apache-2.0 免费，Datus Studio 在早期体验期免费，企业版按需定制，含 SSO、治理与技术支持。",
    ogTitle: "定价 — 个人免费，企业定制",
    ogDescription: "开源免费，Studio 早期体验期免费，企业版按需定制。",
  },
  "/faq/": {
    title: "Datus 常见问题 — 开源的数据工程 Agent",
    description:
      "关于 Datus 的常见问题：CLI、VS Code 插件、Studio 与企业版分别做什么，支持哪些数仓与大模型，以及 Datus 与 SQL Copilot 有何不同。",
    ogTitle: "Datus 常见问题 — 开源的数据工程 Agent",
    ogDescription:
      "Datus 是什么、各产品做什么、支持哪些数仓与模型，以及它与 SQL Copilot 有何不同。",
  },
  "/glossary/": {
    title: "数据工程术语表 | Datus",
    description:
      "用大白话解释 47 个数据工程概念——语义层、湖仓、Schema Linking、MCP、RAG 等等，都是 Datus Agent 每天打交道的东西。",
    ogTitle: "数据工程术语表 | Datus",
    ogDescription:
      "用大白话解释 47 个数据工程概念——语义层、湖仓、Schema Linking、MCP、RAG 等等。",
    twitterDescription: "用大白话解释 47 个 Datus Agent 每天打交道的数据工程概念。",
  },
  "/osi-field-mapping/": {
    title: "OSI 字段映射 — 8 个语义层对照 Open Semantic Interchange",
    description:
      "看看 MetricFlow、Cube、LookML、AtScale、Snowflake Semantic Views、GoodData、Power BI 与 Databricks Metric Views 如何映射到 OSI 规范——逐字段覆盖数据集、维度、指标、关系、时间与 AI 上下文。",
    ogTitle: "OSI 字段映射 — 8 个语义层对照 Open Semantic Interchange",
    ogDescription:
      "看看 MetricFlow、Cube、LookML、AtScale、Snowflake Semantic Views、GoodData、Power BI 与 Databricks Metric Views 如何逐字段映射到 OSI 规范。",
    twitterDescription:
      "MetricFlow、Cube、LookML、AtScale、Snowflake、GoodData、Power BI 与 Databricks 到 Open Semantic Interchange 的逐字段映射。",
  },
  "/tools/osi-playground/": {
    title: "MetricFlow 转 OSI 转换器、校验器与 Diff — Datus Playground",
    description:
      "免费的浏览器端 OSI Playground：校验 MetricFlow YAML、转换成 Open Semantic Interchange，并左右对比两种格式的差异。无需注册，不上传数据。",
    ogTitle: "MetricFlow 转 OSI 转换器、校验器与 Diff — Datus Playground",
    ogDescription:
      "免费的浏览器端 OSI Playground：校验 MetricFlow YAML、转换成 Open Semantic Interchange，并左右对比两种格式的差异。无需注册，不上传数据。",
    twitterDescription:
      "在浏览器里校验 MetricFlow YAML、转换成 Open Semantic Interchange，并左右对比差异。",
  },
};

/** Fail the build early if a mirrored path is missing its Chinese metadata. */
export function missingZhMeta(): string[] {
  return MIRRORED_PATHS.filter((path) => !ZH_PAGE_META[path]);
}
