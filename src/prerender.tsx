import { EmbeddedPage, TemplatesPage, TemplateDetailPage } from './pages/growth/Pages';
import WhitepaperReceipt from "./pages/resources/whitepaper/Receipt";
import SemanticLayerWhitepaper from "./pages/resources/whitepaper/Page";
import BookDemo from "./pages/book-a-demo/Page";
import RetailAnalytics from "./pages/solutions/retail-analytics/Page";
import ManufacturingAnalytics from "./pages/solutions/manufacturing-analytics/Page";
import FinancialServicesAnalytics from "./pages/solutions/financial-services-analytics/Page";
import { renderToString } from "react-dom/server";
import { createCache, extractStyle, StyleProvider } from "@ant-design/cssinjs";
import App from "./App";
import ApacheOssiePage from "./pages/apache-ossie/Page";
import SemanticLayerSolution from "./pages/solutions/semantic-layer/Page";
import AiBiSolution from "./pages/solutions/ai-bi/Page";
import OntologyPage from "./pages/solutions/ontology/Page";
import ComposableAnalyticsPage from "./pages/solutions/composable-analytics/Page";
import DatafunPage from "./pages/datafun/Page";
import CliPage from "./pages/products/cli/Page";
import VscodePage from "./pages/products/vscode/Page";
import StudioPage from "./pages/products/studio/Page";
import EnterprisePage from "./pages/products/enterprise/Page";
import IntegrationsPage from "./pages/integrations/Page";
import SupersetPage from "./pages/integrations/superset/Page";
import TableauPage from "./pages/integrations/tableau/Page";
import DbtPage from "./pages/integrations/dbt/Page";
import ClaudeCodePage from "./pages/integrations/claude-code/Page";
import DatabasesPage from "./pages/databases/Page";
import SnowflakePage from "./pages/databases/snowflake/Page";
import { DatabricksPage, BigQueryPage, DuckDBPage } from "./pages/databases/engine-pages/Page";
import ModelsPage from "./pages/models/Page";
import ProviderPage from "./pages/models/provider/Page";
import McpPage from "./pages/mcp/Page";
import ChatbotPage from "./pages/chatbot/Page";
import PricingPage from "./pages/pricing/Page";
import FaqPage from "./pages/faq/Page";
import CookiePolicyPage from "./pages/policies/cookies/Page";
import PrivacyPolicyPage from "./pages/policies/privacy/Page";
import TermsPage from "./pages/policies/terms/Page";
import SecurityPage from "./pages/security/Page";
import SupportPage from "./pages/support/Page";
import OsiFieldMappingPage from "./pages/osi-field-mapping/Page";
import RowSecurityPage from "./pages/tools/row-level-security-test/Page";
import OsiPlaygroundPage from "./pages/tools/osi-playground/Page";
import SemanticConverterPage from "./pages/tools/semantic-model-converter/Page";
import { CONVERTER_PATHS } from "./modules/semantic-converter/routes";
import GlossaryPage from "./components/GlossaryPage";
import { LocaleProvider } from "./i18n/LocaleContext";
import { LOCALES, isMirrored, localizePath, type Locale } from "./i18n/config";

/**
 * SSR entry for build-time prerendering. Loaded via Vite's ssrLoadModule in
 * scripts/prerender.mjs. Each marketing route is rendered to a static HTML
 * string and injected into the Vite-built shell's <div id="root">, then the
 * client hydrates it (see src/lib/mount.tsx). The content lives in the HTML
 * for crawlers; React only takes over the interactive bits.
 *
 * Every route is rendered once per locale it has a shell for. English keeps its
 * unprefixed output path; Chinese lands under `dist/zh/…`, matching the URL
 * contract in src/i18n/config.ts.
 */
import NewsletterReceipt from "./pages/newsletter/Receipt";
import NewsletterPage from "./pages/newsletter/Page";

const PAGES: { path: string; page: () => JSX.Element }[] = [
  {path: "/templates/retail-dashboard/", page: () => <TemplateDetailPage/>},
  {path: "/templates/retail-inventory-analysis/", page: () => <TemplateDetailPage/>},
  {path: "/templates/running-analytics-dashboard/", page: () => <TemplateDetailPage/>},
  { path: "/solutions/embedded-analytics/", page: () => <EmbeddedPage/> },
  { path: "/templates/", page: () => <TemplatesPage/> },

  { path: "/", page: () => <App /> },
  { path: "/newsletter/", page: () => <NewsletterPage /> },
  { path: "/newsletter/submitted/", page: () => <NewsletterReceipt /> },
  { path: "/newsletter/confirmed/", page: () => <NewsletterReceipt /> },
  { path: "/apache-ossie/", page: () => <ApacheOssiePage /> },
  { path: "/solutions/semantic-layer/", page: () => <SemanticLayerSolution /> },
  { path: "/solutions/retail-analytics/", page: () => <RetailAnalytics /> },
  { path: "/solutions/manufacturing-analytics/", page: () => <ManufacturingAnalytics /> },
  { path: "/solutions/financial-services-analytics/", page: () => <FinancialServicesAnalytics /> },
  { path: "/resources/semantic-layer-whitepaper/check-email/", page: () => <WhitepaperReceipt /> },
  { path: "/resources/semantic-layer-whitepaper/", page: () => <SemanticLayerWhitepaper /> },
  { path: "/book-a-demo/", page: () => <BookDemo /> },
  { path: "/solutions/ai-bi/", page: () => <AiBiSolution /> },
  { path: "/solutions/ontology/", page: () => <OntologyPage /> },
  { path: "/solutions/composable-analytics/", page: () => <ComposableAnalyticsPage /> },
  { path: "/datafun/", page: () => <DatafunPage /> },
  { path: "/products/cli/", page: () => <CliPage /> },
  { path: "/products/vscode/", page: () => <VscodePage /> },
  { path: "/products/studio/", page: () => <StudioPage /> },
  { path: "/products/enterprise/", page: () => <EnterprisePage /> },
  { path: "/integrations/", page: () => <IntegrationsPage /> },
  { path: "/integrations/superset/", page: () => <SupersetPage /> },
  { path: "/integrations/tableau/", page: () => <TableauPage /> },
  { path: "/integrations/dbt/", page: () => <DbtPage /> },
  { path: "/integrations/claude-code/", page: () => <ClaudeCodePage /> },
  { path: "/databases/", page: () => <DatabasesPage /> },
  { path: "/databases/snowflake/", page: () => <SnowflakePage /> },
  { path: "/databases/databricks/", page: () => <DatabricksPage /> },
  { path: "/databases/bigquery/", page: () => <BigQueryPage /> },
  { path: "/databases/duckdb/", page: () => <DuckDBPage /> },
  { path: "/models/", page: () => <ModelsPage /> },
  { path: "/models/claude/", page: () => <ProviderPage provider="claude" /> },
  { path: "/models/openai/", page: () => <ProviderPage provider="openai" /> },
  { path: "/mcp/", page: () => <McpPage /> },
  { path: "/chatbot/", page: () => <ChatbotPage /> },
  { path: "/pricing/", page: () => <PricingPage /> },
  { path: "/faq/", page: () => <FaqPage /> },
  { path: "/policies/cookies/", page: () => <CookiePolicyPage /> },
  { path: "/policies/privacy/", page: () => <PrivacyPolicyPage /> },
  { path: "/policies/terms/", page: () => <TermsPage /> },
  { path: "/security/", page: () => <SecurityPage /> },
  { path: "/support/", page: () => <SupportPage /> },
  { path: "/osi-field-mapping/", page: () => <OsiFieldMappingPage /> },
  { path: "/tools/row-level-security-test/", page: () => <RowSecurityPage /> },
  { path: "/tools/osi-playground/", page: () => <OsiPlaygroundPage /> },
  ...CONVERTER_PATHS.map((path) => ({ path, page: () => <SemanticConverterPage /> })),
  { path: "/glossary/", page: () => <GlossaryPage /> },
];

/** `/products/cli/` + zh → `zh/products/cli/index.html`. */
function outFile(path: string, locale: Locale): string {
  return `${localizePath(path, locale).replace(/^\//, "")}index.html`;
}

export const ROUTES: { out: string; path: string; locale: Locale; node: JSX.Element }[] =
  PAGES.flatMap(({ path, page }) =>
    LOCALES.filter((locale) => locale === "en" || isMirrored(path)).map((locale) => ({
      out: outFile(path, locale),
      path,
      locale,
      node: (
        <LocaleProvider locale={locale} path={path}>
          {page()}
        </LocaleProvider>
      ),
    })),
  );

export function render(node: JSX.Element): { html: string; styles: string } {
  // Use a fresh cache for each locale/route so prerendered controls include
  // their initial styles, rather than waiting for a client-side state change.
  const cache = createCache();
  const html = renderToString(<StyleProvider cache={cache}>{node}</StyleProvider>);
  const styles = cache.cache.size ? extractStyle(cache) : "";

  return { html, styles };
}
