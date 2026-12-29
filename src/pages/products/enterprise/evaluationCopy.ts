import type { Locale } from "../../../i18n/config";
import { studioCtaUrl } from "../../../lib/studio-cta";

const en = {
  boundary: {
    eyebrow: "Deployment boundary",
    title: "See what runs where before you connect production data.",
    lead: "A private deployment places Datus in your environment. Your data-source connections, model endpoint, and external tools determine the complete data flow.",
    zone: "Datus in your environment",
    zoneNote: "Runtime, storage, and network configuration follow the agreed deployment plan.",
    parts: [
      { title: "Studio workspace", body: "Your team develops, reviews, and shares data work." },
      { title: "Agent runtime", body: "Configured tools query sources and carry out permitted tasks." },
      { title: "Business context", body: "Schemas, Reference SQL, and reviewable semantic definitions." },
    ],
    sources: { title: "Your existing data sources", body: "Connect supported warehouses and databases using accounts scoped to the work.", flow: "Queries and results" },
    model: { title: "Your chosen model endpoint", body: "Use a compatible internal service or an approved provider. Confirm its processing location and data policies.", flow: "Task context and responses" },
    note: "Model context can include schemas, SQL, code, and query results. Private hosting of Datus alone does not make every connected service internal.",
    security: "Review security and data-use details",
    databases: "Check supported data sources",
  },
  routes: {
    eyebrow: "Choose your starting point",
    title: "Evaluate the workflow, then agree the deployment.",
    cards: [
      { title: "Start with hosted Studio", body: "Explore the workspace and analysis experience before planning infrastructure. Use suitable sample data or sources approved for the hosted service.", action: "Explore Datus Studio", href: "/products/studio/" },
      { title: "Plan a private deployment", body: "Discuss your cloud or on-premises environment, network access, model service, identity, and operating responsibilities. Request the installation package and deployment guidance from Datus.", action: "Read the deployment guide", href: studioCtaUrl("https://studio.datus.ai/deployment", "enterprise_deployment_guide", "en") },
    ],
  },
  pilot: {
    eyebrow: "A bounded enterprise pilot",
    title: "Validate the work your team will actually run.",
    lead: "Bring one business question, its approved definition, and the people who will use the result. Agree the checks before expanding access.",
    steps: [
      { title: "Connect and define", body: "Choose one supported data source and a scoped account. Bring an existing query, business document, or metric definition; review what the Agent drafts.", evidence: "Keep: the approved definition and its source." },
      { title: "Test access and results", body: "Compare the result with your reference. Test row filters, column masking, and the effective project or artifact policy using the intended identities. Check scheduled and external-tool paths separately.", evidence: "Keep: reconciliation and access-test results." },
      { title: "Review the handoff", body: "Share one approved output with the intended audience. Distinguish a static report from a live dashboard, then agree owners for definition changes, upgrades, backups, and support.", evidence: "Keep: an owner and a repeatable acceptance check." },
    ],
    links: [
      { label: "How shared semantic definitions work", href: "/solutions/semantic-layer/" },
      { label: "See analytics and report workflows", href: "/solutions/ai-bi/" },
      { label: "Test row-level access", href: "/tools/row-level-security-test/" },
      { label: "Read SQL Policy coverage and limits", href: studioCtaUrl("https://studio.datus.ai/docs?doc=security/sql-policy", "enterprise_sql_policy_guide", "en") },
    ],
  },
  faq: {
    heading: "Before a private deployment",
    lead: "The questions to settle with your data, security, and operations teams.",
    items: [
      { q: "What should we bring to an Enterprise deployment discussion?", a: "Bring the workflow you want to complete, the source systems, the intended users, and your network and model-service requirements. A sample query or approved metric helps define the pilot. You do not need to send production credentials or a complete customer dataset through the contact form. Agree the scope and acceptance checks with Datus before requesting deployment software." },
      { q: "Can we evaluate private Studio without Kubernetes?", a: "Yes. The public deployment guide includes a single-machine Linux deployment using Docker Compose. Request the installation package and license from Datus, then confirm the target host, architecture, network access, and storage requirements. A cloud machine or Linux VM can be a target, subject to the guide’s requirements. Agree the production operating model and support separately from a first evaluation installation." },
      { q: "What should we confirm for an internal model endpoint?", a: "A private deployment can use a compatible internal model endpoint or gateway. Confirm model compatibility, network access, and the information each tool sends for inference. The overall boundary also depends on external integrations and provider settings. Include these connections in the deployment review rather than treating the location of the Datus runtime as the whole data-flow boundary." },
      { q: "How should we check permissions when sharing reports and dashboards?", a: "Check object access and data policy separately. Supported live queries use the effective project or artifact policy, including configured row filters and column masking. A static report contains the values fixed at publication and does not filter them again for each viewer. Test the intended identities, sharing method, and execution route before distributing sensitive results; external tools require their own review." },
      { q: "Is self-hosting Datus Agent the same as a private Studio deployment?", a: "No. Datus Agent is the Apache 2.0 open-source agent. Datus Studio is the commercial workspace, and DOSI is a semantic execution engine distributed under Elastic License 2.0. Running the agent yourself is a different choice from deploying Studio with team controls, an agreed operating model, and support. Use the product and pricing pages to discuss the edition and responsibilities your team needs." },
    ],
  },
};

export const enterpriseEvaluation: Record<Locale, typeof en> = { en, zh: {
  boundary: {
    eyebrow: "部署边界",
    title: "连接生产数据前，先看清各部分在哪里运行。",
    lead: "私有部署让 Datus 运行在你的环境中。完整的数据流还取决于数据源连接、模型服务地址，以及接入的外部工具。",
    zone: "运行在你环境中的 Datus",
    zoneNote: "运行时、存储与网络配置以双方确认的部署方案为准。",
    parts: [
      { title: "Studio 工作空间", body: "团队在这里开发、审核和分享数据工作成果。" },
      { title: "Agent 运行时", body: "通过配置好的工具查询数据源，执行获准的任务。" },
      { title: "业务上下文", body: "复用表结构、Reference SQL，以及可审核的语义定义。" },
    ],
    sources: { title: "你已有的数据源", body: "连接受支持的数仓和数据库，为账号配置任务所需的权限。", flow: "查询与结果" },
    model: { title: "你选择的模型服务", body: "使用兼容的内部服务或获准的供应商，确认处理地域与数据使用政策。", flow: "任务上下文与回复" },
    note: "模型上下文可能包含表结构、SQL、代码和查询结果。Datus 的私有部署，不代表所有连接的服务都在内网。",
    security: "查看安全与数据使用说明",
    databases: "确认支持的数据源",
  },
  routes: {
    eyebrow: "选择起点",
    title: "先验证工作流程，再确定部署方案。",
    cards: [
      { title: "先体验托管 Studio", body: "规划基础设施前，先了解工作空间与分析体验。使用适合的示例数据，或经过批准、可用于托管服务的数据源。", action: "了解 Datus Studio", href: "/products/studio/" },
      { title: "规划私有部署", body: "讨论自有云或本地基础设施、网络访问、模型服务、身份管理，以及运行维护的责任。向 Datus 获取安装包与部署指导。", action: "阅读部署指南", href: studioCtaUrl("https://studio.datus.ai/deployment", "enterprise_deployment_guide", "zh") },
    ],
  },
  pilot: {
    eyebrow: "范围明确的企业试点",
    title: "验证团队真正要完成的工作。",
    lead: "从一个业务问题、经过确认的口径，以及实际使用结果的人开始。先约定检查标准，再扩大访问范围。",
    steps: [
      { title: "连接数据，确认定义", body: "选定一个受支持的数据源，为账号配置所需权限。带上已有查询、业务文档或指标定义，审核 Agent 生成的初稿。", evidence: "保留：确认后的定义及其来源。" },
      { title: "核对权限与结果", body: "将结果与参考值核对。使用预期的身份，检查行过滤、列脱敏，以及实际生效的项目或发布对象策略；定时任务和外部工具路径需要单独验证。", evidence: "保留：结果核对与权限测试记录。" },
      { title: "确认交付与维护", body: "将一份经过审核的成果分享给目标用户。区分静态报表与实时看板，再明确业务定义变更、升级、备份和支持的负责人。", evidence: "保留：负责人及可重复的验收检查。" },
    ],
    links: [
      { label: "了解如何共享语义定义", href: "/solutions/semantic-layer/" },
      { label: "测试行级权限", href: "/tools/row-level-security-test/" },
      { label: "查看分析与报表工作流程", href: "/solutions/ai-bi/" },
      { label: "阅读 SQL Policy 的覆盖范围与限制", href: studioCtaUrl("https://studio.datus.ai/docs?doc=security/sql-policy", "enterprise_sql_policy_guide", "zh") },
    ],
  },
  faq: {
    heading: "私有部署前需要确认什么？",
    lead: "与数据、安全和运维团队一起明确这些问题。",
    items: [
      { q: "讨论企业部署时，需要准备什么？", a: "准备想完成的工作、数据源系统、目标用户，以及网络和模型服务要求。示例查询或经过确认的指标，有助于明确试点范围。不需要通过联系表单发送生产凭据或完整的客户数据集。获取部署软件前，先与 Datus 约定范围和验收检查。" },
      { q: "不使用 Kubernetes，也能评估私有部署的 Studio 吗？", a: "可以。公开部署指南提供了使用 Docker Compose 的单机 Linux 部署方式。先向 Datus 获取安装包和许可证，再确认目标主机、架构、网络访问和存储要求。云主机或 Linux 虚拟机也可作为目标，但需满足指南中的条件。首次评估安装与正式环境的运维、支持安排，应分别确认。" },
      { q: "接入内部模型服务前，需要确认哪些条件？", a: "可以使用兼容的内部模型服务或网关。需要确认模型兼容性、网络访问，以及各工具发送给模型的信息。整体边界还取决于外部集成和供应商设置。部署评审应覆盖这些连接，不能只根据 Datus 运行时的位置判断完整的数据流边界。" },
      { q: "分享报表和看板时，应如何检查权限？", a: "将对象访问权限与数据策略分开核查。受支持的实时查询使用实际生效的项目或发布对象策略，包括已配置的行过滤与列脱敏。静态报表包含发布时固定的值，不会按每个查看者重新过滤。分发敏感结果前，应验证预期身份、分享方式和执行路径；外部工具需要单独评估。" },
      { q: "自行部署 Datus Agent，等于私有部署 Studio 吗？", a: "不等于。Datus Agent 是采用 Apache 2.0 许可证的开源 Agent；Datus Studio 是商业工作空间；DOSI 是采用 Elastic License 2.0 的语义执行引擎。自行运行 Agent，与部署具备团队管理、约定运维方式及支持服务的 Studio，是不同的选择。可结合产品与定价页面，讨论需要的版本和责任分工。" },
    ],
  },
} };
