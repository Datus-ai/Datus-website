import type { InterfaceData } from '../../components/InterfaceView';
import type { Locale } from '../../i18n/config';
const docs='https://docs.datus.ai/dev/integration/mcp/';
export const MCP_CLIENT_EXAMPLE={mcpServers:{datus:{command:'uvx',args:['--from','datus-agent','datus-mcp','--datasource','your_datasource','--transport','stdio']}}};
const example=JSON.stringify(MCP_CLIENT_EXAMPLE,null,2);
export const MCP_DATA:Record<Locale,InterfaceData>={
 en:{
  slug:'mcp',name:'Datus MCP Server',breadcrumb:'MCP',matrix_slot:'mcp',
  seo:{title:'Datus MCP Server: Data Tools for AI Clients',description:'Connect MCP clients to Datus database and context tools. Inspect tables, find reference SQL and use configured semantic metrics with a reviewable setup.'},
  hero:{title:'Data and business context for your MCP client.',description:'Connect Claude Desktop, Claude Code or another compatible client to your configured Datus tools. Explore tables, find relevant SQL and query semantic metrics where available—without rebuilding a separate integration for every question.',actions:[{label:'Read the MCP setup guide',href:docs,external:true,icon:'book-open'},{label:'Explore Datus Agent',href:'/products/cli/',icon:'arrow-right'}]},
  sections:[
   {kind:'feature_grid',title:'Start with the task, then choose the tool',description:'The server exposes tools according to its datasource and configured capabilities. Inspect the active connection’s tools/list response before assuming a tool is available.',columns:4,items:[
    {title:'Inspect data structure',body:'Use list_tables and describe_table to inspect the configured database. Confirm table grain and relevant fields before requesting a query.'},
    {title:'Find existing business logic',body:'Use search_reference_sql and search_metrics to retrieve relevant context. A past query is evidence to review, not automatic approval of a business definition.'},
    {title:'Query defined metrics',body:'Where semantic capabilities are configured, list_metrics, get_metric and query_metrics provide a separate path for defined measures. Not every SQL request passes through a semantic model.'},
    {title:'Review SQL and results',body:'execute_sql is a database tool. Its access depends on the datasource and configuration; check the query, returned result and permitted scope before sharing an answer.'},
   ]},
   {kind:'showcase_split',title:'A documented stdio configuration',description:'This example follows the Datus MCP guide. Replace your_datasource with a datasource already configured in Datus. uvx must be available to the client process; client-specific configuration locations and remote connection methods can differ.',yaml:{filename:'mcp.json',code:example}},
   {kind:'how_to',title:'Set up, inspect, then try one question',schemaName:'Configure a Datus MCP connection',schemaDescription:'Prepare a datasource, register the MCP server and verify the active tools.',description:'A connection is the starting point. Check the configured data scope before relying on an analytical answer.',steps:[
    {title:'Prepare the datasource',description:'Configure and test the intended datasource using the Datus documentation. Use an account with the permissions appropriate to this workflow.'},
    {title:'Register the server',description:'Add the stdio example to a compatible client, or follow the guide for HTTP/SSE. The package exposes the datus-mcp entry point; the example starts it through uvx.'},
    {title:'Inspect the active tools',description:'Reconnect the client and inspect tools/list. Try a small question with a known answer, then review the result and relevant definition before expanding the workflow.'},
   ]},
   {kind:'endpoint_grid',title:'Choose the connection mode deliberately',description:'Transport, datasource selection and access control are separate setup decisions.',items:[
    {sym:'STDIO',title:'A local client process',body:'The client launches datus-mcp with --datasource and --transport stdio. The client process needs access to the executable and Datus configuration.'},
    {sym:'HTTP',title:'Streamable HTTP',body:'Use --transport http for a server connection. Static mode uses /mcp; dynamic mode uses /mcp/{datasource}. Bind locally for a local test and review network access before remote use.'},
    {sym:'SSE',title:'SSE connections',body:'Use --transport sse when the client requires it. Static mode uses /sse; dynamic mode uses /sse/{datasource}. Follow the client-specific instructions rather than assuming one JSON shape works everywhere.'},
   ]},
   {kind:'use_cases',title:'Keep database tools and semantic definitions distinct',description:'Datus MCP exposes the data-engineering Agent’s configured capabilities. DOSI also has its own MCP interface for semantic models; these are related integration choices, not interchangeable server commands.',columns:2,items:[
    {id:'database-context',title:'Investigate a data question',description:'Use the Datus MCP connection to inspect a table and retrieve reference SQL. Check the scope and source of the returned evidence. [[/products/cli/|Datus Agent]] provides the underlying data-engineering workflow.'},
    {id:'semantic-context',title:'Reuse a defined business measure',description:'Check which semantic tools the active server exposes, or use the documented DOSI MCP interface for its model. A [[/solutions/semantic-layer/|shared semantic definition]] helps make the calculation reusable; it does not guarantee that every client selects the right measure or time range. For a concrete client workflow, see [[/integrations/claude-code/|Claude Code database analytics with DOSI]].'},
   ]},
  ],
  faqs:[
   {question:'Which command starts the Datus MCP server?',answer:'The documented entry point is datus-mcp. For a stdio connection through uvx, use the configuration shown on this page and replace your_datasource with a configured datasource. Install and configuration prerequisites are in the MCP setup guide. Do not substitute the Datus CLI’s /mcp extension commands: those configure tools the Agent consumes, rather than starting this server.'},
   {question:'Will every tool be available on every Datus MCP connection?',answer:'No. Tool availability depends on the selected datasource and configured capabilities. Inspect tools/list for the active connection. Database, context-search and semantic tools serve different purposes; for example, a database SQL call is not automatically a semantic-metric query. Confirm the path and permissions you intend to use.'},
   {question:'Does choosing HTTP or SSE configure authentication and data permissions?',answer:'No. A transport defines how the client communicates with the server. Review network exposure, authentication arrangements, datasource permissions and available tools separately before remote or team use. The local example is a setup aid, not a complete enterprise security configuration.'},
   {question:'Do different Datus clients automatically share all context changes?',answer:'Only context and capabilities configured for the relevant workflow are available. Shared results depend on which server, datasource and context store the clients actually use. Connecting two clients over MCP does not by itself synchronize separate environments, approve newly learned rules or guarantee identical answers.'},
  ],
  cta:{title:'Connect one client. Verify one data question.',description:'Use the official guide for your transport and client, then validate a small, known result before rolling out the workflow.',buttons:[{label:'Open the MCP setup guide',href:docs,external:true,icon:'book-open'},{label:'See shared semantic definitions',href:'/solutions/semantic-layer/',icon:'arrow-right'}]},
 },
 zh:{
  slug:'mcp',name:'Datus MCP Server',breadcrumb:'MCP',matrix_slot:'mcp',
  seo:{title:'Datus MCP Server：为 AI 客户端提供数据工具',description:'将 MCP 客户端连接到 Datus 的数据库与上下文工具，检查表结构、查找 Reference SQL，并在配置后查询语义指标。'},
  hero:{title:'让 MCP 客户端使用数据与业务上下文。',description:'将 Claude Desktop、Claude Code 或其他兼容客户端连接到已配置的 Datus 工具。检查表结构、查找相关 SQL，并在条件具备时查询语义指标，无需为每个问题重新构建集成。',actions:[{label:'阅读 MCP 接入指南',href:docs,external:true,icon:'book-open'},{label:'了解 Datus Agent',href:'/products/cli/',icon:'arrow-right'}]},
  sections:[
   {kind:'feature_grid',title:'先明确任务，再选择工具',description:'服务暴露的工具取决于数据源与能力配置。请检查当前连接的 tools/list 返回结果，不要假设每项工具都已可用。',columns:4,items:[
    {title:'检查数据结构',body:'使用 list_tables 和 describe_table 检查已配置的数据库。请求查询前，先确认表粒度与相关字段。'},
    {title:'查找已有业务逻辑',body:'使用 search_reference_sql 和 search_metrics 检索相关上下文。历史查询是需要核对的依据，不代表业务定义已获批准。'},
    {title:'查询已有指标',body:'配置语义能力后，可通过 list_metrics、get_metric 和 query_metrics 使用已定义的指标。并非每条 SQL 请求都会经过语义模型。'},
    {title:'核查 SQL 与结果',body:'execute_sql 属于数据库工具，访问范围取决于数据源和配置。分享答案前，应核查查询、返回结果与允许的数据范围。'},
   ]},
   {kind:'showcase_split',title:'文档中的 stdio 配置示例',description:'此示例遵循 Datus MCP 指南。请将 your_datasource 替换为 Datus 中已配置的数据源，并确保客户端进程能找到 uvx。不同客户端的配置位置与远程连接方式可能不同。',yaml:{filename:'mcp.json',code:example}},
   {kind:'how_to',title:'先配置连接，再核查工具与答案',schemaName:'配置 Datus MCP 连接',schemaDescription:'准备数据源、注册 MCP 服务，并核查当前连接的工具。',description:'连接成功只是起点。使用分析答案前，应确认配置的数据范围。',steps:[
    {title:'准备数据源',description:'按照 Datus 文档配置并测试目标数据源，使用符合当前工作流权限要求的账号。'},
    {title:'注册服务',description:'在兼容客户端中加入 stdio 示例，或按照指南配置 HTTP/SSE。软件包提供 datus-mcp 入口，示例通过 uvx 启动它。'},
    {title:'核查当前工具',description:'重新连接客户端，检查 tools/list。先用一个已知答案的小问题验证结果及相关定义，再扩展使用范围。'},
   ]},
   {kind:'endpoint_grid',title:'按实际需要选择连接模式',description:'传输方式、数据源选择与访问控制是不同的配置事项。',items:[
    {sym:'STDIO',title:'本地客户端进程',body:'客户端使用 --datasource 和 --transport stdio 启动 datus-mcp，需要能够访问可执行程序与 Datus 配置。'},
    {sym:'HTTP',title:'Streamable HTTP',body:'使用 --transport http 建立服务连接。静态模式使用 /mcp，动态模式使用 /mcp/{datasource}。本地测试应绑定本机地址，远程使用前检查网络访问配置。'},
    {sym:'SSE',title:'SSE 连接',body:'客户端需要 SSE 时，使用 --transport sse。静态模式使用 /sse，动态模式使用 /sse/{datasource}。请按客户端说明配置，不要假设所有宿主共用同一种 JSON 结构。'},
   ]},
   {kind:'use_cases',title:'区分数据库工具与语义定义',description:'Datus MCP 暴露数据工程 Agent 中已配置的能力。DOSI 也有面向语义模型的独立 MCP 接口，两者相关，但不能混用服务启动命令。',columns:2,items:[
    {id:'database-context',title:'调查数据问题',description:'通过 Datus MCP 连接检查表结构、检索 Reference SQL，并核查返回依据的范围与来源。[[/products/cli/|Datus Agent]] 提供底层的数据工程工作流。'},
    {id:'semantic-context',title:'复用已有业务指标',description:'先确认当前服务暴露了哪些语义工具，或按照文档使用 DOSI MCP 接口。[[/solutions/semantic-layer/|共享语义定义]]让计算可以复用，但不能保证每个客户端都选对指标与时间范围。接入示例见 [[/integrations/claude-code/|Claude Code 与 DOSI 数据库分析]]。'},
   ]},
  ],
  faqs:[
   {question:'用什么命令启动 Datus MCP 服务？',answer:'文档中的入口是 datus-mcp。通过 uvx 使用 stdio 时，可参考本页配置，并将 your_datasource 替换为已配置的数据源。安装与配置前提请参阅 MCP 接入指南。不要与 Datus CLI 中的 /mcp 扩展命令混淆：后者配置的是 Agent 调用的工具，不是启动这里的服务。'},
   {question:'每个 Datus MCP 连接都能使用全部工具吗？',answer:'不能。工具是否可用取决于数据源和能力配置，请检查当前连接的 tools/list。数据库、上下文检索与语义工具各有用途，例如数据库 SQL 调用不等于语义指标查询。使用前应明确所需路径与权限。'},
   {question:'选择 HTTP 或 SSE 后，身份验证与数据权限就配置好了吗？',answer:'没有。传输方式决定客户端与服务如何通信。远程或团队使用前，需要分别检查网络暴露范围、身份验证方式、数据源权限和可用工具。本地示例用于辅助接入，不代表完整的企业安全配置。'},
   {question:'不同 Datus 客户端会自动共享全部上下文变化吗？',answer:'可用上下文与能力取决于具体工作流配置。共享结果需要看客户端实际使用哪个服务、数据源和上下文存储。仅通过 MCP 连接两个客户端，不会自动同步独立环境、批准新发现的业务规则，也不能保证答案完全一致。'},
  ],
  cta:{title:'连接一个客户端，核查一个数据问题。',description:'根据官方指南选择传输方式与客户端，先验证一个已知结果，再扩展到团队工作流。',buttons:[{label:'打开 MCP 接入指南',href:docs,external:true,icon:'book-open'},{label:'了解共享语义定义',href:'/solutions/semantic-layer/',icon:'arrow-right'}]},
 },
};
