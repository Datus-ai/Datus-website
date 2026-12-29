import type { FaqItem } from "../../components/FAQ";
import type { Locale } from "../../i18n/config";

// Page-specific FAQ for /integrations/ — storage, embeddings, semantic layer,
// MCP, BI copilot, and how databases/models fit in. Content is adapted from the
// datus-design integrations template. Owned by this URL only; see datus-faq-spec.md.
const EN: FaqItem[] = [
  {
    q: "Where do databases and models fit in?",
    a: "Datus ships native database adapters covering the full range from SQLite to Snowflake, plus first-party LLM providers and any OpenAI-compatible endpoint. This page covers everything else you can plug in — storage backends, embeddings, semantic layer, BI copilot, MCP, skills, and observability.",
  },
  {
    q: "Can I run Datus entirely on my laptop?",
    a: "Yes. The default storage backend is LanceDB (vector) plus SQLite (relational), with zero configuration required. Data is written to data/datus_db_<namespace>/. Swap to PostgreSQL (pgvector) or Milvus as your deployment grows, without changing application code.",
  },
  {
    q: "Can we keep using dbt MetricFlow with Datus?",
    a: "Yes. Keep dbt as the source for your metric definitions. For a Datus Agent workflow, convert a compiled semantic manifest to Apache Ossie, review the mapping, then compare DOSI results with MetricFlow. Repeat the check when the model changes.",
  },
  {
    q: "Which BI platforms does Datus work with?",
    a: "Apache Superset is supported today through its BI plugin. The Tableau plugin is experimental: it syncs Tableau Cloud or Server dashboard sources, workbooks and published data sources into checksummed source bundles with source SQL, lineage and coverage; it is read-only to Tableau. PowerBI and Looker adapters are on the roadmap.",
  },
  {
    q: "What's the difference between MCP Client and MCP Server?",
    a: "MCP Client lets Datus consume external MCP tools over stdio, http or sse transports. MCP Server exposes Datus's own database and context-search tools to any MCP-compatible host — Claude Desktop, Cursor, or another agent — with 8 database plus 8 context-search tools available out of the box.",
  },
];

const ZH: FaqItem[] = [
  {
    q: "数据库和模型在这里处于什么位置？",
    a: "Datus 自带覆盖 SQLite 到 Snowflake 全谱系的原生数据库适配器，以及各家一方大模型厂商和任意 OpenAI 兼容端点。本页讲的是这两者之外还能接什么——存储后端、Embedding、语义层、BI Copilot、MCP、Skills 与可观测性。",
  },
  {
    q: "Datus 能完全跑在我的笔记本上吗？",
    a: "可以。默认存储后端是 LanceDB（向量）加 SQLite（关系型），零配置即可运行，数据写入 data/datus_db_<namespace>/。随着部署规模变大，可以换成 PostgreSQL（pgvector）或 Milvus，应用代码不用改。",
  },
  {
    q: "使用 Datus 后还能保留 dbt MetricFlow 吗？",
    a: "可以。继续在 dbt 中维护指标定义。要在 Datus Agent 中使用这些指标，先把编译后的语义文件转换为 Apache Ossie，审阅映射，再核对 DOSI 和 MetricFlow 的结果。更新模型后需要重新验证。",
  },
  {
    q: "Datus 支持哪些 BI 平台？",
    a: "目前通过 BI 插件支持 Apache Superset。Tableau 插件处于实验阶段：它可将 Tableau Cloud 或 Server 的看板来源、工作簿和已发布数据源同步为带校验和的源包，包含源 SQL、血缘与覆盖信息；它对 Tableau 只读。PowerBI 和 Looker 适配器仍在规划中。",
  },
  {
    q: "MCP Client 和 MCP Server 有什么区别？",
    a: "MCP Client 让 Datus 通过 stdio、http 或 sse 传输去调用外部 MCP 工具。MCP Server 则把 Datus 自身的数据库与上下文检索工具暴露给任意兼容 MCP 的宿主——Claude Desktop、Cursor 或另一个 Agent——开箱提供 8 个数据库工具加 8 个上下文检索工具。",
  },
];

export const integrationsFaq: Record<Locale, FaqItem[]> = { en: EN, zh: ZH };
