import type { Locale } from '../../i18n/config';

type ChatbotContent = {
 eyebrow:string; title:string; lead:string; note:string;
 demoTitle:string; demoLead:string;
 jobsTitle:string; jobsLead:string; jobs:Array<{title:string;question:string;body:string;href:string;link:string}>;
 flowTitle:string; flowLead:string; flow:Array<{title:string;body:string}>;
 compareTitle:string; compareLead:string; compareHeaders:string[]; compareRows:string[][];
 setupTitle:string; setup:Array<{title:string;body:string}>;
 closingTitle:string; closingBody:string; faqs:Array<{q:string;a:string}>;
};
export const CHATBOT_CONTENT:Record<Locale,ChatbotContent> = {
 en:{
  eyebrow:'Datus Web Chatbot',
  title:'An AI chatbot for data analytics, grounded in your business.',
  lead:'Ask questions about your connected data, follow up on the result, and inspect how the answer was produced. Datus Agent brings business context into the conversation; DOSI supplies reusable metric definitions where configured.',
  note:'Use Datus Studio in your browser. Connect a supported source and configure its context before asking about your own data.',
  demoTitle:'A business question, a follow-up, and the evidence.',
  demoLead:'Northstar, our fictional retail example, defines Premier customers using margin, delivered orders and return rate. The conversation explains who qualifies—and why a high-spending customer can still be excluded.',
  jobsTitle:'What can you ask a data analytics chatbot?',
  jobsLead:'Begin with the business question. Keep the definition, data scope and calculation open to review.',
  jobs:[
   {title:'Understand a metric',question:'“Who qualifies as a Premier customer?”',body:'Use the configured business rule instead of treating a familiar word like “Premier” as a complete specification. Check the period, filters and metric definition.',href:'/solutions/semantic-layer/',link:'Explore shared metric definitions'},
   {title:'Investigate an exception',question:'“Why is Lucas excluded despite his high margin?”',body:'Follow the first result with a narrower question. In this example, Lucas has a 33.3% return rate against a 20% limit. Check source rows before turning an explanation into a business action.',href:'/solutions/retail-analytics/',link:'See the retail example'},
   {title:'Turn checked results into an output',question:'“Create a report for the commercial team.”',body:'Use the appropriate Datus workflow to turn analysis into an HTML report or dashboard. Review the result and configure access before distributing it.',href:'/solutions/ai-bi/',link:'See reports and dashboards'},
  ],
  flowTitle:'How chatbot data analysis works in Datus',
  flowLead:'The chat window is the entry point. The work behind it depends on the source, context and tools you configure.',
  flow:[
   {title:'Ask and clarify',body:'State the business question, time period and audience. Clarify ambiguous terms before interpreting the answer.'},
   {title:'Find the relevant context',body:'Datus Agent can use configured schemas, Reference SQL and business knowledge. With DOSI, supported metric queries use reviewed semantic definitions.'},
   {title:'Query the configured source',body:'The selected tools query the connected data. Database credentials and application policies determine the available access; a semantic model alone does not enforce every permission.'},
   {title:'Inspect and follow up',body:'Review the returned result, available SQL and tool output. Ask a follow-up or use the checked analysis in a report.'},
  ],
  compareTitle:'Evaluate the analysis behind the chat.',
  compareLead:'A fluent answer is only the beginning. These are the checks that matter when a team uses a chatbot for business data.',
  compareHeaders:['Check','What to look for in Datus'],
  compareRows:[
   ['Business meaning','Reusable definitions and context for the selected domain—not a new interpretation of the metric in every prompt.'],
   ['Evidence','The query, tool output and data scope needed to check an answer. Availability depends on the workflow and tools used.'],
   ['Access','A configured source and the appropriate identity and policies. Sharing a chat surface is not permission to access all underlying data.'],
   ['Human review','A way to question the definition, narrow the request and verify the result. Context improves grounding; it does not guarantee every answer is correct.'],
  ],
  setupTitle:'Start in Studio. Prepare the context once.',
  setup:[
   {title:'Connect a supported data source',body:'Set up your project with the required connection and access. A browser interface does not remove warehouse configuration or security review.'},
   {title:'Prepare the business context',body:'Add relevant business knowledge and Reference SQL. Where DOSI is used, review the semantic model and its metric results before sharing them.'},
   {title:'Open the configured Agent conversation',body:'Ask a concrete question, check the returned evidence, then follow up. Published Subagents provide a focused chat experience; availability and access depend on the project configuration.'},
  ],
  closingTitle:'Bring your next business question to Datus.',
  closingBody:'Explore Studio for your team’s data, or contact us about deployment, permissions and a demo for your use case.',
  faqs:[
   {q:'What is an AI chatbot for data analytics?',a:'It is a conversational interface for asking questions about data, requesting analysis and following up on results. In Datus, the Agent uses configured data sources and business context. DOSI can supply reviewed semantic definitions for supported metric queries.'},
   {q:'Which data can Datus analyze?',a:'Datus works with supported database adapters, including Snowflake, Databricks, BigQuery and DuckDB. Configure the connection, permissions and relevant context first. Check the Databases page for the supported sources.'},
   {q:'Can I inspect SQL and metric definitions?',a:'SQL and tool results are available in the relevant query workflows. Where a question uses a DOSI metric, inspect its semantic definition as well. Verify the selected metric, filters, time period and returned evidence rather than relying on the prose answer alone.'},
   {q:'Does the chatbot guarantee correct answers or enforce all access controls?',a:'No. Business context helps ground the analysis, but the Agent can still misunderstand a request or choose an unsuitable tool. Configure database and application access controls, test the intended workflow and review important results before use.'},
   {q:'Is Datus Studio the same as the open-source Datus Agent?',a:'Datus Agent is Apache-2.0 open source. Datus Studio is the hosted product, and DOSI uses Elastic License 2.0. Check the current pricing and deployment options for your team.'},
  ],
 },
 zh:{
  eyebrow:'Datus Web Chatbot',
  title:'用懂业务的 AI 聊天助手，分析你的数据。',
  lead:'围绕已连接的数据提问、追问，并核查答案的依据。Datus Agent 把业务上下文带入对话；配置 DOSI 后，可复用已审核的指标定义。',
  note:'在浏览器中使用 Datus Studio。分析自己的数据前，先连接受支持的数据源并配置相关上下文。',
  demoTitle:'从业务问题到追问，再到核查依据。',
  demoLead:'虚构零售案例 Northstar 根据利润、已交付订单数与退货率定义 Premier 客户。这段对话解释谁符合条件，以及为什么高消费客户也可能未入选。',
  jobsTitle:'数据分析聊天助手可以回答什么问题？',
  jobsLead:'从业务问题出发，同时保留核查定义、数据范围与计算过程的空间。',
  jobs:[
   {title:'理解一个指标',question:'“哪些客户属于 Premier？”',body:'使用已配置的业务规则，不把“Premier”这个称呼本身当作完整定义。核对时间范围、筛选条件与指标口径。',href:'/solutions/semantic-layer/',link:'了解共享指标定义'},
   {title:'调查一个例外',question:'“Lucas 的利润很高，为什么没有入选？”',body:'根据首次回答继续缩小问题范围。在这个案例中，Lucas 的退货率为 33.3%，超过 20% 的上限。采取业务行动前，先核对源数据记录。',href:'/solutions/retail-analytics/',link:'查看零售案例'},
   {title:'把核查后的结果整理成交付物',question:'“给商业团队生成一份报告。”',body:'通过相应的 Datus 工作流，把分析整理成 HTML 报告或看板。分发前审核结果，并配置访问权限。',href:'/solutions/ai-bi/',link:'查看报告与看板'},
  ],
  flowTitle:'Datus 如何完成对话式数据分析？',
  flowLead:'聊天窗口是入口，背后的分析取决于你配置的数据源、上下文与工具。',
  flow:[
   {title:'提问并澄清',body:'说明业务问题、时间范围和面向的对象。有歧义的术语，需要先澄清再解释结果。'},
   {title:'查找相关上下文',body:'Datus Agent 可使用已配置的表结构、Reference SQL 与业务知识。配置 DOSI 后，受支持的指标查询可复用已审核的语义定义。'},
   {title:'查询已配置的数据源',body:'所选工具查询已连接的数据。数据库凭证与应用策略决定可访问的范围；仅有语义模型并不代表所有权限都会自动生效。'},
   {title:'核查并追问',body:'检查返回结果、可用的 SQL 与工具输出。继续追问，或把核查后的分析用于报告。'},
  ],
  compareTitle:'选型时，检查对话背后的分析能力。',
  compareLead:'回答流畅只是起点。团队用聊天助手分析业务数据时，还需要检查这些方面。',
  compareHeaders:['检查项','在 Datus 中关注什么'],
  compareRows:[
   ['业务含义','为所选业务域准备可复用的定义和上下文，避免每次提问都重新解释指标。'],
   ['分析依据','保留核查答案所需的查询、工具输出和数据范围。具体内容取决于所用工作流与工具。'],
   ['访问权限','配置数据源、身份和相应策略。共享一个聊天入口，不等于授权访问全部底层数据。'],
   ['人工核查','允许质疑定义、缩小问题范围并验证结果。上下文帮助 Agent 理解业务，但不能保证每次回答都正确。'],
  ],
  setupTitle:'从 Studio 开始，先准备好业务上下文。',
  setup:[
   {title:'连接受支持的数据源',body:'为项目配置连接与访问权限。使用浏览器并不意味着可以跳过数仓配置或安全审核。'},
   {title:'准备业务上下文',body:'加入相关业务知识和 Reference SQL。使用 DOSI 时，先审核语义模型与指标结果，再共享使用。'},
   {title:'打开已配置的 Agent 对话',body:'提出具体问题，核查返回依据，再继续追问。已发布的子代理提供聚焦业务域的聊天入口；可用性与访问范围取决于项目配置。'},
  ],
  closingTitle:'带着下一个业务问题，开始使用 Datus。',
  closingBody:'在 Studio 中探索团队的数据，或联系我们，讨论部署、权限和适合你业务场景的演示。',
  faqs:[
   {q:'什么是用于数据分析的 AI 聊天助手？',a:'它是一种对话式入口，用来查询数据、发起分析并围绕结果追问。在 Datus 中，Agent 使用已配置的数据源与业务上下文。配置 DOSI 后，受支持的指标查询可使用已审核的语义定义。'},
   {q:'Datus 能分析哪些数据？',a:'Datus 通过受支持的数据库适配器连接 Snowflake、Databricks、BigQuery、DuckDB 等数据源。先配置连接、权限与相关上下文。具体支持范围请查看数据库页面。'},
   {q:'可以核查 SQL 和指标定义吗？',a:'在相应的查询工作流中，可查看 SQL 与工具结果。使用 DOSI 指标时，也应检查语义定义。核对所选指标、筛选条件、时间范围与返回依据，不只阅读文字结论。'},
   {q:'聊天助手能保证答案正确，或自动落实所有权限吗？',a:'不能。业务上下文帮助 Agent 理解问题，但它仍可能误解请求或选择不合适的工具。需要配置数据库与应用访问控制，测试实际工作流，并在使用重要结果前核查。'},
   {q:'Datus Studio 与开源的 Datus Agent 是同一个产品吗？',a:'Datus Agent 采用 Apache-2.0 开源许可。Datus Studio 是托管产品，DOSI 采用 Elastic License 2.0。请结合当前定价与部署选项，为团队选择使用方式。'},
  ],
 },
};
