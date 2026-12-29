import type { Locale } from '../../../i18n/config';

const en = {
  "eyebrow": "Datus + Tableau",
  "status": "Experimental · Read-only to Tableau",
  "title": "Tableau Source Sync for Datus Agents",
  "lead": "Bring Tableau Cloud or Tableau Server dashboard sources, workbooks and published data sources into Datus as reviewable evidence. The experimental plugin snapshots definitions, source SQL, lineage and coverage into a checksummed bundle, then supports offline inspection and a read-only DOSI binding preflight. It does not publish to Tableau, refresh extracts or prove numerical equivalence.",
  "primary": "Read the plugin README",
  "secondary": "See the workflow",
  "heroNodes": [
    "Tableau Cloud / Server dashboards, workbooks + published data sources",
    "Site-scoped discovery (REST + Metadata)",
    "Checksummed source bundle: SQL, lineage, coverage",
    "Datus context or dashboard conversion preflight"
  ],
  "heroLabel": "Tableau source evidence becomes a checksummed bundle for Datus context or dashboard conversion",
  "heroNote": "Experimental source sync. Read-only to Tableau. A verified bundle does not prove complete runtime SQL recovery or numerical equivalence.",
  "workflow": {
    "eyebrow": "From Tableau source to reviewable evidence",
    "title": "Sync the source. Inspect it offline. Bind it deliberately.",
    "lead": "Start from one site and one explicit selection. The plugin snapshots Tableau definitions and query evidence; it never edits Tableau content.",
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
        "body": "assets.json, dependencies.json, queries.json and coverage.json describe the source graph, query provenance and object-level findings. Native definitions and observed metadata stay separable from derived processing output."
      },
      {
        "title": "SQL with its provenance",
        "body": "sql/ holds retrieved source SQL, explicitly distinguished from reconstructed SQL. Unavailable runtime chart SQL, unsupported calculations and missing upstream definitions remain explicit coverage findings."
      },
      {
        "title": "Validated offline",
        "body": "With no Tableau credentials, sync inspect verifies the manifest checksums, schema, identities and dependency edges. A partial snapshot is saved for inspection and returns exit code 1; a failed update keeps the previous usable snapshot."
      }
    ]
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
  "setup": {
    "eyebrow": "Connect your environment",
    "title": "Install the plugin. Confirm the site. Start with a single dashboard.",
    "steps": [
      "Install datus-tableau-plugin from the Datus-Plugins repository and configure a Tableau profile with an explicit server_url, auth_mode and site_content_url.",
      "Use token authentication for Tableau Cloud or MFA-enabled servers; use login only where username and password are allowed. Keep secrets as environment-variable references.",
      "Enable the Tableau Metadata API and grant native download permissions for the selected assets. Run status, choose a site and exact selection, then sync and inspect the bundle offline."
    ],
    "note": "Experimental: compatibility with your Tableau Cloud or Server deployment is not assumed. Tableau Server 2023.3+ is the design baseline; check the negotiated API version, Metadata availability and download permissions.",
    "link": "Setup and profile reference in the README"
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
  "closingLead": "Install the experimental plugin, sync a single dashboard, and review its bundle before using it as context.",
  "closingCta": "Read the plugin README",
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
  "title": "为 Datus Agent 同步 Tableau 源定义",
  "lead": "将 Tableau Cloud 或 Tableau Server 的看板来源、工作簿与已发布数据源带入 Datus，作为可审核的依据。实验性插件会把定义、源 SQL、血缘与覆盖情况快照为带校验和的源包，并支持离线检查与只读的 DOSI 绑定预检。它不会向 Tableau 发布内容、刷新提取或证明数值等价。",
  "primary": "查看插件 README",
  "secondary": "查看工作流程",
  "heroNodes": [
    "Tableau Cloud / Server 看板、工作簿 + 已发布数据源",
    "站点级发现（REST + Metadata）",
    "带校验和的源包：SQL、血缘与覆盖",
    "用于 Datus 上下文或看板转换的预检"
  ],
  "heroLabel": "将 Tableau 来源依据整理为带校验和的源包，用于 Datus 上下文或看板转换",
  "heroNote": "实验性源同步；对 Tableau 只读。通过校验的源包并不证明完整的运行时 SQL 已被恢复，也不证明数值等价。",
  "workflow": {
    "eyebrow": "从 Tableau 来源到可审核依据",
    "title": "同步来源，离线检查，再明确绑定。",
    "lead": "从选定站点和一次明确选择开始。插件会快照 Tableau 定义与查询依据，不会编辑 Tableau 内容。",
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
        "body": "assets.json、dependencies.json、queries.json 与 coverage.json 描述来源图、查询来源信息与对象级发现。原生定义、观察到的元数据与派生处理结果保持可区分。"
      },
      {
        "title": "带来源信息的 SQL",
        "body": "sql/ 保存取回的源 SQL，并明确区分于重建 SQL。无法取得的运行时图表 SQL、不受支持的计算与缺失的上游定义会保留为明确的覆盖问题。"
      },
      {
        "title": "离线校验",
        "body": "无需 Tableau 凭据，sync inspect 会校验清单校验和、schema、身份与依赖边。部分快照会保存供检查并返回退出码 1；失败更新会保留上一份可用快照。"
      }
    ]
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
  "setup": {
    "eyebrow": "接入现有环境",
    "title": "安装插件，确认站点，从一张看板开始。",
    "steps": [
      "从 Datus-Plugins 仓库安装 datus-tableau-plugin，并配置明确指定 server_url、auth_mode 与 site_content_url 的 Tableau 配置。",
      "Tableau Cloud 或启用 MFA 的服务器使用 token 认证；仅当允许用户名与密码时使用 login。密钥必须通过环境变量引用。",
      "启用 Tableau Metadata API，并授予所选资产的原生定义下载权限。运行 status，选择站点与确切范围，再同步并离线检查源包。"
    ],
    "note": "实验性功能：不假设兼容你的 Tableau Cloud 或 Server 部署。Tableau Server 2023.3+ 是设计基线；请核对协商的 API 版本、Metadata 可用性与下载权限。",
    "link": "查看 README 中的配置说明"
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
  "closingLead": "安装实验性插件，同步单张看板，先审核源包再将其用作上下文。",
  "closingCta": "查看插件 README",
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
