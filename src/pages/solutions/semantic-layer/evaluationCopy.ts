import type { Locale } from '../../../i18n/config';
export const SOURCES = ['snowflake','bigquery','databricks','duckdb','postgresql','other'] as const;
export const CONSUMERS = ['agent','bi','both'] as const;
export type EvaluationSource = typeof SOURCES[number];
export type EvaluationConsumer = typeof CONSUMERS[number];
export type EvaluationAccess = 'team' | 'roles';
export type EvaluationSettings = { source: EvaluationSource; consumer: EvaluationConsumer; access: EvaluationAccess; metric: string };
const en = {
 eyebrow:'Your evaluation',title:'Build a test plan for your own stack.',
 lead:'Choose your data source and users. Get a practical checklist to evaluate a semantic layer.',
 controls:'Evaluation settings',source:'Data source',consumer:'Who will consume the metric?',metric:'Metric to evaluate',metricHint:'Use a metric name; no data or credentials are needed.',
 privacy:'The plan stays in your browser until you copy or download it.',
 sourceLabels:{snowflake:'Snowflake',bigquery:'BigQuery',databricks:'Databricks',duckdb:'DuckDB',postgresql:'PostgreSQL',other:'Other / not decided'},
 consumerLabels:{agent:'AI agent',bi:'BI dashboard',both:'Agent and BI dashboard'},
 access:'Data access',team:'One team',roles:'Different user roles',
 planTitle:'Your evaluation plan',planState:'To be tested',defaultMetric:'Net revenue',
 steps:{
 definition:{title:'Agree the reference',body:'Define {metric}: owner, grain, time window and a known result to compare.'},
 execution:{title:'Verify the source query',body:'Run the metric on {source}. Save the model version, generated SQL and source timestamp.'},
 otherExecution:{title:'Confirm the execution path',body:'Check connector and runtime coverage, then run the metric against a reviewed reference.'},
 agent:{title:'Check the agent answer',body:'Ask a scoped question. Compare the returned metric, filters and time range with the reference.'},
 bi:{title:'Check the BI result',body:'Verify the supported BI handoff, then compare its value and filters with the reference.'},
 both:{title:'Compare both interfaces',body:'Use the same metric, filters and time range in the agent and BI. Explain any difference.'},
 team:{title:'Check permitted access',body:'Use a least-privilege identity. Confirm which data the query and exported result can expose.'},
 roles:{title:'Test allowed and denied roles',body:'Try both identities. Check row, column and export restrictions in the actual integration.'},
 change:{title:'Retest a reviewed change',body:'Change one agreed filter or definition. Rerun the reference and consumer checks before release.'},
 },
 copy:'Copy plan',copied:'Plan copied',copyError:'Copy unavailable. Download the plan.',download:'Download plan',downloaded:'Plan download started',
 evidence:'Record the SQL, expected result, actual result and finding for each check.',
 demo:'Bring this plan to a Datus demo',blank:'Prefer a blank worksheet? Download the PDF',
 converter:'Already have a model? Inspect its conversion',
 markdownTitle:'Semantic layer evaluation plan',markdownScope:'Scope',markdownMetric:'Metric',markdownSource:'Data source',markdownConsumer:'Consumer',markdownAccess:'Access scope',markdownStatus:'Planning checklist; no connection or execution test has been performed.',
 evidenceFields:['Model / runtime version:','Reference and time window:','Generated SQL:','Expected result:','Actual result:','Reviewer and finding:'],
 groups:['Model and deployment','Interfaces and execution','Portability','Licensing'],groupLabel:'Comparison topic',planLink:'Plan your evaluation',
};
export const EVALUATION_COPY:Record<Locale,typeof en>={en,zh:{
 eyebrow:'团队评估',title:'为你的技术栈准备一份验证计划。',
 lead:'选择指标所在的数据源和使用入口，生成可由团队执行的检查清单，再决定如何采用语义层。',
 controls:'评估设置',source:'数据源',consumer:'通过什么入口使用指标？',metric:'要评估的指标',metricHint:'只需填写指标名称，不需要数据或凭据。',
 privacy:'计划留在当前浏览器中，由你选择复制或下载。',
 sourceLabels:{snowflake:'Snowflake',bigquery:'BigQuery',databricks:'Databricks',duckdb:'DuckDB',postgresql:'PostgreSQL',other:'其他／尚未确定'},
 consumerLabels:{agent:'AI Agent',bi:'BI 看板',both:'Agent 与 BI 看板'},
 access:'数据访问范围',team:'同一团队',roles:'不同用户角色',planTitle:'你的验证计划',planState:'待执行',defaultMetric:'净收入',
 steps:{
 definition:{title:'确认参照口径',body:'定义 {metric} 的负责人、粒度和时间范围，并准备一个可核对的已知结果。'},
 execution:{title:'核查数据源查询',body:'在 {source} 上执行指标，记录模型版本、生成的 SQL 和数据时间。'},
 otherExecution:{title:'确认执行路径',body:'先核查连接与执行引擎的支持范围，再将指标结果与审核过的参照核对。'},
 agent:{title:'核对 Agent 答案',body:'提出范围明确的问题，核对返回的指标、筛选条件、时间范围与参照是否一致。'},
 bi:{title:'核对 BI 结果',body:'确认受支持的 BI 接入方式，再核对指标结果与筛选条件。'},
 both:{title:'对比两个入口',body:'让 Agent 与 BI 使用相同指标、筛选条件和时间范围，并解释结果中的差异。'},
 team:{title:'核查允许的访问',body:'使用最小权限身份，确认查询结果和导出内容可以展示哪些数据。'},
 roles:{title:'测试允许与拒绝访问',body:'分别使用两种身份，在实际集成中核查行、列与导出权限。'},
 change:{title:'复测审核后的变更',body:'变更一个已确认的筛选条件或定义，发布前重新核对参照结果与下游入口。'},
 },
 copy:'复制计划',copied:'已复制计划',copyError:'暂时无法复制，请下载计划。',download:'下载计划',downloaded:'已开始下载计划',
 evidence:'每项检查都记录 SQL、预期结果、实际结果与结论。',demo:'带着计划预约 Datus 演示',blank:'需要空白表格？下载 PDF',converter:'已有模型？检查转换结果',
 markdownTitle:'语义层验证计划',markdownScope:'评估范围',markdownMetric:'指标',markdownSource:'数据源',markdownConsumer:'使用入口',markdownAccess:'访问范围',markdownStatus:'这是一份待执行的检查清单，尚未连接数据或执行测试。',
 evidenceFields:['模型／执行引擎版本：','参照口径与时间范围：','生成的 SQL：','预期结果：','实际结果：','审核人及结论：'],
 groups:['模型与部署','接口与执行','可移植性','许可证'],groupLabel:'对比主题',planLink:'准备验证计划',
}};
