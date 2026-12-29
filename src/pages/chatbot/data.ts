import type { Locale } from '../../i18n/config';

type ChatbotContent = {
 eyebrow:string; title:string; lead:string; note:string;
 jobsTitle:string; jobsLead:string; jobs:Array<{title:string;question:string;body:string;href:string;link:string}>;
 flowTitle:string; flowLead:string; flow:Array<{title:string;body:string}>;
 compareTitle:string; compareLead:string; compareHeaders:string[]; compareRows:string[][];
 setupTitle:string; setup:Array<{title:string;body:string}>;
 closingTitle:string; closingBody:string; faqs:Array<{q:string;a:string}>;
};
export const CHATBOT_CONTENT:Record<Locale,ChatbotContent> = {
 en:{
  eyebrow:'AI chatbot for data analysis',
  title:'Chat with your data. Check the answer.',
  lead:'Ask Datus Agent a business question, follow up on an unexpected result and inspect the SQL. See how a retailer’s customer list changes when you count returns by order or by item.',
  note:'The example uses fictional retail data. Connect a supported data source in Datus Studio to ask your own questions.',
  jobsTitle:'What can you ask a data analytics chatbot?',
  jobsLead:'Northstar’s retail team needs a list of Premier customers for a campaign. Before sharing it, the team checks who made the list and why.',
  jobs:[
   {title:'Check the definition',question:'“What counts as a return?”',body:'Northstar counts a delivered order once if any of its items came back. A team can define that metric in DOSI and reuse it for the next campaign.',href:'/solutions/semantic-layer/',link:'Explore shared metrics'},
   {title:'Investigate an exception',question:'“Why did Lucas miss the cut?”',body:'Three of his nine orders had returns. Counting four returned items out of 35 would put him below the limit, but that changes the rule.',href:'/solutions/retail-analytics/',link:'See the retail example'},
   {title:'Share the result',question:'“Can I see this in a report?”',body:'Use the checked list in a report or dashboard. Include the return rule and the reporting period so the next reader can verify the result.',href:'/solutions/ai-bi/',link:'See reports and dashboards'},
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
   {q:'What is an AI chatbot for data analysis?',a:'It is a conversational interface for asking questions about data, requesting analysis and following up on results. In Datus, the Agent uses configured data sources and business context. DOSI can supply reviewed semantic definitions for supported metric queries.'},
   {q:'Which data can Datus analyze?',a:'Datus works with supported database adapters, including Snowflake, Databricks, BigQuery and DuckDB. Configure the connection, permissions and relevant context first. Check the Databases page for the supported sources.'},
   {q:'Can I inspect SQL and metric definitions?',a:'Yes. Choose “View SQL” in this sample to download a query that runs in DuckDB with the included data. In Datus Studio, available SQL and tool results depend on the workflow. For a DOSI metric, check its definition, filters and time period against the business question.'},
   {q:'Does the chatbot guarantee correct answers or enforce all access controls?',a:'No. Business context helps ground the analysis, but the Agent can still misunderstand a request or choose an unsuitable tool. Configure database and application access controls, test the intended workflow and review important results before use.'},
   {q:'Is Datus Studio the same as the open-source Datus Agent?',a:'Datus Agent is Apache-2.0 open source. Datus Studio is the hosted product, and DOSI uses Elastic License 2.0. Check the current pricing and deployment options for your team.'},
  ],
 },
 zh:{
  eyebrow:'AI 数据分析聊天助手',
  title:'用对话分析数据，核查每个答案的依据',
  lead:'向 Datus Agent 提问，遇到意外结果可以继续追问、查看 SQL。用这个零售示例试一试，按订单或按件数算退货率，会员名单会有什么不同？',
  note:'示例使用虚构的零售数据。要分析自己的数据，可在 Datus Studio 中连接受支持的数据源。',
  jobsTitle:'数据分析聊天助手可以回答什么问题？',
  jobsLead:'零售商 Northstar 准备为 Premier 会员推出一次活动。发出邀请前，团队需要核对名单，弄清楚入选和落选的原因。',
  jobs:[
   {title:'核对指标定义',question:'“退货次数是怎么算的？”',body:'Northstar 按订单统计。一笔已交付订单中只要有商品退回，就计为一笔退货订单。团队可以用 DOSI 定义这个指标，下次活动继续沿用。',href:'/solutions/semantic-layer/',link:'了解共享指标定义'},
   {title:'追问例外情况',question:'“Lucas 为什么没入选？”',body:'Lucas 的 9 笔订单中有 3 笔发生退货。如果按 35 件商品中退回 4 件计算，退货率就低于上限，但这样会改变会员筛选规则。',href:'/solutions/retail-analytics/',link:'查看零售案例'},
   {title:'分享分析结果',question:'“能把这份名单做成报表吗？”',body:'用核对后的名单制作报表或看板，注明退货率的计算规则和统计周期，方便其他同事复核。',href:'/solutions/ai-bi/',link:'查看报表和看板'},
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
   {q:'可以核查 SQL 和指标定义吗？',a:'可以。在本页选择“查看 SQL”，即可下载包含示例数据的查询，在 DuckDB 中复核结果。Datus Studio 中可查看的 SQL 和工具结果取决于工作流程。使用 DOSI 指标时，还要核对定义、筛选条件和统计周期是否符合业务问题。'},
   {q:'聊天助手能保证答案正确，或自动落实所有权限吗？',a:'不能。业务上下文帮助 Agent 理解问题，但它仍可能误解请求或选择不合适的工具。需要配置数据库与应用访问控制，测试实际工作流，并在使用重要结果前核查。'},
   {q:'Datus Studio 与开源的 Datus Agent 是同一个产品吗？',a:'Datus Agent 采用 Apache-2.0 开源许可。Datus Studio 是托管产品，DOSI 采用 Elastic License 2.0。请结合当前定价与部署选项，为团队选择使用方式。'},
  ],
 },
};
