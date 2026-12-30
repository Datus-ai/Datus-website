import type { Locale } from "./config";

/**
 * Site-wide UI copy — chrome, buttons, labels and other strings that are not
 * tied to a single page. Page bodies keep their copy next to the page (see
 * each `content.ts` / `Page.tsx`), which keeps this file small enough to audit.
 *
 * Terminology is locked by datus-i18n-spec.md §5: 数据工程 Agent, 上下文引擎,
 * 语义层, 开始使用, 定价, 集成, 文档, 社区, 企业版, 云端个人版, 联系我们.
 * Product names, CLI commands and package names stay in English.
 */
export type UiMessages = {
  newsletter: Record<'name' | 'lead' | 'email' | 'subscribe' | 'consent' | 'privacyBefore' | 'privacy' | 'privacyAfter' | 'menuLabel' | 'compactNotice', string>;
  policyUpdated: string;
  whitepaper: string;
  guide: Record<'title' | 'label' | 'downloads' | 'cta' | 'blogDesc' | 'examplesDesc' |
    'architecture' | 'trust' | 'migration' | 'pilot', string>;
  theme: { toDark: string; toLight: string };
  install: { terminal: string; quickInstall: string; copy: string; copied: string; failed: string; example: string };
  nav: {
    home: string;
    support: string;
    products: string;
    solutions: string;
    byUseCase: string;
    byIndustry: string;
    semanticLayer: string;
    semanticLayerDesc: string;
    aiBi: string;
    aiBiDesc: string;
    aiChatbot: string;
    aiChatbotDesc: string;
    ontology: string;
    ontologyDesc: string;
    composableAnalytics: string;
    composableAnalyticsDesc: string;
    retailAnalytics: string;
    retailAnalyticsDesc: string;
    manufacturingAnalytics: string;
    manufacturingAnalyticsDesc: string;
    financialServices: string;
    financialServicesDesc: string;
    integrations: string;
    pricing: string;
    blog: string;
    resources: string;
    community: string;
    docs: string;
    github: string;
    slack: string;
    menu: string;
    getStarted: string;
    getStartedFree: string;
    switchTo: string;
    switchAria: string;
    language: string;
  };
  footer: {
    navigation: string;
    allDatabases: string;
    apacheDisclaimer: { project: string; afterProject: string; foundation: string; afterFoundation: string };
    semanticConverter: string;
    apacheOssieGuide: string;
    cookiePolicy: string;
    privacyPolicy: string;
    termsOfService: string;
    cookieSettings: string;
    tagline: string;
    products: string;
    resources: string;
    company: string;
    integrations: string;
    pricing: string;
    blog: string;
    glossary: string;
    faq: string;
    docs: string;
    contact: string;
    github: string;
    linkedin: string;
    x: string;
    youtube: string;
    community: string;
    trustCenter: string;
    support: string;
    security: string;
    rights: string;
  };
  products: {
    cli: string;
    cliDesc: string;
    dosi: string;
    dosiDesc: string;
    vscode: string;
    vscodeDesc: string;
    studio: string;
    studioDesc: string;
    enterprise: string;
    enterpriseDesc: string;
    superset: string;
    tableau: string;
    allIntegrations: string;
    allIntegrationsDesc: string;
    databases: string;
    databasesDesc: string;
    models: string;
    modelsDesc: string;
  };
  faq: {
    eyebrow: string;
    heading: string;
  };
  common: {
    tryStudio: string;
    claudeGuide: string;
    bookDemo: string;
    demoTitle: string;
    demoLead: string;
    capabilities: string;
    whatYouGet: string;
    quickstart: string;
    pauseAnimation: string;
    playAnimation: string;
  };
  /** Enterprise contact form + dialog (shared by several pages). */
  form: {
    fullName: string;
    company: string;
    workEmail: string;
    additionalContact?: {
      phone: string;
      phoneHint: string;
      wechat: string;
      notice: string;
    };
    dataStack: string;
    optional: string;
    problem: string;
    submit: string;
    submitting: string;
    thanks: string;
    thanksBody: string;
    thanksBodyEmailSuffix: string;
    genericError: string;
    submissionErrors?: Record<
      "unconfigured" | "rateLimit" | "invalid" | "unavailable" | "rejected" | "unconfirmed",
      string
    >;
    other: string;
    close: string;
    cancel: string;
    dialogTitle: string;
    dialogLead: string;
    dialogThanksBody: string;
    role: string;
    message: string;
    messagePlaceholder: string;
  };
  /** In-browser OSI Playground widget (labels only — YAML is never translated). */
  osiTool: {
    loadExample: string;
    loadInvalid: string;
    clear: string;
    placeholder: string;
    inputAria: string;
    oversize: string;
    toolsAria: string;
    validator: string;
    converter: string;
    diff: string;
    copy: string;
    copied: string;
    download: string;
    mapped: string;
    renamed: string;
    diffLines: string;
    yamlError: string;
    invalidRoot: string;
    validOsi: string;
    conforms: string;
    issue: string;
    issues: string;
    conversionFailed: string;
    droppedFields: string;
    diffEmpty: string;
  };
  /** Chrome of the shared CLI / Chatbot / API / MCP comparison grid. */
  interfaceMatrix: {
    heading: string;
    lead: string;
    youAreHere: string;
    starOnGitHub: string;
    cli: string;
    cliBlurb: string;
    chatbot: string;
    chatbotBlurb: string;
    api: string;
    apiBlurb: string;
    mcp: string;
    mcpBlurb: string;
  };
};

export const UI: Record<Locale, UiMessages> = {
  en: {
    newsletter: {"name": "DatusAI Newsletter", "lead": "Context-layer insights, events and Datus product updates.", "email": "Email address", "subscribe": "Subscribe", "consent": "By subscribing, you agree to receive the DatusAI Newsletter. Unsubscribe at any time.", "privacyBefore": "We use Buttondown to manage subscriptions. See our ", "privacy": "Privacy Statement", "privacyAfter": ".", "menuLabel": "Newsletter", "compactNotice": "Updates via Buttondown. Unsubscribe anytime. "},
    policyUpdated: "Last updated",
    whitepaper: "Semantic Layer Whitepaper",
    guide: {
      title: "A buyer’s guide to semantic layers for AI agents",
      label: "Whitepaper",
      downloads: "Downloadable resources",
      cta: "Get the whitepaper",
      blogDesc: "Perspectives and practical guides on AI and data.",
      examplesDesc: "Run retail and fitness examples locally with DOSI.",
      architecture: "Compare four architectures and decide when your warehouse or BI tools can handle the job.",
      trust: "See how a retail team checks an agent’s replenishment advice against the metrics in its BI reports.",
      migration: "Identify which existing models and reports to keep, what to migrate first and how to check the results.",
      pilot: "Plan a 90-day pilot with a decision tree, a retail example and checks for answer quality.",
    },
    theme: { toDark: "Switch to dark mode", toLight: "Switch to light mode" },
    install: { terminal: "Terminal", quickInstall: "Quick install", copy: "Copy install command", copied: "Copied", failed: "Could not copy — select the command", example: "Example session" },
    nav: {
      home: "Home",
      support: "Support",
      products: "Products",
      solutions: "Solutions",
      byUseCase: "By use case",
      byIndustry: "By industry",
      semanticLayer: "Semantic Layer",
      semanticLayerDesc: "Shared business definitions for teams and AI agents.",
      aiBi: "AI/BI",
      aiBiDesc: "AI business intelligence with reviewable answers.",
      aiChatbot: "AI Chatbot",
      aiChatbotDesc: "Ask, follow up and inspect analysis in your browser.",
      ontology: "Ontology for AI Agents",
      ontologyDesc: "Connect business concepts and relationships to data.",
      composableAnalytics: "Composable Analytics",
      composableAnalyticsDesc: "Build adaptable views from shared metric definitions.",
      retailAnalytics: "Retail Analytics",
      retailAnalyticsDesc: "Review customer margin, returns and loyalty eligibility.",
      manufacturingAnalytics: "Manufacturing Analytics",
      manufacturingAnalyticsDesc: "Investigate delivery gaps with shared metrics and source records.",
      financialServices: "Financial Services",
      financialServicesDesc: "Explore payment metrics, settlement differences and access scope.",
      integrations: "Integrations",
      pricing: "Pricing",
      blog: "Blog",
      resources: "Resources",
      community: "Community",
      docs: "Docs",
      github: "GitHub",
      slack: "Slack",
      menu: "Menu",
      getStarted: "Get started",
      getStartedFree: "Get started — free",
      switchTo: "中文",
      switchAria: "Change language",
      language: "Language",
    },
    footer: {
      navigation: "Footer navigation",
      allDatabases: "All Databases",
      apacheDisclaimer: {
        project: "Apache Ossie (incubating)",
        afterProject: " is a project in the Apache Incubator at the ",
        foundation: "Apache Software Foundation (ASF)",
        afterFoundation: ". Incubation involves reviewing community and governance practices; it is not an assessment of code maturity or stability, and the project has not yet received full ASF endorsement. Apache and Apache Ossie are trademarks of the ASF. Datus and DOSI are independent products and are not endorsed by the ASF.",
      },
      semanticConverter: "Semantic Model Converter",
      apacheOssieGuide: "Apache Ossie Guide",
      cookiePolicy: "Cookie Policy",
      privacyPolicy: "Privacy Statement",
      termsOfService: "Terms of Service",
      cookieSettings: "Cookie Settings",
      tagline:
        "Trusted enterprise data context for AI agents. Business-aware. Agent-native. Audit-ready.",
      products: "Products",
      resources: "Resources",
      company: "Company",
      integrations: "Integrations",
      pricing: "Pricing",
      blog: "Blog",
      glossary: "Glossary",
      faq: "FAQ",
      docs: "Docs",
      contact: "Contact",
      github: "GitHub",
      linkedin: "LinkedIn",
      x: "X",
      youtube: "YouTube",
      community: "Community",
      trustCenter: "Trust Center",
      support: "Support & Help",
      security: "Security & Privacy",
      rights: "DatusAI, Inc.",
    },
    products: {
      cli: "Datus Agent",
      cliDesc: "Open source — helps build reviewable semantic models.",
      dosi: "DOSI",
      dosiDesc: "Executes compatible Apache Ossie models.",
      vscode: "VS Code Extension",
      vscodeDesc: "Bring context and agents into your editor.",
      studio: "Datus Studio",
      studioDesc: "Explore shared business context with your team.",
      enterprise: "Enterprise",
      enterpriseDesc: "Shared context, governance, long-running agents.",
      superset: "Apache Superset",
      tableau: "Tableau (experimental)",
      allIntegrations: "All Integrations",
      allIntegrationsDesc: "Storage, semantic, BI, MCP, skills, tracing.",
      databases: "Databases",
      databasesDesc: "SQLite, Postgres, Snowflake, Spark…",
      models: "Models",
      modelsDesc: "OpenAI, Claude, Gemini, DeepSeek…",
    },
    faq: {
      eyebrow: "FAQ",
      heading: "Frequently asked questions",
    },
    common: {
      tryStudio: "Get Started Free",
      claudeGuide: "Use Claude Code with DOSI",
      bookDemo: "Book a demo",
      demoTitle: "Talk to Datus about your use case.",
      demoLead: "Explore your data questions, deployment needs and next steps with our team.",
      capabilities: "Capabilities",
      whatYouGet: "What you get",
      quickstart: "Quickstart",
      pauseAnimation: "Pause animation",
      playAnimation: "Play animation",
    },
    form: {
      fullName: "Full name *",
      company: "Company *",
      workEmail: "Work email *",
      dataStack: "Which data platforms does your team use?",
      optional: "(optional)",
      problem: "What are you trying to solve? (optional)",
      submit: "Request a meeting",
      submitting: "Sending…",
      thanks: "Thanks — we'll be in touch",
      thanksBody: "We typically respond within one business day. Or email ",
      thanksBodyEmailSuffix: ".",
      genericError: "Something went wrong. Try again.",
      other: "Other",
      close: "Close",
      cancel: "Cancel",
      dialogTitle: "Contact us about Enterprise & BYOC",
      dialogLead:
        "Tell us a little about your team and what you're trying to do. We'll get back within one business day.",
      dialogThanksBody:
        "We typically respond within one business day. In the meantime, feel free to email ",
      role: "Role / title",
      message: "What are you trying to do?",
      messagePlaceholder: "Stack, scale, timeline, anything we should know…",
    },
    osiTool: {
      loadExample: "Load example",
      loadInvalid: "Load invalid",
      clear: "Clear",
      placeholder: "Paste your MetricFlow YAML here…",
      inputAria: "MetricFlow YAML input",
      oversize: "Input is over 200 KB — trimmed for browser-side processing.",
      toolsAria: "OSI Playground tools",
      validator: "Validator",
      converter: "Converter",
      diff: "Diff",
      copy: "Copy",
      copied: "Copied",
      download: "Download",
      mapped: "mapped",
      renamed: "renamed",
      diffLines: "lines",
      yamlError: "✗ YAML error",
      invalidRoot: "✗ Invalid root",
      validOsi: "✓ Valid OSI",
      conforms: "This document conforms to the OSI v{version} core schema (subset).",
      issue: "issue",
      issues: "issues",
      conversionFailed: "✗ Conversion failed",
      droppedFields: "Dropped fields:",
      diffEmpty: "Paste a MetricFlow YAML on the left to see the line-by-line diff.",
    },
    interfaceMatrix: {
      heading: "Pick the Interface That Fits Your Team",
      lead: "Four surfaces. One agent. Pick the one that fits your team.",
      youAreHere: "You are here",
      starOnGitHub: "Star on GitHub",
      cli: "CLI",
      cliBlurb: "Explore data, build context, and ship SQL from the terminal.",
      chatbot: "Web Chatbot",
      chatbotBlurb: "Chat with subagents from a browser — zero install.",
      api: "API Server",
      apiBlurb: "Consume data services via REST — language agnostic.",
      mcp: "MCP Server",
      mcpBlurb: "Plug into Claude Desktop, Cursor, and any MCP client.",
    },
  },
  zh: {
    newsletter: {"name": "DatusAI Newsletter", "lead": "获取业务上下文的行业洞察、活动资讯与 Datus 产品更新。", "email": "邮箱地址", "subscribe": "订阅邮件", "consent": "订阅后将收到 DatusAI Newsletter，可随时通过邮件中的链接退订。", "privacyBefore": "我们使用 Buttondown 管理订阅。详情见", "privacy": "隐私声明", "privacyAfter": "。", "menuLabel": "邮件订阅", "compactNotice": "由 Buttondown 管理，可随时退订。"},
    policyUpdated: "最后更新",
    whitepaper: "语义层白皮书",
    guide: {
      title: "面向 Agent 的语义层选型指南",
      label: "白皮书",
      downloads: "可下载资源",
      cta: "获取白皮书",
      blogDesc: "阅读 AI 与数据领域的行业洞察和实践指南。",
      examplesDesc: "用 DOSI 在本地运行零售和跑步分析示例。",
      architecture: "对比四种架构，判断现有数仓和 BI 能否满足需求，何时需要独立语义层。",
      trust: "通过零售补货案例，了解团队如何对照 BI 报表里的指标，核验 Agent 给出的建议。",
      migration: "判断哪些模型和报表可以保留、哪些值得优先迁移，以及如何核对迁移前后的结果。",
      pilot: "借助选型决策树和零售案例规划 90 天试点，明确如何验收 Agent 的分析结果。",
    },
    theme: { toDark: "切换到深色模式", toLight: "切换到浅色模式" },
    install: { terminal: "终端", quickInstall: "快速安装", copy: "复制安装命令", copied: "已复制", failed: "复制失败，请选择命令复制", example: "示例会话" },
    nav: {
      home: "首页",
      support: "支持与帮助",
      products: "产品",
      solutions: "解决方案",
      byUseCase: "按应用场景",
      byIndustry: "按行业",
      semanticLayer: "语义层",
      semanticLayerDesc: "让团队与 AI Agent 共享业务定义。",
      aiBi: "AI/BI",
      aiBiDesc: "基于业务上下文、答案可核查的 AI 商业智能。",
      aiChatbot: "AI Chatbot",
      aiChatbotDesc: "在浏览器中提问、追问，并核查分析依据。",
      ontology: "面向 AI Agent 的本体",
      ontologyDesc: "将业务概念与关系连接到数据。",
      composableAnalytics: "Composable Analytics",
      composableAnalyticsDesc: "基于共享指标定义，快速组合不同分析视图。",
      retailAnalytics: "零售分析",
      retailAnalyticsDesc: "分析客户利润、退货与会员候选人群。",
      manufacturingAnalytics: "制造业分析",
      manufacturingAnalyticsDesc: "用共享指标与源记录调查交付差异。",
      financialServices: "金融服务",
      financialServicesDesc: "核查支付指标、结算差额与访问范围。",
      integrations: "集成",
      pricing: "定价",
      blog: "博客",
      resources: "资源",
      community: "社区",
      docs: "文档",
      github: "GitHub",
      slack: "Slack",
      menu: "菜单",
      getStarted: "开始使用",
      getStartedFree: "免费开始使用",
      switchTo: "English",
      switchAria: "切换语言",
      language: "语言",
    },
    footer: {
      navigation: "页脚导航",
      allDatabases: "全部数据库",
      apacheDisclaimer: {
        project: "Apache Ossie（孵化中）",
        afterProject: "是 ",
        foundation: "Apache 软件基金会（ASF）",
        afterFoundation: "旗下 Apache Incubator 中的项目。孵化过程涉及对社区和治理机制的审核，不代表对代码成熟度或稳定性的评价，也不表示该项目已获得 ASF 的全面认可。Apache 和 Apache Ossie 是 ASF 的商标。Datus 和 DOSI 是独立产品，未获 ASF 认可或背书。",
      },
      semanticConverter: "语义模型转换器",
      apacheOssieGuide: "Apache Ossie 指南",
      cookiePolicy: "Cookie 政策",
      privacyPolicy: "隐私声明",
      termsOfService: "服务条款",
      cookieSettings: "Cookie 设置",
      tagline:
        "为 AI Agent 提供可信的企业数据上下文。理解业务、面向 Agent、可供审查。",
      products: "产品",
      resources: "资源",
      company: "公司",
      integrations: "集成",
      pricing: "定价",
      blog: "博客",
      glossary: "术语表",
      faq: "常见问题",
      docs: "文档",
      contact: "联系我们",
      github: "GitHub",
      linkedin: "LinkedIn",
      x: "X",
      youtube: "YouTube",
      community: "社区",
      trustCenter: "信任中心",
      support: "支持与帮助",
      security: "安全与隐私",
      rights: "DatusAI, Inc.",
    },
    products: {
      cli: "Datus Agent",
      cliDesc: "开源，辅助构建可供团队审核的语义模型。",
      dosi: "DOSI",
      dosiDesc: "执行兼容 Apache Ossie 的语义模型。",
      vscode: "VS Code 插件",
      vscodeDesc: "把上下文和 Agent 带进你的编辑器。",
      studio: "Datus Studio",
      studioDesc: "与团队一起探索共享的业务上下文。",
      enterprise: "企业版",
      enterpriseDesc: "共享上下文、治理能力、长时运行 Agent。",
      superset: "Apache Superset",
      tableau: "Tableau（实验性）",
      allIntegrations: "全部集成",
      allIntegrationsDesc: "存储、语义层、BI、MCP、Skills、链路追踪。",
      databases: "数据库",
      databasesDesc: "SQLite、Postgres、Snowflake、Spark…",
      models: "模型",
      modelsDesc: "OpenAI、Claude、Gemini、DeepSeek…",
    },
    faq: {
      eyebrow: "常见问题",
      heading: "常见问题",
    },
    common: {
      tryStudio: "免费开始使用",
      claudeGuide: "通过 DOSI 在 Claude Code 中分析数据",
      bookDemo: "预约演示",
      demoTitle: "与 Datus 团队聊聊你的业务场景。",
      demoLead: "一起了解数据问题、部署需求与适合团队的下一步。",
      capabilities: "核心能力",
      whatYouGet: "你能得到什么",
      quickstart: "快速开始",
      pauseAnimation: "暂停动态",
      playAnimation: "播放动态",
    },
    form: {
      fullName: "姓名 *",
      company: "公司 *",
      workEmail: "工作邮箱 *",
      additionalContact: {
        phone: "电话号码",
        phoneHint: "请至少输入 6 位数字，可包含国际区号、空格、括号和连字符。",
        wechat: "微信号",
        notice: "我们通过 Formspree 接收你的联系方式，用于跟进本次咨询。",
      },
      dataStack: "团队目前使用哪些数据平台？",
      optional: "（选填）",
      problem: "你想解决什么问题？（选填）",
      submit: "预约沟通",
      submitting: "提交中…",
      thanks: "感谢——我们会尽快联系你",
      thanksBody: "我们通常在一个工作日内回复。也可以直接发邮件到 ",
      thanksBodyEmailSuffix: "。",
      genericError: "出了点问题，请重试。",
      submissionErrors: {
        unconfigured: "当前页面未配置收件地址，表单未发送。请通过邮件联系我们。",
        rateLimit: "提交过于频繁，请稍后再试或发邮件联系我们。",
        invalid: "提交未通过校验，请核对填写的信息后再试。",
        unavailable: "暂时无法提交，请稍后再试或发邮件联系我们。",
        rejected: "接收服务未接受本次提交，请核对信息或发邮件联系我们。",
        unconfirmed: "未收到提交确认。为避免重复提交，请通过邮件联系我们核实。",
      },
      other: "其他",
      close: "关闭",
      cancel: "取消",
      dialogTitle: "咨询企业版与 BYOC",
      dialogLead: "简单说说你的团队和想解决的问题，我们会在一个工作日内回复。",
      dialogThanksBody: "我们通常在一个工作日内回复。在此期间，也欢迎直接发邮件到 ",
      role: "职位 / 头衔",
      message: "你想做什么？",
      messagePlaceholder: "技术栈、规模、时间节点，任何你觉得我们该知道的…",
    },
    osiTool: {
      loadExample: "载入示例",
      loadInvalid: "载入错误示例",
      clear: "清空",
      placeholder: "把你的 MetricFlow YAML 贴到这里…",
      inputAria: "MetricFlow YAML 输入框",
      oversize: "输入超过 200 KB——已截断以便在浏览器端处理。",
      toolsAria: "OSI Playground 工具",
      validator: "校验器",
      converter: "转换器",
      diff: "差异对比",
      copy: "复制",
      copied: "已复制",
      download: "下载",
      mapped: "个字段已映射",
      renamed: "个字段已重命名",
      diffLines: "行",
      yamlError: "✗ YAML 解析出错",
      invalidRoot: "✗ 根节点不合法",
      validOsi: "✓ OSI 校验通过",
      conforms: "该文档符合 OSI v{version} 核心 schema（子集）。",
      issue: "个问题",
      issues: "个问题",
      conversionFailed: "✗ 转换失败",
      droppedFields: "被丢弃的字段：",
      diffEmpty: "在左侧贴入 MetricFlow YAML，即可看到逐行差异。",
    },
    interfaceMatrix: {
      heading: "挑一个适合你团队的入口",
      lead: "四种入口，同一个 Agent。挑最适合你团队的那个。",
      youAreHere: "当前页面",
      starOnGitHub: "在 GitHub 上 Star",
      cli: "CLI",
      cliBlurb: "在终端里探索数据、构建上下文并交付 SQL。",
      chatbot: "Web Chatbot",
      chatbotBlurb: "在浏览器里和子代理对话——零安装。",
      api: "API Server",
      apiBlurb: "通过 REST 调用数据服务——与语言无关。",
      mcp: "MCP Server",
      mcpBlurb: "接入 Claude Desktop、Cursor 及任意 MCP 客户端。",
    },
  },
};

/** Local website implementation of the Semantic Model Conversion Workbench. */
export const SEMANTIC_CONVERTER_UI = {
  "en": {
    "automatic": "Automatic",
    "base_hint": "Leave empty to infer the root dataset from relationships.",
    "relationship_dataset_hint": "Check the relationship’s from and to values. Each must match a dataset name in your source model.",
    "blocked_hint": "Export is blocked. Resolve the diagnostics and convert again.",
    "catalog_failed": "Unable to load conversion targets.",
    "invalid_link": "Some selections in this link are unavailable or incompatible. Supported defaults have been selected.",
    "configuration": "Conversion Settings",
    "conversion_failed": "Conversion failed. Check the backend connection and retry.",
    "convert": "Convert",
    "converting": "Converting the current snapshot…",
    "diagnostics_total": "Diagnostics ({{total}})",
    "dialect_hint": "Selects an existing SQL expression; does not translate warehouse SQL.",
    "discard": "Discard",
    "discard_hint": "Unsaved conversion files and their edits will be discarded.",
    "discard_title": "Discard Temporary Results?",
    "download": "Download Locally",
    "download_failed": "Unable to prepare the download. Please retry.",
    "empty": "Choose a target and convert to preview temporary files.",
    "files": "Files",
    "files_total": "Files: {{total}}",
    "no_files": "No output files. Open Diagnostics for details.",
    "options": {
      "base_dataset": "Base Dataset",
      "data_source_id": "Data Source ID",
      "data_source_name": "Connection Name",
      "database": "Database",
      "model_name": "Model",
      "powerbi_item_id": "Fabric Item ID",
      "powerbi_workspace_id": "Fabric Workspace ID",
      "sql_dialect": "Preferred SQL Dialect"
    },
    "result_details": "About These Files",
    "retry": "Retry",
    "review_hint": "Files were generated with warnings. Review the diagnostics before using them.",
    "select_model": "Select a model",
    "snapshot_hint": "Conversion uses the file content at the moment you click Convert, including unsaved source edits.",
    "source_too_large": "Source exceeds the 1 MiB UTF-8 limit.",
    "status": {
      "blocked": "Blocked",
      "partial": "Needs Review",
      "success": "Success"
    },
    "target": "Target Platform",
    "target_notes": "Target Format Notes",
    "title": "Conversion Workbench",
    "validation_hint": "Target import and execution still need verification.",
    "source": "Source YAML",
    "source_placeholder": "Paste an Ossie or Dosi semantic model YAML, or load an example above.",
    "source_empty": "Enter a semantic model or load an example before converting.",
    "examples": "Try an Apache Ossie Example",
    "choose_example": "Choose an example…",
    "upload": "Upload YAML",
    "replace_title": "Replace the Source and Results?",
    "replace_files_title": "Replace Source Files?",
    "replace_files_hint": "The affected input files will be replaced. Existing conversion results remain available until you convert again.",
    "replace_hint": "This replaces the current source or format and discards temporary results in this direction. Download anything you want to keep first.",
    "replace": "Replace",
    "cancel": "Cancel",
    "cancel_conversion": "Cancel Conversion",
    "temporary": "Temporary",
    "temporary_hint": "Generated files and edits stay in this page until discarded or closed. Download them to keep a local copy.",
    "privacy_hint": "Clicking Convert sends the current source files to Datus servers. No warehouse connection or SQL execution is performed.",
    "snapshot_changed": "The source or settings have changed. These files belong to the previous conversion snapshot.",
    "rate_limited": "Too many requests. Wait a minute and retry.",
    "unavailable": "The conversion service is unavailable. Please retry shortly.",
    "file_type": "Choose a .yml or .yaml text file.",
    "upload_failed": "Unable to read this file. Try pasting the YAML instead.",
    "source_link": "View Original Example",
    "source_link_hint": "Upstream Apache fixtures for export; authored vendor examples for import. Target execution is not verified.",
    "retail_hint": "The retail example intentionally produces warnings for its suggested Snowflake target.",
    "editor_loading": "Loading editor…",
    "editor_failed": "The editor could not load. You can still view and edit the file as text.",
    "input_status": "Input",
    "results_status": "Results",
    "export_blocked": "This result cannot be downloaded until its diagnostics are resolved.",
    "import_direction": "Import to Ossie",
    "export_direction": "Export from Ossie",
    "source_platform": "Source Platform",
    "source_files": "Source Files",
    "choose_source_file": "Choose Source File",
    "add_files": "Add Files",
    "choose_files": "Choose Files",
    "choose_folder": "Choose Folder",
    "paste_code": "Paste Code",
    "paste_title": "Add a Source File",
    "relative_path": "Relative File Path",
    "source_code": "YAML / JSON",
    "add_file": "Add File",
    "remove_source": "Remove Selected Source File",
    "add_source_hint": "Upload files, paste code, or select an example to begin.",
    "source_notes": "Source Format Notes",
    "import_unavailable": "This service does not expose model import yet. Retry after the service has been upgraded.",
    "import_catalog_failed": "Unable to load import formats. Check the connection or try again shortly.",
    "export_only": "Export Only",
    "import_empty": "Choose a source platform and convert to preview Ossie YAML.",
    "invalid_bundle": "Use at most 50 files and 1 MiB total UTF-8 content including paths. Paths must be unique, safe and relative.",
    "reading": "Reading source files…",
    "bundle_hint": "Source files stay in memory. Upload all referenced files together.",
    "import_snapshot_hint": "Conversion uses all source files and current settings at the moment you click Convert, including unsaved edits.",
    "import_validation_hint": "Validate SQL expressions, relationships and metric results in an Ossie-compatible runtime before production use.",
    "optional": "Optional",
    "fixed_target": "Apache Ossie",
    "import_examples": "Try a Vendor Model Example",
    "example": "Example",
    "import_labels": {
      "cube": "Cube · Commerce (3 files)",
      "omni": "Omni · Sales (4 files)",
      "dbt": "dbt · Compiled Semantic Manifest",
      "microsoft": "Power BI · Offline BIM (Needs Review)"
    },
    "import_options": {
      "model_name": "Model Name",
      "view": "View",
      "topic": "Topic",
      "sql_dialect": "Source SQL Dialect"
    },
    "import_option_hints": {
      "view": "Select a Cube view when the input contains more than one.",
      "topic": "Select an Omni topic when the input contains more than one.",
      "sql_dialect": "Describes the input expressions; does not translate SQL."
    }
  },
  "zh": {
    "automatic": "自动",
    "base_hint": "留空时根据关联关系自动推断主数据集。",
    "relationship_dataset_hint": "请核对这条关联的 from 和 to，两端名称都要与源模型中定义的数据集名称一致。",
    "blocked_hint": "转换结果不可用，请处理诊断问题后重新转换。",
    "catalog_failed": "无法加载转换目标列表。",
    "invalid_link": "链接中的部分选项不可用或不匹配，已改用支持的默认选项。",
    "configuration": "转换配置",
    "conversion_failed": "转换请求失败，请检查后端连接后重试。",
    "convert": "转换",
    "converting": "正在转换当前内容快照…",
    "diagnostics_total": "诊断（{{total}}）",
    "dialect_hint": "优先选择已有方言表达式，不改写数据库 SQL。",
    "discard": "丢弃",
    "discard_hint": "尚未保存的转换文件及其编辑将被丢弃。",
    "discard_title": "丢弃临时结果？",
    "download": "下载到本地",
    "download_failed": "准备下载失败，请重试。",
    "empty": "选择目标平台并转换，在此预览临时文件。",
    "files": "文件",
    "files_total": "文件数：{{total}}",
    "no_files": "未生成文件，请打开诊断查看原因。",
    "options": {
      "base_dataset": "主数据集",
      "data_source_id": "数据源 ID",
      "data_source_name": "连接名称",
      "database": "数据库",
      "model_name": "模型",
      "powerbi_item_id": "Fabric 项目 ID",
      "powerbi_workspace_id": "Fabric 工作区 ID",
      "sql_dialect": "优先 SQL 方言"
    },
    "result_details": "文件说明",
    "retry": "重试",
    "review_hint": "已生成文件，使用前请检查转换诊断。",
    "select_model": "选择一个模型",
    "snapshot_hint": "转换使用点击按钮时的文件内容快照，包括源文件尚未保存的编辑。",
    "source_too_large": "源文件超过 1 MiB UTF-8 大小限制。",
    "status": {
      "blocked": "已阻断",
      "partial": "需检查",
      "success": "成功"
    },
    "target": "目标平台",
    "target_notes": "目标格式说明",
    "title": "转换工作台",
    "validation_hint": "仍需在目标平台验证文件导入和实际执行。",
    "source": "原始 YAML",
    "source_placeholder": "粘贴 Ossie 或 Dosi 语义模型 YAML，或从上方加载样例。",
    "source_empty": "请输入语义模型或加载样例后再转换。",
    "examples": "试用 Apache Ossie 样例",
    "choose_example": "选择样例…",
    "upload": "上传 YAML",
    "replace_title": "替换源文件与结果？",
    "replace_files_title": "替换源文件？",
    "replace_files_hint": "对应的输入文件将被替换。已有转换结果会保留，直到你再次转换。",
    "replace_hint": "这会替换当前方向的输入或格式，并丢弃临时转换结果。请先下载需要保留的内容。",
    "replace": "替换",
    "cancel": "取消",
    "cancel_conversion": "取消转换",
    "temporary": "临时文件",
    "temporary_hint": "生成的文件及编辑内容仅保留在当前页面，丢弃或关闭后清除。请下载到本地以保留副本。",
    "privacy_hint": "点击转换时，当前源文件将发送至 Datus 服务器；不会连接数据仓库或执行 SQL。",
    "snapshot_changed": "输入或配置已更改。当前文件来自上一次转换时的内容快照。",
    "rate_limited": "请求过于频繁，请稍后重试。",
    "unavailable": "转换服务暂时不可用，请稍后重试。",
    "file_type": "请选择 .yml 或 .yaml 文本文件。",
    "upload_failed": "无法读取文件，请尝试直接粘贴 YAML。",
    "source_link": "查看原始样例",
    "source_link_hint": "导出样例来自 Apache 测试文件，导入样例为编写的测试定义；未验证目标运行效果。",
    "retail_hint": "零售样例转换至建议的 Snowflake 目标时会产生预期的警告。",
    "editor_loading": "正在加载编辑器…",
    "editor_failed": "编辑器加载失败，仍可通过文本框查看和编辑文件。",
    "input_status": "输入",
    "results_status": "结果",
    "export_blocked": "请先解决诊断问题，再下载当前结果。",
    "import_direction": "导入 Ossie",
    "export_direction": "从 Ossie 导出",
    "source_platform": "来源平台",
    "source_files": "源文件",
    "choose_source_file": "选择源文件",
    "add_files": "添加文件",
    "choose_files": "选择文件",
    "choose_folder": "选择文件夹",
    "paste_code": "粘贴代码",
    "paste_title": "添加源文件",
    "relative_path": "相对文件路径",
    "source_code": "YAML / JSON",
    "add_file": "添加文件",
    "remove_source": "移除当前源文件",
    "add_source_hint": "上传文件、粘贴代码或选择样例即可开始。",
    "source_notes": "来源格式说明",
    "import_unavailable": "当前服务尚未开放模型导入接口，请在服务升级后重试。",
    "import_catalog_failed": "无法加载导入格式，请检查网络连接或稍后重试。",
    "export_only": "仅支持导出",
    "import_empty": "选择来源平台并转换，在此预览 Ossie YAML。",
    "invalid_bundle": "最多支持 50 个文件，UTF-8 内容与路径合计不超过 1 MiB。路径须为安全且不重复的相对路径。",
    "reading": "正在读取源文件…",
    "bundle_hint": "源文件仅保留在内存中，请一并上传所有被引用的文件。",
    "import_snapshot_hint": "转换使用点击按钮时所有源文件与配置的内容快照，包括尚未保存的编辑。",
    "import_validation_hint": "用于生产前，请在兼容 Ossie 的运行时核验 SQL 表达式、关系与指标结果。",
    "optional": "可选",
    "fixed_target": "Apache Ossie",
    "import_examples": "试用其他平台模型样例",
    "example": "样例",
    "import_labels": {
      "cube": "Cube · 电商（3 个文件）",
      "omni": "Omni · 销售（4 个文件）",
      "dbt": "dbt · 已编译语义 Manifest",
      "microsoft": "Power BI · 离线 BIM（需检查）"
    },
    "import_options": {
      "model_name": "模型名称",
      "view": "视图",
      "topic": "主题",
      "sql_dialect": "源 SQL 方言"
    },
    "import_option_hints": {
      "view": "输入包含多个 Cube 视图时，选择要使用的视图。",
      "topic": "输入包含多个 Omni 主题时，选择要使用的主题。",
      "sql_dialect": "说明输入表达式所用方言，不进行 SQL 翻译。"
    }
  }
};

/** Shared interaction labels for homepage product and evidence walkthroughs. */
export const HOME_WALKTHROUGH_UI:Record<Locale,{pause:string;play:string;selectLayer:string;inspect:string;close:string;next:string}>={
 en:{pause:'Pause automatic steps',play:'Play automatic steps',selectLayer:'Explore the connected layers',inspect:'Explore the product walkthrough',close:'Close product walkthrough',next:'Next step'},
 zh:{pause:'暂停自动切换',play:'播放自动步骤',selectLayer:'查看相连的业务上下文',inspect:'查看产品流程演示',close:'关闭产品流程演示',next:'下一步'},
};

/** Result guidance shared by every converter direction and locale. */
export const SEMANTIC_CONVERTER_NEXT_STEPS: Record<Locale, {
  title: Record<'success' | 'partial' | 'blocked' | 'stale' | 'empty', string>;
  importBody: string; exportBody: string; blockedBody: string; staleBody: string; emptyBody: string;
  workflow: string; demo: string; diagnostics: string; newTab: string;
}> = {
  en: {
    title: {
      success: 'Conversion complete. Check a business metric next.',
      partial: 'Review the warnings before reusing these definitions.',
      blocked: 'Resolve the conversion issues before continuing.',
      stale: 'Convert the updated source before reviewing it.',
      empty: 'Review the result before continuing.',
    },
    importBody: 'Download the generated model, review expressions and relationships, and compare one metric with a trusted result. Recheck access rules in the target runtime.',
    exportBody: 'Download the files, review target-specific expressions and access rules, and verify a representative result in the destination platform.',
    blockedBody: 'Open the diagnostics, adjust the source or settings, and convert again. Discuss complex mappings with the Datus team if you need help.',
    staleBody: 'These files belong to an earlier source or configuration. Convert again to review the current version.',
    emptyBody: 'No output files were returned. Check the diagnostics and source settings before retrying, or discuss a complex mapping with the Datus team.',
    workflow: 'See the Datus model review workflow',
    demo: 'Discuss your model migration',
    diagnostics: 'Review diagnostics',
    newTab: ' (opens in a new tab)',
  },
  zh: {
    title: {
      success: '格式转换完成，接下来核对一个业务指标。',
      partial: '复用这些定义前，先检查转换警告。',
      blocked: '先处理转换问题，再继续使用。',
      stale: '先重新转换，再审核更新后的定义。',
      empty: '先检查转换结果，再继续使用。',
    },
    importBody: '下载生成的模型，审核表达式与关联，并将一个指标与可信结果对账。还需在目标运行时核查权限规则。',
    exportBody: '下载文件，审核目标平台的表达式与权限规则，再在目标平台验证一个有代表性的指标结果。',
    blockedBody: '查看诊断，调整源文件或配置后重新转换。如果映射较复杂，可以与 Datus 团队沟通。',
    staleBody: '这些文件来自之前的源文件或配置。请重新转换，再审核当前版本。',
    emptyBody: '没有返回产物文件。请检查诊断与源文件配置后重试；如果映射较复杂，也可以与 Datus 团队沟通。',
    workflow: '了解 Datus 的模型审核流程',
    demo: '沟通模型迁移需求',
    diagnostics: '查看转换诊断',
    newTab: '（在新标签页打开）',
  },
};

export const GROWTH_UI = {
  "en": {
    "embeddedNav": "Embedded Analytics",
    "embeddedDesc": "Deliver analysis inside your business application.",
    "templatesNav": "Report Templates",
    "templatesDesc": "Open, inspect and adapt runnable HTML reports.",
    "openExample": "Open the reference application",
    "download": "Download the runnable pack",
    "dashboard": "Dashboard",
    "report": "Investigation report",
    "application": "Application",
    "source": "Model and query snapshot",
    "galleryLink": "Explore the templates",
    "talk": "Discuss your embedded workflow",
    "build": "Start in Datus Studio",
    "sampleNote": "Fictional sample · captured results · no live warehouse query",
    "frameTitle": "Lakeshore Retail reference preview",
    "downloadDetails": "Inspect the pack and source files",
    "faq": "Questions before you embed",
    "readme": "Setup and reuse notes",
    "model": "Semantic model",
    "data": "Query results + SQL",
    "docs": "Dashboard guide",
    "reportDocs": "HTML report guide",
    "related": "Continue exploring",
    "allTemplates": "All report templates",
    "selection": "Choose a view",
    "githubProject": "View project on GitHub",
    "runPrompt": "Run locally with DOSI",
    "viewPrompt": "View run prompt",
    "agentPrompt": "Prompt for your coding Agent",
    "cliCommands": "Or use the CLI commands",
    "installDosi": "Install DOSI CLI",
    "metricNext": "Show next metric",
    "metricShuffleHint": "Click a card to shuffle",
    "metricPosition": "Metric position",
    "copy": "Copy",
    "copied": "Copied",
    "exploreDemo": "Explore demo",
    "preview": "Interactive preview",
    "whatInside": "What you can explore",
    "runLocal": "Run this example locally",
    "requirements": "DOSI CLI · local DuckDB · editable HTML",
    "businessQuestion": "The question behind the view",
    "modelContract": "Shared definitions",
    "adapt": "Adapt it to your workflow",
    "field": "Metric or relationship",
    "meaning": "What it means here",
    "moreTemplates": "More templates to explore",
    "tryTemplate": "Run this template",
    "scenario": "Use case",
    "relatedResources": "Related resources",
    "runnerMetric": "Running distance",
    "retailMetric": "Shared retail metrics",
    "templateFaq": "Template questions",
    "detailCta": "Bring this pattern to your own data.",
    "detailCtaBody": "Use reviewed definitions to build an analysis your team can inspect, adapt and reuse.",
    "catalogQuick": "Quick start",
    "catalogQuickBody": "Choose a template for its copyable Agent prompt. The full demo page includes the preview, metric context and setup notes.",
    "dataSources": "Connect your data",
    "dataSourcesBody": "Start with a supported source, review its business definitions, and keep the data access path explicit.",
    "viewSources": "View supported databases",
    "embedCode": "A minimal reference embed",
    "embedCodeNote": "This iframe loads a public sample snapshot. Use the published product access flow for a protected live view.",
    "securityLink": "Review security and access",
    "heroWorkspace": "Lakeshore Operations",
    "embeddedFrameTitle": "Lakeshore branded workspace with an embedded operating dashboard",
    "heroBadge": "Your app + Datus",
    "viewDemo": "Explore the reference app"
  },
  "zh": {
    "embeddedNav": "嵌入式分析",
    "embeddedDesc": "把分析体验交付到业务应用中。",
    "templatesNav": "报表模板",
    "templatesDesc": "打开、核查并改造可运行的 HTML 报告。",
    "openExample": "打开参考应用",
    "download": "下载可运行参考包",
    "dashboard": "经营看板",
    "report": "调查报告",
    "application": "业务应用",
    "source": "模型与查询快照",
    "galleryLink": "浏览报表模板",
    "talk": "沟通嵌入式分析需求",
    "build": "开始使用 Datus Studio",
    "sampleNote": "虚构示例 · 已采集的结果 · 不执行在线数仓查询",
    "frameTitle": "Lakeshore Retail 参考预览",
    "downloadDetails": "查看参考包与源文件",
    "faq": "嵌入前的常见问题",
    "readme": "运行与改造说明",
    "model": "语义模型",
    "data": "查询结果与 SQL",
    "docs": "Dashboard 指南",
    "reportDocs": "HTML 报告指南",
    "related": "继续了解",
    "allTemplates": "全部报表模板",
    "selection": "选择视图",
    "githubProject": "在 GitHub 查看项目",
    "runPrompt": "用 DOSI 在本地运行",
    "viewPrompt": "查看运行提示词",
    "agentPrompt": "交给编程 Agent 的提示词",
    "cliCommands": "或使用 CLI 命令",
    "installDosi": "安装 DOSI CLI",
    "metricNext": "查看下一个指标",
    "metricShuffleHint": "点击卡片，切换下一张",
    "metricPosition": "当前指标位置",
    "copy": "复制",
    "copied": "已复制",
    "exploreDemo": "查看 Demo",
    "preview": "交互预览",
    "whatInside": "可以体验什么",
    "runLocal": "在本地运行这个示例",
    "requirements": "DOSI CLI · 本地 DuckDB · 可编辑 HTML",
    "businessQuestion": "视图要回答的问题",
    "modelContract": "共享业务定义",
    "adapt": "用于自己的工作流程",
    "field": "指标或关系",
    "meaning": "在示例中的含义",
    "moreTemplates": "继续体验其他模板",
    "tryTemplate": "运行这个模板",
    "scenario": "适用场景",
    "relatedResources": "延伸阅读",
    "runnerMetric": "跑步距离",
    "retailMetric": "共享零售指标",
    "templateFaq": "模板常见问题",
    "detailCta": "把这个模式用于自己的数据。",
    "detailCtaBody": "基于已审阅定义构建可核查、可改造、可复用的分析。",
    "catalogQuick": "快速运行",
    "catalogQuickBody": "选择模板，复制给 Agent 的提示词。独立 Demo 页面提供完整预览、指标上下文与运行说明。",
    "dataSources": "连接你的数据",
    "dataSourcesBody": "从受支持的数据源开始，审阅业务定义，并明确数据访问路径。",
    "viewSources": "查看支持的数据库",
    "embedCode": "最小参考嵌入示例",
    "embedCodeNote": "这个 iframe 加载公开示例快照。受保护的在线视图应使用产品发布与访问流程。",
    "securityLink": "了解安全与访问控制",
    "heroWorkspace": "Lakeshore 运营工作台",
    "embeddedFrameTitle": "Lakeshore 品牌业务页面与嵌入式经营看板",
    "heroBadge": "业务应用 + Datus",
    "viewDemo": "体验参考应用"
  }
};

export const LAKESHORE_VIDEO_UI = {
  en: { label: 'Lakeshore Retail · Sample data', language: 'English demo', watch: 'Watch on YouTube' },
  zh: { label: 'Lakeshore Retail · 模拟数据', language: '英文演示', watch: '在 YouTube 观看' },
};
