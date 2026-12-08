import type { Locale } from '../../i18n/config';
const EN_COPY = {
  "embedded": {
    "eyebrow": "Embedded analytics",
    "title": "Embedded analytics, built around your business.",
    "lead": "Put dashboards, reports and analytical workflows inside your application. Datus Agent helps create the experience; reviewed DOSI definitions keep the calculations reusable across views.",
    "visual": "A retail workspace with an embedded operating dashboard",
    "section": "Your branded page. The report, right inside.",
    "sectionLead": "See the application header, store controls and the actual embedded report together. The reference is one working page, using a public DOSI result snapshot.",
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
    "architecture": "Shared business meaning. Your application experience.",
    "flow": [
      {
        "title": "Connect the source",
        "body": "Use supported data sources and existing business knowledge to establish the data and context."
      },
      {
        "title": "Review the definitions",
        "body": "DOSI holds executable metrics and concept mappings that can be inspected and reused."
      },
      {
        "title": "Create the experience",
        "body": "Use Datus Agent to develop dashboards and reports, or build an application around defined results."
      },
      {
        "title": "Deliver in the workflow",
        "body": "Embed the reviewed output or use a supported published view with its configured access path."
      }
    ],
    "decision": "Choose the delivery path before you embed",
    "paths": [
      {
        "title": "HTML you can adapt and distribute",
        "body": "Edit the generated HTML to fit your product’s layout. A self-contained snapshot works offline and can be served inside an application. Refresh and review the exported data before sharing."
      },
      {
        "title": "A published view with controlled access",
        "body": "Use the Datus product’s supported publication and embedding path for an online view. Configure publication access and embedding origins; apply row filters and column masking through SQL Policy on supported read paths."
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
        "q": "What is embedded analytics with Datus?",
        "a": "It means delivering a reviewed dashboard, report or analytical workflow inside an application. Datus Agent helps create the output, while DOSI provides reusable metric definitions. The application still needs an explicit delivery, refresh and access design."
      },
      {
        "q": "Can I embed a dashboard in an existing web application?",
        "a": "The reference shows an HTML dashboard inside an iframe and a store selection passed from the host. For a protected online Datus view, use the supported publication and embedding flow, with configured access and allowed origins. The public example is not a production authentication implementation."
      },
      {
        "q": "Can I customize the dashboard to match my application?",
        "a": "Edit the generated HTML, styles and surrounding application to match your workflow. The reference projects provide code for local adaptation. For a protected published view, review the available embedding controls and identity integration with your team."
      },
      {
        "q": "How are rows and columns protected?",
        "a": "For supported live read paths, configured SQL Policy can apply row filters and column masking. Review viewer identity, publication permissions and the execution route. An exported HTML snapshot already contains its data, so every recipient can access that exported content."
      },
      {
        "q": "What should we evaluate before a rollout?",
        "a": "Validate the metric definitions, supported data connection, viewer permissions, refresh model and expected query load. Review how the application handles failures and how users inspect evidence. Start with a limited workflow rather than assuming every reference interaction is production-ready."
      }
    ],
    "scenarioTitle": "Start with the work your users need to do.",
    "scenarioLead": "A useful embed belongs to a workflow. Explore three concrete patterns, each with a runnable project and inspectable definitions.",
    "scenarios": [
      {
        "title": "A store operating workspace",
        "body": "Let a regional manager compare stores and inspect stock without leaving the operations application.",
        "link": "Explore the retail dashboard"
      },
      {
        "title": "An investigation beside the records",
        "body": "Give an operations analyst a focused report with observations, supporting evidence and the next checks.",
        "link": "Explore the inventory report"
      },
      {
        "title": "A running companion with context",
        "body": "Put training history, goals and a reviewable explanation in the same experience for a runner or tool builder.",
        "link": "Explore the running demo"
      }
    ],
    "deliveryLead": "The right integration depends on whether the browser receives an approved export or requests current results as an identified viewer.",
    "accessTitle": "Define the contract around the embed.",
    "accessLead": "A store filter improves navigation. Identity, permissions and refresh belong to the system behind the interface.",
    "accessRows": [
      {
        "title": "Viewer identity and data scope",
        "body": "Choose who can open the artifact, which data-source identity executes the query, and which row or column rules apply."
      },
      {
        "title": "Freshness and runtime",
        "body": "Decide between captured and current results. Assign an owner for refresh, query failures and source changes."
      },
      {
        "title": "Design and user interaction",
        "body": "Customize the HTML layout and the surrounding application. The reference shows a host-to-frame store selection, not a tenant authorization mechanism."
      },
      {
        "title": "Definitions and evidence",
        "body": "Keep the model, source query and result time available for review. Test one business question across the relevant views."
      }
    ],
    "differenceTitle": "Change the interface. Keep the metric definition.",
    "differenceBody": "A new chart, report or app should not require another handwritten version of net sales. Datus separates the shared definition from the generated presentation, so your team can review the business meaning and adapt the user experience independently.",
    "migrationEyebrow": "GET STARTED",
    "migrationTitle": "Start with one workflow. Move on your schedule.",
    "migrationLead": "Keep the existing experience available while your team reviews the definitions, results and access path for a focused pilot.",
    "migrationSteps": [
      {
        "title": "Choose a high-value view",
        "body": "Pick one report people use every week. Agree on its users and business question."
      },
      {
        "title": "Rebuild from reviewed definitions",
        "body": "Build with Datus Agent and DOSI. Compare definitions, totals and scope with the existing view."
      },
      {
        "title": "Review access and delivery",
        "body": "Choose snapshot or online delivery. Test identities and the applicable row and column policies."
      },
      {
        "title": "Pilot, then expand",
        "body": "Pilot with a small group. Retire the old view only after its owner accepts the results."
      }
    ]
  },
  "templates": {
    "eyebrow": "Runnable report templates",
    "title": "Start with a report you can actually open.",
    "lead": "Choose a template, copy its Agent prompt, and run it locally with DOSI and DuckDB.",
    "cards": [
      {
        "title": "Retail operating dashboard",
        "body": "Scan sales and margin, compare stores, then drill into stock, shipments and equipment readings. Source SQL stays available beside the view.",
        "project": "Lakeshore Retail",
        "repo": "https://github.com/Datus-ai/lakeshore-retail-dosi-demo",
        "image": "/templates/lakeshore-retail/preview-dashboard.png",
        "overviewImage": "/templates/lakeshore-retail/preview-dashboard.png",
        "commands": "git clone https://github.com/Datus-ai/lakeshore-retail-dosi-demo.git\ncd lakeshore-retail-dosi-demo\ndosi validate --model dosi\ndosi query --model dosi --db warehouse/lakeshore_retail.duckdb --metrics net_sales,sales_cost --execute\npython3 -m http.server 8000",
        "prompt": "Set up https://github.com/Datus-ai/lakeshore-retail-dosi-demo locally. Read README.md and AGENTS.md first. Use only the bundled fictional DuckDB sample; do not connect a remote warehouse. Check the DOSI CLI, validate the model and query net_sales and sales_cost. Open demo/dashboard.html and show how one store result traces to its DOSI query and SQL. Keep everything local and report what you verified.",
        "runNote": "Install DOSI CLI first. After starting the server, open http://127.0.0.1:8000/demo/dashboard.html. The view uses a checked-in snapshot; rerun python3 build_demo_outputs.py to refresh it.",
        "path": "/templates/retail-dashboard/"
      },
      {
        "title": "Store investigation report",
        "body": "Follow a Seattle store investigation from screening criteria to evidence, follow-up actions and the facts still missing.",
        "project": "Lakeshore Retail",
        "repo": "https://github.com/Datus-ai/lakeshore-retail-dosi-demo",
        "image": "/templates/lakeshore-retail/preview-report.png",
        "overviewImage": "/templates/lakeshore-retail/preview-report.png",
        "commands": "git clone https://github.com/Datus-ai/lakeshore-retail-dosi-demo.git\ncd lakeshore-retail-dosi-demo\ndosi validate --model dosi\ndosi query --model dosi --db warehouse/lakeshore_retail.duckdb --metrics net_sales,sales_cost --execute\npython3 -m http.server 8000",
        "prompt": "Set up https://github.com/Datus-ai/lakeshore-retail-dosi-demo locally. Read README.md and AGENTS.md first. Use only the bundled fictional DuckDB sample; do not connect a remote warehouse. Check the DOSI CLI, validate the model and query net_sales and sales_cost. Open demo/report.html and explain the Seattle investigation using separate sales, stock, shipment and temperature evidence. Keep everything local and report what you verified.",
        "runNote": "Install DOSI CLI first. After starting the server, open http://127.0.0.1:8000/demo/report.html. The view uses a checked-in snapshot; rerun python3 build_demo_outputs.py to refresh it.",
        "path": "/templates/retail-inventory-analysis/"
      },
      {
        "title": "Running analysis and coaching review",
        "body": "Explore running history, weekly volume and training load in the project dashboard.",
        "project": "AI Runner Tracker",
        "repo": "https://github.com/joannahe/AI-Runner-Tracker",
        "image": "/templates/running-analytics/overview-screenshot.png",
        "overviewImage": "/templates/running-analytics/overview-screenshot.png",
        "commands": "git clone https://github.com/joannahe/AI-Runner-Tracker.git\ncd AI-Runner-Tracker\npython3 -m venv .venv\n.venv/bin/python -m pip install -r warehouse/requirements.txt\n.venv/bin/python warehouse/build.py\n.venv/bin/python dashboard/build.py\ndosi validate --mapping subject/ontology/fitness.mapping.yaml\ndosi query --mapping subject/ontology/fitness.mapping.yaml --metrics measured_run_distance_km --execute --db warehouse/running_demo.duckdb",
        "prompt": "Set up https://github.com/joannahe/AI-Runner-Tracker locally. Read README.md and agent.md first. Create a local Python environment and install warehouse/requirements.txt. Install DOSI CLI separately following its official installation guide if needed. Build the fictional fixture with warehouse/build.py, then generate the dashboard with dashboard/build.py. Validate the DOSI mapping and query measured_run_distance_km against warehouse/running_demo.duckdb; the fixture total should be 41 km across all athletes. Open dashboard/index.html and explain one chart using its metric definition. Do not connect a watch, use the personal dataset or upload data.",
        "runNote": "Install DOSI CLI separately; Python 3, venv and pip are also required. Open dashboard/index.html after the build. These commands use fictional data; personal data and watch imports are separate options in the project.",
        "path": "/templates/running-analytics-dashboard/"
      }
    ],
    "why": "Run locally. Reuse the definitions.",
    "whyBody": "Lakeshore connects retail metrics to operating reports; AI Runner Tracker connects running metrics to training review. Both projects include DOSI-compatible models and local DuckDB examples. HTML previews use snapshots; rerun the project workflow when you need updated results.",
    "steps": [
      {
        "title": "Clone",
        "body": "Open the GitHub project and follow its README. Each card includes a copyable Agent prompt and local commands."
      },
      {
        "title": "Validate",
        "body": "Use DOSI to validate the model and query the bundled local sample. Inspect the generated SQL and expected results."
      },
      {
        "title": "Adapt",
        "body": "Review definitions and source mappings before connecting your own data. Rebuild the view after refreshing the underlying results."
      }
    ]
  },
  "details": [
    {
      "title": "Retail Dashboard Template",
      "eyebrow": "Lakeshore Retail · operating dashboard",
      "lead": "Bring sales, margin and store-level signals into one operating view. Explore a working HTML dashboard, then run its shared DOSI metrics against the bundled local DuckDB sample.",
      "question": "Which stores need a closer look?",
      "answer": "Start with the trading overview, compare stores, and follow a store into stock, shipments and equipment readings. Keep the calculation behind the headline number within reach.",
      "audience": "Retail operations · regional managers · analytics teams",
      "features": [
        {
          "title": "Start with the trading picture",
          "body": "Review net sales, gross margin, sale lines and discounts before comparing regions, categories and stores."
        },
        {
          "title": "Follow the store signal",
          "body": "Use the store view to inspect availability and incoming shipments alongside recorded equipment readings."
        },
        {
          "title": "Inspect the calculation",
          "body": "The HTML retains DOSI queries and generated SQL, so a reviewer can trace the result back to its definition."
        }
      ],
      "modelTitle": "A metric contract behind the store view",
      "modelBody": "DOSI defines calculations and relationships independently of the HTML. The dashboard and investigation report reuse the same checked-in query snapshot; sales, inventory, shipments and telemetry keep their separate grains.",
      "modelRows": [
        [
          "net_sales",
          "Sales amount from the sale-line model"
        ],
        [
          "gross_margin_ratio",
          "Gross margin computed from defined sales and cost metrics"
        ],
        [
          "BelowSafetyStockPosition",
          "Stock positions below their configured safety quantity"
        ]
      ],
      "adaptTitle": "Use this pattern with your retail data",
      "adaptBody": "Map approved POS, product, location and stock data to your model. Review discounts, cost treatment, join keys and time semantics before replacing the sample. Refresh the result snapshot, then review the audience and distribution method.",
      "notes": "Fictional Microsoft Lakeshore sample. Sales times have no verified timezone; stock and telemetry are separate snapshots. The view is not a live warehouse connection.",
      "related": "/solutions/retail-analytics/",
      "relatedLabel": "Explore Datus for retail analytics",
      "faq": [
        {
          "q": "What does this retail dashboard template include?",
          "a": "An interactive HTML dashboard, store drill-down, a shared DOSI result snapshot, model files and a local DuckDB sample in the GitHub project. The website preview displays captured results."
        },
        {
          "q": "Can I run the retail dashboard without a cloud warehouse?",
          "a": "Yes. The project’s default workflow uses a bundled local DuckDB database. Opening the saved HTML does not require DOSI; validating definitions or rerunning the metric query requires DOSI CLI."
        },
        {
          "q": "Can I connect my POS or retail warehouse?",
          "a": "Use the sample as a model and presentation starting point. Connect a supported source and review the source mapping, calculations and access policies. The project does not include a turnkey POS import for every retailer."
        }
      ],
      "metricCards": [
        {
          "name": "Net sales",
          "value": "75,901.99",
          "unit": "sample currency",
          "code": "net_sales",
          "description": "The same defined sales amount feeds the dashboard and report.",
          "formula": "SUM(sales.net_sales_amount)"
        },
        {
          "name": "Gross margin",
          "value": "48.07",
          "unit": "%",
          "code": "gross_margin_ratio",
          "description": "Gross margin as a share of net sales, formatted as a percentage.",
          "formula": "gross_margin_amount / NULLIF(net_sales, 0)"
        },
        {
          "name": "Units sold",
          "value": "10,649",
          "unit": "units",
          "code": "units_sold",
          "description": "Sale-line units retain their source grain before aggregation.",
          "formula": "SUM(sales.units)"
        }
      ],
      "metricScope": "Sample totals · all stores",
      "productScene": {
        "title": "Ask about performance. Keep the definition in view.",
        "body": "Start with a store question, compare the sales and margin results, then inspect the shared metric behind the answer. Use the same definitions when you build a dashboard.",
        "alt": "Illustrative Datus analysis view with store sales, margin, a comparison chart and a metric definition panel.",
        "image": "/images/template-scenes/retail-datus-ui.jpg",
        "label": "Illustrative product view",
        "link": "Explore AI/BI"
      },
      "scenario": {
        "image": "/images/template-scenes/retail-scenario.jpg",
        "alt": "Illustrative grocery operations scene: a manager reviews store stock with a tablet.",
        "label": "Scenario illustration"
      }
    },
    {
      "title": "Retail Inventory Analysis Report Template",
      "eyebrow": "Lakeshore Retail · store investigation",
      "lead": "Turn an inventory exception into a reviewable investigation. This HTML report brings stock, shipment and temperature evidence together without treating coincidence as a proven cause.",
      "question": "What happened at Seattle Market?",
      "answer": "Use a frozen-goods investigation to separate what the records show, which follow-up deserves attention, and which explanation still needs evidence.",
      "audience": "Store operations · inventory analysts · supply-chain teams",
      "features": [
        {
          "title": "Screen before explaining",
          "body": "Understand why the Seattle store was selected, then inspect the criteria and records behind the investigation."
        },
        {
          "title": "Keep evidence streams distinct",
          "body": "Read stock position, inbound shipment and equipment signals in context, with their own timestamps and grains."
        },
        {
          "title": "Make the next check explicit",
          "body": "Separate documented findings, open questions and follow-up actions instead of presenting an unverified root cause."
        }
      ],
      "modelTitle": "From business concepts to supporting records",
      "modelBody": "The model and concept mappings link stores, products, inventory positions, shipments and equipment readings. DOSI supplies defined metrics and queryable records; the report organizes the investigation for human review.",
      "modelRows": [
        [
          "Store → InventoryPosition → Product",
          "Locate stock exceptions for a store and product"
        ],
        [
          "Store → Shipment",
          "Review incoming supply on its own timeline"
        ],
        [
          "Store → Reading",
          "Inspect store-level equipment evidence"
        ]
      ],
      "adaptTitle": "Build an investigation for your own operations",
      "adaptBody": "Start with a named decision, such as whether a stock exception needs a store visit or supplier follow-up. Map the relevant records, retain event times and attach the evidence to each finding. Review the conclusion before sharing.",
      "notes": "Fictional sample. There is no product-to-refrigeration-unit assignment, so store-level temperature signals do not establish product exposure. A later shipment delay does not explain an earlier stock snapshot by itself.",
      "related": "/solutions/embedded-analytics/",
      "relatedLabel": "Explore embedded analytics with Datus",
      "faq": [
        {
          "q": "How is an inventory analysis report different from a dashboard?",
          "a": "A dashboard supports recurring monitoring and comparison. This report organizes one investigation into criteria, evidence, open questions and next checks. It uses the same underlying definitions as the retail dashboard."
        },
        {
          "q": "Does the report prove why a stock problem happened?",
          "a": "No. It distinguishes observations from explanations. The supplied records have different times and grains, and some relationships needed to establish causation are missing."
        },
        {
          "q": "How do I update the report after the data changes?",
          "a": "Rerun the project’s DOSI-backed output builder and review the refreshed result before distribution. The HTML preview is a snapshot; it does not run a background refresh service."
        }
      ],
      "metricCards": [],
      "metricScope": "",
      "productScene": {
        "title": "From an exception to evidence worth checking.",
        "body": "Bring stock, shipment and temperature signals into one investigation. Ask a follow-up question and review the evidence before deciding what to check on the shop floor.",
        "alt": "Illustrative Datus conversation showing a Seattle stock review with stock, shipment and temperature evidence.",
        "image": "/images/template-scenes/inventory-datus-ui.jpg",
        "label": "Illustrative product view",
        "link": "Explore AI/BI"
      },
      "scenario": {
        "image": "/images/template-scenes/retail-scenario.jpg",
        "alt": "Illustrative grocery operations scene near the refrigerated aisle.",
        "label": "Scenario illustration"
      }
    },
    {
      "title": "Running Analytics Dashboard Template",
      "eyebrow": "AI Runner Tracker · fitness analytics",
      "lead": "Explore the AI Runner Tracker interface, from weekly mileage to training load. Preview the provided project snapshot, then run the full project locally with its documented sample data.",
      "question": "What should I review before planning the next run?",
      "answer": "Read the recorded runs, compare progress with an explicit goal, and check whether there is enough recovery evidence before changing a plan. A useful review shows its basis as well as its suggestion.",
      "audience": "Runners · coaching-tool builders · data and Agent developers",
      "features": [
        {
          "title": "Review the running record",
          "body": "Inspect distance and session history with consistent metric definitions. Keep measured running distance distinct from race-format assumptions."
        },
        {
          "title": "Put a goal beside the chart",
          "body": "Connect the athlete, goal and plan version to a weekly review, so a missed target has a clear scope."
        },
        {
          "title": "Explain the review",
          "body": "Show the dated observation and rule behind a finding. In the source project, application review logic evaluates coaching checks; DOSI supplies metric and concept access."
        }
      ],
      "modelTitle": "Metrics and connected concepts, with different jobs",
      "modelBody": "The semantic model defines measures such as measured running distance. The concept model relates the athlete, training session, source activity, goal and review. Coaching suggestions remain review aids; DOSI does not automatically execute training rules or approve plan changes.",
      "modelRows": [
        [
          "measured_run_distance_km",
          "The fictional fixture totals 41 km across three athletes"
        ],
        [
          "Athlete → TrainingSession → SourceActivity",
          "Connect a run to its recorded source"
        ],
        [
          "Athlete → Goal → ActionPlan",
          "Keep the target and reviewed plan version in context"
        ]
      ],
      "adaptTitle": "Run with the fictional fixture, then bring your own data",
      "adaptBody": "The quickstart below uses three synthetic athletes. The GitHub project also documents optional COROS and Garmin import flows, with different data coverage. Your own imports stay local; inspect coverage and missing observations before interpreting a trend.",
      "notes": "The preview uses the owner-provided project screenshot, not a live data connection or medical advice. The local commands below use a separate fictional fixture, so their values differ from this snapshot. Raw personal records are not copied into the website.",
      "related": "/blog/semantic-layer-requirements/",
      "relatedLabel": "Read the running semantic-layer example",
      "faq": [
        {
          "q": "Can I run this fitness dashboard locally?",
          "a": "Yes. Create a Python environment, install the project dependencies, build the fictional DuckDB fixture and generate the HTML dashboard. DOSI CLI is installed separately for model validation and metric queries."
        },
        {
          "q": "Does this template require my watch login?",
          "a": "No. The first-run commands use fictional data and do not connect a watch. The GitHub project documents optional imports for your own COROS or Garmin data."
        },
        {
          "q": "Are the coaching rules executed by DOSI?",
          "a": "No. DOSI exposes metrics and connected concepts. The dashboard application and review workflow handle coaching checks; suggestions and plan changes need a separate human review."
        }
      ],
      "metricCards": [
        {
          "name": "Measured running distance",
          "value": "41",
          "unit": "km",
          "code": "measured_run_distance_km",
          "description": "Measured running distance across the fictional fixture; nominal race distance is separate.",
          "formula": "SUM(running_observation.measured_distance_m) / 1000.0",
          "icon": "distance"
        },
        {
          "name": "Running sessions",
          "value": "5",
          "unit": "sessions",
          "code": "run_session_count",
          "description": "Distinct workout events with a running observation, not a count of running legs.",
          "formula": "COUNT(DISTINCT running_observation.workout_event_id)",
          "icon": "sessions"
        },
        {
          "name": "COROS training load",
          "value": "868",
          "unit": "points",
          "code": "coros_training_load",
          "description": "COROS load from canonical running and hybrid activities; duplicate source records are excluded.",
          "formula": "SUM(CASE WHEN activity.source = 'coros' AND activity.dedup_status = 'canonical' THEN activity.training_load END)",
          "icon": "load"
        }
      ],
      "metricScope": "Fictional fixture · all three athletes",
      "productScene": {
        "title": "Ask about your week. Trace the numbers.",
        "body": "Use a conversation to explore distance, session frequency and training load. Keep the metric definition beside the answer, then reuse it in your running dashboard.",
        "alt": "Illustrative Datus conversation about a running week with distance, sessions, training load and metric context.",
        "image": "/images/template-scenes/fitness-datus-ui.jpg",
        "label": "Illustrative product view",
        "link": "Explore AI/BI"
      },
      "scenario": {
        "image": "/images/template-scenes/running-scenario.jpg",
        "alt": "Illustrative running scene: a runner checks a sports watch on a park path.",
        "label": "Scenario illustration"
      }
    }
  ]
};
export const GROWTH_COPY: Record<Locale, typeof EN_COPY> = {
  en: EN_COPY,
  zh: {
  "embedded": {
    "eyebrow": "嵌入式分析",
    "title": "让嵌入式分析贴合你的业务。",
    "lead": "把看板、报告与分析工作流放进业务应用。Datus Agent 帮助构建体验，审阅后的 DOSI 定义让计算口径在不同视图中复用。",
    "visual": "零售工作台中的嵌入式经营看板",
    "section": "品牌页面与嵌入报表，一眼看清。",
    "sectionLead": "在同一个完整页面中查看品牌导航、门店选择与实际嵌入的报表。参考应用可以操作，使用公开的 DOSI 结果快照。",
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
    "architecture": "共享业务含义，呈现在你的应用中。",
    "flow": [
      {
        "title": "连接数据来源",
        "body": "结合受支持的数据源与已有业务知识，建立数据和上下文基础。"
      },
      {
        "title": "审阅业务定义",
        "body": "DOSI 保存可检查、可复用的指标计算与概念映射。"
      },
      {
        "title": "构建分析体验",
        "body": "用 Datus Agent 开发看板与报告，或围绕已定义的结果构建应用。"
      },
      {
        "title": "交付到工作流程",
        "body": "嵌入审阅后的产物，或通过已配置访问方式的受支持发布视图交付。"
      }
    ],
    "decision": "嵌入前，先选交付方式",
    "paths": [
      {
        "title": "可改造、可分发的 HTML",
        "body": "编辑生成的 HTML，适配自己产品的布局。独立快照可以离线使用，也可以在应用内加载。分享前需要刷新并审阅导出的数据。"
      },
      {
        "title": "访问受控的发布视图",
        "body": "在线视图使用 Datus 产品支持的发布与嵌入方式。配置发布访问权限与嵌入来源，并通过 SQL Policy 在受支持的查询路径上应用行过滤与列脱敏。"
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
        "q": "Datus 的嵌入式分析是什么？",
        "a": "把审阅后的看板、报告或分析工作流放进应用。Datus Agent 帮助构建产物，DOSI 提供可复用指标定义。应用仍需明确交付、刷新与访问设计。"
      },
      {
        "q": "可以在已有 Web 应用里嵌入看板吗？",
        "a": "参考应用展示在 iframe 中加载 HTML 看板，并从宿主传入门店选择。受保护的在线 Datus 视图应使用支持的发布与嵌入流程，配置访问权限和允许来源。公开示例不是生产身份验证实现。"
      },
      {
        "q": "看板可以适配自己的应用风格吗？",
        "a": "可以编辑生成的 HTML、样式和外层应用，参考项目提供可在本地改造的代码。对于受保护的发布视图，请与团队核查可用的嵌入配置和身份集成方式。"
      },
      {
        "q": "行和列的权限如何控制？",
        "a": "在受支持的在线查询路径上，配置后的 SQL Policy 可以应用行过滤与列脱敏。需要核查访问者身份、发布权限和执行路径。已导出的 HTML 快照包含数据，接收者可以访问其导出内容。"
      },
      {
        "q": "上线前应该评估什么？",
        "a": "验证指标定义、数据连接支持情况、访问权限、刷新方式和预计查询负载。确认应用如何处理失败，以及用户如何核查证据。先从一个范围明确的工作流开始，不直接把全部参考交互当作生产能力。"
      }
    ],
    "scenarioTitle": "从用户实际要完成的工作开始。",
    "scenarioLead": "有用的嵌入式分析属于一个具体流程。三个场景都提供可运行项目与可检查的定义。",
    "scenarios": [
      {
        "title": "门店经营工作台",
        "body": "让区域负责人在运营应用中比较门店、查看库存，不必切换工作入口。",
        "link": "体验零售看板"
      },
      {
        "title": "记录旁边的调查报告",
        "body": "为运营分析师提供聚焦问题的报告，包含观察、支持证据与后续检查。",
        "link": "体验库存调查报告"
      },
      {
        "title": "带上下文的跑步工具",
        "body": "为跑者或工具开发者，把训练历史、目标与可审阅解释放在同一体验中。",
        "link": "体验跑步分析"
      }
    ],
    "deliveryLead": "集成方式取决于浏览器拿到的是已批准导出的结果，还是以明确身份请求当前数据。",
    "accessTitle": "明确嵌入体验背后的约定。",
    "accessLead": "门店筛选改善导航，身份、权限与刷新则由界面背后的系统负责。",
    "accessRows": [
      {
        "title": "访问身份与数据范围",
        "body": "确认谁能打开产物、查询使用哪个数据源身份，以及哪些行列规则生效。"
      },
      {
        "title": "新鲜度与运行方式",
        "body": "明确展示快照还是当前结果，并指定刷新、查询失败与来源变化的负责人。"
      },
      {
        "title": "设计与用户交互",
        "body": "改造 HTML 布局与外层应用。参考应用展示宿主到 iframe 的门店选择，不把筛选当成租户授权。"
      },
      {
        "title": "定义与证据",
        "body": "保留可审阅的模型、来源查询与结果时间，并用同一个业务问题核对不同视图。"
      }
    ],
    "differenceTitle": "界面可以变化，指标定义保持共享。",
    "differenceBody": "新增图表、报告或应用，不必再手写一次净销售额。Datus 把共享定义与生成的展示分开，让团队分别审阅业务含义、改造用户体验。",
    "migrationEyebrow": "如何开始",
    "migrationTitle": "从一个工作流开始，按自己的节奏推进。",
    "migrationLead": "先保留现有入口，围绕一个试点核查定义、结果与访问路径，再逐步扩大使用范围。",
    "migrationSteps": [
      {
        "title": "选一个高价值视图",
        "body": "从大家经常使用的看板或报告开始，明确它服务谁、需要回答哪个业务问题。"
      },
      {
        "title": "基于审阅后的定义重建",
        "body": "用 Datus Agent 与 DOSI 准备模型和视图，对照现有流程核查总数、范围与业务解释。"
      },
      {
        "title": "核查访问与交付方式",
        "body": "选择快照或受支持的在线视图，分享前测试目标身份和行列策略。"
      },
      {
        "title": "先试点，再逐步扩展",
        "body": "先给小范围用户使用，在负责人认可结果前保留原有流程，再扩大上线范围。"
      }
    ]
  },
  "templates": {
    "eyebrow": "可运行报表模板",
    "title": "从一个真正能打开的报告开始。",
    "lead": "选择模板，复制 Agent 提示词，用 DOSI 与 DuckDB 在本地运行。",
    "cards": [
      {
        "title": "零售经营 Dashboard",
        "body": "查看销售与毛利、比较门店，再下钻库存、货运和设备读数。视图旁保留来源 SQL。",
        "project": "Lakeshore Retail",
        "repo": "https://github.com/Datus-ai/lakeshore-retail-dosi-demo",
        "image": "/templates/lakeshore-retail/preview-dashboard.png",
        "overviewImage": "/templates/lakeshore-retail/preview-dashboard.png",
        "commands": "git clone https://github.com/Datus-ai/lakeshore-retail-dosi-demo.git\ncd lakeshore-retail-dosi-demo\ndosi validate --model dosi\ndosi query --model dosi --db warehouse/lakeshore_retail.duckdb --metrics net_sales,sales_cost --execute\npython3 -m http.server 8000",
        "prompt": "请在本地运行 https://github.com/Datus-ai/lakeshore-retail-dosi-demo。先读 README.md 和 AGENTS.md，只使用项目附带的虚构 DuckDB 数据，不连接远程数仓。检查 DOSI CLI，验证模型，查询 net_sales 和 sales_cost。打开 demo/dashboard.html，展示某个门店的数字如何追溯到 DOSI 查询与 SQL。所有数据保留在本地，说明实际核查了什么。",
        "runNote": "需要先安装 DOSI CLI。启动服务后打开 http://127.0.0.1:8000/demo/dashboard.html。页面使用已保存快照；需要刷新时运行 python3 build_demo_outputs.py。",
        "path": "/templates/retail-dashboard/"
      },
      {
        "title": "门店调查报告",
        "body": "沿着 Seattle 门店的调查，查看筛选条件、证据、后续行动，以及仍需确认的事实。",
        "project": "Lakeshore Retail",
        "repo": "https://github.com/Datus-ai/lakeshore-retail-dosi-demo",
        "image": "/templates/lakeshore-retail/preview-report.png",
        "overviewImage": "/templates/lakeshore-retail/preview-report.png",
        "commands": "git clone https://github.com/Datus-ai/lakeshore-retail-dosi-demo.git\ncd lakeshore-retail-dosi-demo\ndosi validate --model dosi\ndosi query --model dosi --db warehouse/lakeshore_retail.duckdb --metrics net_sales,sales_cost --execute\npython3 -m http.server 8000",
        "prompt": "请在本地运行 https://github.com/Datus-ai/lakeshore-retail-dosi-demo。先读 README.md 和 AGENTS.md，只使用项目附带的虚构 DuckDB 数据，不连接远程数仓。检查 DOSI CLI，验证模型，查询 net_sales 和 sales_cost。打开 demo/report.html，结合销售、库存、货运和温度各自的证据解释 Seattle 调查。所有数据保留在本地，说明实际核查了什么。",
        "runNote": "需要先安装 DOSI CLI。启动服务后打开 http://127.0.0.1:8000/demo/report.html。页面使用已保存快照；需要刷新时运行 python3 build_demo_outputs.py。",
        "path": "/templates/retail-inventory-analysis/"
      },
      {
        "title": "跑步分析与训练建议审阅",
        "body": "查看项目看板中的跑步历史、每周跑量与训练负荷。",
        "project": "AI Runner Tracker",
        "repo": "https://github.com/joannahe/AI-Runner-Tracker",
        "image": "/templates/running-analytics/overview-screenshot.png",
        "overviewImage": "/templates/running-analytics/overview-screenshot.png",
        "commands": "git clone https://github.com/joannahe/AI-Runner-Tracker.git\ncd AI-Runner-Tracker\npython3 -m venv .venv\n.venv/bin/python -m pip install -r warehouse/requirements.txt\n.venv/bin/python warehouse/build.py\n.venv/bin/python dashboard/build.py\ndosi validate --mapping subject/ontology/fitness.mapping.yaml\ndosi query --mapping subject/ontology/fitness.mapping.yaml --metrics measured_run_distance_km --execute --db warehouse/running_demo.duckdb",
        "prompt": "请在本地运行 https://github.com/joannahe/AI-Runner-Tracker。先读 README.md 与 agent.md，建立 Python 虚拟环境并安装 warehouse/requirements.txt。如未安装 DOSI CLI，另按官方安装指南完成安装。用 warehouse/build.py 构建虚构运动员数据，再用 dashboard/build.py 生成看板。验证 DOSI mapping，并在 warehouse/running_demo.duckdb 上查询 measured_run_distance_km；全部虚构运动员合计应为 41 km。打开 dashboard/index.html，结合指标定义解释一张图。不连接运动手表，不使用个人数据，不上传数据。",
        "runNote": "需要单独安装 DOSI CLI，以及 Python 3、venv 和 pip。构建后打开 dashboard/index.html。这些命令使用虚构数据；个人数据与手表导入是项目中的独立选项。",
        "path": "/templates/running-analytics-dashboard/"
      }
    ],
    "why": "在本地运行，复用共享定义。",
    "whyBody": "Lakeshore 把零售指标用于经营报告；AI Runner Tracker 把跑步指标用于训练审阅。两个项目都提供 DOSI 兼容模型与本地 DuckDB 示例。HTML 预览使用快照，需要更新结果时重新运行项目流程。",
    "steps": [
      {
        "title": "获取项目",
        "body": "打开 GitHub 项目，按照 README 运行。每张卡片都提供可复制的 Agent 提示词和本地命令。"
      },
      {
        "title": "验证模型",
        "body": "用 DOSI 验证模型并查询附带的本地示例，核查生成的 SQL 与预期结果。"
      },
      {
        "title": "改造",
        "body": "接入自己的数据前，先审阅定义与数据映射。刷新查询结果后重新生成视图。"
      }
    ]
  },
  "details": [
    {
      "title": "零售 Dashboard 模板",
      "eyebrow": "Lakeshore Retail · 经营看板",
      "lead": "把销售、毛利和门店经营信号放在同一视图。体验可操作的 HTML 看板，再用附带的本地 DuckDB 示例运行共享 DOSI 指标。",
      "question": "哪些门店需要进一步查看？",
      "answer": "先看经营总览、比较门店，再追踪库存、货运与设备读数。查看数字时，也能找到它背后的计算口径。",
      "audience": "零售运营 · 区域负责人 · 数据分析团队",
      "features": [
        {
          "title": "先看经营全貌",
          "body": "查看净销售额、毛利率、销售明细数与折扣，再比较区域、品类和门店。"
        },
        {
          "title": "追踪门店信号",
          "body": "进入门店视图，结合库存与在途货运查看已记录的设备读数。"
        },
        {
          "title": "核查计算依据",
          "body": "HTML 保留 DOSI 查询与生成的 SQL，便于审阅者追溯数字背后的定义。"
        }
      ],
      "modelTitle": "门店视图背后的指标口径",
      "modelBody": "DOSI 在 HTML 之外定义计算与关系。经营看板和调查报告共用已保存的查询快照；销售、库存、货运与设备数据分别保留各自的粒度。",
      "modelRows": [
        [
          "net_sales",
          "来自销售明细模型的销售金额"
        ],
        [
          "gross_margin_ratio",
          "基于已定义的销售与成本指标计算毛利率"
        ],
        [
          "BelowSafetyStockPosition",
          "低于配置安全数量的库存位置"
        ]
      ],
      "adaptTitle": "把这个模式用于自己的零售数据",
      "adaptBody": "把经过批准的 POS、商品、门店和库存数据映射到模型。替换示例前，先审阅折扣、成本、关联键与时间口径。刷新结果快照后，再确认接收人群与分发方式。",
      "notes": "Microsoft Lakeshore 虚构示例。销售时间尚未核实时区；库存与设备数据是独立快照。预览不连接在线数仓。",
      "related": "/solutions/retail-analytics/",
      "relatedLabel": "了解 Datus 零售分析方案",
      "faq": [
        {
          "q": "零售 Dashboard 模板包含什么？",
          "a": "GitHub 项目包含可交互 HTML 看板、门店下钻、共享 DOSI 结果快照、模型文件和本地 DuckDB 示例。官网预览展示已采集结果。"
        },
        {
          "q": "没有云端数仓可以运行吗？",
          "a": "可以。项目默认使用附带的本地 DuckDB 数据库。打开保存的 HTML 不需要 DOSI；验证定义或重新查询指标需要安装 DOSI CLI。"
        },
        {
          "q": "可以连接自己的 POS 或零售数仓吗？",
          "a": "可以把示例作为模型和展示的起点。接入受支持的数据源后，需要审阅来源映射、计算与权限策略。项目不包含适用于所有零售系统的现成 POS 导入。"
        }
      ],
      "metricCards": [
        {
          "name": "净销售额",
          "value": "75,901.99",
          "unit": "示例币种",
          "code": "net_sales",
          "description": "看板与报告使用同一个已定义的销售金额。",
          "formula": "SUM(sales.net_sales_amount)"
        },
        {
          "name": "毛利率",
          "value": "48.07",
          "unit": "%",
          "code": "gross_margin_ratio",
          "description": "毛利占净销售额的比例，展示为百分比。",
          "formula": "gross_margin_amount / NULLIF(net_sales, 0)"
        },
        {
          "name": "销售件数",
          "value": "10,649",
          "unit": "件",
          "code": "units_sold",
          "description": "销售明细先保留来源粒度，再按定义汇总件数。",
          "formula": "SUM(sales.units)"
        }
      ],
      "metricScope": "示例总体指标 · 全部门店",
      "productScene": {
        "title": "从门店问题开始，保留指标依据。",
        "body": "先比较销售额和毛利率，再核查答案背后的共享指标。制作经营看板时，也复用同一套定义。",
        "alt": "Datus 分析界面示意：门店销售额、毛利率、对比图和指标定义面板。",
        "image": "/images/template-scenes/retail-datus-ui.jpg",
        "label": "产品界面示意",
        "link": "了解 AI/BI"
      },
      "scenario": {
        "image": "/images/template-scenes/retail-scenario.jpg",
        "alt": "零售工作场景示意：门店负责人用平板核查货架。",
        "label": "场景示意"
      }
    },
    {
      "title": "零售库存分析报告模板",
      "eyebrow": "Lakeshore Retail · 门店调查",
      "lead": "把库存异常整理成可审阅的调查。这份 HTML 报告汇集库存、货运与温度证据，同时区分记录中的事实与尚未证实的解释。",
      "question": "Seattle Market 发生了什么？",
      "answer": "通过一次冷冻商品调查，区分记录已经说明了什么、哪些后续检查值得开展，以及哪些解释仍需要证据。",
      "audience": "门店运营 · 库存分析师 · 供应链团队",
      "features": [
        {
          "title": "先筛选，再解释",
          "body": "了解 Seattle 门店为什么被选中，再检查调查条件与对应记录。"
        },
        {
          "title": "保留证据的不同粒度",
          "body": "分别结合时间与粒度查看库存位置、在途货运和设备信号。"
        },
        {
          "title": "明确下一步检查",
          "body": "把已记录的发现、待确认问题和后续行动分开，避免直接宣布未经核实的原因。"
        }
      ],
      "modelTitle": "从业务概念找到支持记录",
      "modelBody": "模型与概念映射连接门店、商品、库存位置、货运与设备读数。DOSI 提供已定义指标和可查询记录，报告把调查过程组织给人审阅。",
      "modelRows": [
        [
          "Store → InventoryPosition → Product",
          "定位某门店与商品的库存异常"
        ],
        [
          "Store → Shipment",
          "按独立时间线核查在途货运"
        ],
        [
          "Store → Reading",
          "查看门店级设备证据"
        ]
      ],
      "adaptTitle": "为自己的运营问题制作调查报告",
      "adaptBody": "先明确一个决策，例如库存异常是否需要巡店或跟进供应商。映射相关记录，保留事件时间，并为每项发现附上证据。分享前再审阅结论。",
      "notes": "虚构示例。数据没有商品与冷藏设备的分配关系，因此门店温度信号不能证明具体商品暴露；较晚的货运延误本身也不能解释较早的库存快照。",
      "related": "/solutions/embedded-analytics/",
      "relatedLabel": "了解 Datus 嵌入式分析",
      "faq": [
        {
          "q": "库存分析报告和看板有什么区别？",
          "a": "看板适合持续监控与比较。这份报告围绕一次调查组织筛选条件、证据、待确认问题与后续检查，并复用零售看板背后的同一套定义。"
        },
        {
          "q": "报告能证明库存问题的原因吗？",
          "a": "不能。它区分观察与解释。示例记录的时间与粒度不同，而且缺少部分建立因果关系所需的关联。"
        },
        {
          "q": "数据变化后如何更新报告？",
          "a": "重新运行项目中通过 DOSI 生成结果的脚本，再审阅刷新后的内容。HTML 预览是快照，不包含后台自动刷新服务。"
        }
      ],
      "metricCards": [],
      "metricScope": "",
      "productScene": {
        "title": "从库存异常，找到需要核查的证据。",
        "body": "把库存、发货和温度信号放在同一次分析中。继续追问、核查证据，再决定到门店现场检查什么。",
        "alt": "Datus 对话界面示意：Seattle 库存分析，以及库存、发货和温度证据。",
        "image": "/images/template-scenes/inventory-datus-ui.jpg",
        "label": "产品界面示意",
        "link": "了解 AI/BI"
      },
      "scenario": {
        "image": "/images/template-scenes/retail-scenario.jpg",
        "alt": "零售工作场景示意：冷藏货架旁的门店巡查。",
        "label": "场景示意"
      }
    },
    {
      "title": "跑步分析 Dashboard 模板",
      "eyebrow": "AI Runner Tracker · 运动分析",
      "lead": "体验 AI Runner Tracker 的项目界面，从每周跑量查看到训练负荷。先预览提供的项目快照，再按文档在本地运行完整项目。",
      "question": "安排下一次跑步前，应该检查什么？",
      "answer": "查看已记录的训练，对照明确的目标，并在调整计划前判断恢复证据是否充足。有用的回顾既给出建议，也说明依据。",
      "audience": "跑者 · 训练工具开发者 · 数据与 Agent 开发者",
      "features": [
        {
          "title": "回顾跑步记录",
          "body": "通过一致的指标定义查看跑量与训练历史，区分实测距离和基于比赛形式推定的距离。"
        },
        {
          "title": "在图表旁放上目标",
          "body": "把运动员、目标与计划版本连接到每周回顾，让目标差距有明确的适用范围。"
        },
        {
          "title": "说明回顾的依据",
          "body": "展示发现所依据的日期、记录与规则。源项目由应用与审阅流程处理训练检查，DOSI 提供指标与概念访问。"
        }
      ],
      "modelTitle": "指标与概念关系各司其职",
      "modelBody": "语义模型定义实测跑步距离等指标；概念模型连接运动员、训练、来源活动、目标与回顾。训练建议供人审阅，DOSI 不会自动执行训练规则或批准计划变更。",
      "modelRows": [
        [
          "measured_run_distance_km",
          "虚构示例中三位运动员合计 41 km"
        ],
        [
          "Athlete → TrainingSession → SourceActivity",
          "把训练连接到已记录的来源"
        ],
        [
          "Athlete → Goal → ActionPlan",
          "保留目标与经过审阅的计划版本上下文"
        ]
      ],
      "adaptTitle": "先用虚构示例运行，再接入自己的数据",
      "adaptBody": "下方快速运行使用三位虚构运动员。GitHub 项目还说明了可选的 COROS 与 Garmin 导入方式，两者覆盖范围不同。自己的导入数据保留在本地；解释趋势前，应核查覆盖范围与缺失记录。",
      "notes": "预览使用作者提供的项目截图，不连接实时数据，也不提供医疗建议。下方命令使用独立的虚构示例，因此数值与截图不同。官网不复制个人原始记录。",
      "related": "/blog/semantic-layer-requirements/",
      "relatedLabel": "阅读跑步语义层实践",
      "faq": [
        {
          "q": "这个运动看板能在本地运行吗？",
          "a": "可以。创建 Python 环境、安装项目依赖，构建虚构 DuckDB 数据并生成 HTML 看板。验证模型和查询指标时，需要单独安装 DOSI CLI。"
        },
        {
          "q": "运行模板需要运动手表账号吗？",
          "a": "不需要。首次运行命令使用虚构数据，不连接手表。GitHub 项目另有导入自己 COROS 或 Garmin 数据的说明。"
        },
        {
          "q": "训练规则由 DOSI 执行吗？",
          "a": "不是。DOSI 暴露指标与关联概念，训练检查由看板应用与审阅流程处理。建议和计划变更需要独立的人工审阅。"
        }
      ],
      "metricCards": [
        {
          "name": "实测跑步距离",
          "value": "41",
          "unit": "km",
          "code": "measured_run_distance_km",
          "description": "汇总虚构示例中的实测跑步距离，比赛标称距离另行处理。",
          "formula": "SUM(running_observation.measured_distance_m) / 1000.0",
          "icon": "distance"
        },
        {
          "name": "跑步训练次数",
          "value": "5",
          "unit": "次",
          "code": "run_session_count",
          "description": "按含跑步观察的独立训练事件计数，不把同一训练中的跑步分段重复计次。",
          "formula": "COUNT(DISTINCT running_observation.workout_event_id)",
          "icon": "sessions"
        },
        {
          "name": "COROS 训练负荷",
          "value": "868",
          "unit": "点",
          "code": "coros_training_load",
          "description": "汇总去重后规范记录中的 COROS 跑步与混合训练负荷。",
          "formula": "SUM(CASE WHEN activity.source = 'coros' AND activity.dedup_status = 'canonical' THEN activity.training_load END)",
          "icon": "load"
        }
      ],
      "metricScope": "虚构示例 · 三位运动员合计",
      "productScene": {
        "title": "聊聊这一周的跑步，再核查数字依据。",
        "body": "通过对话了解跑量、训练频次和训练负荷。查看答案对应的指标定义，并在跑步看板中复用。",
        "alt": "Datus 对话界面示意：每周跑步分析，以及跑量、训练次数、负荷和指标上下文。",
        "image": "/images/template-scenes/fitness-datus-ui.jpg",
        "label": "产品界面示意",
        "link": "了解 AI/BI"
      },
      "scenario": {
        "image": "/images/template-scenes/running-scenario.jpg",
        "alt": "跑步场景示意：跑者在公园步道上查看运动手表。",
        "label": "场景示意"
      }
    }
  ]
}
};
