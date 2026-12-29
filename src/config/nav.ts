import { GITHUB_URL } from "../hooks/useGitHubStars";
import type { Locale } from "../i18n/config";
import { UI, GROWTH_UI } from "../i18n/ui";
import { resourceLinks } from "../modules/whitepaper/guide.mjs";
import { solutionGroups } from "./solutions-nav.mjs";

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

export interface NavGroup {
  label: string;
  links: NavLink[];
}

export interface NavItem {
  label: string;
  href?: string;
  external?: boolean;
  children?: NavLink[];
  featuredGuide?: boolean;
  groups?: NavGroup[];
  footerLinks?: NavLink[];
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

export function integrationsNav(locale: Locale): NavGroup[] {
  const t = UI[locale].products;
  return [
    {
      label: t.models,
      links: [
        { label: "Claude", href: "/models/claude/" },
        { label: "OpenAI GPT", href: "/models/openai/" },
      ],
    },
    {
      label: t.databases,
      links: [
        { label: "Snowflake", href: "/databases/snowflake/" },
        { label: "Databricks", href: "/databases/databricks/" },
        { label: "BigQuery", href: "/databases/bigquery/" },
        { label: "DuckDB", href: "/databases/duckdb/" },
      ],
    },
    {
      label: "BI",
      links: [
        { label: t.superset, href: "/integrations/superset/" },
        { label: "Tableau", href: "/integrations/tableau/" },
      ],
    },
  ];
}

export function integrationsFooterNav(locale: Locale): NavLink[] {
  const t = UI[locale].products;
  return [
    { label: "dbt", href: "/integrations/dbt/" },
    { label: "Claude Code", href: "/integrations/claude-code/" },
    { label: t.allIntegrations, href: "/integrations/" },
  ];
}

export function siteNav(locale: Locale): NavItem[] {
  const growth = GROWTH_UI[locale];
  const t = UI[locale].nav;
  return [
    { label: t.products, children: productsNav(locale) },
    { label: t.solutions, groups: solutionGroups(t, growth) },
    {
      label: t.integrations,
      groups: integrationsNav(locale),
      footerLinks: integrationsFooterNav(locale),
    },
    { label: t.pricing, href: "/pricing/" },
    {
      label: t.resources,
      children: resourceLinks(locale),
      featuredGuide: true,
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
