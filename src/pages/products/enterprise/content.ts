import { FileCheck2, History, Lock, Network, ShieldCheck, Users } from "lucide-react";
import type { ProductPageData } from "../../../components/ProductPageTemplate";
import type { Locale } from "../../../i18n/config";

const EN: ProductPageData = {
  eyebrow: "Datus Enterprise",
  positioning: "Private deployment for data engineering agents.",
  subhead: "Run Datus Studio and Agent workflows in your environment. Give your team reusable business context, reviewable semantic models, and access controls matched to the deployment you agree.",
  heroCtas: [
    { label: "Discuss private deployment", href: "#contact", variant: "primary" },
    { label: "See the deployment boundary", href: "#deployment-boundary", variant: "ghost" },
  ],
  problem: {
    heading: "Turn specialist knowledge into shared data work.",
    body: "Bring business documents, existing SQL, and data-source metadata into a workflow your team can review. Approve the definitions, decide who can use them, and reuse that context in subsequent data tasks.",
    bullets: ["Review business meaning before sharing a model", "Test the intended identities and query paths", "Agree who maintains the deployment and its definitions"],
  },
  capabilities: [
    { icon: Network, title: "Reusable business context", body: "Bring schemas, Reference SQL, and business knowledge into repeated engineering and analysis tasks." },
    { icon: FileCheck2, title: "Reviewable semantic models", body: "Draft and review Apache Ossie definitions. DOSI compiles supported metric requests into native SQL." },
    { icon: Lock, title: "Identity & roles", body: "Configure OIDC SSO where appropriate and manage access to workspaces, projects, and published objects." },
    { icon: ShieldCheck, title: "SQL Policy", body: "Configure row filters and column masking for supported read paths. Check the effective policy and intended identity in your pilot." },
    { icon: History, title: "Audit & operations", body: "Inspect audit records for key platform actions. Agree responsibilities for network configuration, keys, backups, upgrades, and support." },
    { icon: Users, title: "Deliver to your team", body: "Package curated context into Subagents, reports, and dashboards. Review each output's access and sharing behavior." },
  ],
  closingCta: {
    heading: "Discuss your Enterprise & BYOC requirements",
    body: "Tell us your data stack, deployment constraints, and the first workflow you want to validate. We'll discuss the scope, responsibilities, and next steps with you.",
  },
};

const ZH: ProductPageData = {
  eyebrow: "Datus 企业版",
  positioning: "私有部署面向团队的数据工程 Agent。",
  subhead: "在你的环境中运行 Datus Studio 和 Agent 工作流程。让团队复用业务上下文、审核语义模型，并按双方确认的部署方案配置访问控制。",
  heroCtas: [
    { label: "咨询私有部署", href: "#contact", variant: "primary" },
    { label: "查看部署边界", href: "#deployment-boundary", variant: "ghost" },
  ],
  problem: {
    heading: "把专家知识沉淀为团队可复用的数据工作成果。",
    body: "将业务文档、已有 SQL 和数据源表结构纳入可审核的工作流程。确认业务定义，决定谁可以使用，再将这些上下文复用到后续数据任务中。",
    bullets: ["共享模型前，先审核业务含义", "验证预期身份与查询路径", "明确部署环境和业务定义的维护责任"],
  },
  capabilities: [
    { icon: Network, title: "可复用的业务上下文", body: "将表结构、Reference SQL 和业务知识用于持续的数据工程与分析任务。" },
    { icon: FileCheck2, title: "可审核的语义模型", body: "生成并审核 Apache Ossie 定义，由 DOSI 将受支持的指标请求编译为原生 SQL。" },
    { icon: Lock, title: "身份与角色", body: "按需配置 OIDC SSO，管理工作空间、项目和发布对象的访问权限。" },
    { icon: ShieldCheck, title: "SQL Policy", body: "为受支持的读取路径配置行过滤与列脱敏，在试点中核对实际生效的策略和预期身份。" },
    { icon: History, title: "审计与运维", body: "查看关键平台操作的审计记录，明确网络配置、密钥、备份、升级与支持的责任分工。" },
    { icon: Users, title: "交付给团队使用", body: "将整理后的上下文用于子代理、报表与看板，并审核各项成果的访问和分享方式。" },
  ],
  closingCta: {
    heading: "讨论企业版与 BYOC 需求",
    body: "告诉我们你的技术栈、部署限制，以及第一个想验证的工作流程。我们会与你讨论范围、责任分工和后续安排。",
  },
};

export const enterprisePage: Record<Locale, ProductPageData> = { en: EN, zh: ZH };
