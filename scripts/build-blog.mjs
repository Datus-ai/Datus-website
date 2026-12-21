import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { GUIDE_PATH, GuideCard, resourceLinks } from '../src/modules/whitepaper/guide.mjs';
import { newsletterFooterHtml } from "../src/modules/newsletter/form.mjs";
import { UI, GROWTH_UI } from "../src/i18n/ui.ts";
import { solutionGroups } from "../src/config/solutions-nav.mjs";
// Static blog generator — replaces VitePress.
// Renders blog/posts/*.md into styled static HTML at /blog/<slug>/ (short URLs),
// builds a lovable-style category index at /blog/, and emits meta-refresh
// redirect stubs for historical VitePress paths for SEO continuity.
//
// Output is written into dist/ (run after `vite build`).

import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync, cpSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import matter from "gray-matter";
import { studioUrl } from "../src/lib/studio-url.mjs";
import { blogStudioUrl } from "./lib/blog-studio-url.mjs";
import MarkdownIt from "markdown-it";
import anchor from "markdown-it-anchor";
import { prepareCovers } from "./lib/blog-covers.mjs";
import { withSiteTheme } from "./lib/site-theme.mjs";
import { latestDate, sitemapIndex } from "./lib/sitemap-dates.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..");
const POSTS_DIR = join(ROOT, "blog", "posts");
// The blog's static assets (images, favicon, logo) — the old VitePress public
// dir, referenced from posts at the site root (e.g. /images/...). vite's
// publicDir is src/public, so nothing else copies these into dist/.
const PUBLIC_DIR = join(ROOT, "blog", "public");
const DIST = join(ROOT, "dist");
const SITE = "https://datus.ai";
const GITHUB_URL = "https://github.com/Datus-ai/Datus-agent";
const STUDIO_URL = studioUrl("https://studio.datus.ai/overview?utm_content=blog_cta");
const STUDIO_NAV_URL = studioUrl("https://studio.datus.ai/?utm_content=blog_header");
const SLACK_URL = "https://join.slack.com/t/datus-ai/shared_invite/zt-3g6h4fsdg-iOl5uNoz6A4GOc4xKKWUYg";
const DOCS_URL = "https://docs.datus.ai";

// Mirrors src/config/nav.ts so the static blog nav matches the React SiteNav.
const PRODUCTS_NAV = [
  { label: "Datus CLI", href: "/products/cli/", desc: "Run the modern data stack from your terminal." },
  { label: "VS Code Extension", href: "/products/vscode/", desc: "Bring context and agents into your editor." },
  { label: "Datus Studio", href: "/products/studio/", desc: "The easiest way to start — free, no setup." },
  { label: "Enterprise", href: "/products/enterprise/", desc: "Shared context, governance, long-running agents." },
];

const md = new MarkdownIt({ html: true, linkify: true, typographer: true });
md.use(anchor, { permalink: anchor.permalink.headerLink() });

/* -------- category structure (ported from the old VitePress sidebar) -------- */
// The curated rail at the top of /blog. Membership is opt-in per post by
// tagging it `insight` in the frontmatter — see parseTags() and the `tags`
// field below.
const INSIGHT_TAG = "insight";
const INSIGHT_LABEL = "Product & Insight";
const INSIGHT_ID = "product-insight";
const INSIGHT_DESC = "In-depth pieces written by the Datus team — what we built, what we got wrong, and what we learned shipping it.";

const CATEGORIES = [
  { label: "What is Datus", description: "Start here — the problem, the product, and the thesis behind it.",
    slugs: ["cursor-for-data-engineering", "meet-the-general-chat-agent", "meet_datus", "agentic-data-stack", "welcome"] },
  { label: "Data Engineering Agent", description: "The category, the comparisons, and how to build with one — our core cluster.",
    slugs: ["sql-was-never-the-hard-part", "what-is-data-engineering-agent-2026", "what-is-data-engineering-agent",
      "contextual-data-engineering", "best-data-engineering-agents-2026", "open-source-data-engineering-agents",
      "build-your-first-data-engineering-agent", "data-engineering-agent-vs-claude-code",
      "data-engineering-agent-vs-sql-copilot", "one-person-data-team", "context-engine-data-engineering-agent-accuracy",
      "mcp-data-engineering", "enterprise-data-engineering-agent", "subagents-domain-specific-data-agents",
      "ai-native-data-platforms", "platform-native-data-agents-compared",
      "what-is-databricks-genie", "what-is-cortex-analyst", "what-is-claude-data-plugin",
      "from-chatbi-to-data-agent-what-changes"] },
  { label: "Semantic Layer", description: "What a semantic layer is, and how it differs from a metric layer, model, ontology, or catalog.",
    slugs: ["chatgpt-data-analysis-semantic-layer", "build-ai-context-layer", "operationalize-semantic-model-ontology", "data-ontology-example", "semantic-layer-requirements", "snowflake-business-ontology-vs-databricks-genie-ontology", "sql-to-business-metrics", "what-is-semantic-layer", "business-glossary-vs-semantic-layer", "what-is-headless-bi", "semantic-model-examples", "what-is-entity-attribute-value-model", "what-is-metric-layer", "what-is-semantic-model", "semantic-layer-vs-ontology-difference",
      "open-semantic-interchange-osi", "apache-ossie-converters",
      "convert-semantic-models-to-ossie", "what-is-snowflake-osi", "osi-vs-metricflow", "osi-vs-dbt-metricflow", "osi-vs-lookml",
      "osi-vs-warehouse-native-semantics", "osi-vs-rdf-owl", "osi-vs-cube", "semantic-vs-syntactic-interoperability",
      "dbt-semantic-layer-metricflow", "what-is-gooddata",
      "semantic-layer-tools-list-osi", "what-is-ontology", "what-is-timbr", "what-is-atscale",
      "first-native-apache-ossie-engine", "why-osi-needs-execution-engine", "dosi-mcp-semantic-layer-for-agents",
      "dosi-vs-metricflow", "dosi-with-cube", "cube-semantic-layer-alternatives",
      "ai-native-semantic-layer", "dosi-semantic-layer-northstar-example", "apache-ossie-dosi-quickstart",
      "semantic-layer-vs-ontology", "from-semantic-layer-to-ontology",
      "open-semantic-layer-apache-doris-data-agents",
      "semantic-layer-based-ontology", "ontology-for-ai-agents-five-approaches", "why-text-to-sql-fails-without-a-semantic-layer"] },
  { label: "Agentic Analytics", description: "AI agents that plan and run multi-step analytical work — and what has to be true underneath for it to be reliable.",
    slugs: ["ai-data-analysis-tools", "sql-python-ai-analysis-workflow", "augmented-analytics", "generative-ai-data-analytics", "decision-intelligence", "ai-data-exploration", "agentic-analytics-platforms", "agent-memory-approved-metrics", "ai-analytics-roi", "html-dashboard-data-permissions", "what-is-agentic-analytics", "what-is-conversational-bi", "row-level-security-ai-analytics", "validate-business-rules-ai-agents", "data-lineage-ai-analytics", "cube-agentic-analytics", "composable-analytics-agent-built-dashboards", "is-the-dashboard-dead"] },
  { label: "Glossary", description: "Core data engineering terms — defined, with how they connect to agents and context.",
    slugs: ["what-is-text-to-sql", "what-is-schema-linking", "rag-data-engineering", "what-is-data-catalog",
      "what-is-data-mesh", "what-is-data-agent", "what-is-lakehouse", "what-is-lakehouse-catalog",
      "what-is-data-warehouse", "what-is-data-lake", "what-is-data-contract", "what-is-medallion-architecture",
      "what-is-cdc"] },
  { label: "Why agents, not copilots", description: "The shift from assistive AI to autonomous data workflows.",
    slugs: ["why-data-engineering-needs-agents-not-just-copilots",
      "agentic-data-engineering-vs-traditional-data-engineering",
      "what-autonomous-data-engineering-actually-looks-like-in-practice"] },
  { label: "Architecture and pipelines", description: "How agentic data systems are built and run.",
    slugs: ["datus-storage-layer", "data-engineering-agent-architecture",
      "ai-data-pipeline-automation-use-cases-architecture-and-tradeoffs",
      "agentic-etl-what-changes-beyond-traditional-etl", "data-agent-sandbox"] },
  { label: "Why context is everything", description: "Why durable, structured context is what makes agents reliable.",
    slugs: ["data-context-layer-evaluation", "why-ai-agents-need-semantic-context-to-work-reliably", "how-structured-context-improves-ai-agent-output",
      "semantic-modeling-for-agentic-analytics-workflows", "why-reliable-data-agents-need-more-than-good-prompts"] },
  { label: "Tooling and integrations", description: "How Datus connects to the rest of your stack.",
    slugs: ["how-mcp-changes-data-workflow-automation", "using-mcp-extensions-in-data-engineering-workflows",
      "beyond-sql-how-datus-integrates-with-your-entire-data-toolchain"] },
  { label: "In practice", description: "Use cases and operating models from real teams.",
    slugs: ["data-engineering-agent-use-cases", "the-operating-model-of-an-agentic-data-team",
      "make-data-agents-truly-usable-ask-explore-and-control-with-confidence",
      "full-stack-data-engineer-harness", "chatbi-to-data-agent-13-months"] },
  { label: "Releases", description: "What's new in Datus.",
    slugs: ["semantic-layer-lod-ontology", "datus-dosi-executable-business-context", "dosi-datus-agent-level-of-detail", "semantic-layer-in-the-agent-loop", "introducing-dosi", "introducing-datus-subagents", "introducing-datus-knowledge", "datus-osi-semantic-adapter",
      "datus-0-2-6-release-equipping-the-agent-with-a-brain"] },
];

// slug -> category label, for the hero eyebrow badge. First category wins.
const SLUG_CATEGORY = new Map();
for (const c of CATEGORIES) for (const s of c.slugs) if (!SLUG_CATEGORY.has(s)) SLUG_CATEGORY.set(s, c.label);
const categoryFor = (slug) => SLUG_CATEGORY.get(slug) || "";

/* ------------------------------- helpers ------------------------------- */
const esc = (s = "") => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;")
  .replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// Keep the article and Converter on the same pinned Apache fixture. The
// download includes the original header. Display every model property below it.
const salesFile = join(ROOT, 'src/modules/semantic-converter/samples/omni_sales.yml');
function salesExample(name) {
  const html = readFileSync(join(ROOT, 'blog', 'partials', name + '.html'), 'utf8').trim();
  if (name !== 'sales-model') return html;
  const yaml = readFileSync(salesFile, 'utf8').replace(/^(?:#[^\n]*\n|\s*\n)*/, '');
  const highlighted = esc(yaml).replace(/^( *)(- )?([a-z_]+:)/gm, '$1$2<b>$3</b>');
  return html.replace('<!--sales-yaml-->', () => highlighted);
}

// The post template already renders the title as the page <h1>. Render the body
// so each post has exactly one <h1> (duplicate top-level headings are an on-page
// SEO issue): drop a leading markdown H1 (the redundant title), then demote any
// remaining body H1 -> H2 — several posts (mis)use single '#' for section
// headings, which would otherwise emit multiple <h1>s.
function renderBody(content) {
  const stripped = content.replace(/^\s*#\s+.+\r?\n+/, "");
  const html = md.render(stripped)
    .replace(/<(\/?)h1\b/g, "<$1h2")
    .replace(/<div data-blog-(sales-chat|sales-model)><\/div>/g, (_, name) => salesExample(name));
  const marker = '<div data-blog-home-architecture></div>';
  if (!html.includes(marker)) return html;
  // Snapshot of the homepage's HTML diagram. The source article remains readable
  // Markdown, while the published page gets the same semantic, responsive figure.
  const diagram = readFileSync(join(ROOT, 'blog', 'partials', 'home-architecture.html'), 'utf8').trim();
  return html.replace(marker, diagram);
}

function fmtDate(d) {
  if (!d) return "";
  const date = new Date(d);
  if (isNaN(date)) return String(d);
  return date.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" });
}

function readPosts() {
  // index.md is the old "All Posts" listing page — superseded by our generated
  // index and already covered by the /blog/posts/ redirect.
  const files = readdirSync(POSTS_DIR).filter((f) => f.endsWith(".md") && f !== "index.md");
  const posts = new Map();
  const aliases = new Map();
  for (const file of files) {
    const slug = file.replace(/\.md$/, "");
    const raw = readFileSync(join(POSTS_DIR, file), "utf8");
    const { data, content } = matter(raw);
    // Keep old source and its URL, but do not publish a second copy of an
    // article when the post declares its canonical successor.
    if (data.redirectTo) {
      const destination = String(data.redirectTo);
      if (!/^[a-z0-9-]+$/.test(destination)) throw new Error(`Invalid redirectTo for ${slug}: ${destination}`);
      aliases.set(slug, destination);
      continue;
    }
    posts.set(slug, {
      slug,
      title: data.title || slug,
      description: data.description || "",
      author: data.author || "",
      // Hand-picked labels. `insight` marks a deep piece written by the team
      // rather than an AI-drafted SEO post, and drives the "Product & Insight"
      // rail at the top of /blog.
      tags: parseTags(data.tags),
      date: data.date || "",
      lastmod: data.lastmod || data.date || "",
      breadcrumbLabel: data.breadcrumbLabel || "",
      heroImage: data.heroImage || data.cover || "",
      heroImageAlt: data.heroImageAlt || "",
      heroLayout: data.heroLayout === "stacked" ? "stacked" : "",
      keywords: extractKeywords(data),
      html: renderBody(content),
    });
  }
  return { posts, aliases };
}

// frontmatter `head` array may carry a keywords meta — pull it through for SEO.
function extractKeywords(data) {
  if (!Array.isArray(data.head)) return "";
  for (const entry of data.head) {
    if (Array.isArray(entry) && entry[0] === "meta" && entry[1]?.name === "keywords") {
      return entry[1].content || "";
    }
  }
  return "";
}

/* ------------------------------- chrome ------------------------------- */
// Inline lucide SVGs so the static nav matches the React SiteNav icons exactly.
const SVG = {
  chevron: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>',
  github: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/><path d="M9 18c-4.51 2-5-2-7-2"/></svg>',
  star: '<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" stroke="none"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
  burger: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/></svg>',
  x: '<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" stroke="none"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>',
  linkedin: '<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" stroke="none"><path d="M4.98 3.5C4.98 4.881 3.87 6 2.5 6S.02 4.881.02 3.5C.02 2.12 1.13 1 2.5 1s2.48 1.12 2.48 2.5zM5 8H0v16h5V8zm7.982 0H8.014v16h4.969v-8.399c0-4.67 6.029-5.052 6.029 0V24H24V13.869c0-7.88-8.922-7.593-11.018-3.714V8z"/></svg>',
  youtube: '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path fill-rule="evenodd" d="M21.58 6.21a2.75 2.75 0 0 0-1.94-1.94C17.92 3.8 12 3.8 12 3.8s-5.92 0-7.64.47A2.75 2.75 0 0 0 2.42 6.2C1.96 7.93 1.96 12 1.96 12s0 4.07.46 5.79a2.75 2.75 0 0 0 1.94 1.94c1.72.47 7.64.47 7.64.47s5.92 0 7.64-.47a2.75 2.75 0 0 0 1.94-1.94c.46-1.72.46-5.79.46-5.79s0-4.07-.46-5.79ZM10 15.4V8.6l5.9 3.4-5.9 3.4Z"/></svg>',
  link: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>',
  check: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>',
};

function guideMarkup(placement, topic) {
  return renderToStaticMarkup(createElement(GuideCard, { locale: "en", href: GUIDE_PATH, placement, topic }));
}

function navHtml() {
  const products = PRODUCTS_NAV.map((p) =>
    `<a class="nav-dd__item" href="${p.href}"><span class="nav-dd__item-title">${esc(p.label)}</span><span class="nav-dd__item-desc">${esc(p.desc)}</span></a>`).join("");
  const community = [["GitHub", GITHUB_URL], ["Slack", SLACK_URL], ["Docs", DOCS_URL]].map(([l, h]) =>
    `<a class="nav-dd__item" href="${h}" target="_blank" rel="noopener noreferrer"><span class="nav-dd__item-title">${l}</span></a>`).join("");
  const solutions = solutionGroups(UI.en.nav, GROWTH_UI.en).map(group =>
    `<div class="nav-dd__group" role="group" aria-label="${esc(group.label)}"><div class="nav-dd__group-label">${esc(group.label)}</div>${group.links.map(link =>
      `<a class="nav-dd__item" role="menuitem" href="${link.href}"><span class="nav-dd__item-title">${esc(link.label)}</span><span class="nav-dd__item-desc">${esc(link.description)}</span></a>`).join("")}</div>`).join("");
  return `<header class="site-nav"><div class="site-nav__inner">
  <a class="site-nav__logo" href="/" aria-label="Datus home"><img src="/logo_light.svg" alt="Datus" /></a>
  <nav class="site-nav__links" aria-label="Primary">
    <div class="nav-dd"><button class="nav-link" type="button">Products ${SVG.chevron}</button>
      <div class="nav-dd__menu">${products}</div></div>
    <div class="nav-dd"><button class="nav-link" type="button" aria-haspopup="menu">${esc(UI.en.nav.solutions)} ${SVG.chevron}</button><div class="nav-dd__menu nav-dd__menu--grouped" role="menu">${solutions}</div></div>
    <a class="nav-link" href="/integrations/">Integrations</a>
    <a class="nav-link" href="/pricing/">Pricing</a>
    <div class="nav-dd"><button class="nav-link" type="button" aria-haspopup="menu">${esc(UI.en.nav.resources)} ${SVG.chevron}</button>
      <div class="nav-dd__menu nav-dd__menu--resources" role="menu">
        <div>${resourceLinks("en").map(link => `<a class="nav-dd__item" role="menuitem" href="${link.href}"><span class="nav-dd__item-title">${esc(link.label)}</span><span class="nav-dd__item-desc">${esc(link.description)}</span></a>`).join("")}</div>
        ${guideMarkup("menu")}
      </div>
    </div>
    <a class="nav-link" href="/support/">Support</a>
    <div class="nav-dd"><button class="nav-link" type="button">Community ${SVG.chevron}</button>
      <div class="nav-dd__menu">${community}</div></div>
  </nav>
  <div class="site-nav__spacer"></div>
  <button id="theme-toggle" class="nordic-theme-toggle" type="button" aria-label="Switch to dark mode" aria-pressed="false">☾</button>
  <a class="nav-ghost-btn" href="${GITHUB_URL}" target="_blank" rel="noopener noreferrer">${SVG.github}<span class="star">${SVG.star}</span><span id="gh-stars">1.2k</span></a>
  <a class="btn btn-ghost btn-sm nav-studio-btn" href="${STUDIO_NAV_URL}">Get Started Free</a>
  <a class="btn btn-primary btn-sm nav-demo-btn" href="/book-a-demo/">${esc(UI.en.common.bookDemo)}</a>
  <button class="site-nav__burger" type="button" aria-label="Menu" onclick="this.closest('.site-nav').classList.toggle('open')">${SVG.burger}</button>
</div></header>`;
}

// Live GitHub star count (mirrors src/hooks/useGitHubStars.ts) for nav parity.
function navScript() {
  return `<script>(function(){var button=document.getElementById("theme-toggle");function apply(dark){document.documentElement.dataset.theme=dark?"dark":"light";button.setAttribute("aria-pressed",String(dark));button.setAttribute("aria-label",dark?"Switch to light mode":"Switch to dark mode");button.textContent=dark?"☀":"☾";document.querySelectorAll('img[src="/logo_light.svg"],img[src="/logo_dark.svg"]').forEach(function(img){img.src=dark?"/logo_dark.svg":"/logo_light.svg";});}try{apply(localStorage.getItem("datus-home-theme")==="dark");}catch(e){apply(false);}button.onclick=function(){var dark=document.documentElement.dataset.theme!=="dark";apply(dark);try{localStorage.setItem("datus-home-theme",dark?"dark":"light");}catch(e){}};})();</script><script>(function(){var K="datus:github-stars",T=216e5;function f(c){if(c<1000)return""+c;var t=c/1000;return t>=10?Math.round(t)+"k":t.toFixed(1)+"k";}
function s(c){var e=document.getElementById("gh-stars");if(e)e.textContent=f(c);}
try{var r=JSON.parse(localStorage.getItem(K));if(r&&typeof r.count==="number"){s(r.count);if(r.ts&&Date.now()-r.ts<T)return;}}catch(e){}
fetch("https://api.github.com/repos/Datus-ai/Datus-agent").then(function(x){return x.ok?x.json():null}).then(function(d){if(!d||typeof d.stargazers_count!=="number")return;s(d.stargazers_count);try{localStorage.setItem(K,JSON.stringify({count:d.stargazers_count,ts:Date.now()}))}catch(e){}}).catch(function(){});})();</script>`;
}

cpSync(resolve(ROOT, "src/modules/newsletter/style.css"), resolve(ROOT, "dist/newsletter.css"));

function footerHtml() {
  const year = new Date().getFullYear();
  const solutions = solutionGroups(UI.en.nav, GROWTH_UI.en).map(group =>
    `<div class="footer-solutions-group"><h4>${esc(group.label)}</h4><ul>${group.links.map(link => `<li><a href="${link.href}">${esc(link.label)}</a></li>`).join("")}</ul></div>`).join("");
  return `<footer class="site-foot"><div class="global-demo-band"><div><h2>${esc(UI.en.common.demoTitle)}</h2><p>${esc(UI.en.common.demoLead)}</p></div><a class="btn btn-primary" href="/book-a-demo/">${esc(UI.en.common.bookDemo)}</a></div><div class="container site-foot__inner">
  <div class="site-foot__brand">
    <a href="/" aria-label="Datus home"><img src="/logo_light.svg" alt="Datus" style="height:24px"/></a>
    <p class="site-foot__tagline">Trusted enterprise data context for AI agents. Business-aware. Agent-native. Audit-ready.</p>
    <div class="site-foot__social">
      <a href="https://www.linkedin.com/company/datusai/" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" title="LinkedIn">${SVG.linkedin}</a>
      <a href="https://x.com/Datus_AI" target="_blank" rel="noopener noreferrer" aria-label="X" title="X">${SVG.x}</a>
      <a href="https://www.youtube.com/@Datus-AI" target="_blank" rel="noopener noreferrer" aria-label="YouTube" title="YouTube">${SVG.youtube}</a>
    </div>
    ${newsletterFooterHtml()}
  </div>
  <nav class="site-foot__nav site-foot__nav--grouped" aria-label="Footer navigation">
    <div class="site-foot__group"><h3>Products</h3><a href="/products/studio/">Datus Studio</a><a href="/products/cli/">Datus Agent</a><a href="https://dosi.datus.ai/" target="_blank" rel="noopener noreferrer">DOSI</a><a href="/products/vscode/">VS Code Extension</a><a href="/products/enterprise/">Enterprise</a></div>
    <div class="site-foot__group site-foot__group--solutions"><h3>${esc(UI.en.nav.solutions)}</h3>${solutions}</div>
    <div class="site-foot__group site-foot__group--integrations"><h3>Integrations</h3><a href="/databases/snowflake/">Snowflake</a><a href="/databases/databricks/">Databricks</a><a href="/databases/bigquery/">BigQuery</a><a href="/databases/duckdb/">DuckDB</a><a href="/integrations/superset/">Apache Superset</a><a href="/databases/">All Databases</a><a href="/integrations/">All Integrations</a></div>
    <div class="site-foot__group"><h3>Resources</h3><a href="/pricing/">Pricing</a><a href="/blog/">Blog</a><a href="/templates/">${esc(GROWTH_UI.en.templatesNav)}</a><a href="/newsletter/">Newsletter</a><a href="/resources/semantic-layer-whitepaper/">${esc(UI.en.whitepaper)}</a><a href="/glossary/">Glossary</a><a href="/apache-ossie/">Apache Ossie Guide</a><a href="/apache-ossie-converter/">Semantic Model Converter</a><a href="/faq/">FAQ</a><a href="/support/">Support</a><a href="https://docs.datus.ai/" target="_blank" rel="noopener noreferrer">Docs</a></div>
    <div class="site-foot__group"><h3>Company</h3><a href="/book-a-demo/">${esc(UI.en.common.bookDemo)}</a><a href="mailto:contact@datus.ai">Contact</a><a href="/security/">Security &amp; Privacy</a><a href="${GITHUB_URL}" target="_blank" rel="noopener noreferrer">GitHub</a><a href="/policies/cookies/">Cookie Policy</a><button type="button" data-cookie-settings>Cookie Settings</button></div>
  </nav>
  <span class="site-foot__copyright">© ${year} DatusAI, Inc.</span>
</div><div class="container" style="padding-top:24px;font-size:11px;line-height:1.8;color:var(--ink-muted)"><p><a href="https://ossie.apache.org/" style="text-decoration:underline;text-underline-offset:3px">Apache Ossie (incubating)</a> is a project in the Apache Incubator at the <a href="https://www.apache.org/" style="text-decoration:underline;text-underline-offset:3px">Apache Software Foundation (ASF)</a>. Incubation involves reviewing community and governance practices; it is not an assessment of code maturity or stability, and the project has not yet received full ASF endorsement. Apache and Apache Ossie are trademarks of the ASF. Datus is an independent product and is not endorsed by the ASF.</p></div></footer>`;
}

function gaHtml() {
  return '<link rel="stylesheet" href="/cookie-consent.css" /><link rel="stylesheet" href="/newsletter.css" /><script type="module" src="/assets/newsletter-forms.js"></script>'
    + '<script type="module" src="/assets/cookie-consent.js"></script>';
}

function shell({
  title, description, canonical, head = "", body,
  type = "website", image = `${SITE}/og/blog-post-1200x630.png`,
  published = "", modified = "",
}) {
  const articleMeta = type === "article"
    ? (published ? `<meta property="article:published_time" content="${published}" />` : "")
      + (modified ? `<meta property="article:modified_time" content="${modified}" />` : "")
    : "";
  return `<!DOCTYPE html>
<html lang="en-US"><head>
<meta charset="UTF-8" /><meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}" />
<meta name="robots" content="index, follow, max-image-preview:large" />
<link rel="canonical" href="${canonical}" />
<link rel="icon" type="image/svg+xml" href="/favicon.svg" />
<link rel="stylesheet" href="/blog/blog.css" />
<meta property="og:type" content="${type}" /><meta property="og:site_name" content="Datus" /><meta property="og:locale" content="en_US" />
<meta property="og:title" content="${esc(title)}" /><meta property="og:description" content="${esc(description)}" />
<meta property="og:url" content="${canonical}" /><meta property="og:image" content="${image}" />
<meta property="og:image:width" content="1200" /><meta property="og:image:height" content="630" />${articleMeta}
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="${esc(title)}" /><meta name="twitter:description" content="${esc(description)}" />
<meta name="twitter:image" content="${image}" />
${head}
${gaHtml()}
</head><body><div class="site-root">${navHtml()}<main>${body}</main>${footerHtml()}</div>${navScript()}<script type="module" src="/assets/site-motion.js"></script></body></html>`.replace(/(<a\b[^>]*\bhref=)(["'])(https:\/\/studio\.datus\.ai(?:[/?#][^"']*)?)\2/gi,
    (_, prefix, quote, href) => `${prefix}${quote}${esc(blogStudioUrl(href.replace(/&amp;/g, "&"), canonical))}${quote}`);
}

/* ----------------------------- breadcrumbs ----------------------------- */
// Mirrors src/components/Breadcrumb.tsx so static blog pages and React pages
// emit identical markup + schema. Items: { label, href?, noSchema? }.
// The terminal (current) item omits href; positions count only schema-visible
// items so an unlinked node (noSchema) doesn't leave a gap.
const abs = (h) => (h.startsWith("http") ? h : `${SITE}${h}`);

// Safe JSON-LD <script> body: escape every `<` so a label containing
// "</script>" (or "<!--") can't break out of the script element. The output is
// still valid JSON. Mirrors ldJson() in src/components/Breadcrumb.tsx.
const ldJson = (obj) => JSON.stringify(obj).replace(/</g, "\\u003c");

function crumbJsonLd(items, currentUrl) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "@id": `${abs(currentUrl)}#breadcrumb`,
    itemListElement: items.filter((it) => !it.noSchema).map((it, i) => {
      const node = { "@type": "ListItem", position: i + 1, name: it.label };
      if (it.href) node.item = abs(it.href);
      return node;
    }),
  };
}

// Visible nav + matching JSON-LD as one block. Reuses the shared .breadcrumb
// styles from site.css (bundled into blog.css).
function breadcrumbHtml(items, currentUrl) {
  const lis = items.map((it, i) => {
    const isLast = i === items.length - 1;
    const inner = it.href && !isLast
      ? `<a class="breadcrumb__link" href="${it.href}">${esc(it.label)}</a>`
      : `<span class="breadcrumb__current"${isLast ? ' aria-current="page"' : ""}>${esc(it.label)}</span>`;
    const sep = isLast ? "" : `<span class="breadcrumb__sep" aria-hidden="true">/</span>`;
    return `<li class="breadcrumb__item">${inner}${sep}</li>`;
  }).join("");
  return `<nav aria-label="Breadcrumb" class="breadcrumb"><ol class="breadcrumb__list">${lis}</ol></nav>`
    + `<script type="application/ld+json">${ldJson(crumbJsonLd(items, currentUrl))}</script>`;
}

// slug -> Title Case ("data-engineering-agent" -> "Data Engineering Agent").
const titleCase = (slug) => slug.split(/[-_]/).filter(Boolean)
  .map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");

const stripTags = (s = "") => s.replace(/<[^>]*>/g, "");
const decodeEntities = (s = "") => s
  .replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
  .replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/&#x27;/gi, "'");

// Pull an existing "## Frequently asked questions" section out of the rendered
// post HTML and turn it into FAQPage Q&A. The answer text is taken verbatim from
// the rendered HTML so the schema stays byte-identical to the visible DOM
// (schema parity — see datus-faq-spec.md §二.2). Returns [] when absent.
function extractFaq(html) {
  // markdown-it-anchor wraps each heading's text in a header link, so match on
  // the visible text inside the <h2>.
  const h2 = html.match(/<h2\b[^>]*>(?:(?!<\/h2>)[\s\S])*?frequently asked questions(?:(?!<\/h2>)[\s\S])*?<\/h2>/i);
  if (!h2) return [];
  const rest = html.slice(h2.index + h2[0].length);
  const nextH2 = rest.search(/<h2\b/i);
  const block = nextH2 === -1 ? rest : rest.slice(0, nextH2);
  const items = [];
  const re = /<h3\b[^>]*>([\s\S]*?)<\/h3>([\s\S]*?)(?=<h3\b|$)/gi;
  let m;
  while ((m = re.exec(block)) !== null) {
    const q = decodeEntities(stripTags(m[1])).replace(/\s+/g, " ").trim();
    const a = m[2].trim();
    if (q && a) items.push({ q, a });
  }
  return items;
}

function faqPageJsonLd(items, canonical) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "@id": `${canonical}#faq`,
    mainEntity: items.map((it) => ({
      "@type": "Question",
      name: it.q,
      // Answer HTML is rendered markdown; escaped by ldJson() when serialized.
      acceptedAnswer: { "@type": "Answer", text: it.a },
    })),
  };
}

/* ----------------------- table of contents ----------------------- */
// markdown-it-anchor gives every heading an `id`; renderBody demotes body H1->H2
// so top-level sections are all <h2 id="..."><a class="header-anchor">Text</a>.
// Pull those into a flat list for the sticky left-rail TOC (lovable-style).
function extractHeadings(html) {
  const re = /<h2\b[^>]*\bid="([^"]+)"[^>]*>([\s\S]*?)<\/h2>/gi;
  const items = [];
  let m;
  while ((m = re.exec(html)) !== null) {
    const id = m[1];
    const text = decodeEntities(stripTags(m[2])).replace(/\s+/g, " ").trim();
    if (id && text) items.push({ id, text });
  }
  return items;
}

// Sticky left sidebar: section links + share row. `canonical` feeds the share
// intents. Only rendered when a post has enough sections (see articleBody).
function tocAside(headings, canonical) {
  const links = headings.map((h) =>
    `<a class="post-toc__link" href="#${h.id}">${esc(h.text)}</a>`).join("");
  return `<aside class="post-toc"><div class="post-toc__inner">
    <nav class="post-toc__nav" aria-label="Table of contents">${links}</nav>
    ${shareBlock(canonical)}
  </div></aside>`;
}

function shareBlock(canonical) {
  const url = encodeURIComponent(canonical);
  const x = `https://twitter.com/intent/tweet?url=${url}`;
  const ln = `https://www.linkedin.com/sharing/share-offsite/?url=${url}`;
  return `<div class="post-share"><span class="post-share__label">Share</span>
    <div class="post-share__row">
      <button class="post-share__btn" type="button" data-copy aria-label="Copy link"><span class="post-share__ico">${SVG.link}</span><span class="post-share__ico post-share__ico--done">${SVG.check}</span></button>
      <a class="post-share__btn" href="${x}" target="_blank" rel="noopener noreferrer" aria-label="Share on X"><span class="post-share__ico">${SVG.x}</span></a>
      <a class="post-share__btn" href="${ln}" target="_blank" rel="noopener noreferrer" aria-label="Share on LinkedIn"><span class="post-share__ico">${SVG.linkedin}</span></a>
    </div></div>`;
}

// TOC behaviour: scroll-spy that highlights the section the reader is in, plus
// the copy-link button. Anchor navigation itself is native (CSS scroll-behavior
// + scroll-margin-top handle the smooth scroll and sticky-nav offset). rAF-
// throttled getBoundingClientRect — robust regardless of offsetParent nesting.
function tocScript() {
  return `<script>(function(){
var links=[].slice.call(document.querySelectorAll('.post-toc__link'));
// Use the raw fragment as the id: markdown-it-anchor percent-encodes ?/: into the
// id itself (e.g. id="...%3F"), so the href fragment already equals the id — do
// NOT decode, or getElementById misses headings whose title has ?/: etc.
var heads=links.map(function(l){var id=l.getAttribute('href').slice(1);return{l:l,el:document.getElementById(id)};}).filter(function(x){return x.el;});
var navEl=document.querySelector('.site-nav');
// Spy line sits a little below the scroll-margin landing point (nav + 24) so a
// section just navigated to is reliably counted as current (avoids off-by-1px).
var OFF=(navEl?navEl.offsetHeight:64)+40;
if(heads.length){var active=null,ticking=false;
function update(){ticking=false;var cur=heads[0];for(var i=0;i<heads.length;i++){if(heads[i].el.getBoundingClientRect().top<=OFF)cur=heads[i];else break;}if(active===cur.l)return;if(active)active.classList.remove('is-active');active=cur.l;active.classList.add('is-active');}
function onScroll(){if(!ticking){ticking=true;requestAnimationFrame(update);}}
window.addEventListener('scroll',onScroll,{passive:true});window.addEventListener('resize',onScroll);update();}
var cp=document.querySelector('.post-share__btn[data-copy]');
if(cp)cp.addEventListener('click',function(){try{navigator.clipboard.writeText(location.href);cp.classList.add('is-copied');setTimeout(function(){cp.classList.remove('is-copied');},1400);}catch(e){}});
})();</script>`;
}

// Rough read-time from the rendered body (~200 wpm), e.g. "8 min read".
function readTime(html) {
  const words = stripTags(html).trim().split(/\s+/).filter(Boolean).length;
  return `${Math.max(1, Math.round(words / 200))} min read`;
}

// Promote a leading "## TL;DR" section into a highlighted callout card (lovable-
// style). markdown-it-anchor slugs "TL;DR" to id="tl%3Bdr"; wrap from that <h2>
// up to the next <h2>. No-op when the post has no TL;DR section.
function wrapTldr(html) {
  return html.replace(/<h2\s+id="tl%3Bdr"[\s\S]*?(?=<h2\b|$)/i,
    (m) => `<div class="prose-callout">${m}</div>`);
}

// If the body opens with a lone image (markdown "![alt](src)" right after the
// title), lift it out as the hero cover and drop it from the prose so it isn't
// rendered twice. Returns the (possibly trimmed) html plus the image src/alt.
function extractLeadImage(html) {
  const m = html.match(/^\s*<p>\s*<img\b[^>]*?\bsrc="([^"]+)"[^>]*>\s*<\/p>\s*/i);
  if (!m) return { image: "", alt: "", html };
  const altM = m[0].match(/\balt="([^"]*)"/i);
  return { image: m[1], alt: altM ? altM[1] : "", html: html.slice(m[0].length) };
}

// Full-width hero at the top of an article: eyebrow + byline, title, lead, and
// an optional cover image. With an image it's a two-column layout (text +
// media); without, title-only. Mirrors the reference.
function heroHtml({ eyebrow, byline, title, lead, image, imageAlt, layout }) {
  const meta = (eyebrow || byline)
    ? `<div class="post-hero__meta">${eyebrow ? `<span class="eyebrow">${esc(eyebrow)}</span>` : ""}${byline ? `<span class="post-hero__byline">${esc(byline)}</span>` : ""}</div>`
    : "";
  const text = `<div class="post-hero__text">${meta}<h1 class="post-title">${esc(title)}</h1>${lead ? `<p class="post-hero__lead">${esc(lead)}</p>` : ""}</div>`;
  if (image) {
    return `<header class="post-hero post-hero--media${layout === "stacked" ? " post-hero--stacked" : ""}">${text}<div class="post-hero__media"><img class="post-hero__img" src="${esc(image)}" alt="${esc(imageAlt || title)}" /></div></header>`;
  }
  return `<header class="post-hero">${text}</header>`;
}

// Shared article shell for both blog posts and the reference hub pages: a full-
// width breadcrumb and hero, then a two-column grid (sticky TOC + content). The
// TOC is dropped for short posts (< 3 sections) and the layout collapses to one
// column. `inner` is the prose/cta markup for the right column.
function articleBody({ crumbs, hero = "", inner, html, canonical }) {
  const headings = extractHeadings(html);
  const hasToc = headings.length >= 3;
  const cls = hasToc ? "post-layout" : "post-layout post-layout--solo";
  const body = `<article class="section" style="padding-top:32px">
    <div class="container post-container">
      ${crumbs}
      ${hero}
      <div class="${cls}">
        ${hasToc ? tocAside(headings, canonical) : ""}
        <div class="post-main">${inner}</div>
      </div>
    </div></article>`;
  return hasToc ? body + tocScript() : body;
}

/* ------------------------------- pages ------------------------------- */
// Offer the guide after the article's main argument. Keep it out of the
// original post, FAQ structured data, table of contents and reading time.
const guideTopics = new Map([
  ["what-is-semantic-layer", "architecture"],
  ["semantic-layer-tools-list-osi", "architecture"],
  ["semantic-layer-requirements", "pilot"],
  ["cube-semantic-layer-alternatives", "migration"],
  ["dbt-semantic-layer-metricflow", "migration"],
  ["semantic-layer-vs-ontology", "architecture"],
  ["semantic-layer-based-ontology", "trust"],
  ["ontology-for-ai-agents-five-approaches", "trust"],
  ["data-context-layer-evaluation", "pilot"],
  ["operationalize-semantic-model-ontology", "pilot"],
  ["datus-dosi-executable-business-context", "trust"],
  ["ai-native-semantic-layer", "architecture"],
]);

function articleProse(slug, html) {
  const topic = guideTopics.get(slug);
  if (!topic) return html;
  const card = `<aside class="field-guide-wrap">${guideMarkup("inline", topic)}</aside>`;
  const faq = html.indexOf('<h2 id="frequently-asked-questions"');
  return faq === -1 ? html + card : html.slice(0, faq) + card + html.slice(faq);
}

function postPage(post) {
  const canonical = `${SITE}/blog/${post.slug}/`;
  const jsonLd = {
    "@context": "https://schema.org", "@type": "Article",
    headline: post.title, description: post.description,
    datePublished: safeIso(post.date) || undefined,
    dateModified: safeIso(post.lastmod) || undefined,
    author: post.author ? { "@type": "Person", name: post.author } : { "@type": "Organization", name: "Datus" },
    publisher: { "@type": "Organization", name: "Datus", logo: { "@type": "ImageObject", url: `${SITE}/logo_dark.svg` } },
    mainEntityOfPage: canonical,
  };
  // Posts that already ship a "## Frequently asked questions" section get a
  // parity FAQPage emitted from that rendered HTML. Spec wants >= 2 questions.
  const faqItems = extractFaq(post.html);
  const faqLd = faqItems.length >= 2
    ? `\n<script type="application/ld+json">${ldJson(faqPageJsonLd(faqItems, canonical))}</script>`
    : "";
  const head =
    (post.keywords ? `<meta name="keywords" content="${esc(post.keywords)}" />\n` : "") +
    `<script type="application/ld+json">${JSON.stringify(jsonLd)}</script>` +
    faqLd +
    (post.html.includes('data-sales-chat') || post.html.includes('data-sales-model')
      ? '\n<link rel="stylesheet" href="/blog/sales-examples.css" /><script type="module" src="/blog/sales-examples.js"></script>' : '') +
    (post.slug === 'datus-dosi-executable-business-context'
      ? '\n<link rel="stylesheet" href="/blog/home-architecture.css" />' : '');
  const updated = post.lastmod && post.lastmod !== post.date ? `Updated ${fmtDate(post.lastmod)}` : "";
  const byline = [fmtDate(post.date), updated, readTime(post.html), post.author ? `By ${post.author}` : ""]
    .filter(Boolean).join("  ·  ");
  const crumbs = breadcrumbHtml([
    { label: "Home", href: "/" },
    { label: "Blog", href: "/blog/" },
    { label: post.breadcrumbLabel || post.title },
  ], canonical);
  // Frontmatter heroImage wins; otherwise promote a leading body image to the hero.
  const cover = post.heroImage
    ? { image: post.heroImage, alt: post.heroImageAlt, html: post.html }
    : extractLeadImage(post.html);
  const hero = heroHtml({
    eyebrow: categoryFor(post.slug), byline, title: post.title, lead: post.description,
    image: cover.image, imageAlt: cover.alt, layout: post.heroLayout,
  });
  const inner = `<div class="prose">${articleProse(post.slug, wrapTldr(cover.html))}</div>
    <div class="post-cta">
      <a class="btn btn-primary btn-lg" href="${STUDIO_URL}">Get Started Free</a>
      <a class="btn btn-ghost btn-lg" href="/book-a-demo/">${esc(UI.en.common.bookDemo)}</a>
    </div>`;
  const body = articleBody({ crumbs, hero, inner, html: cover.html, canonical });
  return shell({
    title: `${post.title} | Datus Blog`, description: post.description, canonical, head, body,
    type: "article",
    ...(/\.(?:png|jpe?g|webp)(?:\?.*)?$/i.test(cover.image || "")
      ? { image: new URL(cover.image, SITE).href } : {}),
    published: safeIso(post.date),
    modified: safeIso(post.lastmod),
  });
}

function indexPage(posts) {
  // Published date controls the feed; edits never move older articles to the top.
  const sorted = [...posts.values()].sort((a,b) => (Date.parse(b.date)||0) - (Date.parse(a.date)||0) || a.slug.localeCompare(b.slug));
  const featured = posts.get("datus-dosi-executable-business-context") || sorted[0];
  const heroPicks = ["semantic-layer-vs-ontology", "semantic-layer-lod-ontology"].map(slug => posts.get(slug)).filter(Boolean);
  const memberships = p => [...CATEGORIES.filter(c=>c.slugs.includes(p.slug)).map(c=>slugify(c.label)), ...(p.tags.includes(INSIGHT_TAG)?[INSIGHT_ID]:[]), ...(!categoryFor(p.slug)?['more-essays']:[])];
  const cats = [{label:INSIGHT_LABEL,id:INSIGHT_ID}, ...CATEGORIES.map(c=>({label:c.label,id:slugify(c.label)})), {label:'More essays',id:'more-essays'}].filter(c=>sorted.some(p=>memberships(p).includes(c.id)));
  const date = p => `<time datetime="${esc(safeIso(p.date)?.slice(0,10)||'')}">${fmtDate(p.date)}</time>`;
  const image = (p,lazy=true) => `<img src="${esc(p.listImage)}" alt="" width="1200" height="750" ${lazy?'loading="lazy"':'fetchpriority="high"'} decoding="async"/>`;
  const card = (p,feed=false) => `<article class="journal-card" ${feed?`data-categories="${memberships(p).join(' ')}" data-published="${esc(safeIso(p.date)||'')}"`:''}><a href="/blog/${p.slug}/"><div class="journal-card__image">${image(p)}</div><div class="journal-card__body"><div class="journal-meta"><span>${esc(categoryFor(p.slug)||'Essay')}</span>${date(p)}</div><h3>${esc(p.title)}</h3><p>${esc(p.description)}</p><span class="journal-read">Read the story <span aria-hidden="true">↗</span></span></div></a></article>`;
  const body = `<div class="container journal">
    ${breadcrumbHtml([{label:'Home',href:'/'},{label:'Blog'}],'/blog/')}
    <header class="journal-intro"><span class="eyebrow">Datus Blog</span><h1>Ideas for a context-aware data stack.</h1><p class="lead">Field notes, product updates, and practical guides from the team building Datus.</p></header>
    <section class="journal-highlight" aria-labelledby="highlight-heading"><h2 id="highlight-heading" class="journal-section-label">In the spotlight</h2><div class="journal-hero-grid"><a class="journal-feature" href="/blog/${featured.slug}/"><div class="journal-feature__image">${image(featured,false)}</div><div class="journal-feature__body"><div class="journal-meta"><span>Product & Insight</span>${date(featured)}</div><h2>${esc(featured.title)}</h2><p>${esc(featured.description)}</p><span class="journal-read">Explore the story <span aria-hidden="true">↗</span></span></div></a><aside class="journal-hero-picks" aria-labelledby="hero-picks-heading"><h3 id="hero-picks-heading">Editorial picks</h3>${heroPicks.map(p=>`<a class="journal-hero-pick" href="/blog/${p.slug}/"><div class="journal-meta"><span>${esc(categoryFor(p.slug))}</span>${date(p)}</div><h4>${esc(p.title)}</h4><span class="journal-hero-pick__arrow" aria-hidden="true">↗</span></a>`).join('')}</aside></div></section>
    <section class="journal-latest" id="latest" aria-labelledby="latest-heading"><div class="journal-heading"><h2 id="latest-heading">Latest stories</h2><span>Newest first · by publication date</span></div><nav class="journal-filters" aria-label="Filter stories by category"><a class="blog-tab" href="#latest" data-filter="all" aria-current="true">All stories</a>${cats.map(c=>`<a class="blog-tab" href="#${c.id}" data-filter="${c.id}">${esc(c.label)}</a>`).join('')}</nav><p class="journal-count" role="status" aria-live="polite">${sorted.length} stories</p><div class="journal-grid journal-feed">${sorted.map(p=>card(p,true)).join('')}</div><noscript><p>All stories are shown below, newest first. Enable JavaScript to filter by category.</p></noscript></section>
    </div><script>(function(){var filters=Array.from(document.querySelectorAll('[data-filter]')),cards=Array.from(document.querySelectorAll('.journal-feed [data-categories]'));function apply(){var requested=location.hash.slice(1),active=filters.some(function(f){return f.dataset.filter===requested})?requested:'all',count=0;cards.forEach(function(c){c.hidden=active!=='all'&&!c.dataset.categories.split(' ').includes(active);if(!c.hidden)count++});filters.forEach(function(f){if(f.dataset.filter===active)f.setAttribute('aria-current','true');else f.removeAttribute('aria-current')});document.querySelector('.journal-count').textContent=count+' '+(count===1?'story':'stories');}filters.forEach(function(f){f.addEventListener('click',function(e){e.preventDefault();history.pushState(null,'',f.getAttribute('href'));apply();})});window.addEventListener('hashchange',apply);window.addEventListener('popstate',apply);apply();})();</script>`;
  return shell({title:"Datus Blog — AI-Native Data Engineering", description:"Essays and guides on data engineering agents, semantic layers, MCP, text-to-SQL, and evolvable context — from the team building Datus.", canonical:`${SITE}/blog/`,body,image:`${SITE}/og/blog-index-1200x630.png`});
}

// Frontmatter `tags` accepts either a comma-separated string
// (`tags: insight, release`) or a YAML list (`tags: [insight, release]`).
// Normalized to a lowercase, de-duplicated array of non-empty tags.
const parseTags = (raw) => {
  const parts = Array.isArray(raw) ? raw : String(raw ?? "").split(",");
  return [...new Set(parts.map((t) => String(t).trim().toLowerCase()).filter(Boolean))];
};

const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

function redirectStub(target) {
  return `<!DOCTYPE html><html lang="en-US"><head><meta charset="UTF-8" />
<title>Redirecting…</title><link rel="canonical" href="${SITE}${target}" />
<meta name="robots" content="noindex, follow" />
<meta http-equiv="refresh" content="0; url=${target}" />
<script>location.replace(${JSON.stringify(target)} + location.search + location.hash);</script>
</head><body>Redirecting to <a href="${target}">${target}</a>…</body></html>`;
}

/* ------------------------------- css ------------------------------- */
function blogCss() {
  const base = readFileSync(join(ROOT, "src", "styles", "site.css"), "utf8");
  const prose = `
/* blog index */
.blog-tabs{display:flex;flex-wrap:wrap;gap:8px;margin-top:26px}
.blog-tab{font-family:var(--font-mono);font-size:13px;color:var(--ink-muted);padding:7px 13px;border-radius:999px;border:1px solid var(--line);background:var(--panel)}
.blog-tab:hover{color:#fff;border-color:var(--brand-bright)}
.blog-cat{padding-block:36px;border-top:1px solid var(--line);scroll-margin-top:var(--nav-h)}
.blog-cat__label{font-size:22px;font-weight:700;margin:0}
.blog-cat__desc{color:var(--ink-muted);font-size:14.5px;margin:6px 0 0;max-width:60ch}
.post-list{display:grid;gap:2px;margin-top:18px}
.post-row{display:flex;gap:20px;justify-content:space-between;align-items:baseline;padding:16px;border-radius:12px;transition:background .15s ease}
.post-row:hover{background:var(--panel)}
.post-row__title{font-size:16.5px;font-weight:650;margin:0;color:var(--ink)}
.post-row__desc{font-size:14px;color:var(--ink-muted);margin:5px 0 0;line-height:1.55;max-width:66ch}
.post-row__date{font-family:var(--font-mono);font-size:12.5px;color:var(--ink-faint);white-space:nowrap;flex-shrink:0}
/* article */
.post-title{font-size:clamp(30px,4.2vw,48px);line-height:1.08;letter-spacing:-0.025em;font-weight:750;margin:14px 0 0}
.post-meta{font-family:var(--font-mono);font-size:13px;color:var(--ink-faint);margin:14px 0 0}
.post-cta{display:flex;gap:12px;flex-wrap:wrap;margin-top:48px;padding-top:32px;border-top:1px solid var(--line)}
.prose{margin-top:32px;color:var(--ink-dim);font-size:16.5px;line-height:1.75}
.prose h2{font-size:26px;font-weight:700;letter-spacing:-0.01em;color:var(--ink);margin:42px 0 14px;line-height:1.2}
.prose h3{font-size:20px;font-weight:650;color:var(--ink);margin:32px 0 12px}
.prose h4{font-size:17px;font-weight:650;color:var(--ink);margin:26px 0 10px}
.prose p{margin:0 0 18px}
.prose a{color:var(--brand-bright);text-decoration:underline;text-underline-offset:2px}
.prose a.header-anchor{text-decoration:none;color:inherit}
.prose ul,.prose ol{margin:0 0 18px;padding-left:24px;display:grid;gap:8px}
.prose li{padding-left:4px}
.prose strong{color:var(--ink);font-weight:650}
.prose blockquote{margin:24px 0;padding:4px 18px;border-left:3px solid var(--brand);color:var(--ink-muted);background:var(--panel);border-radius:0 8px 8px 0}
.prose code{font-family:var(--font-mono);font-size:0.88em;background:rgba(124,137,196,.14);padding:2px 6px;border-radius:5px;color:#dfe3ff}
.prose pre{margin:22px 0;padding:16px 18px;border-radius:12px;background:#070d22;border:1px solid var(--line-strong);overflow-x:auto}
.prose pre code{background:none;padding:0;font-size:13.5px;line-height:1.6;color:#dfe3ff}
.prose img{max-width:100%;height:auto;border-radius:12px;border:1px solid var(--line);margin:24px 0}
.prose .post-video{aspect-ratio:16/9;width:100%;overflow:hidden;border-radius:12px;border:1px solid var(--line);margin:24px 0;background:#111}
.prose .post-video iframe{display:block;width:100%;height:100%;border:0}
.prose table{width:100%;border-collapse:collapse;margin:24px 0;font-size:14.5px}
.prose th,.prose td{border:1px solid var(--line-strong);padding:10px 12px;text-align:left}
.prose th{background:var(--panel);color:var(--ink);font-weight:650}
.prose hr{border:none;border-top:1px solid var(--line);margin:36px 0}
.prose h2,.prose h3,.prose h4{scroll-margin-top:calc(var(--nav-h) + 24px)}
/* Smooth anchor navigation for TOC links (native; site.css resets to auto under
   prefers-reduced-motion). scroll-margin-top above offsets the sticky nav. */
html{scroll-behavior:smooth}
/* article layout — sticky left-rail TOC (lovable-style), current color system */
/* site.css sets .site-root{overflow-x:hidden}, which makes it a scroll container
   and breaks position:sticky for the nav + TOC. overflow-x:clip clips the same
   decorative horizontal overflow without establishing a scroll container, so
   sticky works. Scoped to blog.css (blog pages only; React bundles site.css). */
.site-root{overflow-x:clip}
.post-container{max-width:1080px}
/* No align-items:start — the TOC cell must stretch to the full row height so the
   sticky inner has travel room for the whole article (else it scrolls away). */
.post-layout{display:grid;grid-template-columns:236px minmax(0,1fr);gap:56px}
.post-layout--solo{display:block;max-width:760px;margin-inline:auto}
.post-main{min-width:0}
/* hero — full-width title region above the TOC/content grid */
.post-hero{margin:10px 0 44px}
.post-hero--media{display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,1fr);gap:48px;align-items:center}
.post-hero--stacked{grid-template-columns:1fr;gap:30px}
.post-hero--stacked .post-hero__text{max-width:880px}
.post-hero--stacked .post-hero__media{width:100%;max-width:1100px;margin-inline:auto}
.post-hero__text{max-width:780px;min-width:0}
.post-hero__meta{display:flex;flex-wrap:wrap;align-items:center;gap:14px;margin-bottom:18px}
.post-hero__byline{font-family:var(--font-mono);font-size:13px;color:var(--ink-faint)}
.post-hero .post-title{margin:0}
.post-hero__lead{color:var(--ink-dim);font-size:clamp(16px,1.5vw,19px);line-height:1.62;margin:20px 0 0;max-width:62ch}
.post-hero__media{min-width:0}
.post-hero__img{display:block;width:100%;height:auto;border-radius:18px;border:1px solid var(--line-strong);box-shadow:var(--shadow)}
/* TL;DR callout card (lovable-style) */
.prose-callout{background:var(--panel-2);border:1px solid var(--line-strong);border-radius:16px;padding:26px 30px;margin:0 0 36px}
.prose-callout>h2:first-child{margin-top:0;scroll-margin-top:calc(var(--nav-h) + 40px)}
.prose-callout>*:last-child{margin-bottom:0}
.prose-callout ul li::marker,.prose-callout ol li::marker{color:var(--brand-bright)}
.post-toc__inner{position:sticky;top:calc(var(--nav-h) + 28px);max-height:calc(100vh - var(--nav-h) - 56px);overflow-y:auto;display:flex;flex-direction:column;gap:22px;padding-top:6px}
.post-toc__nav{display:flex;flex-direction:column;border-left:1px solid var(--line)}
.post-toc__link{font-size:14.5px;line-height:1.45;color:var(--ink-muted);padding:8px 0 8px 16px;margin-left:-1px;border-left:2px solid transparent;transition:color .15s ease,border-color .15s ease}
.post-toc__link:hover{color:var(--ink)}
.post-toc__link.is-active{color:var(--ink);border-left-color:var(--brand-bright);font-weight:600}
.post-share{display:flex;flex-direction:column;gap:10px}
.post-share__label{font-family:var(--font-mono);font-size:11.5px;letter-spacing:.06em;text-transform:uppercase;color:var(--ink-faint)}
.post-share__row{display:flex;gap:8px}
.post-share__btn{display:inline-flex;align-items:center;justify-content:center;width:34px;height:34px;border-radius:9px;border:1px solid var(--line);background:var(--panel);color:var(--ink-muted);cursor:pointer;transition:color .15s ease,border-color .15s ease,background .15s ease}
.post-share__btn:hover{color:var(--ink);border-color:var(--brand-bright);background:var(--brand-soft)}
.post-share__ico{display:inline-flex}
.post-share__ico--done{display:none;color:var(--term-green)}
.post-share__btn.is-copied .post-share__ico{display:none}
.post-share__btn.is-copied .post-share__ico--done{display:inline-flex}
@media (max-width:1024px){
  .post-layout{grid-template-columns:1fr;gap:0}
  .post-toc{display:none}
  .post-main{max-width:760px;margin-inline:auto}
}
@media (max-width:900px){
  .post-hero--media{grid-template-columns:1fr;gap:24px}
  .post-hero--media:not(.post-hero--stacked) .post-hero__media{order:-1}
}
@media (max-width:640px){.post-row{flex-direction:column;gap:6px}.post-row__date{order:-1}}
@media (max-width:640px){
  .post-main{width:100%}
  .prose table{display:block;max-width:100%;overflow-x:auto}
}
`;
  return base + "\n" + prose + "\n" + readFileSync(join(ROOT, "src", "styles", "nordic-site.css"), "utf8") + "\n" + readFileSync(join(ROOT, "src", "styles", "blog-journal.css"), "utf8") + "\n" + readFileSync(join(ROOT, "src", "styles", "section-reveal.css"), "utf8");
}

/* --------------------------- reference pages --------------------------- */
// The /blog/data-engineering-agent/ guide + subpage were standalone VitePress
// pages (not under posts/). Re-render them through the same pipeline so their
// indexed URLs keep working after VitePress is removed.
function buildReferencePages() {
  const HUB_SLUG = "data-engineering-agent";
  const hubHref = `/blog/${HUB_SLUG}/`;
  const dir = join(ROOT, "blog", HUB_SLUG);
  if (!existsSync(dir)) return [];
  const out = [];
  const files = readdirSync(dir).filter((f) => f.endsWith(".md"));
  for (const file of files) {
    const { data, content } = matter(readFileSync(join(dir, file), "utf8"));
    const isIndex = file === "index.md";
    const sub = isIndex ? "" : `${file.replace(/\.md$/, "")}/`;
    const urlPath = `/blog/${HUB_SLUG}/${sub}`;
    const canonical = `${SITE}${urlPath}`;
    const post = {
      slug: "", title: data.title || "Data Engineering Agent",
      description: data.description || "", author: data.author || "",
      date: data.date || "", lastmod: data.lastmod || data.date || "",
      heroImage: data.heroImage || data.cover || "", heroImageAlt: data.heroImageAlt || "",
      keywords: extractKeywords(data), html: renderBody(content),
    };
    // Hub label is the directory in Title Case (not the long SEO <title>),
    // overridable per file via frontmatter `hubLabel`.
    const hubLabel = data.hubLabel || titleCase(HUB_SLUG);
    const crumbs = breadcrumbHtml(isIndex
      // Hub landing page: terminal is the clean hub label (spec §2.5), not the
      // long SEO <title>.
      ? [{ label: "Home", href: "/" }, { label: "Blog", href: "/blog/" },
         { label: data.breadcrumbLabel || hubLabel }]
      // Nested article: hub node links up, terminal is the article title.
      : [{ label: "Home", href: "/" }, { label: "Blog", href: "/blog/" },
         { label: hubLabel, href: hubHref }, { label: data.breadcrumbLabel || post.title }],
      canonical);
    const byline = [fmtDate(post.date), readTime(post.html), post.author ? `By ${post.author}` : ""]
      .filter(Boolean).join("  ·  ");
    const cover = post.heroImage
      ? { image: post.heroImage, alt: post.heroImageAlt, html: post.html }
      : extractLeadImage(post.html);
    const hero = heroHtml({
      eyebrow: isIndex ? "" : hubLabel, byline, title: post.title, lead: post.description,
      image: cover.image, imageAlt: cover.alt,
    });
    const inner = `<div class="prose">${wrapTldr(cover.html)}</div>
      <div class="post-cta"><a class="btn btn-primary btn-lg" href="${STUDIO_URL}">Get Started Free</a>
      <a class="btn btn-ghost btn-lg" href="/book-a-demo/">${esc(UI.en.common.bookDemo)}</a></div>`;
    const body = articleBody({ crumbs, hero, inner, html: cover.html, canonical });
    const html = shell({
      title: `${post.title} | Datus`, description: post.description, canonical, body,
      type: "article",
      published: safeIso(post.date),
      modified: safeIso(post.lastmod),
    });
    write(join(DIST, "blog", HUB_SLUG, sub, "index.html"), html);
    out.push({ urlPath, isIndex, html });
  }
  // Keep the root /data-engineering-agent/ copy (was duplicated by the old build).
  const idx = out.find((p) => p.isIndex);
  if (idx) write(join(DIST, HUB_SLUG, "index.html"), idx.html);
  return out;
}

/* ------------------------------- write ------------------------------- */
function write(file, content) {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, file.endsWith('.html') ? withSiteTheme(content) : content);
}

// Full ISO datetime if d is a valid date, else "" (guards against bad frontmatter).
function safeIso(d) {
  if (!d) return "";
  const date = new Date(d);
  return isNaN(date) ? "" : date.toISOString();
}

// YYYY-MM-DD for sitemap <lastmod>; falls back to the build date.
function isoDate(d, fallback) {
  if (!d) return fallback;
  const date = new Date(d);
  return isNaN(date) ? fallback : date.toISOString().slice(0, 10);
}

const BUILD_DATE = "2026-06-11";

// Wrap {loc, lastmod} entries into a <urlset> document.
function urlset(entries) {
  const body = entries.map((u) =>
    `  <url><loc>${SITE}${u.loc}</loc><lastmod>${u.lastmod}</lastmod></url>`).join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`;
}

// Marketing pages live in dist/sitemap-pages.xml, written by the prerender step
// (scripts/lib/i18n-shells.mjs) because that is where the bilingual route list
// and the hreflang pairs are known. Only the blog is generated here.

// Blog section — the index, every post (with its real lastmod), and the
// standalone reference pages.
function buildBlogSitemap(posts, refs = []) {
  const entries = [
    { loc: "/blog/", lastmod: latestDate([BUILD_DATE, ...[...posts.values()].map(p => isoDate(p.lastmod, BUILD_DATE))]) },
    ...[...posts.values()].map((p) => ({ loc: `/blog/${p.slug}/`, lastmod: isoDate(p.lastmod, BUILD_DATE) })),
    ...refs.map((r) => ({ loc: r.urlPath, lastmod: BUILD_DATE })),
  ];
  return urlset(entries);
}

// Top-level index that points crawlers at the child sitemaps.
function buildSitemapIndex(children) {
  return sitemapIndex(SITE, children.map(path => ({
    path, xml: readFileSync(join(DIST, path), "utf8"),
  })));
}

function main() {
  if (!existsSync(DIST)) {
    console.error("[build-blog] dist/ not found — run `vite build` first.");
    process.exit(1);
  }
  const { posts, aliases } = readPosts();
  const covers = prepareCovers(posts, PUBLIC_DIR, categoryFor);
  write(join(ROOT, "blog", "cover-manifest.json"), JSON.stringify(covers, null, 2) + "\n");

  // Copy blog static assets (blog/public/* -> dist/*) so post images resolve at
  // the site root. Without this, every /images/... reference 404s in production.
  // Runs after `vite build` (which populates dist/ from src/public), so the only
  // overlap is logo_dark.svg (byte-identical); favicon.svg + images are additive.
  if (existsSync(PUBLIC_DIR)) {
    cpSync(PUBLIC_DIR, DIST, { recursive: true });
  }

  write(join(DIST, "examples", "omni_sales.yml"), readFileSync(salesFile));
  write(join(DIST, "blog", "blog.css"), blogCss());
  // Use the homepage's architecture styles for the in-article HTML diagram.
  // The article-specific overrides let it span the two-column blog layout.
  write(join(DIST, "blog", "home-architecture.css"),
    readFileSync(join(ROOT, "src", "styles", "home-narrative.css"), "utf8") + `
.prose .hp-architecture{margin:28px 0 40px;width:100%;max-width:none;line-height:1.5;grid-template-columns:minmax(105px,.8fr) 34px minmax(0,2.8fr) 34px minmax(105px,.8fr)}
.prose .hp-architecture-module{grid-template-columns:85px minmax(0,1fr);gap:8px}
.prose .hp-module-art{width:85px}
.prose .hp-architecture .hp-module-art{border:0;border-radius:0;margin:0;max-width:100%}
.prose .hp-architecture h3,.prose .hp-architecture p{letter-spacing:normal}
@media(max-width:720px){.prose .hp-architecture{display:flex}.prose .hp-architecture-module{grid-template-columns:95px minmax(0,1fr)}.prose .hp-module-art{width:95px}}
`);

  for (const post of posts.values()) {
    write(join(DIST, "blog", post.slug, "index.html"), postPage(post));
    // Derive every legacy entry from the actual post inventory, including new
    // posts. VitePress historically exposed both clean and .html URLs.
    const target = `/blog/${post.slug}/`;
    for (const prefix of ["blog/posts", "posts"]) {
      write(join(DIST, prefix, post.slug, "index.html"), redirectStub(target));
      write(join(DIST, prefix, `${post.slug}.html`), redirectStub(target));
    }
  }
  for (const [oldSlug, destinationSlug] of aliases) {
    if (!posts.has(destinationSlug)) throw new Error(`Missing redirectTo destination for ${oldSlug}: ${destinationSlug}`);
    const target = `/blog/${destinationSlug}/`;
    write(join(DIST, "blog", oldSlug, "index.html"), redirectStub(target));
    for (const prefix of ["blog/posts", "posts"]) {
      write(join(DIST, prefix, oldSlug, "index.html"), redirectStub(target));
      write(join(DIST, prefix, `${oldSlug}.html`), redirectStub(target));
    }
  }
  // Historical title/slug spelling for the existing MCP article.
  if (!posts.has("mcp-data-engineering")) throw new Error("MCP legacy redirect lost its destination");
  write(join(DIST, "blog", "what-is-mcp-data-engineering", "index.html"),
    redirectStub("/blog/mcp-data-engineering/"));
  // legacy /blog/posts/ index -> /blog/
  write(join(DIST, "blog", "posts", "index.html"), redirectStub("/blog/"));
  write(join(DIST, "blog", "index.html"), indexPage(posts));

  const refs = buildReferencePages();

  // Sitemaps: a top-level index + a child per section. Overwrites the static
  // fallback sitemap.xml copied from src/public. sitemap-pages.xml is already
  // on disk from the prerender step; leave it alone.
  write(join(DIST, "blog", "sitemap.xml"), buildBlogSitemap(posts, refs));
  write(join(DIST, "sitemap.xml"), buildSitemapIndex(["/sitemap-pages.xml", "/blog/sitemap.xml"]));

  console.log(`[build-blog] generated ${posts.size} posts + ${refs.length} reference pages + index + redirects + sitemap index`);
}

main();
