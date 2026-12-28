import { UI } from "../../i18n/ui";
import { GITHUB_URL, STUDIO_START_URL } from "../../config/nav";
import type { Locale } from "../../i18n/config";
import { studioCtaUrl } from "../../lib/studio-cta";

export interface Tier {
  product: "cli" | "studio" | "enterprise";
  name: string;
  price: string;
  terms: string;
  features: string[];
  details: string;
  cta: { label: string; href: string; external?: boolean } | { label: string; dialog: true };
  featured?: boolean;
}

export interface PricingCopy {
  eyebrow: string;
  heading: string;
  lead: string;
  tiers: Tier[];
  note: string;
  /** Source label sent with the Enterprise inquiry — kept in English for the CRM. */
  inquirySource: string;
}

const EN: PricingCopy = {
  eyebrow: "Pricing",
  heading: "Datus pricing",
  lead: "Start free on your machine or in Datus Studio. Get a quote for a private team deployment.",
  tiers: [
    {
      product: "cli",
      name: "Open Source",
      price: "Free",
      terms: "Apache 2.0",
      features: [
        "Use the CLI or VS Code extension locally",
        "Use your own warehouse and model",
        "Build context and configure subagents",
        "Get community support",
      ],
      details: "Explore Datus CLI",
      cta: { label: "View on GitHub", href: GITHUB_URL, external: true },
    },
    {
      product: "studio",
      name: "Cloud Personal",
      price: "Free",
      terms: "during early access",
      features: [
        "Use Studio in your browser",
        "Connect your warehouse",
        "Ask questions about your data",
        "Reuse context across subagents",
      ],
      details: "Explore Datus Studio",
      cta: { label: UI.en.common.tryStudio, href: studioCtaUrl(STUDIO_START_URL, "pricing_cloud_signup", "en") },
      featured: true,
    },
    {
      product: "enterprise",
      name: "Enterprise",
      price: "Custom",
      terms: "based on deployment",
      features: [
        "Deploy privately with support",
        "Manage SSO and access controls",
        "Share and version business definitions",
        "Review audit logs for key actions",
      ],
      details: "Explore private deployment",
      cta: { label: "Request a quote", dialog: true },
    },
  ],
  note: "Your model and warehouse providers may charge separately for usage.",
  inquirySource: "datus.ai pricing — Contact us",
};

const ZH: PricingCopy = {
  eyebrow: "定价",
  heading: "Datus 定价",
  lead: "个人可在本地或 Datus Studio 免费使用。团队如需私有部署，可申请企业版报价。",
  tiers: [
    {
      product: "cli",
      name: "开源版",
      price: "免费",
      terms: "Apache 2.0",
      features: [
        "在本地使用 Datus CLI 或 VS Code 插件",
        "连接自己的数仓和大模型",
        "构建上下文，配置子代理",
        "获取社区支持",
      ],
      details: "了解 Datus CLI",
      cta: { label: "在 GitHub 上查看", href: GITHUB_URL, external: true },
    },
    {
      product: "studio",
      name: "云端个人版",
      price: "免费",
      terms: "早期体验期间",
      features: [
        "在浏览器中打开云端工作空间",
        "连接自己的数仓",
        "用自然语言提问，分析数据",
        "让子代理复用业务上下文",
      ],
      details: "了解 Datus Studio",
      cta: { label: UI.zh.common.tryStudio, href: studioCtaUrl(STUDIO_START_URL, "pricing_cloud_signup", "zh") },
      featured: true,
    },
    {
      product: "enterprise",
      name: "企业版",
      price: "按需报价",
      terms: "根据部署方案定价",
      features: [
        "获得私有部署和技术支持",
        "配置 SSO 和访问权限",
        "共享业务定义，管理版本",
        "通过审计日志查看关键操作",
      ],
      details: "了解私有部署方案",
      cta: { label: "获取企业版报价", dialog: true },
    },
  ],
  note: "大模型和数仓服务商可能根据实际用量另行收费。",
  inquirySource: "datus.ai pricing — Contact us",
};

export const pricingPage: Record<Locale, PricingCopy> = { en: EN, zh: ZH };
