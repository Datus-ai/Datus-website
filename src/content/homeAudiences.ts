import type { Locale } from '../i18n/config';
const en={
 eyebrow:'Agent-native',heading:'Build with context. Put it to work.',
 lead:'Develop data systems, create visual analysis, and answer business questions from one shared business context.',
 paths:[
  {name:'For data engineers',title:'What can a data engineer do with Datus Agent?',body:'Give the Agent a schema, trusted SQL and a refund rule. Ask for a revised sales query and an explanation of which orders count.',check:'Check a closed month and a refunded order. Once your team approves, your scheduler triggers the job and your transformation tool runs the SQL.',href:'/products/cli/',link:'Explore the CLI',github:'Agent on GitHub'},
  {name:'For analysts',title:'From a question to a dashboard or HTML report.',body:'Build dashboards that respond to filters, or publish reports that preserve reviewed findings. Refine both with Datus Agent in Studio.',href:'/products/studio/',link:'Explore Datus Studio'},
  {name:'For business users',title:'Bring business context into the assistant you use.',body:'Use configured MCP connections to ask questions in ChatGPT, Claude, or another compatible client, grounded in your team’s definitions.',href:'/mcp/',link:'Explore MCP connections'},
 ],
 analyst:{workspace:'Datus Studio',assistant:'Datus Agent',dashboard:'Dashboard',report:'HTML report',request:'Build a dashboard and an HTML report of Premier customer margin.',response:'I’ll use the shared model and keep the query with the report.',files:'Analysis files',render:'Report preview',title:'Premier customer review',qualified:'Qualified customers',margin:'Customer margin',sample:'Northstar · recorded sample',reportBody:'Review the qualifying customers using the same business definitions. The report keeps the query and the calculation together.',artifact:'reports/premier/render/app.jsx',dashboardFile:'dashboards/premier/render/app.jsx',prompt:'Continue refining this analysis…'},
 business:{example:'Example via MCP',context:'Datus business context',request:'Which customers qualify for Premier, and what is their margin?',reply:'Using the shared Premier definition, these three customers qualify in the recorded Northstar example.',tools:'Datus · semantic query',evidence:'View calculation & SQL',metric:'Metric definition',sql:'Generated SQL',input:'Ask a business question…',clients:'MCP clients',clientHint:'Connect your preferred compatible client.',values:['Customer','Margin'],responseTitle:'Grounded in shared definitions'},
};
export const HOME_AUDIENCES:Record<Locale,typeof en>={en,zh:{
 eyebrow:'融入 Agent 工作流程',heading:'用共享上下文开发，也用它开展分析。',
 lead:'开发数据系统、生成可视化分析、回答业务问题——复用同一份业务上下文。',
 paths:[
  {name:'数据工程师',title:'数据工程师如何用 Datus Agent 修改报表？',body:'提供表结构、参考 SQL 和退款规则，让 Datus Agent 起草销售额查询，并说明哪些订单会计入。',check:'用已结账月份的报表核对总额，再检查一笔退款。团队审阅通过后，调度器按计划触发任务，由现有数据转换工具运行 SQL。',href:'/products/cli/',link:'了解 Datus Agent',github:'在 GitHub 上查看'},
  {name:'分析师',title:'从一个问题，生成仪表盘或 HTML 报告。',body:'构建可筛选探索的仪表盘，或发布保留分析结果的报告。在 Studio 中与 Datus Agent 一起完善查询、图表与结论。',href:'/products/studio/',link:'了解 Datus Studio'},
  {name:'业务用户',title:'在常用的助手中，使用团队的业务上下文。',body:'通过已配置的 MCP 连接，在 ChatGPT、Claude 或其他兼容客户端中提问，让分析基于团队维护的业务定义。',href:'/mcp/',link:'了解 MCP 接入方式'},
 ],
 analyst:{workspace:'Datus Studio',assistant:'Datus Agent',dashboard:'仪表盘',report:'HTML 报告',request:'请为 Premier 客户利润生成仪表盘和 HTML 报告。',response:'我会使用共享模型，并将查询与报告保存在一起。',files:'分析文件',render:'报告预览',title:'Premier 客户分析',qualified:'符合条件的客户',margin:'客户利润',sample:'Northstar · 执行记录示例',reportBody:'使用同一套业务定义，查看符合条件的客户。报告保留了查询与计算依据，方便继续检查和完善。',artifact:'reports/premier/render/app.jsx',dashboardFile:'dashboards/premier/render/app.jsx',prompt:'继续完善这份分析…'},
 business:{example:'通过 MCP 接入的示意',context:'Datus 业务上下文',request:'哪些客户符合 Premier 条件？他们分别贡献了多少利润？',reply:'根据共享的 Premier 定义，在 Northstar 执行记录示例中，以下三位客户符合条件。',tools:'Datus · 语义查询',evidence:'查看计算口径与 SQL',metric:'指标定义',sql:'生成的 SQL',input:'提出一个业务问题…',clients:'MCP 客户端',clientHint:'连接你常用的兼容客户端。',values:['客户','利润'],responseTitle:'基于共享业务定义'},
}};
