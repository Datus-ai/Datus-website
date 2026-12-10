import type { Locale } from "../../../i18n/config";
export const CLAUDE_GUIDE = "https://dosi.datus.ai/agents/claude-code/";
export const INSTALL_COMMANDS = "/plugin marketplace add Datus-ai/dosi-plugins\n/plugin install dosi@dosi-plugins\n/reload-plugins";
const en = {
  breadcrumb: "Claude Code", eyebrow: "Claude Code + Datus", title: "Analyze business data in Claude Code.",
  lead: "Bring shared metric definitions and business relationships to your coding agent. Build and review the context with Datus, then use the DOSI plugin to query connected data and examine the calculation behind an answer.",
  guide: "Read the plugin guide", example: "Explore the Northstar example",
  demo: {
    label: "Sample interface · DOSI-computed data", workspace: "Claude Code — northstar", question: "Find customers with at least 6 orders, $3,000 contribution margin and an order return rate no higher than 20%.",
    stages: ["Read the shared definition", "Execute the customer selection", "Return the evidence"],
    answer: "Three customers match the reviewed Rule A.", tabs: ["Answer", "Definition"], replay: "Replay example",
    columns: ["Customer", "Margin · USD", "Orders", "Return rate"],
    rule: "premier_a", criteria: ["Margin ≥ $3,000", "Orders ≥ 6", "Order returns ≤ 20%"],
    formula: "Sales − refunds − product costs + recovered costs − shipping − payment fees − return handling",
    period: "Delivered orders: Sep 20, 2025–Sep 19, 2026. Returns and refunds: before Oct 20, 2026.",
    sql: "Download executed SQL", snapshot: "Northstar · synthetic retail snapshot", result: "3 rows · DuckDB · DOSI 0.2.2", working: "Reading definitions and computing the selection…",
  },
  architecture: {
    eyebrow: "One business model", title: "Build the context once. Bring it to the conversation.",
    lead: "Keep business definitions in a model your team can review and version. The client asks questions; DOSI executes the compatible definitions against the configured data.",
    blocks: [
      { title: "Datus Agent", body: "Turn existing documents, SQL and table structures into a draft your team can inspect." },
      { title: "Shared business definitions", body: "Review metric calculations and business relationships. Keep the compatible model with your project or in Git." },
      { title: "DOSI + Claude Code", body: "Discover the model, query metrics or records, and inspect the generated SQL." },
    ], warehouse: "Your configured data source", modelFile: "dosi/model.yaml",
  },
  work: {
    eyebrow: "What you can do", title: "Move from a question to an answer you can examine.",
    items: [
      { title: "Ask about business performance", body: "Use the model’s named metrics for a total, trend or breakdown. Check the measure and time range the question needs.", link: "Explore AI/BI", href: "/solutions/ai-bi/" },
      { title: "Find the customers behind a rule", body: "Select the customers who meet an agreed margin, order and return-rate rule. Reuse that definition when the next question arrives.", link: "Explore the semantic layer", href: "/solutions/semantic-layer/" },
      { title: "Use results in your own work", body: "Bring returned metrics into a report, dashboard or application. Retain the definition and SQL so another person can review the basis.", link: "Explore composable analytics", href: "/solutions/composable-analytics/" },
    ],
  },
  setup: {
    eyebrow: "Start with a project", title: "Install the plugin. Connect data. Check one answer.",
    steps: [
      { title: "Prepare a reviewed model", body: "Use your existing compatible model, or build a draft with Datus and review its business meaning. The downloadable Northstar project includes a model and nine synthetic source tables." },
      { title: "Install DOSI in Claude Code", body: "Run the commands in Claude Code, reload the plugin, and check the MCP connection. The official guide covers requirements and troubleshooting." },
      { title: "Connect and verify", body: "Open the project, connect the intended data source, and ask a question with a known answer. Inspect its definition, SQL and returned rows before expanding the workflow." },
    ],
    commands: "At the Claude Code prompt", copy: "Copy commands", copied: "Copied", failed: "Copy unavailable",
    download: "Download the runnable example", evidence: "Read the verification record",
  },
  ownership: {
    eyebrow: "Make the boundaries clear", title: "Shared definitions, explicit access.",
    items: [
      { title: "Your business definitions", body: "The model records how a measure is calculated. Review changes and keep a version history instead of relying on a conversation to remember the rule." },
      { title: "Your data access", body: "Access follows the data source configured for the plugin. Review model handoff and permissions separately when using a Studio publication or another deployment." },
      { title: "Your Claude workflow", body: "This integration uses Claude Code as the client. Choosing Anthropic as a model provider inside Datus Agent is a separate setup.", link: "See supported model providers" },
    ],
  },
  faqs: [
    { q: "What does Datus add to Claude Code database analysis?", a: "Datus helps teams build and review reusable business definitions. The DOSI plugin lets Claude Code discover compatible definitions, query the configured data and return SQL for review. This gives repeated questions a shared calculation basis; your team still checks the question, scope and result." },
    { q: "Can I inspect the SQL behind an answer?", a: "DOSI compiles supported semantic queries to SQL. Ask to see the SQL and review the model definition. This page includes the exact SQL executed for its Northstar customer selection, alongside a downloadable project and observed results." },
    { q: "Does installing the plugin carry over Studio permissions?", a: "Configure and review the data source and identity used by the plugin. Studio publications and other deployments have their own access settings and model handoff. Confirm the intended path rather than assuming that two clients share settings automatically." },
    { q: "Can Codex or another agent use the same model?", a: "DOSI also documents Codex and other coding-agent workflows. Reuse depends on the compatible model, connection and runtime made available to each client. The interface and installation commands differ; follow the guide for the client you use." },
  ],
  closing: { title: "Bring your business context to the tools your team uses.", lead: "Start in Datus Studio, explore the Agent, or discuss a model and data-access setup for your team.", agent: "Explore Datus Agent" },
};
const zh: typeof en = {
  breadcrumb: "Claude Code", eyebrow: "Claude Code + Datus", title: "用 Claude Code 分析业务数据。",
  lead: "让编程 Agent 用上共享指标定义与业务关系。通过 Datus 构建和审核业务上下文，再用 DOSI 插件查询已连接的数据，核查答案背后的计算依据。",
  guide: "阅读插件指南", example: "查看 Northstar 示例",
  demo: {
    label: "模拟界面 · 数据由 DOSI 实际计算", workspace: "Claude Code — northstar", question: "找出订单数至少 6 笔、贡献利润不低于 3,000 美元，且订单退货率不高于 20% 的客户。",
    stages: ["读取共享定义", "执行客户筛选", "返回计算依据"],
    answer: "3 位客户符合已审核的规则 A。", tabs: ["结果", "定义"], replay: "重播示例",
    columns: ["客户", "贡献利润（美元）", "订单数", "退货率"],
    rule: "premier_a", criteria: ["贡献利润 ≥ 3,000 美元", "订单数 ≥ 6", "订单退货率 ≤ 20%"],
    formula: "销售额 − 退款 − 商品成本 + 回收成本 − 配送费用 − 支付手续费 − 退货处理费用",
    period: "交付订单：2025-09-20 至 2026-09-19；退货与退款截止于 2026-10-20 之前。",
    sql: "下载实际执行的 SQL", snapshot: "Northstar · 零售合成数据快照", result: "3 行结果 · DuckDB · DOSI 0.2.2", working: "正在读取定义并计算筛选结果……",
  },
  architecture: {
    eyebrow: "一套业务模型", title: "构建业务上下文，带到每一次对话中。",
    lead: "将业务定义保存在团队可以审核和版本管理的模型中。客户端负责提问，DOSI 根据已配置的数据源执行兼容的定义。",
    blocks: [
      { title: "Datus Agent", body: "从现有文档、SQL 和表结构生成初稿，供团队检查和完善。" },
      { title: "共享业务定义", body: "审核指标的计算方式与业务关系，将兼容模型保存在项目或 Git 中。" },
      { title: "DOSI + Claude Code", body: "发现模型中的定义，查询指标或明细，并核查生成的 SQL。" },
    ], warehouse: "已配置的数据源", modelFile: "dosi/model.yaml",
  },
  work: {
    eyebrow: "可以做什么", title: "从一个问题，走到可以核查的答案。",
    items: [
      { title: "了解业务表现", body: "通过模型中已命名的指标查看总量、趋势或分组，核对问题所需的指标与时间范围。", link: "了解 AI/BI", href: "/solutions/ai-bi/" },
      { title: "找出符合规则的客户", body: "按约定的利润、订单数与退货率规则筛选客户，下一次提问仍可复用同一定义。", link: "了解语义层", href: "/solutions/semantic-layer/" },
      { title: "将结果用于业务工作", body: "把返回的指标用于报告、看板或应用，同时保留定义和 SQL，方便其他人审核依据。", link: "了解 Composable Analytics", href: "/solutions/composable-analytics/" },
    ],
  },
  setup: {
    eyebrow: "从一个项目开始", title: "安装插件，连接数据，核对一个答案。",
    steps: [
      { title: "准备已审核的模型", body: "使用现有兼容模型，或借助 Datus 生成初稿并审核业务含义。下载的 Northstar 项目包含模型与九张合成数据源表。" },
      { title: "在 Claude Code 中安装 DOSI", body: "按示例命令安装和重载插件，再检查 MCP 连接。安装前提和排查方法见官方指南。" },
      { title: "连接并验证", body: "打开项目，连接目标数据源，先提出一个已知答案的问题。检查定义、SQL 和结果，再扩展使用范围。" },
    ],
    commands: "在 Claude Code 中输入", copy: "复制命令", copied: "已复制", failed: "暂时无法复制",
    download: "下载可运行示例", evidence: "查看验证记录",
  },
  ownership: {
    eyebrow: "明确使用边界", title: "共享定义，明确访问范围。",
    items: [
      { title: "业务定义由团队审核", body: "模型记录指标如何计算。审核变更并保留版本历史，让规则有明确的维护方式。" },
      { title: "数据访问按连接配置", body: "插件使用其配置的数据源访问范围。采用 Studio 发布或其他部署时，应分别核对模型交接与权限。" },
      { title: "在自己的 Claude 工作流中使用", body: "这里的 Claude Code 是客户端。在 Datus Agent 中选择 Anthropic 作为模型厂商，属于另一项配置。", link: "查看支持的模型厂商" },
    ],
  },
  faqs: [
    { q: "Datus 为 Claude Code 数据库分析补充了什么？", a: "Datus 帮助团队构建和审核可复用的业务定义。DOSI 插件让 Claude Code 发现兼容定义、查询已配置的数据，并返回可供审核的 SQL。重复提问可以采用共享计算依据；问题、范围与结果仍由团队核查。" },
    { q: "可以查看答案背后的 SQL 吗？", a: "DOSI 将受支持的语义查询编译为 SQL。你可以要求查看 SQL，并核查模型定义。本页提供 Northstar 客户筛选实际执行的 SQL、可下载的项目与观测结果。" },
    { q: "安装插件后会自动沿用 Studio 权限吗？", a: "需要配置并核对插件使用的数据源与身份。Studio 发布及其他部署有各自的访问设置和模型交接方式，应确认实际接入路径，不能仅因为连接了两个客户端就假设设置已共享。" },
    { q: "Codex 或其他 Agent 可以使用同一模型吗？", a: "DOSI 也提供 Codex 及其他数据工作流的接入说明。能否复用取决于各客户端实际获得的兼容模型、连接与运行环境。界面和安装命令有所区别，请按对应指南配置。" },
  ],
  closing: { title: "让团队常用的工具用上业务上下文。", lead: "从 Datus Studio 开始，了解 Datus Agent，或与团队讨论模型和数据访问的接入方式。", agent: "了解 Datus Agent" },
};
export const CLAUDE_COPY: Record<Locale, typeof en> = { en, zh };
