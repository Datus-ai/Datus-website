import type { Locale } from '../../../i18n/config';

const en = {
  "eyebrow": "Datus + Tableau",
  "status": "Experimental · Read-only to Tableau",
  "title": "Tableau to Agent-Native Semantic Models and HTML Dashboards",
  "lead": "Datus turns the definitions behind your Tableau data sources and dashboards into an Agent-native semantic model, then rebuilds the dashboard experience as an HTML dashboard. Your team and AI agents get one reusable definition layer, while Tableau stays a read-only source.",
  "primary": "Book a demo",
  "secondary": "Watch the 22-second demo",
  "heroNodes": [
    "Tableau data sources + dashboard definitions",
    "Agent-native semantic model",
    "Rebuilt HTML reports + dashboards",
    "Read-only to Tableau, validated against source"
  ],
  "heroLabel": "Tableau data sources and dashboard definitions become an Agent-native semantic model, then an HTML dashboard rebuilt on that model. Tableau remains read-only.",
  "heroNote": "Experimental and read-only to Tableau. The definitions become a reusable model; the layout is rebuilt as an HTML dashboard in Datus. Validate representative numbers and views before relying on the result.",
  "workflow": {
    "eyebrow": "How the path works",
    "title": "From Tableau definitions to an Agent-native semantic model.",
    "lead": "Start with one dashboard and the definitions behind it. The plugin reads the source evidence; Datus turns the definitions into an Ossie-compatible semantic model and supports the rebuilt HTML dashboard on that model.",
    "tabs": [
      "Select the source",
      "Sync + inspect",
      "Bind + preflight"
    ],
    "panels": [
      {
        "title": "Choose the site and the exact assets.",
        "body": "Discovery lists projects, workbooks, dashboards, published data sources and Prep flows. Every asset is site-scoped, so the plugin never guesses a site or widens a dashboard selection on its own.",
        "labels": [
          "Explicit site via site_content_url",
          "Workbook, dashboard and published data source IDs",
          "Confirmed project or dashboard scope"
        ],
        "code": "datus tableau status\ndatus tableau sites list\ndatus tableau dashboards list --project-id PROJECT_LUID"
      },
      {
        "title": "Snapshot definitions, SQL and dependencies.",
        "body": "The sync writes a checksummed bundle under bi_sources/tableau/ with a manifest, source graph, query provenance and object-level coverage. Retrieved source SQL stays distinct from reconstructed or derived SQL.",
        "labels": [
          "manifest.json checksums",
          "assets, dependencies, queries, coverage",
          "Offline inspect without credentials"
        ],
        "code": "datus tableau sync run \\\n  --dashboard-id 'dashboard:WORKBOOK_LUID:DASHBOARD_NAME'\ndatus tableau sync inspect bi_sources/tableau/SNAPSHOT --summary"
      },
      {
        "title": "Check explicit DOSI bindings before any rebuild.",
        "body": "The offline rebuild preflight verifies the bundle and checks supplied bindings and a metric catalogue discovered from DOSI. It prints proposed artifact tool calls but runs no metric query and writes no target SQL or dashboard.",
        "labels": [
          "Bindings pin manifest SHA256 + metric identity",
          "Coverage and semantic gaps stay visible",
          "Preflight is not a render or publish"
        ],
        "code": "datus tableau rebuild \\\n  --bundle bi_sources/tableau/SNAPSHOT \\\n  --bindings bi_rebuild/bindings.json \\\n  --metric-catalog bi_rebuild/metric-catalog.json"
      }
    ],
    "note": "Explanatory workflow based on the plugin README and skill references. Site version, API availability, permissions and per-object coverage must be verified in your environment.",
    "docs": "Open the plugin README on GitHub"
  },
  "evidence": {
    "eyebrow": "Inside the source bundle",
    "title": "Evidence you can check, not a list of table names.",
    "lead": "Every selected object is recorded with the identities and gaps the plugin actually observed.",
    "cards": [
      {
        "title": "Source definitions and lineage",
        "body": "assets.json, dependencies.json, queries.json and coverage.json describe the source graph, query provenance and object-level findings. Native definitions and observed metadata stay separable from derived processing output. See which fields a dashboard calculation depends on and which definitions still need review."
      },
      {
        "title": "SQL with its provenance",
        "body": "sql/ holds retrieved source SQL, explicitly distinguished from reconstructed SQL. Unavailable runtime chart SQL, unsupported calculations and missing upstream definitions remain explicit coverage findings."
      },
      {
        "title": "Validated offline",
        "body": "With no Tableau credentials, sync inspect verifies the manifest checksums, schema, identities and dependency edges. A partial snapshot is saved for inspection and returns exit code 1; a failed update keeps the previous usable snapshot."
      }
    ],
    "inventory": "See a calculated-field inventory"
  },
  "limits": {
    "eyebrow": "Boundaries",
    "title": "What the plugin does not claim.",
    "items": [
      {
        "title": "Read-only to Tableau",
        "body": "No publish, delete, flow run or extract refresh. api call issues GET only; sync writes local workspace files."
      },
      {
        "title": "Not a complete Tableau compiler",
        "body": "LOD expressions, table and window calculations, scripts and unsupported Prep operations can block affected charts. Unsupported objects stay visible rather than approximated."
      },
      {
        "title": "Not numerical equivalence",
        "body": "Missing definitions, filtered Metadata, failed downloads and unresolved ETL dependencies are reported, not filled in. Source sync alone does not prove results match."
      },
      {
        "title": "Experimental compatibility",
        "body": "Tableau Server 2023.3+ is the design baseline. Verify your Tableau Cloud or Server version, Metadata API access and native download permissions."
      }
    ]
  },
  "workflows": {
    "eyebrow": "Pick the owning workflow",
    "title": "Context initialization and visual conversion are different jobs.",
    "lead": "Let the host skill own output selection, confirmation and acceptance; the Tableau plugin supplies source interpretation, coverage and binding evidence.",
    "cards": [
      {
        "name": "dashboard-bootstrap",
        "label": "For context initialization",
        "body": "For Reference SQL or DOSI metric context initialization alone, load dashboard-bootstrap first, then the tableau skill to select and export sources."
      },
      {
        "name": "external-bi-dashboard-conversion",
        "label": "For Datus dashboard conversion",
        "body": "For conversion into a Datus project visual dashboard, load the authorized external-bi-dashboard-conversion skill first, then tableau and its rebuild reference. If that skill is unavailable, use legacy dashboard-bootstrap only when the installed host guidance still supports visual rebuilding."
      }
    ]
  },
  "demo": {
    "eyebrow": "See it work",
    "title": "A Tableau dashboard, rebuilt and put to work in Datus.",
    "lead": "This 22-second clip from the Datus Studio November 2026 release follows a Jaffle Shop Tableau dashboard through the whole path: convert it, ask a question in chat, preview a report, and publish it to the team.",
    "video": "/images/datus-tableau-plugin/tableau-plugin-demo.mp4",
    "poster": "/images/datus-tableau-plugin/tableau-plugin-demo-poster.jpg",
    "videoTitle": "Tableau dashboard demo from the Datus Studio November 2026 release: convert to Datus in one click, explore in chat, preview the report draft, then publish it.",
    "videoCaption": "Excerpt from the Datus Studio November 2026 release (source 00:07–00:29; English interface). The same Tableau source feeds the converted model, the chat answer, and the report draft that gets published.",
    "videoFallback": "Your browser cannot play this video.",
    "steps": [
      {
        "title": "Start on the Tableau dashboard",
        "body": "The demo opens on the Jaffle Shop dashboard in Tableau: sales, orders, store and customer views. That is the source the plugin reads — the dashboard together with the metric definitions and semantic model behind it."
      },
      {
        "title": "Convert to Datus in one click",
        "body": "The converted Datus dashboard shows the same business view on a reusable semantic model. The layout is rebuilt in Datus; the model holds the definitions the report will use."
      },
      {
        "title": "Ask it in chat",
        "body": "A simple question — “Which store led net sales?” Datus answers from the converted model instead of pulling a number from a single chart."
      },
      {
        "title": "Preview the report draft",
        "body": "The result becomes a Weekly Store Brief draft: net sales, orders, daily trends and net sales by store. You can check the numbers and the visual before it goes out."
      },
      {
        "title": "Publish for the team",
        "body": "The last step publishes the report from its draft. The report and its metrics can then be reused, shared, and scheduled."
      }
    ],
    "note": "Demo excerpt from Datus Studio · November 2026, EXPLORE → BUILD. It is the happy path on a sample dashboard; a real migration still needs coverage review and number validation against your own Tableau Server."
  },
  "faqTitle": "Tableau integration questions",
  "faqs": [
    {
      "q": "Does the Tableau plugin modify my Tableau content?",
      "a": "No. The experimental plugin is read-only to Tableau: there is no publish, delete, flow run or extract refresh, and the generic api call command issues GET requests only. sync run writes a workspace-local snapshot under bi_sources/tableau/. Profile setup may write Datus configuration, not Tableau content."
    },
    {
      "q": "Does a Tableau source bundle prove numerical equivalence?",
      "a": "No. A bundle records retrieved definitions, SQL, lineage and coverage, and it is not proof of complete runtime SQL recovery or equivalent results. Missing dependencies, unsupported calculations and unavailable runtime chart SQL remain explicit. Separate metric validation, saved queries and source-result comparisons are required."
    },
    {
      "q": "Is Tableau Cloud supported, or only Tableau Server?",
      "a": "The plugin is intended for Tableau Cloud and Tableau Server with site-scoped profiles. Tableau Cloud and MFA-enabled servers require token authentication. Tableau Server 2023.3+ is the design baseline, and Metadata availability, API version and permissions must be verified per environment. No production compatibility is claimed until that target is checked."
    },
    {
      "q": "What does datus tableau rebuild actually do?",
      "a": "It is an offline, read-only evaluator. It verifies the bundle, checks explicit bindings against a metric catalogue discovered from DOSI, and prints proposed save_metric_query_template calls for the existing artifact tool. It runs no metric query and writes no target SQL or dashboard; ready_for_metric_validation only means the preflight passed."
    },
    {
      "q": "How do dashboard-bootstrap and external-bi-dashboard-conversion relate to the plugin?",
      "a": "Use dashboard-bootstrap for Reference SQL or DOSI metric context initialization, then load the tableau skill for source selection and export. Use external-bi-dashboard-conversion for conversion into a Datus project visual dashboard; it owns output choices, confirmation, metric policy and task order. The tableau skill and its rebuild reference supply native interpretation, coverage and DOSI binding preflight."
    }
  ],
  "closingTitle": "Start with one Tableau dashboard.",
  "closingLead": "Book a walkthrough and bring one dashboard. We'll show its definitions becoming an Agent-native semantic model and an HTML dashboard rebuilt on it, with the evidence and validation steps along the way.",
  "closingCta": "Book a demo",
  "relatedTitle": "Continue exploring",
  "related": [
    {
      "title": "All integrations",
      "href": "/integrations/"
    },
    {
      "title": "Apache Superset integration",
      "href": "/integrations/superset/"
    },
    {
      "title": "Semantic layer solution",
      "href": "/solutions/semantic-layer/"
    },
    {
      "title": "Tableau plugin on GitHub",
      "href": "https://github.com/Datus-ai/Datus-Plugins/tree/main/datus-tableau-plugin"
    }
  ]
};

export const TABLEAU_CONTENT: Record<Locale, typeof en> = { en, zh: {
  "eyebrow": "Datus + Tableau",
  "status": "实验性 · 对 Tableau 只读",
  "title": "把 Tableau 数据源和仪表板迁移为 Agent 原生语义模型与 HTML 看板",
  "lead": "Datus 把 Tableau 数据源和仪表板背后的定义迁移为 Agent 原生语义模型，再把仪表板体验重建为 HTML 看板。团队和 AI Agent 从此共用一套可复用的定义，Tableau 仍是只读来源。",
  "primary": "预约演示",
  "secondary": "看 22 秒演示",
  "heroNodes": [
    "Tableau 数据源 + 仪表板定义",
    "Agent 原生语义模型",
    "重建的 HTML 报告 + 看板",
    "对 Tableau 只读，并用来源验证"
  ],
  "heroLabel": "Tableau 数据源与仪表板定义变为 Agent 原生语义模型，再被重建为该模型上的 HTML 看板。Tableau 保持只读。",
  "heroNote": "实验性功能，对 Tableau 只读。定义成为可复用的模型；布局在 Datus 里重建为 HTML 看板。依赖结果前，先验证有代表性的数字与视图。",
  "workflow": {
    "eyebrow": "路径怎么工作",
    "title": "从 Tableau 定义到 Agent 原生语义模型。",
    "lead": "从一张仪表板及其背后的定义开始。插件读取来源证据；Datus 把定义转为兼容 Ossie 的语义模型，并支持在该模型上重建 HTML 看板。",
    "tabs": [
      "选择来源",
      "同步并检查",
      "绑定与预检"
    ],
    "panels": [
      {
        "title": "选择站点和确切的资产。",
        "body": "发现命令会列出项目、工作簿、看板、已发布数据源与 Prep 流程。所有资产都属于特定站点，插件不会自行猜测站点，也不会擅自扩大单张看板的选择范围。",
        "labels": [
          "通过 site_content_url 明确站点",
          "工作簿、看板与已发布数据源 ID",
          "已确认的项目或看板范围"
        ],
        "code": "datus tableau status\ndatus tableau sites list\ndatus tableau dashboards list --project-id PROJECT_LUID"
      },
      {
        "title": "快照定义、SQL 与依赖。",
        "body": "同步会在 bi_sources/tableau/ 下写入带校验和的源包，包含清单、来源图、查询来源信息与对象级覆盖情况。取回的源 SQL 与重建或派生 SQL 保持明确区分。",
        "labels": [
          "manifest.json 与校验和",
          "assets、dependencies、queries、coverage",
          "无需凭据的离线检查"
        ],
        "code": "datus tableau sync run \\\n  --dashboard-id 'dashboard:WORKBOOK_LUID:DASHBOARD_NAME'\ndatus tableau sync inspect bi_sources/tableau/SNAPSHOT --summary"
      },
      {
        "title": "重建前核对显式 DOSI 绑定。",
        "body": "离线重建预检会校验源包，并核对提交的绑定与从 DOSI 发现的指标目录。它会输出建议的 artifact 工具调用，但不执行指标查询，也不写入目标 SQL 或看板。",
        "labels": [
          "绑定固定 manifest SHA256 与指标身份",
          "保留覆盖与语义缺口",
          "预检不等于渲染或发布"
        ],
        "code": "datus tableau rebuild \\\n  --bundle bi_sources/tableau/SNAPSHOT \\\n  --bindings bi_rebuild/bindings.json \\\n  --metric-catalog bi_rebuild/metric-catalog.json"
      }
    ],
    "note": "依据插件 README 与技能参考整理的流程示意。站点版本、API 可用性、权限与逐对象覆盖情况仍需在目标环境中核对。",
    "docs": "在 GitHub 查看插件 README"
  },
  "evidence": {
    "eyebrow": "源包内容",
    "title": "可以核查的依据，不只是表名清单。",
    "lead": "每个选中的对象都会记录插件实际观察到的身份与缺口。",
    "cards": [
      {
        "title": "源定义与血缘",
        "body": "assets.json、dependencies.json、queries.json 与 coverage.json 描述来源图、查询来源信息与对象级发现。原生定义、观察到的元数据与派生处理结果保持可区分。查看一个仪表板计算依赖哪些字段，以及哪些定义仍需复核。"
      },
      {
        "title": "带来源信息的 SQL",
        "body": "sql/ 保存取回的源 SQL，并明确区分于重建 SQL。无法取得的运行时图表 SQL、不受支持的计算与缺失的上游定义会保留为明确的覆盖问题。"
      },
      {
        "title": "离线校验",
        "body": "无需 Tableau 凭据，sync inspect 会校验清单校验和、schema、身份与依赖边。部分快照会保存供检查并返回退出码 1；失败更新会保留上一份可用快照。"
      }
    ],
    "inventory": "查看计算字段盘点"
  },
  "limits": {
    "eyebrow": "边界",
    "title": "插件不声称能做什么。",
    "items": [
      {
        "title": "对 Tableau 只读",
        "body": "不发布、不删除、不运行流程、不刷新提取。api call 只发起 GET；sync 只写本地工作区文件。"
      },
      {
        "title": "不是完整的 Tableau 编译器",
        "body": "LOD 表达式、表计算与窗口计算、脚本及不受支持的 Prep 操作可能阻断受影响图表。不支持的对象会显式保留，而不是近似处理。"
      },
      {
        "title": "不等于数值等价",
        "body": "缺失定义、被过滤的 Metadata、失败的下载与未解析的 ETL 依赖会被报告，而不会被补齐。仅同步来源不能证明结果一致。"
      },
      {
        "title": "实验性兼容范围",
        "body": "Tableau Server 2023.3+ 是设计基线。请核对你的 Tableau Cloud 或 Server 版本、Metadata API 访问与原生定义下载权限。"
      }
    ]
  },
  "workflows": {
    "eyebrow": "选择负责的工作流程",
    "title": "上下文初始化与可视化转换是两件事。",
    "lead": "由宿主技能负责输出选择、确认与验收；Tableau 插件提供来源解释、覆盖与绑定依据。",
    "cards": [
      {
        "name": "dashboard-bootstrap",
        "label": "用于上下文初始化",
        "body": "仅初始化 Reference SQL 或 DOSI 指标上下文时，先加载 dashboard-bootstrap，再用 tableau 技能选择并导出源。"
      },
      {
        "name": "external-bi-dashboard-conversion",
        "label": "用于 Datus 看板转换",
        "body": "将 Tableau 看板转换为 Datus 项目可视化看板时，先加载已授权的 external-bi-dashboard-conversion，再加载 tableau 及其重建参考。若该技能不可用，仅当已安装的宿主指南仍支持可视化重建时，才使用旧的 dashboard-bootstrap。"
      }
    ]
  },
  "demo": {
    "eyebrow": "看它实际跑一遍",
    "title": "一张 Tableau 仪表板，在 Datus 里被重建，也用了起来。",
    "lead": "这段 22 秒的视频来自 Datus Studio 2026 年 11 月发布：跟着一张 Jaffle Shop Tableau 仪表板走完整条路径——转换、在对话里提问、预览报告，再发布给团队。",
    "video": "/images/datus-tableau-plugin/tableau-plugin-demo.mp4",
    "poster": "/images/datus-tableau-plugin/tableau-plugin-demo-poster.jpg",
    "videoTitle": "Datus Studio 2026 年 11 月发布视频中的 Tableau 仪表板演示：一键转换到 Datus，在对话里探索，预览报告草稿，然后发布。",
    "videoCaption": "节选自 Datus Studio 2026 年 11 月发布视频（源视频 00:07–00:29；英文界面）。同一个 Tableau 来源支撑转换后的模型、对话答案和最终发布的报告草稿。",
    "videoFallback": "你的浏览器无法播放这段视频。",
    "steps": [
      {
        "title": "从 Tableau 仪表板开始",
        "body": "演示从 Tableau 里的 Jaffle Shop 仪表板开始：销售、订单、门店和客户视图。插件读的就是这个来源——仪表板本身，以及背后的指标定义和语义模型。"
      },
      {
        "title": "一键转换到 Datus",
        "body": "转换后的 Datus 仪表板用同一个业务视角，跑在可复用的语义模型上。布局在 Datus 里重建；模型里放的是报告之后要用的定义。"
      },
      {
        "title": "在对话里追问",
        "body": "问题很直接——“哪家门店的净销售额最高？” Datus 从转换后的模型回答，而不是从单张图里抠一个数。"
      },
      {
        "title": "预览报告草稿",
        "body": "结果变成一份 Weekly Store Brief 草稿：净销售额、订单数、每日趋势和按门店的净销售额。发布前你可以先核对数字和视图。"
      },
      {
        "title": "发布给团队",
        "body": "最后一步把报告从草稿发布出来。报告和其中的指标之后都可以继续复用、分享，并按计划发送。"
      }
    ],
    "note": "演示节选自 Datus Studio · 2026 年 11 月，EXPLORE → BUILD。这是样板仪表板上的顺利路径；真实迁移仍要检查覆盖情况，并对照你自己的 Tableau Server 验证数字。"
  },
  "faqTitle": "Tableau 集成常见问题",
  "faqs": [
    {
      "q": "Tableau 插件会修改我的 Tableau 内容吗？",
      "a": "不会。该实验性插件对 Tableau 只读：没有发布、删除、运行流程或刷新提取，通用 api call 也只发起 GET 请求。sync run 会在 bi_sources/tableau/ 下写入工作区本地快照。配置流程可能写入 Datus 配置，但不会改动 Tableau 内容。"
    },
    {
      "q": "Tableau 源包能证明数值等价吗？",
      "a": "不能。源包记录取回的定义、SQL、血缘与覆盖情况，但不等同于完整运行时 SQL 已被恢复或结果等价。缺失依赖、不受支持的计算与无法取得的运行时图表 SQL 会保持显式。仍需要单独的指标验证、保存查询和源结果对比。"
    },
    {
      "q": "支持 Tableau Cloud，还是仅支持 Tableau Server？",
      "a": "该插件面向 Tableau Cloud 与 Tableau Server，使用站点级配置。Tableau Cloud 和启用 MFA 的服务器要求 token 认证。Tableau Server 2023.3+ 是设计基线；Metadata 可用性、API 版本与权限需逐环境核对。目标环境验证前，不声称生产兼容性。"
    },
    {
      "q": "datus tableau rebuild 实际会做什么？",
      "a": "它是一个离线、只读的评估器：校验源包，依据从 DOSI 发现的指标目录检查显式绑定，并为现有 artifact 工具输出建议的 save_metric_query_template 调用。它不执行指标查询，也不写入目标 SQL 或看板；ready_for_metric_validation 只表示预检通过。"
    },
    {
      "q": "dashboard-bootstrap 与 external-bi-dashboard-conversion 和插件是什么关系？",
      "a": "仅初始化 Reference SQL 或 DOSI 指标上下文时，使用 dashboard-bootstrap，再加载 tableau 技能选择并导出源。转换为 Datus 项目可视化看板时，使用 external-bi-dashboard-conversion；它负责任务顺序、确认与指标策略。tableau 技能及其重建参考提供原生语义解释、覆盖与 DOSI 绑定预检。"
    }
  ],
  "closingTitle": "从一张 Tableau 看板开始。",
  "closingLead": "预约一次演示，带上一张仪表板。我们会展示它的定义如何变成 Agent 原生语义模型，以及如何在该模型上重建 HTML 看板，同时展示来源证据和验证步骤。",
  "closingCta": "预约演示",
  "relatedTitle": "继续了解",
  "related": [
    {
      "title": "全部集成",
      "href": "/integrations/"
    },
    {
      "title": "Apache Superset 集成",
      "href": "/integrations/superset/"
    },
    {
      "title": "语义层解决方案",
      "href": "/solutions/semantic-layer/"
    },
    {
      "title": "GitHub 上的 Tableau 插件",
      "href": "https://github.com/Datus-ai/Datus-Plugins/tree/main/datus-tableau-plugin"
    }
  ]
} };
