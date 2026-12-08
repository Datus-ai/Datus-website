import { GITHUB_URL } from "../hooks/useGitHubStars";
import type { Locale } from "../i18n/config";
import { UI, GROWTH_UI } from "../i18n/ui";

export { GITHUB_URL };

/** Base destinations; callers add source fallback and utm_content with studioCtaUrl. */
export const STUDIO_URL = "https://studio.datus.ai/overview";

/** Global Get started buttons enter Studio directly. */
export const STUDIO_START_URL = "https://studio.datus.ai/";

/** Direct sign-in for homepage trial CTAs; the overview/demo URL stays separate. */
export const STUDIO_LOGIN_URL = "https://studio.datus.ai/login";

export const DOCS_URL = "https://docs.datus.ai";
/** Dosi engine lives on its own subdomain; the nav links straight out to it. */
export const DOSI_URL = "https://dosi.datus.ai";
export const SLACK_URL =
  "https://join.slack.com/t/datus-ai/shared_invite/zt-3g6h4fsdg-iOl5uNoz6A4GOc4xKKWUYg";
export const CONTACT_EMAIL = "contact@datus.ai";
export const TRUST_CENTER_URL =
  "https://app.vanta.com/datus.ai/trust/z81fqjt8aou1i94kudbjj";

export interface NavLink {
  label: string;
  href?: string;
  external?: boolean;
  description?: string;
}

export interface NavItem {
  label: string;
  href?: string;
  external?: boolean;
  children?: NavLink[];
}

// Hrefs are written in their English (unprefixed) form throughout. The nav
// components run them through `useHref()` so a `/zh` page links inside `/zh`;
// `/blog/` has no Chinese mirror and is left alone by that helper.

export function productsNav(locale: Locale): NavLink[] {
  const t = UI[locale].products;
  // Open core, commercial studio: Studio (commercial) sits on top of the
  // open-source Datus agent and the Dosi engine. Dosi has its own subdomain, so
  // it links straight out. Enterprise still has a page but is folded into
  // Studio / Pricing rather than shown as a top-line product.
  return [
    { label: t.studio, href: "/products/studio/", description: t.studioDesc },
    { label: t.cli, href: "/products/cli/", description: t.cliDesc },
    { label: t.dosi, href: DOSI_URL, external: true, description: t.dosiDesc },
    { label: t.vscode, href: "/products/vscode/", description: t.vscodeDesc },
  ];
}

export function integrationsNav(locale: Locale): NavLink[] {
  const t = UI[locale].products;
  return [
    { label: t.allIntegrations, href: "/integrations/", description: t.allIntegrationsDesc },
    { label: t.databases, href: "/databases/", description: t.databasesDesc },
    { label: t.models, href: "/models/", description: t.modelsDesc },
  ];
}

export function siteNav(locale: Locale): NavItem[] {
  const growth = GROWTH_UI[locale];
  const t = UI[locale].nav;
  return [
    { label: t.products, children: productsNav(locale) },
    { label: t.solutions, children: [
      {label:growth.embeddedNav, href:"/solutions/embedded-analytics/",description:growth.embeddedDesc},
      { label: t.semanticLayer, href: "/solutions/semantic-layer/", description: t.semanticLayerDesc },
      { label: t.ontology, href: "/solutions/ontology/", description: t.ontologyDesc },
      { label: t.aiBi, href: "/solutions/ai-bi/", description: t.aiBiDesc },
      { label: t.aiChatbot, href: "/chatbot/", description: t.aiChatbotDesc },
      { label: t.composableAnalytics, href: "/solutions/composable-analytics/", description: t.composableAnalyticsDesc },
    ] },
    { label: t.integrations, children: integrationsNav(locale) },
    { label: t.pricing, href: "/pricing/" },
    {
      label: t.resources,
      children: [
        { label: t.blog, href: "/blog/" },
        { label: growth.templatesNav, href: "/templates/", description: growth.templatesDesc },
      ],
    },
    { label: t.support, href: "/support/" },
    {
      label: t.community,
      children: [
        { label: t.github, href: GITHUB_URL, external: true },
        { label: t.slack, href: SLACK_URL, external: true },
        { label: t.docs, href: DOCS_URL, external: true },
      ],
    },
  ];
}
