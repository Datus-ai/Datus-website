import type { Locale } from '../../../i18n/config';
const en = {
 eyebrow: 'Choosing a BigQuery semantic layer', heading: 'One semantic model across your BigQuery workflows.',
 lead: 'Decide where shared metrics are defined, how existing models contribute, and how BI tools and agents consume them.',
 items: [
  {title:'Where should business definitions live?',body:'Keep existing dbt transformations and BigQuery tables. Define the metrics you want agents and applications to share in a reviewed model. Check how changes reach each consumer; connecting to the same warehouse does not automatically synchronize LookML, dbt metrics and Ossie.',label:'Explore the semantic layer approach',href:'/solutions/semantic-layer/'},
  {title:'How do existing dbt models and views fit?',body:'Use curated BigQuery tables or views as the data foundation. Keep transformations in dbt, and describe shared metric expressions, dimensions and relationships in the semantic model. Start with a small set of definitions and validate them against existing reporting logic.',label:'See semantic model examples',href:'/blog/semantic-model-examples/'},
  {title:'What should your agent request?',body:'BigQuery MCP exposes metadata and SQL query tools. DOSI exposes compatible model definitions and metric-query tools. Choose whether the agent should explore tables or request a reviewed metric; verify which endpoint and definition it actually uses.',label:'Inspect DOSI MCP tools',href:'https://dosi.datus.ai/mcp/'},
 ],
 faq:[
  {q:'Does BigQuery MCP replace a semantic layer?',a:'The remote BigQuery MCP server exposes metadata and SQL query tools. It can work with curated views and SQL that your team defines. A DOSI metric request instead uses a reviewed, compatible Apache Ossie model. Choose the tool contract for the task; connecting through MCP does not automatically synchronize LookML, dbt and Ossie definitions.'},
  {q:'Whose BigQuery permissions does DOSI use?',a:'The documented DOSI connector authenticates with its configured service account. BigQuery applies that identity’s permissions to the job and data access. If several users share an application, configure and test caller-specific policies for that deployment; do not assume every viewer’s personal BigQuery identity is forwarded automatically.'},
  {q:'Do I need Looker to use a semantic layer on BigQuery?',a:'No. Looker is one modeling and consumption path. Datus/DOSI uses compatible Apache Ossie definitions and queries BigQuery separately. Keep Looker for existing dashboards and use DOSI interfaces to serve shared metrics to agents and applications.'},
  {q:'Can I reuse dbt models and BigQuery views?',a:'They can provide the data foundation for a semantic model. Start with curated outputs and document their grain, metric expressions and relationships. Keeping dbt transformations does not require moving the data. Review the selected definitions against existing reports before sharing them.'},
 ]
};
export const BIGQUERY_EVALUATION: Record<Locale,typeof en>={en,zh:{
 eyebrow:'选择 BigQuery 语义层',heading:'让 BigQuery 工作流使用同一套语义定义。',lead:'明确共享指标在哪里定义、已有模型如何复用，以及 BI 工具和 Agent 如何使用这些定义。',
 items:[
  {title:'业务定义应该维护在哪里？',body:'保留现有 dbt 转换与 BigQuery 表，把需要供 Agent 和应用共享的指标整理为可审核模型。确认定义变更如何传到各使用方；连接同一个数仓，不代表 LookML、dbt 指标与 Ossie 会自动同步。',label:'了解语义层方案',href:'/solutions/semantic-layer/'},
  {title:'已有 dbt 模型和 View 如何复用？',body:'将整理好的 BigQuery 表或 View 作为数据基础，继续用 dbt 处理转换，在语义模型中描述共享的指标表达式、维度与关系。先从少量定义开始，与已有报表口径对照验证。',label:'查看语义模型示例',href:'/blog/semantic-model-examples/'},
  {title:'Agent 应该请求什么？',body:'BigQuery MCP 提供元数据与 SQL 查询工具，DOSI 提供兼容模型的定义与指标查询工具。根据任务，选择让 Agent 探索表，或请求已审核的指标；核对它实际使用的接口与定义。',label:'查看 DOSI MCP 工具',href:'https://dosi.datus.ai/mcp/'},
 ],
 faq:[
  {q:'BigQuery MCP 能替代语义层吗？',a:'BigQuery 远程 MCP 服务提供元数据与 SQL 查询工具，可以使用团队维护的 View 和 SQL。DOSI 的指标请求则使用已审核、兼容的 Apache Ossie 模型。应根据任务选择工具接口；通过 MCP 连接，不代表 LookML、dbt 与 Ossie 定义会自动同步。'},
  {q:'DOSI 使用谁的 BigQuery 权限？',a:'文档中的 DOSI 连接器使用配置好的服务账号进行认证，BigQuery 根据该身份检查作业与数据访问权限。如果应用供多位用户使用，需要针对该部署配置并验证调用方策略；不要默认每位查看者的个人 BigQuery 身份都会自动传递。'},
  {q:'在 BigQuery 上使用语义层，必须使用 Looker 吗？',a:'不必。Looker 是一种建模和使用路径。Datus／DOSI 使用兼容的 Apache Ossie 定义，通过独立路径查询 BigQuery。可以继续用 Looker 运行现有仪表板，通过 DOSI 接口为 Agent 和应用提供共享指标。'},
  {q:'已有的 dbt 模型和 BigQuery View 能继续使用吗？',a:'它们可以作为语义模型的数据基础。从整理好的输出开始，明确粒度、指标表达式和关系。保留 dbt 转换不需要迁移数据，发布共享指标前，先与已有报表核对选定的业务定义。'},
 ]
}};
