import type { Locale } from '../../../i18n/config';

const en = {
  "eyebrow": "Datus + Tableau",
  "title": "Tableau to Agent-Native Semantic Models and HTML Dashboards",
  "lead": "Datus migrates your Tableau data sources and dashboards into an Agent-native semantic model, then rebuilds the experience as an HTML dashboard on that model. One shared definition layer now serves agents, reports and the people who read them—while your Tableau estate stays in place.",
  "primary": "Book a demo",
  "secondary": "Watch the 22-second demo",
  "heroNodes": [
    "Tableau data sources + dashboard definitions",
    "Agent-native semantic model",
    "Rebuilt HTML reports + dashboards",
    "Read-only to Tableau, validated against source"
  ],
  "heroLabel": "Tableau data sources and dashboard definitions become an Agent-native semantic model, then an HTML dashboard rebuilt on that model. Tableau remains read-only.",
  "heroNote": "Experimental, read-only to Tableau. Start with a scoped pilot and validate representative numbers and views before a wider rollout.",
  "workflow": {
    "eyebrow": "The migration path",
    "title": "A migration, not another dashboard export.",
    "lead": "Start with one Tableau dashboard and the definitions behind it. The path turns that source into an Agent-native semantic model, rebuilds the experience as an HTML dashboard, and shows what still needs a human decision.",
    "steps": [
      {
        "title": "Choose one dashboard",
        "body": "Pick a dashboard people use and whose numbers they know. Scope the pilot to that dashboard and its supporting definitions. The rest of Tableau stays exactly where it is."
      },
      {
        "title": "Turn the definitions into an Agent-native semantic model",
        "body": "Datus reads the data source definitions, calculations, dimensions and relationships behind the dashboard. What it can carry becomes an Ossie-compatible semantic model; what is missing or ambiguous stays visible for review."
      },
      {
        "title": "Rebuild the experience as an HTML dashboard",
        "body": "The layout, filters and interactions are rebuilt in Datus on that model. The result is an HTML dashboard your team can open and share, not a static export or a screenshot of Tableau."
      },
      {
        "title": "Validate, then decide what comes next",
        "body": "Compare representative numbers and views with the source. Resolve flagged definitions, record the acceptance decision, and use that evidence to choose the next dashboard."
      }
    ],
    "note": "The aim is a reusable platform asset, not a perfect clone of every Tableau feature. Scope the first move around one decision you want the platform to support.",
    "docs": "Read the technical guide for your data team"
  },
  "evidence": {
    "eyebrow": "Evidence before trust",
    "title": "A migration your team can review before it scales.",
    "lead": "The result should not be a black box. Datus records the basis of the model, the gaps and the validation path so business, data and platform owners can make one decision together.",
    "cards": [
      {
        "title": "What came from Tableau",
        "body": "The source definitions, calculations, relationships and observed coverage are kept for review. You can see which definitions the model is built from and what still needs a decision. See which fields a dashboard calculation depends on and which definitions still need review."
      },
      {
        "title": "What the platform receives",
        "body": "A reusable Agent-native semantic model, not a screenshot. It becomes shared context for the Datus Agent, Dosi, reports and HTML dashboards instead of logic locked inside one workbook."
      },
      {
        "title": "What must be proven",
        "body": "Compare representative numbers and views with Tableau before acceptance. A model that loads or a dashboard that renders is a candidate, not evidence that the business answer is correct."
      }
    ],
    "inventory": "See a calculated-field inventory"
  },
  "limits": {
    "eyebrow": "What to plan for",
    "title": "The boundaries are part of the plan.",
    "items": [
      {
        "title": "Tableau stays in place",
        "body": "The migration is read-only to Tableau: no publish, delete, flow run or extract refresh. Existing Tableau users keep working while the pilot runs."
      },
      {
        "title": "Not every dashboard is a straight lift",
        "body": "Worksheet-specific calculations, missing definitions and access limits can require review. Unsupported pieces are called out instead of being hidden or approximated."
      },
      {
        "title": "Rendered is not the same as correct",
        "body": "A model that loads or a dashboard that renders does not prove the business answer. Accept a migration only after it matches representative Tableau numbers and views."
      },
      {
        "title": "Start small, then scale",
        "body": "The Tableau plugin is experimental and every estate is different. Confirm fit on a scoped dashboard, with an owner and a clear acceptance gate, before planning a wider rollout."
      }
    ]
  },
  "workflows": {
    "eyebrow": "Platform value",
    "title": "One model. Three places the value compounds.",
    "lead": "The point is not a copy of one dashboard. It is giving every consumer the same definitions: the agent that answers, the engine that runs metrics, and the team that reads the HTML dashboard.",
    "cards": [
      {
        "label": "Ask",
        "name": "Datus Agent",
        "body": "An agent can answer questions such as “Which store led net sales?” from the migrated metrics, dimensions and relationships—not from a copied chart or a fresh guess at the SQL."
      },
      {
        "label": "Execute",
        "name": "Dosi",
        "body": "The same semantic model is what Dosi uses to compile and run queries. Reports, dashboards and agent answers resolve against one definition."
      },
      {
        "label": "See & share",
        "name": "HTML dashboards",
        "body": "Analysts get a familiar dashboard experience in HTML, with reports they can open, share and schedule on the same model. Improve the view without redefining the metrics."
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
  "faqTitle": "Questions for a migration decision",
  "faqs": [
    {
      "q": "Is Datus replacing Tableau?",
      "a": "No. Tableau stays in place and remains read-only to Datus. Datus migrates the definitions behind a selected dashboard into a semantic model and rebuilds the experience as an HTML dashboard on that model. Teams can keep using Tableau while the new path is validated."
    },
    {
      "q": "What does the business get from a migration?",
      "a": "One reusable set of definitions for people and agents. Datus Agent answers using the migrated context, reports and HTML dashboards run on the same metrics, and the logic no longer lives inside a single workbook."
    },
    {
      "q": "Do we need to migrate every dashboard at once?",
      "a": "No. Start with one dashboard that has an owner and a known answer. Use its evidence and acceptance decision to choose what to move next. The plugin’s scope is explicit; it doesn’t crawl your whole estate by default."
    },
    {
      "q": "Can we trust a rebuilt dashboard to match Tableau?",
      "a": "Not until it is validated. Compare representative numbers and views at the same grain, filters and time zone. Treat flagged definitions and blocked charts as work still open."
    },
    {
      "q": "What do we need before a pilot?",
      "a": "A Tableau Cloud or Server site you can read, a dashboard with an owner and a known answer, and a small group to review the definitions and validate the result. The plugin is experimental, so confirm compatibility and access in your own environment first."
    },
    {
      "q": "Who owns the model after migration?",
      "a": "Treat the semantic model as a shared platform asset. The analytics or data engineering team reviews and governs definitions; report owners can change the HTML dashboard without redefining the metrics. Agree this ownership before the pilot starts."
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
  "title": "把 Tableau 数据源和仪表板迁移为 Agent 原生语义模型与 HTML 看板",
  "lead": "Datus 把 Tableau 数据源和仪表板迁移为 Agent 原生语义模型，并在这套模型上把体验重建为 HTML 看板。同一套定义开始服务 Agent、报告和读报告的人，现有的 Tableau 环境留在原位。",
  "primary": "预约演示",
  "secondary": "看 22 秒演示",
  "heroNodes": [
    "Tableau 数据源 + 仪表板定义",
    "Agent 原生语义模型",
    "重建的 HTML 报告 + 看板",
    "对 Tableau 只读，并用来源验证"
  ],
  "heroLabel": "Tableau 数据源与仪表板定义变为 Agent 原生语义模型，再被重建为该模型上的 HTML 看板。Tableau 保持只读。",
  "heroNote": "实验性功能，对 Tableau 只读。先做范围明确的试点，并验证有代表性的数字与视图，再考虑扩大范围。",
  "workflow": {
    "eyebrow": "迁移路径",
    "title": "这是一次迁移，不是再多做一张看板。",
    "lead": "从一张 Tableau 仪表板及其背后的定义开始。这条路径把来源转成 Agent 原生语义模型，再把体验重建为 HTML 看板，同时清楚地告诉你哪些地方还需要人来判断。",
    "steps": [
      {
        "title": "选一张仪表板",
        "body": "挑一张团队在用的、数字也有已知答案的仪表板。把试点范围限定在这张仪表板及其支撑定义上，Tableau 里的其他内容保持原样。"
      },
      {
        "title": "把定义转成 Agent 原生语义模型",
        "body": "Datus 读取仪表板背后的数据源定义、计算、维度和关系。能带过来的部分成为兼容 Ossie 的语义模型；缺失或有歧义的部分留待审核，不会被悄悄猜掉。"
      },
      {
        "title": "把体验重建为 HTML 看板",
        "body": "布局、筛选和交互在 Datus 里基于这套模型重建。团队得到一张可以打开、可以分享的 HTML 看板，而不是静态导出或 Tableau 的截图。"
      },
      {
        "title": "验证，再决定下一步",
        "body": "拿有代表性的数字和视图跟来源对照。处理被标记的定义，记下验收结论，再用这份证据决定下一张仪表板。"
      }
    ],
    "note": "目标是留下可复用的平台资产，不是把 Tableau 的每个功能都做成一模一样的复制品。先把第一步的范围绑在你想让平台支撑的一个业务决策上。",
    "docs": "查看给数据团队的技术指南"
  },
  "evidence": {
    "eyebrow": "先看证据，再谈信任",
    "title": "先让团队审得明白，再谈规模化。",
    "lead": "结果不该是黑盒。Datus 会留下模型的依据、缺口和验证路径，让业务、数据和平台负责人可以一起做同一个判断。",
    "cards": [
      {
        "title": "哪些定义来自 Tableau",
        "body": "来源定义、计算、关系和实际观察到的覆盖情况都保留下来供审核。你可以看到模型建立在哪些定义上，以及哪里还需要决定。查看一个仪表板计算依赖哪些字段，以及哪些定义仍需复核。"
      },
      {
        "title": "平台拿到了什么",
        "body": "一个可复用的 Agent 原生语义模型，而不是一张截图。它成为 Datus Agent、Dosi、报告和 HTML 看板共用的上下文，而不是锁在一个工作簿里的逻辑。"
      },
      {
        "title": "必须先证明什么",
        "body": "验收前先拿有代表性的数字和视图跟 Tableau 对照。模型能打开、看板能渲染，只是候选；它并不证明业务答案是对的。"
      }
    ],
    "inventory": "查看计算字段盘点"
  },
  "limits": {
    "eyebrow": "先想清楚边界",
    "title": "边界本身就是迁移计划的一部分。",
    "items": [
      {
        "title": "Tableau 留在原位",
        "body": "迁移对 Tableau 只读：不发布、不删除、不运行流程、也不刷新提取。试点期间，现有 Tableau 用户继续正常工作。"
      },
      {
        "title": "不是每张看板都能直接搬",
        "body": "依赖特定工作表的计算、缺失的定义和访问限制都可能需要复核。不支持的部分会被明确标出，而不是藏起来或近似处理。"
      },
      {
        "title": "能渲染不等于算得对",
        "body": "模型能加载、看板能渲染，不代表业务答案正确。只有对上有代表性的 Tableau 数字和视图，迁移才算通过验收。"
      },
      {
        "title": "先小范围，再扩大",
        "body": "Tableau 插件仍属实验性，每家企业环境也不同。先用一张范围明确的仪表板确认适配，明确负责人和验收门槛，再规划更大范围的推广。"
      }
    ]
  },
  "workflows": {
    "eyebrow": "平台价值",
    "title": "一套模型，三处持续放大的价值。",
    "lead": "重点不是复制一张看板，而是让每个使用方拿到同一套定义：回答问题的 Agent、执行指标的引擎，以及读 HTML 看板的团队。",
    "cards": [
      {
        "label": "提问",
        "name": "Datus Agent",
        "body": "Agent 可以基于迁移过来的指标、维度和关系回答“哪家门店的净销售额最高？”这类问题，而不是从复制来的图表或临时猜的 SQL 出发。"
      },
      {
        "label": "执行",
        "name": "Dosi",
        "body": "Dosi 编译和运行查询时用的也是这套语义模型。报告、看板和 Agent 的回答都落到同一套定义上。"
      },
      {
        "label": "查看与分享",
        "name": "HTML 看板",
        "body": "分析师拿到熟悉的 HTML 看板体验，也能在同一套模型上打开、分享和安排报告。改视图不用重新定义指标。"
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
  "faqTitle": "Tableau 迁移常见问题",
  "faqs": [
    {
      "q": "Datus 是要替换 Tableau 吗？",
      "a": "不是。Tableau 继续留在原位，对 Datus 只读。Datus 把选中的仪表板背后的定义迁移成语义模型，再在该模型上把体验重建为 HTML 看板。在新路径完成验证前，团队可以继续用 Tableau。"
    },
    {
      "q": "迁移能给业务带来什么？",
      "a": "让团队和 Agent 共用一套可复用的定义。Datus Agent 用迁移来的上下文回答问题，报告和 HTML 看板跑在同一套指标上，业务逻辑不再只活在一个工作簿里。"
    },
    {
      "q": "我们需要一次迁移所有仪表板吗？",
      "a": "不需要。先选一张有负责人、答案也已知的仪表板。用它的证据和验收结论决定下一步迁什么。插件会明确自己的范围，不会默认扫遍整个资产。"
    },
    {
      "q": "重建的看板可以和 Tableau 信任到一样吗？",
      "a": "验证之前不能。用相同的粒度、筛选和时区对齐，比较有代表性的数字和视图。被标记的定义和被阻断的图表都算尚未完成的工作。"
    },
    {
      "q": "做试点之前需要准备什么？",
      "a": "一个你有读取权限的 Tableau Cloud 或 Server 站点、一张有负责人和已知答案的仪表板，以及一小群负责审核定义和验证结果的人。插件仍是实验性功能，所以要先在你们的环境里确认兼容性与访问权限。"
    },
    {
      "q": "迁移后，这套模型归谁负责？",
      "a": "把语义模型当成共享的平台资产。分析和数据工程团队负责审核和治理定义；报告负责人可以修改 HTML 看板，而不必重新定义指标。开始在试点之前就应约定清楚。"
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
