export const GROWTH_COPY = {
  "en": {
    "embedded": {
      "eyebrow": "Embedded analytics",
      "title": "Put trusted analysis inside the work.",
      "lead": "Bring dashboards and reports into your business application. Build the analysis in Datus Studio, reuse reviewed DOSI definitions, and choose the right delivery and access model for your users.",
      "visual": "A retail operations workspace, using the Lakeshore sample",
      "section": "Explore the reference application",
      "sectionLead": "Switch the store in the host application and follow the dashboard into its supporting records. This working example uses a public DOSI result snapshot.",
      "benefits": [
        {
          "title": "Keep the business workflow in view",
          "body": "Put store performance beside the tools a manager already uses. A change of interface should not require another definition of net sales or margin."
        },
        {
          "title": "Create the view with Datus Agent",
          "body": "Use your business context and a reviewed model to produce a dashboard or HTML report, then inspect its calculations and the evidence it presents."
        },
        {
          "title": "Make access an explicit design choice",
          "body": "Use a static snapshot for approved, distributable results. For live views, review identity and the policy applied on the supported execution path."
        }
      ],
      "architecture": "From shared definitions to your application",
      "flow": [
        {
          "title": "Your data and business meaning",
          "body": "Supported data sources, existing SQL, business knowledge and reviewed DOSI metrics."
        },
        {
          "title": "Datus Studio + Agent",
          "body": "Develop the analysis, inspect source queries, review the artifact and choose how to publish it."
        },
        {
          "title": "Your application experience",
          "body": "A dashboard, investigation report or analytical workflow presented alongside the business task."
        }
      ],
      "decision": "Choose the delivery path before you embed",
      "paths": [
        {
          "title": "A distributable HTML snapshot",
          "body": "A self-contained report with a known capture time. It can run offline and be embedded in an application. Every recipient receives the exported data; a display filter is not row-level security."
        },
        {
          "title": "An authenticated, live product view",
          "body": "Confirm viewer identity, publication access, permitted embedding origins and supported SQL Policy coverage. Your configured data source and query runtime still determine execution and freshness."
        }
      ],
      "buyer": "Questions to settle in a pilot",
      "checks": [
        "Which users should see which rows and columns?",
        "Will the view query current data or distribute an approved snapshot?",
        "Who reviews metric definitions, refreshes the result and owns failures?",
        "Can users inspect the calculation without exposing data they should not receive?"
      ],
      "faq": [
        {
          "q": "Does the reference application include production authentication?",
          "a": "No. It demonstrates application layout, a host-to-dashboard store selection, and a shared result snapshot. Production access needs a separate identity and publication review. The public sample does not make a claim about tenant isolation or enforce row-level policies."
        },
        {
          "q": "Can I embed an HTML report and keep its calculations consistent?",
          "a": "Generate the report from the reviewed model, retain its source queries and capture time, and validate it before distribution. Reusing definitions helps calculation consistency; it does not by itself guarantee current data, correct interpretation or access control."
        },
        {
          "q": "How does this relate to composable analytics?",
          "a": "Composable analytics describes separating definitions, computation and presentation. Embedded analytics focuses on delivering the resulting experience inside an application, including the surrounding user workflow and access requirements."
        }
      ]
    },
    "templates": {
      "eyebrow": "Runnable report templates",
      "title": "Start with a report you can actually open.",
      "lead": "Explore a working dashboard and an evidence-based investigation from the Lakeshore Retail demo. Download the HTML, DOSI result snapshot and model, then adapt the example to your own reviewed definitions.",
      "cards": [
        {
          "title": "Retail operating dashboard",
          "body": "Scan sales and margin, compare stores, then drill into stock, shipments and equipment readings. Source SQL stays available beside the view."
        },
        {
          "title": "Store investigation report",
          "body": "Follow a Seattle store investigation from screening criteria to evidence, follow-up actions and the facts still missing."
        }
      ],
      "why": "Two views. One set of definitions.",
      "whyBody": "Both templates consume the same DOSI-generated snapshot. They keep sale lines, stock snapshots, shipments and sensor readings at their own grains. The output is a starting point for review, not a claim that correlated events share a cause.",
      "steps": [
        {
          "title": "Open",
          "body": "Use the interactive previews or open the downloaded HTML directly in a browser."
        },
        {
          "title": "Inspect",
          "body": "Review the model, sample rows and generated SQL behind the figures."
        },
        {
          "title": "Adapt",
          "body": "Connect your own approved data in Datus, query the reviewed model, and refresh the result snapshot before sharing."
        }
      ]
    },
    "lakeshore": {
      "eyebrow": "Lakeshore Retail · reference pack",
      "title": "Retail reporting, from the board number to the store record.",
      "lead": "A downloadable operating dashboard and a Seattle investigation report built from the same DOSI snapshot. Explore real interactions using fictional retail data, then inspect the calculation behind each result.",
      "scope": "What this pack contains",
      "scopeBody": "Dashboard and report HTML, an embedded host-application example, the shared data snapshot, source queries, a semantic model, and the Microsoft sample license. No connection credentials, hosted runtime or customer data are included.",
      "notes": "Read the evidence at the right grain",
      "notesBody": "The snapshot was generated on December 7, 2026 with DOSI 0.2.2. Inventory is one August 28 stock snapshot; telemetry is five-minute readings. Sales times do not have a verified timezone. The sample has no product-to-refrigeration-unit assignment, so store signals do not prove product exposure or causation.",
      "reuse": "Make it your own",
      "steps": [
        {
          "title": "Run the included example",
          "body": "Unzip the pack and open dashboard.html, report.html or application.html. The included snapshot works without installing DOSI or connecting a warehouse."
        },
        {
          "title": "Review your metric contract",
          "body": "Map the supplied model to your approved source tables. Review formulas, joins, time semantics and the audience allowed to receive the output."
        },
        {
          "title": "Refresh and publish deliberately",
          "body": "Query the model through Datus or DOSI, replace the result snapshot, and validate the report. The README describes the expected result shape; the pack has no automatic refresh job."
        }
      ]
    }
  },
  "zh": {
    "embedded": {
      "eyebrow": "嵌入式分析",
      "title": "让可信分析出现在业务发生的地方。",
      "lead": "把 Dashboard 和报告放进业务应用。在 Datus Studio 中构建分析，复用 DOSI 中经过审阅的定义，再为使用者选择合适的交付和权限方式。",
      "visual": "Lakeshore 示例：业务应用中的门店经营工作台",
      "section": "体验参考应用",
      "sectionLead": "在宿主应用中切换门店，查看看板及其背后的记录。这个可操作的示例使用公开的 DOSI 结果快照。",
      "benefits": [
        {
          "title": "分析融入现有工作",
          "body": "让店长在日常工作台里看到经营表现。换一个展示入口，不必重新定义一次净销售额和毛利。"
        },
        {
          "title": "让 Datus Agent 制作视图",
          "body": "结合业务上下文与已审阅的模型生成看板或 HTML 报告，再检查计算依据和展示的证据。"
        },
        {
          "title": "明确交付与权限边界",
          "body": "已批准分发的结果可以做成静态快照。在线视图则需要核查访问者身份，以及受支持执行路径上实际生效的策略。"
        }
      ],
      "architecture": "从共享定义到业务应用",
      "flow": [
        {
          "title": "数据与业务定义",
          "body": "受支持的数据源、已有 SQL、业务知识与审阅后的 DOSI 指标。"
        },
        {
          "title": "Datus Studio 与 Agent",
          "body": "构建分析、核查查询、审阅产物，并选择发布方式。"
        },
        {
          "title": "业务应用中的体验",
          "body": "把看板、调查报告或分析工作流放在具体的业务任务旁边。"
        }
      ],
      "decision": "嵌入前，先选交付方式",
      "paths": [
        {
          "title": "可分发的 HTML 快照",
          "body": "带有明确采集时间的独立报告，可以离线打开，也可以嵌入应用。接收者会拿到导出的数据；展示筛选不等于行级权限。"
        },
        {
          "title": "经过身份验证的在线视图",
          "body": "确认访问者身份、发布访问权限、允许嵌入的来源，以及 SQL Policy 的支持范围。数据源与运行时仍然决定查询执行和数据新鲜度。"
        }
      ],
      "buyer": "试点前需要确认的问题",
      "checks": [
        "哪些用户可以看到哪些行和列？",
        "展示当前查询结果，还是分发已批准的快照？",
        "谁审阅指标定义、刷新报告并处理失败？",
        "如何让用户核查依据，同时避免暴露超出权限的数据？"
      ],
      "faq": [
        {
          "q": "参考应用已经实现生产环境的身份验证了吗？",
          "a": "没有。它展示宿主应用布局、门店选择与嵌入看板的交互，以及共享结果快照。生产环境需要单独核查身份与发布访问方式。公开示例没有实现租户隔离或行级策略。"
        },
        {
          "q": "嵌入 HTML 报告后，如何保持计算口径一致？",
          "a": "从已审阅的模型生成报告，保留来源查询和采集时间，并在分发前核对结果。复用定义有助于保持计算一致，但数据新鲜度、业务解释和访问控制仍需分别处理。"
        },
        {
          "q": "它与 Composable Analytics 有什么关系？",
          "a": "Composable Analytics 强调定义、计算和展示的分离。嵌入式分析关注把分析体验交付到业务应用中，包括使用者的工作流程和访问要求。"
        }
      ]
    },
    "templates": {
      "eyebrow": "可运行报表模板",
      "title": "从一个真正能打开的报告开始。",
      "lead": "体验 Lakeshore Retail 的经营看板与调查报告。下载 HTML、DOSI 结果快照和模型，再基于你自己的已审阅定义进行改造。",
      "cards": [
        {
          "title": "零售经营 Dashboard",
          "body": "查看销售与毛利、比较门店，再下钻库存、货运和设备读数。视图旁保留来源 SQL。"
        },
        {
          "title": "门店调查报告",
          "body": "沿着 Seattle 门店的调查，查看筛选条件、证据、后续行动，以及仍需确认的事实。"
        }
      ],
      "why": "两种视图，共用一套定义。",
      "whyBody": "两个模板使用同一份 DOSI 查询结果快照，分别保留销售明细、库存快照、货运和传感器读数的粒度。它们提供可审阅的起点，不把同时出现的事件直接写成因果关系。",
      "steps": [
        {
          "title": "打开",
          "body": "体验交互预览，或直接在浏览器打开下载后的 HTML。"
        },
        {
          "title": "核查",
          "body": "查看数字背后的模型、示例记录和生成的 SQL。"
        },
        {
          "title": "改造",
          "body": "在 Datus 中接入经过批准的数据，查询已审阅模型，并在分享前刷新结果快照。"
        }
      ]
    },
    "lakeshore": {
      "eyebrow": "Lakeshore Retail · 参考包",
      "title": "从经营总览，一路查看到门店记录。",
      "lead": "可下载的经营 Dashboard 与 Seattle 调查报告，共用一份 DOSI 快照。使用虚构零售数据体验实际交互，并核查每个结果背后的计算依据。",
      "scope": "参考包包含什么",
      "scopeBody": "看板与报告 HTML、嵌入式宿主应用示例、共享结果快照、来源查询、语义模型和 Microsoft 示例许可证。不包含连接凭证、托管运行时或客户数据。",
      "notes": "按正确粒度理解证据",
      "notesBody": "快照由 DOSI 0.2.2 于 2026 年 12 月 7 日生成。库存是 8 月 28 日的单次快照，设备数据为五分钟读数；销售时间尚未核实具体时区。示例没有商品与冷藏设备的分配表，门店信号不能直接证明商品暴露或因果关系。",
      "reuse": "改造成自己的报告",
      "steps": [
        {
          "title": "运行附带示例",
          "body": "解压后打开 dashboard.html、report.html 或 application.html。浏览快照不需要安装 DOSI，也不需要连接数仓。"
        },
        {
          "title": "审阅自己的指标口径",
          "body": "把模型映射到经过批准的数据表，核查公式、关联、时间语义以及可以接收报告的人群。"
        },
        {
          "title": "主动刷新，再发布",
          "body": "通过 Datus 或 DOSI 查询模型、替换结果快照并验证报告。README 说明了所需结果结构；参考包不包含自动刷新任务。"
        }
      ]
    }
  }
};
