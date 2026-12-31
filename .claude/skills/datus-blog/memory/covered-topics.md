# Covered Topics Ledger

Authoritative list of what's already published, so we never write a duplicate.
**Read this before choosing a direction.** Seeded Jul 2026 from every post that
existed then — the `blog/posts/*.md` articles plus the two
`blog/data-engineering-agent/` pillar pages. The `index.md` listing pages are
excluded; the non-article utility entries are still listed below under "Utility
(not articles)" for completeness. Append new posts under "New posts (written by
this agent)".

---

## Article updates

- 2026-12-04 — `what-is-agentic-analytics`: **What Is Agentic Analytics? How It Works and Examples**. Updated the definition, investigation workflow, Northstar example, and access boundaries. Original article URL and publication date retained. [PR #175](https://github.com/Datus-ai/Datus-website/pull/175), open.

## Already published (seed — do NOT re-write these topics/angles)

### Glossary / "What is X" (definitional)
- `what-is-semantic-layer` — semantic layer; static models break under AI agents
- `what-is-metric-layer` — metric layer vs semantic layer
- `what-is-semantic-model` — semantic model vs semantic view
- `semantic-layer-vs-ontology` — semantic layer vs ontology for agents
- `what-is-data-catalog` — catalog vs agent context
- `what-is-data-agent` — data agent vs data engineering agent
  - Refreshed 2026-11-04: definition-first title and opening; overlapping workflow roles; executed illustrative SQLite revenue example, limits and evaluation checklist; corrected Datus Agent/DOSI boundaries; reciprocal engineering-guide link. Original URL/date retained. GlossaryTerm, Gate A MERGE, investment 4.4/5, editorial self-review 85/100 (A), 14 checks pass. Sources: Microsoft Fabric concepts, Snowflake agent guide, arXiv:2510.23587, Datus Agent and DOSI docs. PR https://github.com/Datus-ai/Datus-website/pull/133 (open).
- `what-is-text-to-sql` — text-to-SQL/NL2SQL; context matters
- `what-is-schema-linking` — schema linking; dual-dimension context (GOLD-STANDARD exemplar)
- `rag-data-engineering` — RAG for data engineering; retrieval grounds agents
- `what-is-data-mesh` — data mesh; domain subagents
- `what-is-data-lake` — data lake vs warehouse
- `what-is-data-warehouse` — data warehouse vs lake
- `what-is-lakehouse` — lakehouse; open table formats
- `what-is-lakehouse-catalog` — lakehouse catalog (Hive/Glue/Unity/Polaris/Horizon)
- `what-is-apache-iceberg` — Iceberg; Iceberg vs Delta
- `what-is-apache-hudi` — Hudi; upserts/CDC; Hudi vs Iceberg vs Delta
- `open-semantic-interchange-osi` — OSI standard for portable semantics
  - Refreshed 2026-10-30 (local, codex/apache-ossie-pillar): refocused as OSI history/governance/adoption, keeping the published slug and original date; current-standard intent belongs to /apache-ossie/. Related definition links in seven Ossie spokes now point to that pillar; Cube/dbt support caveats refreshed against upstream converter docs. No PR or publication yet.
- `what-is-data-engineering-agent-2026` — DE agent definition + 2026 comparison (**canonical** DE-agent definition post)
- `what-is-data-engineering-agent` — older DE agent practical guide (near-dup of the 2026 one)

### Comparison / landscape
- `best-data-engineering-agents-2026` — best DE agents 2026 (**canonical** comparison post); `best-data-engineering-agents` is a noindex redirect to it, not a second article.
  - Refreshed 2026-12-04: updated documented product scopes, context and execution boundaries, added Genie Code and a blank pilot evaluation worksheet; retained the title, original date, author, and canonical URL.
- `platform-native-data-agents-compared` — Cortex/Genie/BigQuery vs open cross-stack
- `open-source-data-engineering-agents` — Datus/Wren/Altimate; when to self-host
- `data-engineering-agent-vs-claude-code` — DE agent vs Claude Code
- `data-engineering-agent-vs-sql-copilot` — DE agent vs SQL copilot
- `osi-vs-metricflow` — standard vs execution engine
- `dbt-semantic-layer-metricflow` — dbt Semantic Layer / MetricFlow guide
- `cube-agentic-analytics` — Cube.dev → agentic analytics
  - Refreshed 2026-12-06: updated the Cube Core/platform distinction, current agent capabilities, MCP directions and Ossie conversion preview; added a responsive architecture diagram and a business-answer evaluation example. Original URL and publication date retained.
- `what-is-gooddata` — GoodData BI → AI-native

### Thought-leadership / concept
- `agentic-data-engineering-vs-traditional-data-engineering`
- `agentic-data-stack` — the agentic data stack
- `agentic-etl-what-changes-beyond-traditional-etl`
- `ai-data-pipeline-automation-use-cases-architecture-and-tradeoffs`
- `ai-native-data-platforms` — agents as missing infra layer
- `why-data-engineering-needs-agents-not-just-copilots`
- `why-ai-agents-need-semantic-context-to-work-reliably`
- `why-reliable-data-agents-need-more-than-good-prompts`
- `how-structured-context-improves-ai-agent-output`
- `contextual-data-engineering` — evolvable context, 3-layer (pillar)
- `context-engine-data-engineering-agent-accuracy` — context engine → accuracy
- `semantic-modeling-for-agentic-analytics-workflows`
- `what-autonomous-data-engineering-actually-looks-like-in-practice`
- `the-operating-model-of-an-agentic-data-team`
- `data-engineering-agent-architecture` — production architecture
- `enterprise-data-engineering-agent` — enterprise needs (RBAC/audit/governance)
- `subagents-domain-specific-data-agents` — subagents without training a model
- `one-person-data-team` — DE agent multiplies a solo engineer
- `data-engineering-agent-use-cases` — 7 use cases
- `sql-was-never-the-hard-part` — trusted AI SQL via reconciliation

### MCP / integrations
- `mcp-data-engineering` — MCP connects the stack (NOTE: glossary links to a *different* slug `what-is-mcp-data-engineering` which does not exist)
- `how-mcp-changes-data-workflow-automation`
- `using-mcp-extensions-in-data-engineering-workflows`
- `beyond-sql-how-datus-integrates-with-your-entire-data-toolchain`

### Product / release / feature
- `meet_datus` — flagship manifesto (context + subagents)
- `meet-the-general-chat-agent` — general chat agent
- `datus-storage-layer` — pluggable relational+vector storage
- `datus-0-2-6-release-equipping-the-agent-with-a-brain` — 0.2.6 release
- `make-data-agents-truly-usable-ask-explore-and-control-with-confidence`
- `build-your-first-data-engineering-agent` — 15-min tutorial
- `data-engineering-agent/index` — pillar hub page
- `data-engineering-agent/data-engineering-agent-layered-subagent` — layered subagents

### Utility (not articles)
- `posts/index`, `welcome`

---

## Glossary coverage (src/glossary/glossaryData.ts)
**Covered (term has a working `article`):** Data Warehouse, Data Lake, Lakehouse,
Data Mesh, Semantic Layer, Metric Layer, Apache Iceberg, Apache Hudi, Lakehouse
Catalog, Data Catalog, Text-to-SQL, Schema Linking, RAG, Data Engineering Agent,
Data Contract, Medallion Architecture, Change Data Capture.

**⚠ Broken glossary links (article set but post missing → OPEN, high priority to fill):**
- ~~Data Contract → `/blog/what-is-data-contract/`~~ — FILLED (PR #55, 2026-07-10).
- MCP → `/blog/what-is-mcp-data-engineering/` (no post; a different `mcp-data-engineering` exists) — write `what-is-mcp-data-engineering` OR repoint the glossary link.

**Open directions (no article):** see `../references/glossary-directions.md` (31 terms).

---

## Duplication flags (don't repeat these mistakes)
- Two "best data engineering agents" posts exist — don't add a third.
- Two DE-agent definition posts exist — don't add another; link `what-is-data-engineering-agent-2026`.
- Large overlapping "context" cluster (contextual-data-engineering / context-engine / structured-context / semantic-context) — a new context angle must be clearly distinct.

---

## New posts (written by this agent)

### chatgpt-data-analysis-semantic-layer
- Title: ChatGPT Data Analysis with a Semantic Layer
- Category: Semantic Layer
- Article: /blog/chatgpt-data-analysis-semantic-layer/
- PR: https://github.com/Datus-ai/Datus-website/pull/197 — awaiting review; not published.
- Date: 2026-12-09.

### open-semantic-layer-apache-doris-data-agents
- Title: An Open Semantic Layer for Data Agents on Apache Doris
- Category: Semantic Layer
- Article: /blog/open-semantic-layer-apache-doris-data-agents/
- PR: https://github.com/Datus-ai/Datus-website/pull/156 — awaiting review; not published.


### what-is-headless-bi
- Title: What Is Headless BI? Shared Metrics Beyond Dashboards
- Refreshed 2026-12-18: Distinguished a headless dashboard from an embedded report using a customer portal.
- Target keyword: headless BI
- Angle: shared metric definitions beyond dashboards, including apps and AI agents; practical evaluation criteria and the role of a vendor-neutral semantic layer.
- Article type: GlossaryTerm
- Internal links added: what-is-semantic-layer and related semantic-layer articles; reciprocal link from what-is-semantic-layer.
- Category: Semantic Layer
- Image: /images/what-is-headless-bi/resource-cover.svg
- PR: https://github.com/Datus-ai/Datus-website/pull/96   Status: open; based on main, independent of website redesign PR #94.
- Date: 2026-10-15

### semantic-model-examples
- Title: Semantic Model Examples: A Working Apache Ossie Model
- Target keyword: semantic model examples
- Angle: runnable model and seed rows for completed revenue, regional breakdowns, and average order value, with independently checkable answers; distinct from the canonical semantic-model definition.
- Source direction: operator's content strategy, Semantic Layer pillar spoke.
- Article type: Tutorial
- Investment Score: 4.4/5   Gate A: KEEP — distinct example intent, reproducible information gain, clear link to the semantic-model hub.
- Audit: 84/100, grade A; P0 PASS; check-post 14 pass / 2 static-download warnings / 0 fail.
- Key sources: https://github.com/apache/ossie/blob/main/core-spec/spec.md; https://dosi.datus.ai/cli/; https://dosi.datus.ai/tutorials/first-metric-query/
- Internal links added: what-is-semantic-model, what-is-semantic-layer, what-is-conversational-bi, semantic-layer-in-the-agent-loop; reciprocal from what-is-semantic-model.
- Glossary updated: no — existing semantic-model glossary link continues to point to its canonical definition.
- Category: Semantic Layer
- PR: https://github.com/Datus-ai/Datus-website/pull/98   Status: open
- Date: 2026-10-15
<!-- Append records here (chronological order) per memory/README.md format. -->

### what-is-data-contract
- Title: What Is a Data Contract? Definition, Schema Enforcement & Examples
- Target keyword: data contract (what is a data contract, schema enforcement, ODCS, dbt contracts, data contract vs data quality test)
- Angle: strict machine-checkable definition + ODCS/dbt examples + breaking-change walkthrough + honest contract-vs-test/registry/catalog/semantic-layer table + dbt platform constraint matrix; agent angle = contracts are the governed floor, evolvable context is the living layer above
- Source direction: broken glossary link `data-contract` (article was set, post missing; linked 3× from what-is-data-catalog / what-is-data-mesh / index)
- Key sources: bitol.io ODCS v3.1.0; docs.getdbt.com/docs/mesh/govern/model-contracts; datacontract.com; en.wikipedia.org/wiki/Data_contract; Gartner Hype Cycle for Data Management 2025
- Internal links added: what-is-data-mesh, what-is-data-catalog, what-is-semantic-layer, what-is-schema-linking, contextual-data-engineering, subagents-domain-specific-data-agents, what-is-data-engineering-agent-2026 (reciprocal links from catalog/mesh already existed)
- Glossary updated: yes (article already set to /blog/what-is-data-contract/ — now resolves)
- PR: https://github.com/Datus-ai/Datus-website/pull/55   Status: open
- Date: 2026-07-10

### what-is-medallion-architecture
- Title: What Is Medallion Architecture? Bronze, Silver & Gold Layers
- Target keyword: medallion architecture (what is medallion architecture, bronze silver gold, medallion lakehouse architecture, multi-hop architecture, gold layer vs semantic layer)
- Angle: crisp Bronze/Silver/Gold definition + what actually belongs in each layer (real objects, MV example) + honest anti-patterns section (3-layers-for-everything, gold sprawl/metric drift, propagated quality debt, producer-centric) + Gold-vs-semantic-layer contrast + the whitespace: a "which layer should an AI agent query?" decision table (Gold=KPI, Silver=causal diagnosis, Bronze=reconcile); agent angle = medallion organizes data quality, evolvable context organizes meaning on top (which table is authoritative)
- Source direction: referenced-but-unwritten glossary term `medallion-architecture` — link already advertised in blog index (Jun 30, 2026) + linked from what-is-apache-hudi; glossary term had no article
- Key sources: learn.microsoft.com/azure/databricks/lakehouse/medallion (updated 2026-05-07); databricks.com/glossary/medallion-architecture; lakshmanok.medium.com (bronze/silver/gold + Platinum layer + "keep Gold small"); moderndata101/matterbeam criticism (producer-centric, tech-homogeneity)
- Internal links added: what-is-lakehouse, what-is-data-lake, what-is-data-warehouse, what-is-apache-iceberg, what-is-apache-hudi, what-is-semantic-layer, what-is-schema-linking, contextual-data-engineering, what-is-data-engineering-agent-2026, what-is-data-contract (reciprocal links added from what-is-lakehouse + what-is-data-lake; what-is-apache-hudi already linked)
- Glossary updated: yes (set article: /blog/what-is-medallion-architecture/ on Medallion Architecture term)
- PR: https://github.com/Datus-ai/Datus-website/pull/56   Status: open
- Date: 2026-07-10

### what-is-cdc
- Title: What Is Change Data Capture (CDC)? Methods & Use Cases
- Target keyword: change data capture (what is CDC, CDC methods, log-based CDC, Debezium, CDC to lakehouse, CDC pipeline)
- Angle: crisp definition + the three CDC methods in one tradeoff table (delete-capture + source-load columns the SERP glosses) + real use cases + honest "where CDC breaks" (initial snapshot handoff, ordering, exactly-once/idempotent sinks, deletes, schema drift) + CDC-to-lakehouse (Iceberg/Hudi/Fivetran 2025–2026); differentiated agent angle = CDC makes "freshness" a checkable fact not an assumption, plus reconcile CDC copy vs source
- Source direction: open glossary term `change-data-capture` (no article; Processing category) — complements published Apache Hudi (upserts/change streams)
- Key sources: confluent.io/learn/change-data-capture; debezium.io features docs + 2025 blog (ms-range latency MySQL/Postgres); striim.com CDC methods; rivery.io CDC; fivetran.com press (Iceberg + Snowflake)
- Internal links added: what-is-apache-hudi, what-is-apache-iceberg, what-is-lakehouse, what-is-medallion-architecture, what-is-data-warehouse, what-is-data-contract, what-is-data-engineering-agent-2026, contextual-data-engineering (reciprocal links added from what-is-apache-hudi + what-is-data-contract)
- Glossary updated: yes (set article: /blog/what-is-cdc/ on Change Data Capture term)
- PR: https://github.com/Datus-ai/Datus-website/pull/58   Status: open
- Date: 2026-07-17

### semantic-layer-tools-list-osi
- Title: Semantic Layer Tools in 2026: Complete List + OSI (Apache Ossie) Status
- Target keyword: semantic layer tools (semantic layer tools list, semantic layer comparison 2026, OSI support, Apache Ossie support status)
- Angle: vendor-neutral DIRECTORY/LIST post (distinct from the existing OSI *standard* explainer and osi-vs-metricflow) — 15 tools across 3 architecture buckets (standalone / platform-native / API-BI-native) in one master grid with Open Source / entry pricing / AI-agent access / OSI status (🟢 converter merged / 🟡 working group / 🔴 not participating); + 3-level "what OSI support actually means" (reference converters vs working-group intent vs native support — none shipped) + 4 buyer questions + OSI readiness scorecard; agent angle = tools author semantics, OSI makes them portable, agent-driven context evolution keeps them current
- Source direction: operator-supplied material (~/Documents/31-semantic-layer-tools-list-osi.md); reformatted to house style. NOT a glossary term (list article) → no glossary `article` set
- Key sources (verified 2026-07-21): ossie.apache.org (enters Apache Incubator June 2026, formerly OSI); snowflake.com/dremio.com/getdbt.com blogs "OSI is now Apache Ossie"; github.com/apache/ossie converters dir (dbt/GoodData/Salesforce/Polaris merged, Spark in review; 35+ PRs, 50+ orgs, 3 WGs: Metric Language/Catalog/Ontology)
- Same PR also REFRESHED `open-semantic-interchange-osi.md` to the Apache Ossie framing (was stale: "Sept 2025 launch", old open-semantic-interchange/OSI repo, no Ossie mention). Added: Apache Incubator June 2026 / ASF donation, apache/ossie repo (replaced old repo URL everywhere), merged converters, new FAQ "Is OSI the same as Apache Ossie?", lastmod→2026-07-21. Canonical/slug unchanged
- Internal links added: what-is-semantic-layer, open-semantic-interchange-osi, osi-vs-metricflow, dbt-semantic-layer-metricflow, cube-agentic-analytics, what-is-gooddata, contextual-data-engineering, what-is-data-engineering-agent-2026 (reciprocal link added FROM open-semantic-interchange-osi)
- Glossary updated: no (list article, no matching term)
- PR: https://github.com/Datus-ai/Datus-website/pull/63   Status: open
- Date: 2026-07-21

### cursor-for-data-engineering
- Title: Datus: The Cursor for Data Engineering
- Target keyword: cursor for data engineering (agentic data engineering IDE, vertical AI agent, data engineering agent, context engine, evolvable context, AI SQL agent)
- Angle: product-thesis / thought-leadership — defines "Cursor for data engineering" as an agent that operates the *data system* (warehouses, metrics, reference SQL, validation loops), not SQL autocomplete. Whitespace vs SERP: frames "Cursor for X" as a real 2026 vertical-agent CATEGORY (not a slogan) w/ agentic-IDE-vs-DE comparison table; three surfaces (IDE · agent runtime · evolvable context shell); honest platform-native-vs-open section that CREDITS Cortex Code/Genie/BigQuery DEA before naming the cross-stack gravity limit. Datus = the Cursor for data engineering, open-source + free Cloud Personal
- Source direction: operator-supplied draft (~/Documents/32-cursor-for-data-engineering.md); reworked to full house style (head block, TL;DR-first, added Cortex/Genie FAQ + Related articles, dropped non-standard category/image/slug frontmatter). NOT a glossary term
- Key sources (verified 2026-07-28): cursor.com; getpanto.ai Cursor stats (>$1B ARR 2025 — hedged); turing.com vertical AI agents (Harvey/Abridge scale, 2026 category); snowflake.com/en/blog/cortex-code-governed-agent-data-stack (Cortex Code cross-stack governed agent); agami.ai Cortex Analyst vs Genie vs BigQuery (GA mid-2026)
- Internal links added: what-is-data-engineering-agent-2026, contextual-data-engineering, data-engineering-agent-vs-sql-copilot, mcp-data-engineering, subagents-domain-specific-data-agents, one-person-data-team, platform-native-data-agents-compared, data-engineering-agent-vs-claude-code, what-is-semantic-layer (no reciprocal links added yet)
- Glossary updated: no (product-thesis article, no matching term)
- Category: "What is Datus" (start-here thesis home) in scripts/build-blog.mjs
- PR: https://github.com/Datus-ai/Datus-website/pull/64   Status: open
- Date: 2026-07-28

### what-is-snowflake-osi
- Title: What Is Snowflake OSI? Semantic Views, Cortex Analyst & Ossie
- Target keyword: snowflake osi (snowflake open semantic, snowflake semantic layer, Apache Ossie, Ossie YAML, Snowflake Semantic Views, Cortex Analyst, SYSTEM$…_OSSIE_YAML)
- Angle: Snowflake-shaped SPOKE off the OSI standard hub — disambiguates the search phrase "Snowflake OSI" (a search shorthand, NOT a SKU) into three distinct layers: Semantic Views (author/govern) vs Cortex Analyst (text-to-SQL consumer) vs Ossie (interchange format). Whitespace vs SERP: the engineering-level product bridge announcement pages skip — SYSTEM$CREATE_SEMANTIC_VIEW_FROM_OSSIE_YAML / SYSTEM$READ_OSSIE_YAML_FROM_SEMANTIC_VIEW, deprecated …_OSI_YAML… aliases, Ossie core 0.1.1, dialect priority SNOWFLAKE→ANSI_SQL, and a round-trip FIDELITY breakdown (equi-joins/metrics/ai_context survive; non-equi ASOF/RANGE dropped; Snowflake-only custom_instructions land in SNOWFLAKE custom extensions) + a two-SQL mini walkthrough. Agent angle = interchange moves a definition once; evolvable context keeps it accurate as schemas drift
- Source direction: operator-supplied draft (~/Documents/33-what-is-snowflake-osi.md); reworked to house style — converted to full head block, moved TL;DR to first block, switched byline Kostja→Evan Paul, corrected incubation date (draft said "July 8 2026" → verified July 2026 per ossie.apache.org), repointed DE-agent link to canonical -2026, added contextual-data-engineering / platform-native-data-agents-compared / semantic-layer-tools-list-osi links, dropped non-standard category/image/slug frontmatter. NOT a glossary term (spoke)
- Key sources (verified 2026-08-04): docs.snowflake.com SYSTEM$READ_OSSIE_YAML_FROM_SEMANTIC_VIEW + SYSTEM$CREATE_SEMANTIC_VIEW_FROM_OSSIE_YAML (signatures, required name+version, core 0.1.1, SNOWFLAKE→ANSI_SQL dialect fallback, custom-extension fidelity); ossie.apache.org/updates/ossie-enters-apache-incubator (Apache Incubator July 2026, name change, spec unchanged, 100+ commits / 35 PRs / 17→50+ orgs / 3 WGs Metric Language·Catalog·Ontology / dbt Semantic Layer + Apache Polaris converters merged)
- Internal links added: what-is-semantic-model, open-semantic-interchange-osi, what-is-semantic-layer, what-is-text-to-sql, what-is-data-engineering-agent-2026, contextual-data-engineering, osi-vs-metricflow, semantic-layer-tools-list-osi, platform-native-data-agents-compared (reciprocal link added FROM open-semantic-interchange-osi Related articles)
- Glossary updated: no (spoke article, no matching glossary term)
- Category: "Semantic Layer" in scripts/build-blog.mjs
- PR: https://github.com/Datus-ai/Datus-website/pull/65   Status: merged
- Date: 2026-08-04

<!-- OSI comparison series (PR #70) — 6 spokes off the OSI hub, operator-supplied drafts (~/Documents/blog-doc/34–39) reformatted to house style: house head block, short-URL canonical, byline Kostja→Evan Paul, dropped slug/category/image frontmatter. Dates staggered 08-05→08-10 to read as continuous updates. All 6 in "Semantic Layer" build-blog category; none maps to a glossary term (comparison spokes) so no glossaryData change. Shipped as ONE PR because they cross-link each other. -->

### osi-vs-dbt-metricflow
- Title: OSI vs dbt MetricFlow: Key Differences & Why It Matters for AI Agents
- Refreshed 2026-12-18: Link the dbt manifest step to the practical walkthrough and show how to check the converted metric at the same grain.
- Target keyword: OSI vs dbt MetricFlow (OSI vs MetricFlow, Apache Ossie, dbt MetricFlow, MetricFlow to OSI converter, semantic layer standard)
- Angle: definition (interchange format) vs execution (metric runtime); 6-dimension key-differences table; author→convert→interchange→consume converter flow; when-to-use-which/both decision; AI-agent angle (OSI prevents mis-recognition, MetricFlow prevents mis-execution); 5 misconceptions. Distinct from existing osi-vs-metricflow (concept-level standard-vs-engine) — now reciprocally cross-linked + differentiated to avoid split ranking
- Source direction: operator draft 34-osi-vs-dbt-metricflow.md
- Key sources: ossie.apache.org; docs.getdbt.com/docs/build/about-metricflow; github.com/apache/ossie (4 merged converters); spider2-sql.github.io (GPT-4o 10.1% / o1-preview 17.1%)
- Internal links added: what-is-semantic-layer, open-semantic-interchange-osi, dbt-semantic-layer-metricflow, what-is-metric-layer, semantic-layer-tools-list-osi, osi-vs-cube, osi-vs-lookml, osi-vs-metricflow (reciprocal), what-is-data-engineering-agent
- Glossary updated: no (comparison spoke)
- Category: "Semantic Layer" in scripts/build-blog.mjs
- PR: https://github.com/Datus-ai/Datus-website/pull/70   Status: open
- Date: 2026-08-05

### osi-vs-lookml
- Title: OSI vs LookML: Can Open Standards Replace Looker's Modeling Language?
- Target keyword: OSI vs LookML (LookML vs OSI, Apache Ossie, Looker modeling language, migrate LookML to OSI, semantic layer portability)
- Angle: LookML = proprietary runtime-coupled modeling language vs OSI = neutral interchange; "release valve, not replacement" verdict; what portability would unlock (4 outcomes) vs what LookML's model-to-UI loop does that interchange can't; 3 migration/coexistence scenarios; Looker NOT in OSI working-group roster (🔴), no LookML converter as of Aug 2026 — launch-partner coverage = intent not delivery
- Source direction: operator draft 35-osi-vs-lookml.md
- Key sources: docs.cloud.google.com/looker LookML docs; ossie.apache.org; github.com/apache/ossie; spider2-sql.github.io
- Internal links added: what-is-semantic-model, what-is-semantic-layer, open-semantic-interchange-osi, semantic-layer-tools-list-osi, osi-vs-dbt-metricflow, osi-vs-warehouse-native-semantics, what-is-text-to-sql, what-is-data-engineering-agent, semantic-vs-syntactic-interoperability
- Glossary updated: no (comparison spoke)
- Category: "Semantic Layer"
- PR: https://github.com/Datus-ai/Datus-website/pull/70   Status: open
- Date: 2026-08-06

### osi-vs-warehouse-native-semantics
- Title: OSI vs Warehouse-Native Semantics: Snowflake and Databricks Compared
- Target keyword: OSI vs warehouse-native semantics (Snowflake Semantic Views, Databricks Metric Views, Apache Ossie, Cortex Analyst, Genie)
- Angle: native (in-platform catalog object) vs OSI (interchange) tradeoff = portability vs operational depth; Snowflake SHIPS the Ossie YAML bridge (SYSTEM$CREATE/READ_..._OSSIE_YAML, core 0.1.1, SNOWFLAKE→ANSI_SQL) with a concrete round-trip walkthrough + fidelity limits (equi-joins survive, non-equi ASOF/RANGE dropped, custom_instructions land in SNOWFLAKE extensions); Databricks = working-group member, NO converter shipped; single-platform→native, second platform/consumer→OSI
- Source direction: operator draft 36-osi-vs-warehouse-native-semantics.md
- Key sources: snowflake.com apache-ossie incubator blog; docs.snowflake.com SYSTEM$..._OSSIE_YAML; docs.databricks.com/genie; github.com/apache/ossie; spider2-sql.github.io
- Internal links added: what-is-semantic-model, what-is-semantic-layer, open-semantic-interchange-osi, what-is-snowflake-osi, semantic-layer-tools-list-osi, osi-vs-dbt-metricflow, osi-vs-lookml, what-is-text-to-sql, what-is-data-engineering-agent, context-engine-data-engineering-agent-accuracy
- Glossary updated: no (comparison spoke)
- Category: "Semantic Layer"
- PR: https://github.com/Datus-ai/Datus-website/pull/70   Status: open
- Date: 2026-08-07

### semantic-vs-syntactic-interoperability
- Title: Semantic vs Syntactic Interoperability: Difference & Why It Matters
- Target keyword: semantic vs syntactic interoperability (semantic interoperability, syntactic interoperability, data interoperability, text-to-SQL errors)
- Angle: the one true glossary-style post of the batch — syntactic = shared format (loud failures), semantic = shared meaning (silent failures); net_revenue worked example; failure taxonomy (wrong join / wrong metric def / wrong grain ≈ 40% of text-to-SQL prod errors); how OSI implements semantic interoperability (separates definition from implementation); HL7 FHIR analogy; agents can't tolerate silent wrongness
- Source direction: operator draft 37-semantic-vs-syntactic-interoperability.md
- Key sources: hl7.org/fhir; github.com/open-semantic-interchange/OSI; spider2-sql.github.io (632 enterprise tasks)
- Internal links added: what-is-semantic-layer, what-is-text-to-sql, open-semantic-interchange-osi, osi-vs-dbt-metricflow, osi-vs-rdf-owl, what-is-data-engineering-agent, what-is-semantic-model, context-engine-data-engineering-agent-accuracy
- Glossary updated: no (no matching term; comparison/concept post)
- Category: "Semantic Layer"
- PR: https://github.com/Datus-ai/Datus-website/pull/70   Status: open
- Date: 2026-08-08

### osi-vs-rdf-owl
- Title: OSI vs RDF/OWL: Two Generations of Semantics Compared
- Target keyword: OSI vs RDF/OWL (RDF, OWL, Semantic Web, Apache Ossie, open-world vs closed-world, ontology vs semantic layer)
- Angle: two generations of "machine-readable meaning" — RDF/OWL (2000s W3C, open-world, inference, high adoption cost) vs OSI (2020s YAML, closed-world, executable, analytics-scoped); 7-dimension table; why the Semantic Web never landed in enterprise analytics; the Ontology working group as bridge (transpile OWL↔OSI, not replace); agents need BOTH grounding (OSI) + reasoning (ontology) → Datus Context Engine + Subject Tree
- Source direction: operator draft 38-osi-vs-rdf-owl.md
- Key sources: scientificamerican.com 2001 Semantic Web; w3.org/RDF; open-semantic-interchange.org; relational.ai ontological-semantics-to-OSI post; github.com/open-semantic-interchange/OSI
- Internal links added: semantic-layer-vs-ontology, what-is-semantic-layer, open-semantic-interchange-osi, osi-vs-dbt-metricflow, osi-vs-lookml, osi-vs-cube, osi-vs-warehouse-native-semantics, what-is-text-to-sql, what-is-semantic-model, what-is-data-engineering-agent
- Glossary updated: no (comparison spoke)
- Category: "Semantic Layer"
- PR: https://github.com/Datus-ai/Datus-website/pull/70   Status: open
- Date: 2026-08-09
- Refreshed 2026-12-06: Clarified RDF/OWL, analytical execution and ontology-mapping boundaries; updated the model example, retail evaluation checks and Datus evaluation links. Original title, URL, byline and publication date retained. PR: https://github.com/Datus-ai/Datus-website/pull/186 (open).

### osi-vs-cube
- Title: OSI vs Cube: Headless Semantic Layer Meets Open Standard
- Target keyword: OSI vs Cube (Cube.dev, headless semantic layer, Apache Ossie, CubeStore, semantic layer API)
- Angle: standard vs product — OSI defines/moves, Cube defines+executes+serves (cube data models, CubeStore sub-50ms pre-agg, SQL/REST/GraphQL/MCP/AI API, ~20K stars, D3 agents); define→export→consume pipeline; Cube = working-group member but NO merged converter as of Aug 2026 (roadmap signal); "don't wait for the standard to start governing metrics"
- Source direction: operator draft 39-osi-vs-cube.md
- Key sources: cube.dev/docs (D3 platform June 2025); github.com/open-semantic-interchange/OSI; github.com/apache/ossie; spider2-sql.github.io
- Internal links added: open-semantic-interchange-osi, cube-agentic-analytics, what-is-semantic-layer, what-is-semantic-model, semantic-layer-tools-list-osi, osi-vs-dbt-metricflow, osi-vs-lookml, osi-vs-rdf-owl, what-is-data-engineering-agent
- Glossary updated: no (comparison spoke)
- Category: "Semantic Layer"
- PR: https://github.com/Datus-ai/Datus-website/pull/70   Status: open
- Date: 2026-08-10

### what-is-ontology
- Title: What Is an Ontology? Definition, Three Productizations & AI Agents
- Target keyword: ontology (ontology in data, ontology vs semantic layer, OWL/RDF, Palantir Ontology, SQL ontology, knowledge graph, ontology for AI agents)
- Angle: ontology = identity layer (classes/properties/relations/rules), NOT a semantic layer/taxonomy/knowledge graph; three productizations buyers confuse in 2026 (W3C OWL/RDF, Palantir Foundry Ontology, SQL ontologies); open-world vs closed-world as the undeclared design input; agent failures are wrong-subject not wrong-arithmetic (calibration walkthrough); "light ontology before a heavy one" checklist; Datus Subject Tree as a light ontology
- Source direction: operator draft 40-what-is-ontology.md
- Key sources: w3.org/TR/owl2-overview; palantir.com foundry ontology-system docs
- Internal links added: semantic-layer-vs-ontology, what-is-semantic-layer, osi-vs-rdf-owl, what-is-timbr, what-is-atscale
- Glossary updated: no (no matching /glossary term)
- Category: "Semantic Layer"
- PR: https://github.com/Datus-ai/Datus-website/pull/71   Status: open
- Date: 2026-08-17

### what-is-timbr
- Title: What Is Timbr? Ontology-Based Semantic Layer Built on SQL
- Target keyword: Timbr (Timbr.ai, ontology-based semantic layer, SQL ontology, virtual knowledge graph, Timbr vs Cube, Timbr vs AtScale)
- Angle: Timbr.ai = SQL-native ontology over the warehouse (no separate graph store, traversals push down to SQL); how it differs from Cube (headless metrics) and AtScale (virtual OLAP); when the extra ontology layer is worth it
- Source direction: operator draft 41-what-is-timbr.md
- Key sources: timbr.ai; docs.timbr.ai
- Internal links added: what-is-semantic-layer, what-is-ontology, semantic-layer-vs-ontology, cube-agentic-analytics, what-is-data-engineering-agent
- Glossary updated: no (no matching /glossary term)
- Category: "Semantic Layer"
- PR: https://github.com/Datus-ai/Datus-website/pull/71   Status: open
- Date: 2026-08-18

### what-is-atscale
- Title: What Is AtScale? Enterprise Semantic Layer for BI, Excel & AI
- Target keyword: AtScale (AtScale semantic layer, virtual OLAP, Semantic Modeling Language SML, MDX/DAX, AtScale MCP, Excel/Power BI semantic layer)
- Angle: virtual OLAP for Excel/Power BI/agents; SML, DSO pricing model, MDX/DAX surface, MCP; "when the cube is the wrong unit" for agentic analytics
- Source direction: operator draft 42-what-is-atscale.md
- Key sources: atscale.com; github.com (AtScale SML)
- Internal links added: what-is-semantic-layer, what-is-timbr, semantic-layer-tools-list-osi, cube-agentic-analytics
- Glossary updated: no (no matching /glossary term)
- Category: "Semantic Layer"
- PR: https://github.com/Datus-ai/Datus-website/pull/71   Status: open
- Date: 2026-08-19

### what-is-databricks-genie
- Title: What Is Databricks Genie? Agents for Conversational Analytics
- Target keyword: Databricks Genie (Genie Spaces, conversational analytics, Unity Catalog, Databricks text-to-SQL, Genie vs Genie Code, AI/BI Genie)
- Angle: domain-scoped agents (formerly Spaces) answering with SQL + charts under Unity Catalog governance; how Genie differs from Genie Code; grounding/trust model
- Source direction: operator draft 43-what-is-databricks-genie.md
- Key sources: databricks.com; docs.databricks.com/genie
- Internal links added: what-is-data-agent, what-is-cortex-analyst, what-is-claude-data-plugin, platform-native-data-agents-compared, what-is-data-engineering-agent
- Glossary updated: no (no matching /glossary term)
- Category: "Data Engineering Agent"
- PR: https://github.com/Datus-ai/Datus-website/pull/71   Status: open
- Date: 2026-08-20

### what-is-cortex-analyst
- Title: What Is Cortex Analyst? Snowflake Natural-Language SQL for BI
- Target keyword: Cortex Analyst (Snowflake Cortex Analyst, Snowflake text-to-SQL, Semantic Views, verified query repository, Cortex Analyst vs Genie, Cortex Analyst API)
- Angle: Snowflake's managed text-to-SQL REST API grounded in Semantic Views; verified queries; why it is not Cortex Code; REST integration into apps
- Source direction: operator draft 44-what-is-cortex-analyst.md
- Key sources: docs.snowflake.com (Cortex Analyst, Semantic Views)
- Internal links added: what-is-data-agent, what-is-databricks-genie, what-is-claude-data-plugin, what-is-snowflake-osi, what-is-data-engineering-agent
- Glossary updated: no (no matching /glossary term)
- Category: "Data Engineering Agent"
- PR: https://github.com/Datus-ai/Datus-website/pull/71   Status: open
- Date: 2026-08-21

### what-is-claude-data-plugin
- Title: What Is the Claude Data Plugin? Setup and Data Access
- Target keyword: Claude Data plugin (Anthropic Data plugin, Claude Code data, Cowork, warehouse MCP, Claude SQL charts, Claude vs Genie vs Cortex Analyst)
- Angle: Anthropic's Data plugin across Cowork and Claude Code for SQL/charts/dashboards over warehouse MCP; how it differs from Genie and Cortex Analyst (general agent + MCP vs platform-native)
- Source direction: operator draft 45-what-is-claude-data-plugin.md
- Key sources: claude.com; github.com (Anthropic MCP)
- Internal links added: what-is-data-agent, what-is-cortex-analyst, what-is-databricks-genie, data-engineering-agent-vs-claude-code, what-is-data-engineering-agent
- Glossary updated: no (no matching /glossary term)
- Category: "Data Engineering Agent"
- PR: https://github.com/Datus-ai/Datus-website/pull/71   Status: open
- Date: 2026-08-22

- Refreshed 2026-12-06: updated installation, available skills, connection prerequisites, data-path diagrams, review boundaries and shared-metric usage.

### introducing-datus-knowledge
- Title: Introducing Datus Knowledge: The Memory Layer for Data Engineering Agents
- Target keyword: Datus Knowledge (data engineering agent memory, semantic model store, reference SQL, context engine, schema retrieval, agent memory layer)
- Angle: product intro — Knowledge stores schema, semantic models, metrics, reference SQL, templates, platform docs so the agent retrieves meaning (not a schema dump); Tree + Vector retrieval; feeds Subagents and the OSI adapter
- Source direction: operator draft 46-introducing-datus-knowledge.md
- Key sources: docs.datus.ai; docs.getdbt.com; lancedb.com; github.com
- Internal links added: what-is-data-engineering-agent, contextual-data-engineering, what-is-semantic-model, datus-osi-semantic-adapter, introducing-datus-subagents, what-is-data-catalog
- Glossary updated: no (product/feature post)
- Category: "Releases"
- PR: https://github.com/Datus-ai/Datus-website/pull/71   Status: open
- Date: 2026-08-17

### datus-osi-semantic-adapter
- Title: The Datus OSI Semantic Adapter: OSI In, MetricFlow Out
- Target keyword: Datus OSI semantic adapter (Open Semantic Interchange, OSI YAML, MetricFlow, vendor-neutral metrics, semantic layer interoperability, dbt MetricFlow adapter)
- Angle: product intro — authors vendor-neutral OSI YAML, validates it, and queries metrics via MetricFlow without leaking backend fields into source models; the OSI-in/MetricFlow-out pipeline
- Source direction: operator draft 47-datus-osi-semantic-adapter.md
- Key sources: docs.datus.ai
- Internal links added: open-semantic-interchange-osi, osi-vs-dbt-metricflow, introducing-datus-knowledge, introducing-datus-subagents
- Glossary updated: no (product/feature post)
- Category: "Releases"
- PR: https://github.com/Datus-ai/Datus-website/pull/71   Status: open
- Date: 2026-08-17

### introducing-datus-subagents
- Title: Introducing Datus Subagents: Specialized Workers for SQL and KPIs
- Target keyword: Datus Subagents (task subagents, AskMetrics, gen_sql, data engineering agent, specialized agents, governed metrics)
- Angle: product intro — Datus 0.3 built-in task subagents; AskMetrics answers KPIs from governed metrics, gen_sql + explore handle SQL/schema; specialized workers vs one universal chat agent
- Source direction: operator draft 48-introducing-datus-subagents.md
- Key sources: docs.datus.ai
- Internal links added: subagents-domain-specific-data-agents, what-is-data-engineering-agent, introducing-datus-knowledge, datus-osi-semantic-adapter
- Glossary updated: no (product/feature post)
- Category: "Releases"
- PR: https://github.com/Datus-ai/Datus-website/pull/71   Status: open
- Date: 2026-08-17

### introducing-dosi
- Title: Introducing Dosi: OSI-Native Semantic Layer for Metrics
- Target keyword: Dosi (OSI-native semantic layer, Apache Ossie, OSI YAML, multi-dialect SQL, metrics engine, MCP, Datus Studio, datus-semantic-dosi)
- Angle: product intro — Dosi compiles OSI YAML to SQL across 15+ dialects via CLI/REST+Arrow/MCP/Python with structured error codes; "define once, use everywhere"; datus-semantic-dosi adapter runs OSI metrics without MetricFlow; not open source
- Source direction: operator draft ~/dosi/49-introducing-dosi.md
- Key sources: dosi.datus.ai; docs.datus.ai; ossie.ai
- Internal links added: open-semantic-interchange-osi, what-is-semantic-layer, what-is-data-engineering-agent, introducing-datus-knowledge, dosi-vs-metricflow, dosi-with-cube, first-native-apache-ossie-engine, dosi-mcp-semantic-layer-for-agents
- Glossary updated: no (product/feature post)
- Category: "Releases"
- PR: https://github.com/Datus-ai/Datus-website/pull/73   Status: open
- Date: 2026-08-21

### first-native-apache-ossie-engine
- Title: First Native Apache Ossie Engine
- Target keyword: apache ossie implementation (native Ossie engine, OSI execution engine, semantic layer runtime, OSI converter, reference compiler, semantic interoperability)
- Angle: research/taxonomy — converters vs validators vs native execution engines; what a native Ossie engine must prove; Apache roadmap names reference compiler (not shipped); Dosi is first native execution engine; benchmarks caveated (simple_model fixture)
- Source direction: operator draft ~/dosi/50-first-native-apache-ossie-engine.md
- Key sources: github.com/apache/ossie; dosi.datus.ai/benchmarks; ossie roadmap
- Internal links added: open-semantic-interchange-osi, why-osi-needs-execution-engine, introducing-dosi, osi-vs-dbt-metricflow, what-is-semantic-layer
- Glossary updated: no (no matching /glossary term for Ossie/OSI/Dosi)
- Category: "Semantic Layer"
- PR: https://github.com/Datus-ai/Datus-website/pull/73   Status: open
- Date: 2026-08-22

### why-osi-needs-execution-engine
- Title: Why OSI Needs an Execution Engine — Interchange vs Runtime
- Target keyword: OSI execution engine (Apache Ossie, interchange vs runtime, semantic layer runtime, OSI YAML, MetricFlow, semantic interoperability)
- Angle: thought-leadership — "OSI is just a format" is the point; interchange (definition) vs runtime (execution) split; what breaks when execution is an afterthought (inert catalog, double-conversion tax, agent grounding gap); native OSI runtimes (Dosi) close the gap
- Source direction: operator draft ~/dosi/51-why-osi-needs-execution-engine.md
- Key sources: github.com/apache/ossie; ossie.apache.org; dosi.datus.ai
- Internal links added: open-semantic-interchange-osi, first-native-apache-ossie-engine, semantic-vs-syntactic-interoperability, osi-vs-dbt-metricflow, introducing-dosi
- Glossary updated: no (no matching /glossary term)
- Category: "Semantic Layer"
- PR: https://github.com/Datus-ai/Datus-website/pull/73   Status: open
- Date: 2026-08-23

### dosi-mcp-semantic-layer-for-agents
- Title: Dosi MCP Semantic Layer for Agents — No SQL Guessing
- Target keyword: Dosi MCP (semantic layer for agents, Model Context Protocol, OSI metrics, structured errors, Claude Code, Codex, text-to-SQL, governed metrics, Datus Agent)
- Angle: architecture — semantic MCP server (governed metric names) vs database MCP (SQL guessing); structured error codes for self-correction; integration patterns for Claude Code/Codex/Datus Agent/CI; semantic layer as MCP server pattern
- Source direction: operator draft ~/dosi/52-dosi-mcp-semantic-layer-for-agents.md
- Key sources: dosi.datus.ai; docs.datus.ai (semantic adapters)
- Internal links added: mcp-data-engineering, what-is-data-agent, what-is-semantic-layer, open-semantic-interchange-osi, introducing-dosi, what-is-data-engineering-agent, introducing-datus-knowledge, dosi-vs-metricflow
- Glossary updated: no (no matching /glossary term)
- Category: "Semantic Layer"
- PR: https://github.com/Datus-ai/Datus-website/pull/73   Status: open
- Date: 2026-08-24

### dosi-vs-metricflow
- Title: Dosi vs MetricFlow: OSI-Native vs dbt-Centric Runtime
- Target keyword: Dosi vs MetricFlow (dbt MetricFlow, OSI-native runtime, semantic layer execution engine, Apache Ossie, multi-dialect SQL, benchmarks, dbt Semantic Layer)
- Angle: comparison — runtime choice (not standards war); same OSI file → dbt-centric MetricFlow OR OSI-native Dosi; decision framework; benchmarks (10-22x warm, ~220x cold on simple_model, caveated); distinct from osi-vs-dbt-metricflow (format vs runtime)
- Source direction: operator draft ~/dosi/53-dosi-vs-metricflow.md
- Key sources: dosi.datus.ai/benchmarks; docs.getdbt.com; github.com/apache/ossie
- Internal links added: open-semantic-interchange-osi, introducing-dosi, osi-vs-dbt-metricflow, what-is-semantic-layer, why-osi-needs-execution-engine, first-native-apache-ossie-engine, dbt-semantic-layer-metricflow, dosi-mcp-semantic-layer-for-agents, dosi-with-cube
- Glossary updated: no (no matching /glossary term)
- Category: "Semantic Layer"
- PR: https://github.com/Datus-ai/Datus-website/pull/73   Status: open
- Date: 2026-08-25

### dosi-with-cube
- Title: Dosi with Cube: OSI Execution and Agentic Analytics in One Stack
- Target keyword: Dosi with Cube (Cube.dev, OSI execution, agentic analytics, semantic layer, Apache Ossie, CubeStore, MCP, multi-dialect SQL, headless semantic layer)
- Angle: stack architecture (not product fight) — Cube for cached API-first consumption/agentic analytics, OSI for interchange, Dosi for OSI-native multi-dialect execution; no merged Cube-to-OSI converter yet; agent patterns Cube API vs Dosi MCP
- Source direction: operator draft ~/dosi/54-dosi-with-cube.md
- Key sources: dosi.datus.ai; github.com/apache/ossie; cube.dev (OSI launch initiative)
- Internal links added: open-semantic-interchange-osi, introducing-dosi, what-is-semantic-layer, cube-agentic-analytics, osi-vs-cube, what-is-data-agent, why-osi-needs-execution-engine, first-native-apache-ossie-engine, dosi-mcp-semantic-layer-for-agents
- Glossary updated: no (no matching /glossary term)
- Category: "Semantic Layer"
- PR: https://github.com/Datus-ai/Datus-website/pull/73   Status: open
- Date: 2026-08-26

### ai-native-semantic-layer
- Title: What Makes a Semantic Layer AI-Native? 6 Requirements
- Target keyword: AI-native semantic layer (semantic layer for AI agents, Apache Ossie, OSI spec, semantic layer runtime, parameterized metrics, metric attribution, structured errors)
- Angle: requirements/definition — "AI-native = open spec + deterministic runtime + agent-native tools"; the layer moves from the query path into the agent reasoning loop (so compile latency matters); fewer-but-composable metrics beat a thousand-entry catalog; NO RAG inside the semantic layer; attribution needs a bounded contract; human taste still required. Distinct from why-osi-needs-execution-engine (interchange vs runtime) and introducing-dosi (product intro)
- Source direction: PORT of https://medium.com/@linux.hust/what-makes-a-semantic-layer-truly-ai-native-cc3a8939305e (originally published 2026-08-31, Harrison Zhao)
- Key sources: dosi.datus.ai/benchmarks, /connectors, /errors, /attribution, /parameterized-metrics; github.com/apache/ossie (+ ontology/ontology.md 0.2.0.dev0); github.com/dbt-labs/metricflow
- Internal links added: why-osi-needs-execution-engine, introducing-dosi, apache-ossie-dosi-quickstart, dosi-vs-metricflow, what-is-semantic-layer, why-ai-agents-need-semantic-context-to-work-reliably, what-is-data-engineering-agent-2026, what-is-ontology, semantic-layer-vs-ontology, rag-data-engineering, dosi-mcp-semantic-layer-for-agents
- Reciprocal links added from: why-osi-needs-execution-engine
- Images: 4 (blog/public/images/ai-native-semantic-layer/) — pulled from the Medium CDN at original resolution, pngquant-compressed
- Fact corrections vs source: 16 dialects w/ executors (source said 15, diagram 13+); cold start 220-237x / warm 10-22x (source said ~200x); attribution strategies term_wise + mix_shift (source said LMDI); Dosi is Elastic License 2.0 source-available (source said "open")
- Glossary updated: no (no matching /glossary term)
- Category: "Semantic Layer"
- PR: https://github.com/Datus-ai/Datus-website/pull/75   Status: open
- Date: 2026-09-07

### apache-ossie-dosi-quickstart
- Title: Apache Ossie + Dosi: 10-Minute Semantic Layer Quickstart
- Target keyword: Apache Ossie quickstart / Dosi quickstart (semantic layer for AI agents, OSI YAML to SQL, MCP server semantic layer, Claude Code MCP, metric attribution, DuckDB semantic layer)
- Angle: how-to/tutorial — the first runnable tutorial in the Dosi cluster: install -> 191K-row DuckDB dataset -> CLI metric query -> same query compiled for other dialects -> dosi-server MCP registered in Claude Code -> attribution finds two planted signals in a Q1->Q2 revenue drop. Distinct from dosi-mcp-semantic-layer-for-agents (architecture, no walkthrough)
- Source direction: PORT of https://medium.com/@linux.hust/apache-ossie-dosi-a-10-minute-semantic-layer-for-your-ai-agent-0a92fa1859e5 (originally published 2026-08-27, Harrison Zhao)
- Key sources: dosi.datus.ai/install, /cli, /mcp, /connectors, /attribution, /agents/claude-code; ossie.apache.org
- Internal links added: ai-native-semantic-layer, dosi-mcp-semantic-layer-for-agents, introducing-dosi, open-semantic-interchange-osi, mcp-data-engineering, what-is-semantic-layer, what-is-data-engineering-agent-2026
- Reciprocal links added from: introducing-dosi, dosi-mcp-semantic-layer-for-agents
- Images: 1 hero (blog/public/images/apache-ossie-dosi-quickstart/) — Medium CDN original, pngquant-compressed
- Fact corrections vs source: pinned to dosi 0.1.9 (source 0.1.8); 16 dialects (source "13+"); MCP tool families instead of "11 tools" (reference lists 14, official walkthrough's tools/list returns 10); all reader-facing URLs re-verified (install.sh + orders-200k.duckdb live; /tutorial/ now 404s so it is not linked)
- Glossary updated: no (no matching /glossary term)
- Category: "Semantic Layer"
- PR: https://github.com/Datus-ai/Datus-website/pull/75   Status: open
- Date: 2026-09-07

## Open follow-up (outside this repo)
- The two Medium originals above should carry a `rel="canonical"` pointing at the datus.ai URLs (or be trimmed to excerpts linking here). Only the author can set this; raised with the operator 2026-09-07.

### full-stack-data-engineer-harness
- Title: The Full-Stack Data Engineer: Three Skills and a Harness
- Target keyword: full stack data engineer (one-person data team, data engineering harness, agentic data stack, semantic ownership, validation loop, ChatBI last mile)
- Angle: field report from the Data Engineering Open Forum — division of labour becomes latency in the agent era; the three abilities (semantic definition, agentic data stack, agent-native context from history); ChatBI is an augmentation of dashboards, not a replacement; the bottleneck moved from generating SQL to validating tables/metrics/dashboards; Datus 0.3. Distinct from one-person-data-team (that one is the solo engineer's weekly calendar; this one is the skill set + harness)
- Source direction: PORT of https://mp.weixin.qq.com/s/2qrU9bT8Orc5rjW2zixbIg (originally published 2026-04-30, Harrison Zhao, 数据杂货铺 WeChat)
- Key sources: dataengineeringopenforum.com (16 Apr 2026, SF, Data Engineer Things); linkedin.com/in/pellwood; docs.datus.ai/0.3/; datus.ai/products/vscode/; studio.datus.ai
- Internal links added: agentic-data-stack, contextual-data-engineering, what-is-text-to-sql, subagents-domain-specific-data-agents, what-is-data-contract, what-is-data-engineering-agent-2026, one-person-data-team
- Reciprocal links added from: one-person-data-team
- Images: 4 (blog/public/images/full-stack-data-engineer-harness/) — the three diagrams REDRAWN (sources at blog/figures/full-stack-data-engineer-harness/*.html); agentic-data-town is a screenshot grid, kept as evidence with its baked-in Chinese caption strip cropped off. pngquant-compressed. Skipped the QR codes and a screenshot of private roundtable notes
- Fact corrections vs source: VS Code plugin "will ship after the May holiday" → shipped May 2026; "over the past six months" and other relative framing de-serialized; WeChat back-link and 加小助手 CTA removed
- Glossary updated: no (no matching /glossary term)
- Category: "In practice"
- PR: https://github.com/Datus-ai/Datus-website/pull/76   Status: open
- Date: 2026-04-30 (original WeChat publication date; the post carries it as `date`, with `lastmod` 2026-09-08 for the datus.ai edition)

### chatbi-to-data-agent-13-months
- Title: 13 Months from ChatBI to DataAgent: A Field Report
- Target keyword: ChatBI to data agent (data agent case study, enterprise data agent deployment, reference template, scoped context, SQL permission hook, row access control)
- Angle: the corpus's first customer case study — an anonymized restaurant chain with tens of thousands of stores, May 2025 to June 2026. 80% accuracy fails because trust is the real metric; layering by determinism (reference template / reference SQL + KB / semantic layer + skills); four security gates the model cannot reach; four named pits. Distinct from enterprise-data-engineering-agent (requirements list vs lived deployment)
- Source direction: PORT of https://mp.weixin.qq.com/s/934iB7MInOq_ViQnLhu_LA (originally published 2026-07-23, body AI-drafted from 27 meeting transcripts, preface by Harrison Zhao)
- Key sources: docs.datus.ai/0.3/; datus.ai/products/vscode/ (VS Code plugin shipped May 2026)
- Internal links added: what-is-semantic-layer, what-is-data-agent, enterprise-data-engineering-agent, subagents-domain-specific-data-agents, contextual-data-engineering
- Reciprocal links added from: what-is-data-agent
- Images: 5 (blog/public/images/chatbi-to-data-agent-13-months/) — all five diagrams REDRAWN in English; sources at blog/figures/chatbi-to-data-agent-13-months/*.html, rendered by `npm run figures:build`, pngquant-compressed
- Fact corrections vs source: none needed. Customer-reported numbers (190K tokens/attribution run, 4 person-days per table, 7 SQL → semantic model at ~2 min each, 80% bar) and the model line-up (Kimi Coding Plan / MiniMax / DeepSeek-V4 / GPT-5.5) left as the author's account. Customer stays anonymous. The 题记 is kept, including its disclosure that the body was AI-drafted
- Glossary updated: no (no matching /glossary term)
- Category: "In practice"
- PR: https://github.com/Datus-ai/Datus-website/pull/76   Status: open
- Date: 2026-07-23 (original WeChat publication date; the post carries it as `date`, with `lastmod` 2026-09-09 for the datus.ai edition)

### from-chatbi-to-data-agent-what-changes
- Title: From ChatBI to Data Agent: What Changes and What Doesn't
- Target keyword: ChatBI vs data agent (context building, project context, scoped subagent, long-horizon agent, bottom-up metrics, dashboard copilot)
- Angle: a year of Datus in one argument — frameworks churn, context building does not. Measurer → Builder; project-level context beats one big context DB and "a subagent's ceiling is its project context maturity"; long-horizon agents are limited by requirement clarification, not SQL; semantic layer returns as the LLM's semantic contract; metric governance should be bottom-up, ontology grows out of used metrics. The four audience Q&As are the FAQ section
- Source direction: PORT of https://mp.weixin.qq.com/s/1c_vSET-TGdh8Dg-2Mf87A (originally published 2026-08-08, Harrison Zhao, talk recap + Q&A)
- Key sources: docs.datus.ai/0.3/; dosi.datus.ai; github.com/apache/ossie
- Internal links added: what-is-data-engineering-agent-2026, subagents-domain-specific-data-agents, contextual-data-engineering, what-is-apache-iceberg, dbt-semantic-layer-metricflow, what-is-semantic-layer, open-semantic-interchange-osi, what-is-ontology, introducing-dosi, semantic-layer-vs-ontology, what-is-data-agent
- Reciprocal links added from: what-is-data-agent
- Images: none (both images in the original are QR codes)
- Fact corrections vs source: "the new implementation is migrating to Rust" → "has since moved to Rust" (Dosi shipped; see ai-native-semantic-layer); meetup/PPT framing de-serialized; WeChat back-link and 加小助手 CTA removed
- Glossary updated: no (no matching /glossary term)
- Category: "Data Engineering Agent"
- PR: https://github.com/Datus-ai/Datus-website/pull/76   Status: open
- Date: 2026-08-08 (original WeChat publication date; the post carries it as `date`, with `lastmod` 2026-09-10 for the datus.ai edition)

### data-agent-sandbox
- Title: Data Agents Need a Better Sandbox Than a Container
- Target keyword: data agent sandbox (agentic lakehouse, write agent, permission mode, plugin system, Paimon branch, Iceberg branching, checkpoint validate merge)
- Angle: the read-only → write transition. A write agent's artifact is a running system, and the failures are cross-system and runtime-only; plugins beat more tools because they carry a permission boundary and a structured return; a data sandbox is not an E2B container — it must isolate data state via checkpoint → branch → validate → merge; lakehouses have branch and fast-forward but no three-way merge, and that gap caps agent parallelism
- Source direction: PORT of https://mp.weixin.qq.com/s/IlaJ7P-zSC098sG3OmkUPg (originally published 2026-08-22, Harrison Zhao, Agentic Lakehouse talk write-up)
- Key sources: docs.datus.ai/0.3/plugin/introduction/ (allow/ask/deny; normal/auto/dangerous); paimon.apache.org/docs/master/maintenance/manage-branches/ (create/delete/read-write/fast-forward/fallback — no merge); iceberg.apache.org/docs/latest/branching/; dosi.datus.ai
- Internal links added: what-is-lakehouse, what-is-apache-iceberg, mcp-data-engineering, make-data-agents-truly-usable-ask-explore-and-control-with-confidence, enterprise-data-engineering-agent, why-ai-agents-need-semantic-context-to-work-reliably
- Reciprocal links added from: enterprise-data-engineering-agent
- Images: 3 (blog/public/images/data-agent-sandbox/) — Datus Studio screenshots, pngquant-compressed. Originally Chinese-locale UI; the operator re-captured all three in English on 2026-09-11 (the correct fix — screenshots are evidence and must never be redrawn, translating-figures.md §1). mission-board-sandbox shows a different moment than the Chinese original, so its alt text and caption were rewritten to match. One Chinese SQL comment (`-- 门店分布`) remains inside that screenshot
- Fact corrections vs source: "introduced the plugin system a month ago" de-serialized (and the DeepSeek-harness aside dropped); Alibaba Cloud talk framing made timeless; 加小助手 / PPT CTA removed; Paimon's no-merge claim verified against the docs before keeping it
- Glossary updated: no (no matching /glossary term)
- Category: "Architecture and pipelines"
- PR: https://github.com/Datus-ai/Datus-website/pull/76   Status: open
- Date: 2026-08-22 (original WeChat publication date; the post carries it as `date`, with `lastmod` 2026-09-11 for the datus.ai edition)

## Note on the five WeChat articles reviewed 2026-09-11
The operator sent five 数据杂货铺 URLs. The fifth — 什么才是AI Native的语义层
(https://mp.weixin.qq.com/s/JkO-TWItu7cfctpfVAk1LA, 2026-09-01) — is the same
piece already ported as `ai-native-semantic-layer` from its Medium edition
(PR #75). Not re-ported.

### semantic-layer-vs-ontology  (was semantic-layer-vs-ontology-ai-agents during PR #80)
- Title: Semantic Layer vs Ontology: Why AI Agents Need Both
- Target keyword: semantic layer vs ontology (ontology vs semantic layer, semantic layer ontology, semantic layer knowledge graph, semantic layer for AI agents, Apache Ossie ontology, Palantir Ontology)
- Angle: the "vs" is a sequencing problem, not an architecture choice — semantic layer -> ontology -> agent context; what the ontology adds (entity identity, value domains, relationship roles, concept paths, two planes); Palantir Ontology as operational object layer vs Ossie ontology as portable spec; when to use which layer. **Distinct from the 2026-06-09 Evan Paul post (conceptual comparison + Subject Tree angle), which was RENAMED to `semantic-layer-vs-ontology-difference` in this same PR so this post could take the exact-match head slug.** Operator's call, made after the first review pass: the head URL had been live since June, so handing it to the current-position article transfers that equity and resolves the cannibalisation — one owner for the head term, one for the definition/difference intent. There is no redirect stub: `/blog/semantic-layer-vs-ontology/` is a real page again, now serving this article
- Source direction: PORT of operator draft `~/Draft_ Semantic Layer vs Ontology_ Why AI Agents Need Both.md` (Feishu export, never published externally)
- Key sources: github.com/apache/ossie (+ ontology/ontology.md 0.2.0.dev0); dosi.datus.ai/reference/ontology/ (public but experimental/unlinked); palantir.com/docs/foundry/architecture-center/ontology-system, /sql-warehousing/ontology-sql, /ontology-mcp/overview (GA June 2026)
- Internal links added: what-is-semantic-layer, what-is-ontology, what-is-data-agent, first-native-apache-ossie-engine, semantic-layer-vs-ontology-difference, open-semantic-interchange-osi, dosi-mcp-semantic-layer-for-agents
- Reciprocal links added from: semantic-layer-vs-ontology-difference
- Images: 3 (blog/public/images/semantic-layer-vs-ontology/) — all REDRAWN from the draft's Feishu diagrams; HTML sources NOT committed (operator's call, PR #80) — only the PNGs ship; pngquant-compressed
- Deviations from the draft: SEO Brief + Publish Checklist dropped (operator's instruction); heading "Why 'vs' is useful for SEO but incomplete for architecture" -> "Why 'vs' is the wrong final question", dropping the two sentences about how the page should rank (blockquote verbatim); FAQ (4 Q&As) added, derived from the article's own claims; Dosi ontology reference labelled experimental
- Glossary updated: no (no /glossary term matches "ontology")
- Category: "Semantic Layer"
- PR: https://github.com/Datus-ai/Datus-website/pull/80   Status: open
- Date: 2026-09-12

### from-semantic-layer-to-ontology
- Title: From Semantic Layer to Ontology: Architecture for AI Agents
- Target keyword: from semantic layer to ontology (semantic layer ontology, semantic layer for AI agents, AI data agent ontology, entity plane, query functions)
- Angle: the five-layer architecture — core semantic model -> governed metrics -> ontology layer -> entity/query plane -> typed query functions; why a metric-only layer breaks on cross-grain questions ("delay at Delay grain, passengers at Flight grain"); the entity plane is the missing layer in metric-centric systems; Palantir borrowed for the *separation of query surfaces*, not the storage; a virtual first version (Ossie metadata -> semantic catalog -> semantic IR -> SQL). Distinct from semantic-layer-vs-ontology (comparison) and semantic-layer-based-ontology (the named category + Ossie mechanics)
- Source direction: PORT of operator draft `~/Draft_ From Semantic Layer to Ontology_ The Architecture AI Data Agents Actually Need.md` (Feishu export, never published externally)
- Key sources: github.com/apache/ossie; dosi.datus.ai/reference/ontology/; palantir.com/docs/foundry/ontologies/query-compute-usage, /architecture-center/ontology-system
- Internal links added: what-is-semantic-layer, what-is-ontology, what-is-data-catalog, semantic-layer-vs-ontology-ai-agents, open-semantic-interchange-osi, first-native-apache-ossie-engine, dosi-mcp-semantic-layer-for-agents
- Reciprocal links added from: what-is-ontology
- Images: 3 (blog/public/images/from-semantic-layer-to-ontology/) — all REDRAWN; HTML sources NOT committed (operator's call, PR #80) — only the PNGs ship; pngquant-compressed
- Deviations from the draft: SEO Brief + Publish Checklist dropped; FAQ (4 Q&As) added from the article's own claims; `ontology_sql` and `query_metrics`/`query_objects` kept framed as architecture rather than shipped tool names (the draft's own checklist asked for this call)
- Glossary updated: no
- Category: "Semantic Layer"
- PR: https://github.com/Datus-ai/Datus-website/pull/80   Status: open
- Date: 2026-09-14

### semantic-layer-based-ontology
- Title: Semantic-Layer-Based Ontology: Agent Context on Apache Ossie
- Target keyword: semantic layer based ontology (semantic layer ontology, Apache Ossie ontology, semantic layer for AI agents, ontology for AI data agents, concept paths, value domains)
- Angle: names and owns the category phrase — semantic-layer-*based* ontology, NOT ontology-based semantic layer. The semantic layer stays the source of execution truth; the ontology is lowered into an ordinary core Ossie model and reuses the planner. Five things the ontology adds (entity identity, value types/domains, relationship roles, concept paths, derived metrics with path meaning); the JFK open-P1-alerts worked example; metric plane and entity plane must stay separate; three query surfaces; Palantir contrast on starting point
- Source direction: PORT of operator draft `~/Draft_ Semantic-Layer-Based Ontology_ Building Agent Context on Apache Ossie.md` (Feishu export, never published externally)
- Key sources: github.com/apache/ossie/blob/main/ontology/ontology.md (0.2.0.dev0 — EntityType/ValueType, roles + ManyToOne/OneToOne, requires/derived_by, concept_mappings); dosi.datus.ai/reference/ontology/ (model-first vs ontology-first; describe/paths/select/query/lineage); palantir.com/docs/foundry/architecture-center/ontology-system
- Internal links added: what-is-semantic-layer, what-is-ontology, from-semantic-layer-to-ontology, semantic-layer-vs-ontology, open-semantic-interchange-osi, first-native-apache-ossie-engine, dosi-mcp-semantic-layer-for-agents, ai-native-semantic-layer
- Reciprocal links added from: ai-native-semantic-layer
- Images: 2 (blog/public/images/semantic-layer-based-ontology/) — both REDRAWN; HTML sources NOT committed (operator's call, PR #80) — only the PNGs ship; pngquant-compressed
- Deviations from the draft: SEO Brief + Publish Checklist dropped; "Recommended page structure for publishing" section removed (it is the page's own outline, addressed to the publisher); "Why this matters for GEO" -> "Why the name matters", dropping "a category phrase worth owning" / "the differentiators" while keeping the quotable positioning sentence and the five-item list verbatim; "This matters for GEO and product differentiation because…" -> "This matters because…". Slug chosen as `-based-` over the draft's `-base-` (operator's call). The draft's own FAQ is verbatim
- Glossary updated: no
- Category: "Semantic Layer"
- PR: https://github.com/Datus-ai/Datus-website/pull/80   Status: open
- Date: 2026-09-16

### why-text-to-sql-fails-without-a-semantic-layer
- Title: Why Text-to-SQL Fails Without a Semantic Layer
- Target keyword: text-to-sql (text to sql, nl2sql, natural language to sql, text-to-sql agent, text-to-sql llm)
- Angle: thought-leadership/argument piece distinct from the existing glossary entry `what-is-text-to-sql` (definitional) — argues text-to-SQL fails because raw schema carries no business meaning, walks two worked examples (revenue, active users) where the model silently guesses, cites BIRD + a 2026 dbt Labs benchmark for the accuracy gap, then introduces Dosi as the applied fix. Ends with an honest "when raw text-to-SQL is fine" section
- Source direction: operator draft (Google-Docs export, `~/Downloads/Why Text-to-SQL Fails Without a Semantic Layer.md`) — cleaned up (de-escaped, fixed malformed table/code fences, unwrapped Google redirect links) and reformatted to house frontmatter/structure; body substance preserved
- Key sources (verified against live pages before shipping): arxiv.org/abs/2305.03111 (BIRD paper, 40.08% vs. 92.96% human); bird-bench.github.io (current leaderboard top 82.39%, human 92.96%); docs.getdbt.com/blog/semantic-layer-vs-text-to-sql-2026 (64.5% vs. 72.7% overall, 51–62% vs. 100% in-scope — matches the "2023 vs 2026" table, not the later "with minimal modeling" table on the same page); neo4j.com/blog/genai/cut-text2sql-token-costs-up-to-81-... (cited, not quoted with specific stats in-body)
- Internal links added: what-is-text-to-sql, what-is-semantic-layer, what-is-schema-linking, introducing-dosi, dosi-mcp-semantic-layer-for-agents, open-semantic-interchange-osi
- Glossary updated: no (existing `text-to-sql` and `semantic-layer` terms already point their `article` field at their own glossary posts, not this one) — added a `/glossary#ai-agents` anchor link from Related articles instead
- Note: includes a numbered "## References" section (not used elsewhere in the corpus — every other post cites sources as inline nofollow links only). Kept deliberately for stronger E-E-A-T given the benchmark-heavy content; flagged to the operator as a stylistic deviation, not fixed
- Category: "Semantic Layer"
- PR: https://github.com/Datus-ai/Datus-website/pull/91   Status: open
- Date: 2026-09-29

### what-is-agentic-analytics
- Title: What Is Agentic Analytics? Definition, How It Works & Why It Needs a Semantic Layer
- Target keyword: agentic analytics (what is agentic analytics, agentic analytics platform, agentic bi, agentic analytics vs conversational analytics, ai agents analytics)
- Angle: definitional glossary post — Wave 1 item from the "Datus.ai / Dosi — Content Strategy (final)" doc (project cfe2f109-7524-442e-b96b-782b727931f9), chosen over "What Is NL2SQL?" (the doc's literal next item) because NL2SQL already competes for the same head term as `what-is-text-to-sql` and `why-text-to-sql-fails-without-a-semantic-layer` — flagged to the operator as a cannibalization risk per the strategy's own §5 rule, operator agreed to skip it for now. Distinguishes agentic analytics (goal-driven, multi-step) from conversational analytics and autonomous analytics (rules-driven); cites two competing vendors (AtScale, a semantic-layer vendor, and ThoughtSpot, a BI vendor) independently converging on "needs a governed semantic layer" as the reliability requirement; vendor landscape table (ThoughtSpot Spotter, Tableau Next/Agentforce, Qlik, Databricks Genie/Genie Code, Snowflake Cortex Analyst) with verified GA dates; Dosi introduced as the applied semantic layer an orchestrating agent calls mid-plan
- Source direction: referenced-gap (no existing post owned this generic definitional intent; `cube-agentic-analytics` is a vendor-specific comparison, not a glossary entry)
- Key sources (fetched and verified, not summarized from memory): atscale.com/glossary/agentic-analytics (autonomous vs. agentic distinction, "no more reliable than the data definitions" quote); thoughtspot.com/data-trends/analytics/agentic-analytics (generative vs. agentic distinction, semantic-layer governance quote); techtarget.com/data-technologies/news/366636078 (Dec 2025, Spotter agents GA "early 2026", Tableau Next launched April 2025); databricks.com press release (Genie Code launched March 11, 2026)
- Internal links added: what-is-semantic-layer, why-text-to-sql-fails-without-a-semantic-layer, open-semantic-interchange-osi, dosi-mcp-semantic-layer-for-agents, what-is-data-engineering-agent-2026, dosi-with-cube, semantic-modeling-for-agentic-analytics-workflows, what-is-cortex-analyst
- Reciprocal links added from: cube-agentic-analytics, semantic-modeling-for-agentic-analytics-workflows (also fixed an existing unlinked bold-text reference to why-ai-agents-need-semantic-context-to-work-reliably while there), why-text-to-sql-fails-without-a-semantic-layer
- Glossary updated: yes — new term "Agentic Analytics" added under AI & Agents (`src/glossary/glossaryData.ts`), `article` set to this post; also added a `/glossary#ai-agents` Related-articles link from the post itself
- Category: "Semantic Layer"
- PR: https://github.com/Datus-ai/Datus-website/pull/92   Status: open
- Date: 2026-09-29

## Note on the three Feishu drafts ported 2026-09-16
All eight figures across the cluster were redrawn from the drafts' Mermaid-style
diagrams. The originals carried no titles or captions, so each figure's title is
derived from the sentence that introduces it in the body.
pngquant: 718.8 KB -> 218.9 KB (-70%).

**The HTML sources were deliberately NOT committed** — the operator asked for
`blog/figures/<slug>/` to be dropped from this PR, so only the rendered PNGs
under `blog/public/images/<slug>/` ship. This is a departure from
`references/translating-figures.md` §2, which says to commit both. Consequence:
editing one of these eight figures later means redrawing it from the PNG. The
two pre-existing figure dirs (`chatbi-to-data-agent-13-months`,
`full-stack-data-engineer-harness`) and `scripts/build-figures.mjs` are
untouched. Ask the operator before assuming the same rule applies to the next
port.

## Old post retitled in PR #80 (2026-09-16)
`semantic-layer-vs-ontology-difference` (the 2026-06-09 Evan Paul post) was
retitled from "Semantic Layer vs Ontology: What's the Difference and Why It
Matters for AI Agents" to **"Ontology vs Semantic Layer: Definitions and When
You Need Each"**, with a matching description and keyword set. Reason: a slug
does not cause cannibalisation — two pages with near-identical titles do. The
word order is flipped so the two pages declare different intents (head-term
comparison vs definition/when-you-need-each), and every inbound internal anchor
was rewritten to match ("ontology vs semantic layer" / "when you need an
ontology" for the old post; "semantic layer vs ontology" stays reserved for the
new one). Files touched: what-is-timbr (3), what-is-ontology (3),
from-chatbi-to-data-agent-what-changes, index.md, and the new post's Related
articles. Body copy of the old post is untouched.

## Slug rename executed in PR #80 (2026-09-16)
`semantic-layer-vs-ontology` (2026-06-09, Evan Paul) -> `semantic-layer-vs-ontology-difference`,
and the new cluster post took over the freed exact-match slug. Both files, the
figure/image directories, the `CATEGORIES` entries and every inbound internal
link (`what-is-timbr`, `what-is-ontology`, `from-chatbi-to-data-agent-what-changes`,
`ai-native-semantic-layer`, `index.md`) were repointed. No redirect stub: nothing
is orphaned, because the head URL still resolves to a real page. **The old post's
URL changed**, so it needs a GSC re-index request and its backlinks (if any) now
land on the new article by design.

### cube-semantic-layer-alternatives
- Title: Cube.dev Alternatives: Open Semantic Models for AI Agents
- Target keyword: cube.dev alternatives (cube alternatives, cube semantic layer alternatives, cube.dev competitors)
- Angle: name the Cube layer you're replacing (Core / Cube Store / Cloud — Core + Store are Apache 2.0, so a Cloud-bill problem isn't a semantic-layer problem), then judge options on whether definitions can leave the tool (no merged Cube→Ossie converter; dbt has one); real "stay on Cube" section; Ossie + Dosi last, framed as running beside Cube
- Source direction: operator-specified (Evan's Cube keyword-strategy note, reworked per Gate A to avoid a third Cube-vs-Dosi page)
- Article type: Alternatives (first post on the template)
- Investment Score: 4.0   Gate A: KEEP — distinct "leave Cube" intent vs cube-agentic-analytics / osi-vs-cube / dosi-with-cube; no top result covers Apache Ossie portability (Colrows' cube-alternatives page is the closest angle)
- Audit: 84/100, grade A
- Key sources: cube.dev/pricing; github.com/cube-js/cube; github.com/apache/ossie; docs.getdbt.com (dbt-sl, sl-cache) + getdbt.com/pricing; docs.cloud.google.com/looker/docs/sql-interface; dosi.datus.ai (install, connectors, release-notes, datus-extensions)
- Internal links added: osi-vs-cube, cube-agentic-analytics, dbt-semantic-layer-metricflow, osi-vs-warehouse-native-semantics, apache-ossie-dosi-quickstart, dosi-with-cube, semantic-layer-tools-list-osi, open-semantic-interchange-osi; reciprocal links FROM cube-agentic-analytics and dosi-with-cube (osi-vs-cube has no Related section)
- Glossary updated: no (no Cube term)
- Category: Semantic Layer
- PR: https://github.com/Datus-ai/Datus-website/pull/87   Status: open
- Date: 2026-09-25
- Notes: "cube alternatives" SERP collides with Cube the FP&A suite — keep "Cube.dev" / "semantic layer" in titles. Older Dosi posts say "15+ dialects"; current docs say 16 (retro-audit candidates).

### semantic-layer-in-the-agent-loop
- Title: Datus September Update: The Semantic Layer in the Agent Loop
- Target keyword: semantic layer in the agent loop (semantic layer for AI agents, data agent, ontology for AI agents, metric attribution, composable metrics, grain alignment, Dosi Select, Datus Agent 0.4.2)
- Angle: monthly release + thought-leadership — the semantic layer moves from "defining metrics" to a deterministic checker inside the agent's analysis loop (grain/fanout/ambiguity); three bets (semantic layer in the loop, ontology = bounded business world, composable metrics); then the September releases. Distinct from ai-native-semantic-layer (requirements/definition) and introducing-dosi (product intro) — this is the dated update + the "Dosi Select" (Metric/Dimension/Attribution/Detail) framing
- Source direction: PORT of operator draft ~/src/blog/datus-sep/04_datus_september_en.md (Harrison Zhao, September 2026 update; not published externally). Body preserved verbatim per porting rules
- Article type: Product (release/insight port)
- Investment Score: n/a (operator-directed port)   Gate A: KEEP — no existing post covers the Sept update or the agent-loop thesis; cross-links the Dosi cluster
- Audit: 11 pass · 4 warn · 0 fail (P0 clean). WARNs justified: Harrison Zhao byline (operator-named), "Wrapping Up" = author's conclusion, 13 internal links (operator asked for fuller linking), run-of-4 short paras = ported figure captions
- Key sources: dosi.datus.ai; docs.datus.ai; github.com/apache/ossie; github.com/Datus-ai/Datus-agent (all author's own release account — no fact corrections needed)
- Internal links added: mcp-data-engineering, what-is-semantic-layer, what-is-ontology, what-is-data-agent, what-is-metric-layer, what-is-semantic-model, semantic-layer-vs-ontology, what-is-text-to-sql, introducing-datus-subagents, what-is-data-engineering-agent-2026, introducing-dosi, dosi-mcp-semantic-layer-for-agents, ai-native-semantic-layer
- Reciprocal links added from: ai-native-semantic-layer, introducing-dosi
- Images: 5 (blog/public/images/semantic-layer-in-the-agent-loop/) — source diagrams already in English, copied as-is (no redraw), ~1 MB total; no pngquant available locally
- Deviations from the draft: title "Bringing the Semantic Layer Into the Agent Loop" -> "The Semantic Layer in the Agent Loop" (slug/keyword match); second H1 "September Releases" -> ## with ### release items (one-H1 fix); TL;DR + 5 FAQ added from the article's own claims
- Glossary updated: no (no matching /glossary term)
- Category: "Releases"
- PR: https://github.com/Datus-ai/Datus-website/pull/90   Status: open
- Date: 2026-09-29


### what-is-conversational-bi
- Refreshed 2026-11-04: front-loaded BI/call-analytics distinction; added checked illustrative quarter/region/channel totals and explicit filter-reset case; acceptance checklist; updated DOSI execution boundaries and removed stale dialect count; linked semantic-model-examples. Original URL/date, diagram and approved shorter style retained. Validation: build:all and SEO checks pass; desktop/mobile checked; article check 14 PASS / 1 inherited short-form WARN / 0 FAIL. Sources: IBM Research, current Looker query documentation and DOSI agent guide. Approved in preview before submission. PR https://github.com/Datus-ai/Datus-website/pull/134 (open).
- Refreshed 2026-12-21: Illustrated Datus Agent follow-ups with sample sales, a channel breakdown, a quarter comparison and a return to all regions.
- Title: What Is Conversational BI? From Questions to Trusted Metrics
- Target keyword: conversational BI (conversational business intelligence, conversational analytics)
- Angle: user-directed follow-ups preserve reviewed business meaning; Dosi shares Apache Ossie definitions across interfaces and supported sources. Retail walkthrough and native SVG diagram; distinct from autonomous agentic analytics.
- Source direction: operator-specified; approved local draft, shorter and less technical.
- Article type: GlossaryTerm
- Investment Score: 4.2   Gate A: KEEP — distinct dialogue intent; existing agentic and text-to-SQL posts remain separate intent owners.
- Audit: 83.5/100, grade A (subjective editorial assessment); 13 PASS / 1 WARN / 1 FAIL, with user-approved length exception (1415 narrative words vs 2000 floor), shorter paragraph rhythm and unnumbered headings. Dosi emphasis retained as reviewed; automatic share metric counts Datus only.
- Key sources: https://research.ibm.com/publications/conversational-bi-an-ontology-driven-conversation-system-for-business-intelligence-applications; https://dosi.datus.ai/; https://dosi.datus.ai/agents/; https://dosi.datus.ai/connectors/
- Internal links added: what-is-agentic-analytics, what-is-semantic-layer, why-text-to-sql-fails-without-a-semantic-layer, semantic-layer-in-the-agent-loop; reciprocal FROM what-is-agentic-analytics; glossary anchor conversational-bi.
- Glossary updated: yes — new conversational-bi term with article link, EN and ZH; glossary dates and marketing BUILD_DATE updated.
- Category: Agentic Analytics
- Images: /images/what-is-conversational-bi/dosi-shared-definitions.svg (repo-native vector, alt text and caption).
- PR: https://github.com/Datus-ai/Datus-website/pull/93   Status: open
- Date: 2026-10-12
- Validation: full build and generated HTML metadata/Article/FAQPage/BreadcrumbList, 5 FAQ entries, links, diagram, sitemap and English-only blog verified; browser preview checked. Content and diagram approved by Joanna before submission.

### ontology-for-ai-agents-five-approaches
- Title: Ontology for AI Agents: Five Approaches to Business Context
- Refreshed 2026-12-18: Explain what an ontology is and why agents need one. Use the Lakeshore Retail freezer diagram to compare the four related concepts after the industry discussion. Keep the Acme procurement example for the five-approach walkthrough. Link the guide from both versions of the ontology solution page.
- Target keyword: ontology for AI agents
- Angle: five architecture approaches differ in where business meaning lives; use a wrong-answer procurement scenario to decide which layer to fix.
- Source direction: operator-provided Medium essay by Joanna He, repurposed for Datus with updated sourcing and brand visuals.
- Article type: Research
- Investment Score: n/a (operator-directed port)   Gate A: KEEP — a five-approach landscape and selection guide, distinct from the site's ontology definition and semantic-layer comparison posts.
- Audit: 82/100, grade A; automated 12 pass / 2 justified warnings / 0 fail.
- Key sources: https://ossie.apache.org/; https://docs.snowflake.com/en/user-guide/views-semantic/semantic-view-yaml-spec; https://docs.databricks.com/aws/en/uc-semantics/metric-views/yaml-reference; https://www.w3.org/TR/owl-primer/; https://www.palantir.com/docs/foundry/ontology
- Internal links added: what-is-ontology, what-is-semantic-layer, semantic-layer-vs-ontology, from-semantic-layer-to-ontology, semantic-layer-based-ontology, first-native-apache-ossie-engine; reciprocal from what-is-ontology.
- Glossary updated: no — no matching glossary term.
- Category: Semantic Layer
- Images: four original SVGs in blog/public/images/ontology-for-ai-agents-five-approaches/.
- PR: https://github.com/Datus-ai/Datus-website/pull/99   Status: open
- Date: 2026-10-15
- Refreshed: 2026-11-20 — local draft on `codex/refresh-ontology-ai-agents`, based on main `6d285a4`. Operator-supplied query data guided the definition-first TL;DR, explicit ontology definition, procurement workflow checks, agent-ontology and prebuilt-industry-model FAQ, revised description, and closing Datus Studio/demo CTA. Preserved title, URL, author, publication date, hiring hook, expert viewpoints, and five-approach framework. Excluded the unrelated Tortus query. Verified new product claims against semantic-modeling, OntologyAnalyst, and DOSI documentation; retained the experimental ontology qualification and licensing distinction. Full build/SEO checks and desktop/mobile light/dark checks passed; automated editorial check: 11 pass / 3 justified warnings / 0 fail (ported byline and existing evidence/internal-link density). Follow-up: shortened the Datus section to a high-level positioning/idea summary with demo and Studio links, and moved it before Conclusion. Refresh PR: https://github.com/Datus-ai/Datus-website/pull/148 — open; pushed for operator review, not merged or published.

### apache-ossie-converters
- Title: Apache Ossie Converters: YAML to dbt, Cube and More
- Refreshed 2026-12-21: Added the full Omni Sales YAML, a model diagram and links to the matching Converter example and separate Playground workflow.
- Target keyword: Apache Ossie converters (Ossie YAML converter, semantic model converter, Ossie to dbt, Ossie to Cube, Ossie to Snowflake)
- Angle: choose exports by their artifact contract; reproduce three pinned Apache fixtures, distinguish offline conversion checks from destination import/execution, and retain source/options/results for upgrades. Conversion workflow spoke, distinct from the OSI definition hub and semantic-model-examples.
- Source direction: operator-specified; title and slug selected by Arno; added to the existing converter PR.
- Article type: Tutorial
- Investment Score: 4.2 (demand 2, relevance 5, differentiation 5, evidence 5, shelf life 4; qualitative demand estimate, no volume data)   Gate A: KEEP — distinct export intent, reproducible cases, clear OSI hub relationship.
- Audit: 85.5/100, grade A (subjective editorial assessment); P0 and P1–P3 PASS; automated check 14 PASS / 0 WARN / 0 FAIL.
- Key sources: https://github.com/apache/ossie/blob/main/core-spec/spec.md; https://github.com/apache/ossie/blob/main/converters/README.md; https://github.com/apache/ossie/blob/main/converters/dbt/README.md; https://github.com/apache/ossie-converters; pinned NVIDIA fixture at eabe562128c4fe2ca4ec30780fa743317ca8a81e. Hosted catalog/options and three real studio-dev conversion outcomes checked 2026-10-15.
- Internal links added: open-semantic-interchange-osi, semantic-model-examples, osi-vs-metricflow, apache-ossie-dosi-quickstart; reciprocal FROM open-semantic-interchange-osi and semantic-model-examples; bidirectional tool-page link in both locales (blog remains English only).
- Glossary updated: no — this is a conversion tutorial, not a new glossary term; existing definition ownership remains with canonical articles.
- Category: Semantic Layer
- PR: https://github.com/Datus-ai/Datus-website/pull/100   Status: open
- Date: 2026-10-15
- Validation: full build (104 posts), scoped converter typecheck and 40 checks; desktop/mobile and JavaScript-disabled rendering; Article/FAQPage/BreadcrumbList, five FAQ entries, canonical, internal links, sitemap and English-only blog verified. Production converter API deployment remains a prerequisite recorded in the PR.

### business-glossary-vs-semantic-layer
- Title: Business Glossary vs Semantic Layer: From Terms to SQL
- Refreshed 2026-12-18: Clarified the difference between defining a customer and counting distinct customer IDs.
- Target keyword: business glossary vs semantic layer (business glossary, glossary to metric, semantic model)
- Angle: an approved active-paying-customer term becomes a query contract with source mapping, population, time window, distinct grain, illustrative SQL, and a hand-checked answer. Distinct from the semantic-layer definition and runnable Ossie model tutorial.
- Source direction: operator-approved next topic from the Datus.ai / Dosi content strategy, following the DOSI 0.1.13 and Datus Agent 0.4.3 release post.
- Article type: GlossaryComparison
- Investment Score: 4.6 (demand 3, relevance 5, differentiation 5, evidence 5, shelf life 5)   Gate A: KEEP — distinct comparison intent and concrete tested handoff; direct comparison query volume unmeasured.
- Audit: 87/100, grade A; automated 15 pass / 0 warn / 0 fail; P0 PASS.
- Key sources: https://www.collibra.com/blog/what-is-a-business-glossary; https://www.collibra.com/blog/what-is-a-semantic-layer-how-shared-business-meaning-powers-better-ai-and-analytics; https://docs.datus.ai/dev/knowledge_base/semantic_model/; https://docs.datus.ai/dev/knowledge_base/metrics/; https://dosi.datus.ai/; https://ossie.apache.org/
- Internal links added: what-is-semantic-layer, what-is-semantic-model, semantic-model-examples, why-text-to-sql-fails-without-a-semantic-layer, what-is-data-catalog; reciprocal from what-is-semantic-layer.
- Glossary updated: yes — new Business Glossary term in English and Chinese, linked to this comparison post.
- Category: Semantic Layer
- Images: original SVG cover in blog/public/images/business-glossary-vs-semantic-layer/.
- PR: https://github.com/Datus-ai/Datus-website/pull/103   Status: merged
- Date: 2026-10-16

- Validation: full build, desktop/mobile preview, no horizontal overflow or console errors, SQL fixture returns one, both glossary locales and sitemap verified.

### dosi-datus-agent-level-of-detail
- Title: DOSI 0.1.13 + Datus Agent 0.4.3: Getting the Level of Detail Right
- Target keyword: level of detail (DOSI LOD calculations, semantic layer grain)
- Angle: the DOSI 0.1.13 and Datus Agent 0.4.3 releases explain how D-LOD makes calculation grain explicit, with examples across user activity, alerts, cohorts, detail rows, and conformed axes.
- Source direction: operator-provided Google Doc https://docs.google.com/document/d/1ilEe4TepsJeggIODolKjTAPI_voOp5MYX5sZCEvZ_Jc/edit?usp=sharing (unpublished release draft); original prose and six diagrams retained with light factual edits.
- Article type: Product
- Investment Score: n/a (operator-directed port)   Gate A: KEEP — distinct product releases from September's agent-loop update.
- Audit: 84/100, grade A; automated 13 pass / 1 title-length warn / 0 fail.
- Key sources: https://dosi.datus.ai/release-notes/#0113; https://dosi.datus.ai/datus-extensions/#d-lod; https://github.com/Datus-ai/Datus-agent/releases/tag/v0.4.3; https://github.com/apache/ossie/blob/main/core-spec/spec.md
- Internal links added: semantic-layer-in-the-agent-loop, what-is-semantic-model, semantic-model-examples, dosi-mcp-semantic-layer-for-agents, open-semantic-interchange-osi; reciprocal from semantic-layer-in-the-agent-loop.
- Glossary updated: no — no matching term.
- Category: Releases
- Images: six PNGs in blog/public/images/dosi-datus-agent-level-of-detail/ (updated cover plus five explanatory figures).
- PR: https://github.com/Datus-ai/Datus-website/pull/102   Status: merged
- Date: 2026-10-16

### convert-semantic-models-to-ossie
- Title: Convert Semantic Models to Ossie: Cube, dbt and More
- Target keyword: convert semantic models to Ossie (Apache Ossie import, Cube to Ossie, dbt to Ossie, Omni to Ossie, Power BI to Ossie)
- Angle: import a complete dependency bundle or compiled semantic artifact, then review native-language diagnostics and retain a source/snapshot/result/reconciliation acceptance record. Companion to the existing export tutorial; does not redefine the OSI hub.
- Source direction: operator-specified; ships with the bidirectional website workbench.
- Article type: Tutorial
- Investment Score: 4.2 (demand 2 / relevance 5 / differentiation 5 / evidence 5 / shelf life 4; qualitative demand estimate)   Gate A: KEEP — distinct inbound conversion intent with reproduced positive/negative bundle cases.
- Audit: 87.7/100, grade A (subjective editorial assessment); P0 and P1–P3 PASS; automated 13 PASS / 1 justified WARN / 0 FAIL. Eight source links retained to substantiate distinct platform contracts and source migration.
- Key sources: https://github.com/apache/ossie/blob/main/converters/cube/README.md; https://github.com/apache/ossie/blob/main/converters/dbt/README.md; https://docs.getdbt.com/reference/artifacts/sl-manifest; https://github.com/apache/ossie/blob/main/converters/omni/README.md; https://github.com/apache/ossie/blob/main/converters/microsoft/README.md; https://cube.dev/blog/introducing-apache-ossie-integration; https://github.com/apache/ossie-converters
- Internal links added: apache-ossie-converters, open-semantic-interchange-osi, dbt-semantic-layer-metricflow, apache-ossie-dosi-quickstart, semantic-model-examples; reciprocal FROM apache-ossie-converters; tool page links to the new post in both locales.
- Glossary updated: no — conversion tutorial; existing definition ownership is unchanged.
- Category: Semantic Layer
- PR: https://github.com/Datus-ai/Datus-website/pull/105   Status: open
- Date: 2026-10-19
- Validation: 56 converter checks, scoped TypeScript, full build (107 posts), prerender/canonical/hreflang/sitemaps, Article/FAQPage/BreadcrumbList, English-only blog, reciprocal links; 57 browser assertions and 18 screenshots against the production website build with real local SaaS/backend conversion via a documented transport bridge. studio-dev import catalog still returned 404; prior converter/backend/SaaS deployments are prerequisites, with an unavailable/retry UI rather than a production-readiness claim.

### what-is-entity-attribute-value-model
- Title: Entity-Attribute-Value (EAV) Model: Examples and Tradeoffs
- Refreshed 2026-12-18. Moved the five-row EAV example to the introduction and paired row and customer counts.
- Target keyword: entity-attribute-value model (EAV pattern, EAV database design, EAV analytics)
- Angle: distinguish flexible attribute-row storage from analytical entity grain with a verified five-rows/three-customers SQL fixture, then show the typed, tested handoff into a semantic model.
- Source direction: saved Cube keyword plan; distinct Semantic Layer spoke following business-glossary-vs-semantic-layer.
- Article type: GlossaryTerm
- Investment Score: 4.4 (demand 4, relevance 4, differentiation 5, evidence 4, shelf life 5)   Gate A: KEEP — distinct database-design intent and a reproducible analytics/agent example.
- Audit: 86/100, grade A; automated 15 pass / 0 warn / 0 fail; P0 PASS.
- Key sources: https://mariadb.com/docs/server/ha-and-performance/optimization-and-tuning/optimizing-tables/entity-attribute-value-implementation; https://docs.cube.dev/recipes/data-modeling/entity-attribute-value; https://www.postgresql.org/docs/current/datatype-json.html; https://docs.datus.ai/dev/knowledge_base/semantic_model/
- Internal links added: what-is-semantic-model, what-is-semantic-layer, what-is-schema-linking, semantic-model-examples; reciprocal from semantic-model-examples.
- Glossary updated: yes — Entity-Attribute-Value (EAV) in English and Chinese, linked to this post.
- Category: Semantic Layer
- PR: https://github.com/Datus-ai/Datus-website/pull/106   Status: merged
- Date: 2026-10-19

### composable-analytics-agent-built-dashboards
- Title: Composable Analytics: Agent-Built Views, Governed Metrics
- Target keyword: composable analytics (agent-built dashboards, governed metrics)
- Angle: reusable metric definitions and query interfaces let agents compose fit-for-purpose views while persistent dashboards retain a role in monitoring and approved reporting.
- Source direction: operator-specified companion article to the dashboard debate; distinct architecture-first intent.
- Article type: GlossaryTerm
- Investment Score: n/a (operator-directed)   Gate A: KEEP — distinct definition and architecture intent.
- Audit: automated 15 pass / 0 warn / 0 fail.
- Key sources: https://docs.datus.ai/dev/subagent/gen_visual_dashboard/; https://www.sisense.com/whitepapers/guide-to-composable-analytics-five-critical-capabilities/; https://dosi.datus.ai/rest-api/
- Internal links added: what-is-headless-bi, what-is-agentic-analytics, what-is-semantic-layer, is-the-dashboard-dead; reciprocal from what-is-headless-bi.
- Glossary updated: yes — Composable Analytics in English and Chinese.
- Category: Agentic Analytics
- PR: https://github.com/Datus-ai/Datus-website/pull/108   Status: open
- Date: 2026-10-19

### is-the-dashboard-dead
- Title: Is the Dashboard Dead?
- Target keyword: is the dashboard dead (agent-generated dashboards)
- Angle: dashboards remain useful as visual answers; agents change the authoring workflow, while semantic definitions and publication checks keep the result trustworthy.
- Source direction: operator-specified companion opinion article; distinct workflow and evaluation intent.
- Article type: Research (closest available template for an opinion-led analysis)
- Investment Score: n/a (operator-directed)   Gate A: KEEP — distinct answer to the dashboard-debate query.
- Audit: automated 14 pass / 0 warn / 0 fail.
- Key sources: https://docs.datus.ai/dev/subagent/gen_visual_dashboard/; https://www.linkedin.com/posts/atikantjain_accessanalytic-agenticai-powerbi-activity-7495456988995170304-df4L; https://www.reddit.com/r/BusinessIntelligence/comments/1qulihh/anyone_else_seeing_fewer_dashboard_requests_this/
- Internal links added: composable-analytics-agent-built-dashboards, what-is-headless-bi, what-is-agentic-analytics, what-is-conversational-bi.
- Glossary updated: no — no dedicated glossary term.
- Category: Agentic Analytics
- PR: https://github.com/Datus-ai/Datus-website/pull/108   Status: merged
- Date: 2026-10-19
- Refreshed: 2026-10-20 — retargeted the existing URL to "AI dashboard" with a definition, search-intent FAQ, and an after diagram that locates the AI agent, semantic model, and query runtime; audit 14 pass / 0 warn / 0 fail. PR: https://github.com/Datus-ai/Datus-website/pull/110 (open).

### row-level-security-ai-analytics
- Title: Row-Level Security for AI Analytics: A Practical Guide
- Refreshed 2026-12-18. Compared per-user policy enforcement and added a two-account test.
- Target keyword: row-level security for AI analytics
- Angle: a reviewed metric can serve several roles, but each read must use the authenticated caller's row scope before aggregation; Studio SQL and DOSI metric paths require separate checks.
- Source direction: operator-specified security topic and retailer example.
- Article type: Tutorial
- Investment Score: n/a (operator-directed)   Gate A: KEEP — distinct implementation and evaluation intent within the AI analytics cluster.
- Audit: automated 14 pass / 0 warn / 0 fail; manual claim and diagram review completed, no numerical score assigned.
- Key sources: https://datus.ai/security/; https://docs.datus.ai/latest/configuration/sql_policy/; https://docs.snowflake.com/en/user-guide/security-row-intro; https://docs.cloud.google.com/bigquery/docs/row-level-security-intro; https://aws.amazon.com/blogs/machine-learning/multi-tenant-llm-analytics-with-row-level-security-how-we-built-a-secure-agent-on-aws/.
- Internal links added: what-is-semantic-layer, what-is-conversational-bi, what-is-headless-bi, enterprise-data-engineering-agent, security.
- Glossary updated: no — no dedicated glossary term.
- Category: Agentic Analytics
- PR: https://github.com/Datus-ai/Datus-website/pull/136   Status: merged
- Date: 2026-11-09

- Refreshed: 2026-12-06 — updated Studio SQL Policy coverage, shared SQL/metric row rules, column masking, publication policy modes, and live-versus-snapshot sharing. Replaced the implementation diagram with desktop and mobile versions; original URL, title, author, and publication date retained.

### validate-business-rules-ai-agents
- Title: How AI Agents Validate Business Rules Before Acting
- Refreshed 2026-12-18: Added three pre-action checks for a delivery credit, covering eligibility, duplicates and missing evidence.
- Target keyword: AI agent business rule validation
- Angle: distinguish metric definitions, observed patterns, and action rules; use a fictional Northstar example to explain Datus-assisted modeling, reference comparisons, investigation, and human approval.
- Source direction: operator-specified topic and LinkedIn discussion; operator-approved concise overview without detailed UI or CLI instructions.
- Article type: Product (educational overview)
- Investment Score: n/a (operator-directed)   Gate A: KEEP — distinct validation and governed-reuse question, complementary to row-level security.
- Audit: manual 85/100, grade A; automated 10 pass / 1 warn / 0 fail; title length warning retained. Concise length and product-share exceptions approved by the operator. Production build and SEO checks pass.
- Key sources: https://www.linkedin.com/feed/update/urn:li:activity:7523175743628075008/; https://www.microsoft.com/en-us/research/publication/a-dirty-dozen-twelve-common-metric-interpretation-pitfalls-in-online-controlled-experiments/; https://docs.datus.ai/0.4/subagent/semantic_modeling/; https://docs.datus.ai/0.4/subagent/ask_metrics/. Studio behavior and simulated UI checked against Datus SaaS source.
- Internal links added: semantic-layer-vs-ontology, semantic-model-examples, row-level-security-ai-analytics, what-is-agentic-analytics; reciprocal from row-level-security-ai-analytics.
- Glossary updated: no — specific validation question rather than a standalone glossary term.
- Category: Agentic Analytics
- PR: https://github.com/Datus-ai/Datus-website/pull/138   Status: open
- Date: 2026-11-10

### data-lineage-ai-analytics
- Title: Data Lineage for AI Analytics: From Answers to Sources
- Refreshed 2026-12-21: Showed how Datus maps metric dependencies and how to check a returning-customer calculation against order history.
- Target keyword: data lineage for AI analytics (data lineage, AI data lineage, metric lineage)
- Angle: distinguish a model's source dependencies from pipeline history and the record of a particular query; show how to review a completed-revenue answer against its definition and six source orders.
- Source direction: operator-selected from Nov 10 OpenSEO shortlist; applied overview for readers evaluating Datus, without detailed UI or CLI instructions.
- Article type: Product (educational overview)
- Investment Score: n/a (operator-selected)   Gate A: KEEP — no existing blog owns the answer-to-metric-to-source topic; complements rule validation and row-level security.
- Audit: manual P0 PASS, 85/100 grade A; blog checker 12 pass / 1 warn / 0 fail. Warning is the downloadable seed SQL URL, verified as a built asset and HTTP 200. Full production build and SEO checks pass; 330 completed revenue, 430 all-order total and four completed orders recalculated from the existing sample. Concise overview approved by the operator for merge on 2026-11-10.
- Key sources: https://openlineage.io/docs/spec/facets/; https://openlineage.io/docs/spec/facets/dataset-facets/column_lineage_facet/; https://dosi.datus.ai/lineage/. Studio claims checked against Datus-saas origin/main bf8b79f, docs/studio/semantic-explorer.md.
- Internal links added: semantic-model-examples, validate-business-rules-ai-agents, row-level-security-ai-analytics, what-is-data-catalog, solutions/semantic-layer; reciprocal from validate-business-rules-ai-agents.
- Glossary updated: yes — existing Data Lineage entry links to this post; English-only blog URL inherited by Chinese glossary.
- Category: Agentic Analytics
- PR: https://github.com/Datus-ai/Datus-website/pull/139   Status: merged (operator-authorized squash merge)
- Date: 2026-11-10

### sql-to-business-metrics
- Title: From Existing SQL to Reusable Business Metrics
- Refreshed 2026-12-18. Added three reusable SQL patterns and a two-month revenue check.
- Target keyword: SQL to semantic model; reusable business metrics. Exact-query demand unconfirmed; product education, no volume claim.
- Angle: preserve a chosen SQL calculation, distinguish metric meaning from report scope, compare full reference results, reuse saved metrics.
- Article type: Product educational overview; operator-selected; Gate A KEEP, distinct from semantic-model syntax examples and business-policy validation.
- Implementation sources: Datus-agent 46ca6abef989e667368e6b9a4146c0e9f39d23f5 semantic modeling prompt/node, semantic_verification_tools, Ask Metrics docs; SaaS semantic modeling input and Semantic Explorer docs.
- Verification: illustrative model validates on DOSI 0.1.11. PostgreSQL-target compiled SQL executed unchanged in SQLite, reference and model match for October (North210/South90) and November (North60/South35). Not a live Studio test or Agent-generation transcript.
- Internal links: solutions/semantic-layer, semantic-model-examples, validate-business-rules-ai-agents, data-lineage-ai-analytics; reciprocal from semantic-model-examples.
- Category: Semantic Layer
- PR: https://github.com/Datus-ai/Datus-website/pull/141. Status: open; operator-authorized submission on 2026-11-11.
- Date: 2026-11-10

### snowflake-business-ontology-vs-databricks-genie-ontology
- Title: Snowflake Business Ontology vs. Databricks Genie Ontology
- Refreshed 2026-12-18: Clarify the Genie Ontology name change and compare the data model and context used for net sales. Update release notes, FAQ, and diagram labels.
- Target: Snowflake Business Ontology; Databricks Genie Ontology. Exact query demand unconfirmed; timely product evaluation.
- Angle: Nov3/Nov11 announcements through authority, calculation, permissions, external access and portable artifacts; compare handoffs rather than generic ontology definitions.
- Type: Comparison, concise buyer overview (operator readability preference); Gate A KEEP, different from five-approach landscape and warehouse integration pages.
- Sources: official announcements/docs/engineering material checked Nov12; Datus-agent bb23cdc0210f8b688d9e5cf9b72462633dbbb6d2; DOSI agents/extensions docs. Availability: Snowflake private preview/public preview soon; Genie GA with component exceptions.
- Checks: full production build/SEO suite PASS (117 articles); desktop and 390px mobile checked, images loaded and no mobile page overflow. Post checker 10 pass/2 justified warnings/0 fail. Descriptive closing heading and ten primary-source links after the operator-requested warehouse-specific revision. Not a hands-on platform benchmark. No universal approval or semantic portability claim.
- Category: Semantic Layer. Reciprocal link from ontology-for-ai-agents-five-approaches; no glossary reassignment. Three original SVGs include the operator-requested Datus-fit architecture and warehouse-specific scenario revision.
- PR: https://github.com/Datus-ai/Datus-website/pull/142. Status: open; operator-approved submission on 2026-11-12.
- Date: 2026-11-12

### dosi-semantic-layer-northstar-example
- Title: DOSI Semantic Layer Example: Who Qualifies for Premier?
- Target keyword: DOSI semantic layer example; exact-query search volume not established.
- Angle: Shao announcement business story with a downloadable synthetic retail fixture, independently reconciled customer eligibility and controlled A/B thresholds.
- Source direction: operator-specified implementation proof following AI visibility audit.
- Article type: Tutorial adapted to story-led product education at operator request; concise prose and unnumbered headings intentional.
- Gate A: KEEP — original executable fixture and distinct intent from the existing orders/MCP quickstart. No formal investment or numerical editorial score assigned.
- Audit: full production build and final SEO suite PASS; 1440/390px rendered one H1, no overflow or page errors. Source-only H1 checker false positive; download warnings checked as 200. Narrative length below tutorial floor accepted by operator's story/readability instruction.
- Verification: DOSI 0.1.13, DuckDB 1.5.6, PyYAML 6.0.3, Python 3.12.14 on macOS ARM64. Nine verification groups pass; fresh ZIP extraction, checksum check, seed and verification pass with existing pinned environment. No fresh dependency installation, cloud or MCP-client test. Cohort summary explicitly DuckDB around DOSI-selected customer SQL.
- Key sources: https://dosi.datus.ai/python/ ; https://dosi.datus.ai/semantics/ ; https://dosi.datus.ai/reference/ontology/ ; Shao announcement R56 English subtitles and synthetic Northstar source project.
- Internal links added: semantic-model-examples, apache-ossie-dosi-quickstart, why-osi-needs-execution-engine, Apache Ossie pillar, ontology and semantic-layer solutions; reciprocal from quickstart and both localized semantic-layer evidence blocks.
- Glossary updated: no — implementation spoke, no canonical definition reassignment.
- Category: Semantic Layer.
- PR: https://github.com/Datus-ai/Datus-website/pull/144. Status: open.
- Date: 2026-11-13.

### html-dashboard-data-permissions
- Title: HTML Dashboards: Who Owns the Data and Permissions?
- Refreshed 2026-12-18: Show what changes when the same sales dashboard is delivered as a file or served to a signed-in viewer. Preserve the existing permissions example.
- Target keyword: HTML dashboard; AI dashboard security; dashboard permissions. Exact keyword demand not newly measured.
- Angle: IT centrally governs supported live SQL/metric reads while business users generate HTML interfaces; separate authenticated iframe/viewer policy from static snapshot distribution.
- Source direction: operator-provided Reddit discussions and explicit request to inspect built-in Datus row/column policies.
- Article type: Product educational overview.
- Investment Score: n/a (operator-selected). Gate A: KEEP — operational/permission handoff, distinct from dashboard authoring and composable analytics.
- Audit: manual P0 PASS,85/100 grade A; automated14 PASS/0 WARN/0 FAIL; full build and SEO checks PASS; desktop/mobile preview and both SVGs checked. Operator approved PR submission; no live multi-user security assessment.
- Key sources: r/PowerBI 1xs97e4 and implementation comment19sekobyss8w2; official gen_visual_dashboard/gen_visual_report docs; SaaS1b916d5 SQL Policy docs/context service/viewer/embedded login; Agent bb23cdc PolicyMetricExecutor/runtime. Research notes kept outside tracked post source.
- Internal links added: is-the-dashboard-dead, sql-to-business-metrics, validate-business-rules-ai-agents, row-level-security-ai-analytics, data-lineage-ai-analytics, solutions/ai-bi; reciprocal from is-the-dashboard-dead.
- Glossary updated: no — specific implementation and evaluation question, not a new glossary definition.
- Category: Agentic Analytics.
- PR: https://github.com/Datus-ai/Datus-website/pull/143. Status: open, branch codex/blog-html-dashboard-data-permissions.
- Date: 2026-11-13

### ai-analytics-roi
- Title: AI Analytics ROI: Metrics and Two Worked Examples
- Refreshed 2026-12-18: Added a decision-rate example and a product analytics calculation that isolates the benefit of finding a problem earlier.
- Target keyword: AI analytics ROI; how to measure AI ROI; AI return on investment; AI productivity metrics. OpenSEO US-English checked 2026-11-16: primary volume unknown (no row); broad AI ROI 590/KD27, not a traffic forecast.
- Angle: measure the complete path from first answer to usable finding, including verification, rework, unsuccessful attempts and setup; distinguish investigative leads from decisions. Fictional Northstar sales-decline example and explicitly hypothetical ROI calculation, not a timed benchmark. SEO revision moves formula, cost scope, worked example and pilot measures before product details.
- Source direction: operator-selected, based on the supplied r/analytics discussion.
- Article type: Research (practical measurement guide).
- Investment Score: 4.2; Gate A: KEEP — separate intent from business-rule approval, model lineage and HTML dashboard permissions.
- Audit: 86/100, grade A; P0 PASS. Automated checks: 13 pass, 3 warnings, 0 failures. Warnings: descriptive closing heading; verified downloadable CSV route; extra primary-source links retained for traceability.
- Key sources: reddit.com/r/analytics/comments/1xwme8q/; arxiv.org/html/2309.10947v2; arxiv.org/abs/2608.08709; docs.datus.ai/0.4/subagent/ask_metrics/; dosi.datus.ai/query/; dosi.datus.ai/lineage/.
- Implementation evidence: Datus-agent a2a21d5d7a6037502b7c9f0b7fbba9266d3ff217, AskMetrics docs/prompts, semantic modeling docs, semantic_verification_tools.py and attribution query rules. Reviewed source, not a live SaaS test. AskMetrics response does not return raw SQL; engine inspection is a separate surface.
- Internal links added: /solutions/ai-bi/, sql-to-business-metrics, data-lineage-ai-analytics, validate-business-rules-ai-agents. Reciprocal links from the last two.
- Assets: authored SVG cover + PNG social cover, desktop/mobile workflow SVGs, blank CSV pilot worksheet; blog-local assets only.
- Glossary updated: no — no matching term; no existing glossary destination changed.
- Category: Agentic Analytics.
- PR: https://github.com/Datus-ai/Datus-website/pull/145. Status: open; operator-approved submission on 2026-11-16; not merged.
- Branch: codex/blog-ai-analytics-roi; based on main fc5ca7e9fff4c7e82d40895d1c90cd766edbecf6.
- Preview: http://127.0.0.1:4215/blog/ai-analytics-roi/
- Date: 2026-11-16.

### data-context-layer-evaluation
- Title: Data Context Layer: Five Checks Before You Buy
- Refreshed 2026-12-18: Turned the five evaluation checks into questions a buyer can ask using the six-customer example.
- Target keyword: data context layer; evaluation intent. Exact-query demand unknown; broader context layer and context layer for AI estimates are not a buyer-traffic forecast.
- Angle: An inspectable buyer demo using two legitimate customer definitions, an independently checked synthetic fixture, a controlled rule change and explicit access/export boundaries.
- Source direction: operator-requested next post from social-listening backlog; Jessica Talisman's inspectability questions.
- Article type: Research.
- Investment Score: 4.4/5 (demand 2, fit 5, differentiation 5, evidence 5, durability 5). Gate A: KEEP — buyer evaluation and reproducible evidence package, distinct from concept definitions and Datus implementation guides.
- Audit: manual P0 and Research gates PASS, 86/100 grade A; editorial checker 14 PASS / 2 WARN / 0 FAIL. Full build and SEO suite PASS; 1440/768/390px and dark-mobile preview, internal links, images, ZIP and six reference checks verified. Warnings: descriptive conclusion heading intentional; example download confirmed 200. No live Datus or authorization assessment.
- Key sources: https://jessicatalisman.substack.com/p/context-layers-from-first-principles ; https://docs.datus.ai/0.4/subagent/semantic_modeling/ ; https://dosi.datus.ai/agents/ ; https://dosi.datus.ai/datus-extensions/ ; Datus-saas f73fb2f built-in SQL Policy and Metrics Editor source/docs, Datus-agent a2a21d5 source.
- Internal links added: validate-business-rules-ai-agents, html-dashboard-data-permissions, row-level-security-ai-analytics, dosi-semantic-layer-northstar-example, solutions/semantic-layer; reciprocal from context-engine-data-engineering-agent-accuracy and ontology-for-ai-agents-five-approaches.
- Glossary updated: no — evaluation spoke, not a new canonical definition.
- Category: Why context is everything.
- PR: https://github.com/Datus-ai/Datus-website/pull/146. Status: open; operator-approved submission on 2026-11-17. Branch: codex/blog-data-context-layer-evaluation, rebased on main 49bba57. Full build and desktop/tablet/mobile preview rechecked after rebase.
- Date: 2026-11-16.

### agent-memory-approved-metrics
- Title: When Agent Memory Conflicts with Approved Metrics
- Target: agent memory + approved business metrics. Reused Nov12 OpenSEO broad head term 1600/month, KD38; exact long-tail volume unknown. No new paid queries or cloud report writes.
- Angle: after a policy changes, distinguish shared approval, project adoption, query execution and old-report review. Complements initial rule validation and SQL-to-metric authoring.
- Type: Research / practical product education; Gate A KEEP by refreshing existing unpublished draft. User preferences: concise prose TL;DR, unnumbered headings, business problem before Datus, no click-by-click tutorial.
- Sources checked Nov17: Perplexity Nov6 changelog; AskMetrics, memory-organization and HTML dashboard docs; Datus-agent 43b40d54530499d68e06989dd2b735960fba65d6; Datus-saas 175ade478bd645afc1a04237e9b7819638c9c3f0 Metrics Editor and Semantic Hub docs/services. Hub review/merge/pull is permission/deployment dependent; no automatic global memory invalidation or consumer-copy refresh claim.
- Proof: fictional Northstar totals legacy570/prospective470/restated270. DOSI0.1.11 validation and compilation; emitted PostgreSQL-target SQL executed unchanged in SQLite; independent reference plus effective-boundary/null-refund/exclusive-quarter checks pass. Not a live Studio/Agent/Hub or PostgreSQL integration test.
- Category: Agentic Analytics; reciprocal body link from validate-business-rules-ai-agents. No glossary reassignment.
- Assets: Inter-rendered PNG cover plus SVG source; desktop/mobile workflow SVGs; downloadable fixture ZIP with model, seed, reference, verification script and results.
- Checks: editorial 14 pass / 1 download-route warning / 0 fail; full build/SEO checks pass for 122 articles. Desktop/tablet/mobile/dark preview, image loading and all local links including ZIP verified. Manual audit 86/100, P0 PASS. Browser evidence /tmp/datus-agent-memory-qa/results.json; local research output/agent-memory-approved-metrics-research.md.
- PR: https://github.com/Datus-ai/Datus-website/pull/147. Status: open; operator-approved submission on 2026-11-17. Branch: codex/blog-agent-memory-approved-metrics; based on main 356c429, which includes PR146.
- Date: 2026-11-17

### agentic-analytics-platforms
- Title: 5 Agentic Analytics Platforms Compared by Use Case
- Refreshed 2026-12-18: Added a five-platform shortlist by team workflow with one concrete trial task per platform.
- Target keyword: agentic analytics platforms; agentic analytics tools; agentic analytics software
- Angle: compare the complete lifecycle of a fictional net-sales investigation across definitions, permissions, evidence and outputs; platform profiles distinguish documented behavior from proposed trial checks. No measured cross-vendor rankings.
- Source direction: operator-approved Cube SEMrush keyword clustering, 2026-11-20. Platform 140/KD30, tools 110/KD29, software 70/KD29; variants not summed; pasted source market/date unspecified.
- Article type: ToolsList
- Investment Score: 4.2 (demand 3, relevance 5, differentiation 4, evidence 5, shelf life 4)   Gate A: KEEP — commercial analytics-platform evaluation distinct from the existing category definition, semantic-layer tools list and data-engineering-agent list.
- Audit: 85/100, grade A; automated 13 pass / 1 justified warning / 0 fail. Source count exceeds default to substantiate five product profiles. Full build/SEO checks passed for 78 marketing routes and 123 articles; desktop/mobile light/dark checks passed. No broken article images or internal destinations; 5 FAQ entries and tagged Studio CTA verified.
- Key sources: https://cube.dev/product/ai-context-layer; https://learn.hex.tech/docs/explore-data/threads; https://help.sigmacomputing.com/docs/create-and-manage-data-models; https://www.sigmacomputing.com/product/ai; https://docs.thoughtspot.com/cloud/26.10.0.cl/spotter-enable; https://docs.thoughtspot.com/cloud/26.10.0.cl/spotter-data-handling; https://docs.datus.ai/0.4/subagent/semantic_modeling/; https://dosi.datus.ai/agents/
- Internal links added: what-is-agentic-analytics, row-level-security-ai-analytics, html-dashboard-data-permissions, data-context-layer-evaluation, solutions/ai-bi; reciprocal from what-is-agentic-analytics.
- Glossary updated: no — preserve the definition article as the glossary target.
- Category: Agentic Analytics
- Images: original cover.svg + 1200x630 cover.png (58 KB) and evaluation-boundaries.svg under blog/public/images/agentic-analytics-platforms/.
- PR: https://github.com/Datus-ai/Datus-website/pull/149   Status: open; operator review pending; not merged or published.
- Date: 2026-11-20
- Review revision: followed operator-requested definition → architecture/components → market platforms → implementation challenges → evaluation structure. Added sourced Reddit user/evaluator accounts for Cube, Hex, Sigma and ThoughtSpot, plus Tim Ngwena’s LinkedIn workflow perspective. Anonymous identities unverified; older comments labeled; no independent Datus testimonial located in the bounded search and none fabricated. Automated check remains 13 pass / 1 justified source-count warning / 0 fail.
- Architecture visual / SEO review: 2026-11-20 — added responsive core-architecture desktop/mobile SVGs under the architecture section. Blog rebuild and SEO checks pass; 13 editorial checks pass, one source-density warning retained for operator-requested platform/user citations. Three tables (one catalogue), five FAQ items, single H1, canonical, article dates and sitemap verified. Desktop/mobile light/dark diagram selection and no page overflow verified. Manual audit 86/100, grade A; source-count exception documented.


## Semantic Layer Requirements: A Real Running Data Example
- Slug: semantic-layer-requirements
- Primary keyword: semantic layer requirements
- Type: Tutorial; operator-authored real running-data case, Joanna He byline.
- Scope: metric contracts, source grain, weighted aggregation, independent checks, consumer reuse, and coaching boundaries. Distinct from the retail semantic-model-examples tutorial.
- Source: operator HTML draft and Hangzhou presentation, slide 15; public joannahe/AI-Runner-Tracker model and ontology; Datus semantic-modeling documentation.
- Visuals: actual metric inspector and English coach screenshots; ontology graphs generated from the local model; source-to-metric and validation diagrams. Whole-model Studio screenshot removed at operator request. No Chinese reconciliation screenshot.
- Verification: full build and SEO checks passed (78 marketing pages, 124 articles); one H1, 4 FAQ schema entries, correct canonical, no zh-Hans blog alternate. Article images and internal links load; desktop/mobile have no page overflow or browser errors.
- Automated editorial audit: 11 pass, 3 warnings, 0 failures. Warnings retained for operator authorship, primary-source link count, and short introductory paragraphs.
- Branch: blog/semantic-layer-requirements
- Status: operator approved submission for PR review; not merged or published.
- Date: 2026-11-24
- Refreshed 2026-12-17: Added the pace query walkthrough, manual check and running dashboard preview.

- Operator review update: non-photo running/model cover; standalone two-sentence TL;DR and separate introduction; portrait article layout for the talk-derived ontology.

- Visual review revision: operator-approved generated runner cover (not a real portrait); source-derived domain graphs replace the PPT adaptation. All 33 concept nodes and 48 named directed relationships/inheritance links verified from fitness_ontology.yaml; four readable views plus a complete graph and extracted JSON.

- Final operator review: removed the whole-model Studio screenshot from the metric-contract section; retained the focused metric inspector and source-to-metric diagram. Operator requested a PR.

- Refreshed 2026-11-26: cube-semantic-layer-alternatives; user-requested DOSI-first ordering. Updated Cube Ossie conversion and free-tier MCP facts, scoped community/benchmark evidence, local coding-agent workflows, meta title/description and article-specific raster share card. Existing slug/publication date preserved. PR: https://github.com/Datus-ai/Datus-website/pull/151 (open), branch codex/refresh-cube-alternatives.


### Refreshed: what-is-semantic-layer — 2026-11-26
- Preserve existing slug, publication date and author; lastmod updated to 2026-11-26.
- Refresh scope: definition-first introduction, concise two-sentence TL;DR, fictional net-revenue example (230 total; West 100 and East 130), responsive architecture diagram, source/grain and validation boundaries, high-level Datus/DOSI positioning.
- Remove unsupported stars/backer counts, speculative platform claims, unqualified agent-feedback assertions and the misleading vendor YAML fragment.
- Connect to semantic-model-examples, semantic-layer-requirements, semantic-layer-tools-list-osi and solutions/semantic-layer. Correct legacy canonical and og:url frontmatter.
- Sources checked: docs.datus.ai/dev/subagent/semantic_modeling/, dosi.datus.ai, docs.getdbt.com/docs/build/about-metricflow, cloud.google.com/looker/docs/lookml-terms-and-concepts.
- Validation: full build and SEO tests passed for 78 marketing routes and 124 articles. Editorial retro checker: 13 pass, 2 warnings, 0 failures; concise narrative below new-article word target and 7 relevant blog links retained intentionally. Synthetic example arithmetic checked independently.
- Branch: blog/refresh-what-is-semantic-layer. Status: operator approved PR submission; not merged or published.

- Final review: added responsive Finance/store-manager/AI-agent revenue scenario visual in the definition section; confirmed desktop/mobile image selection, no broken images, no overflow, 5 FAQ schema entries, correct self-canonical and all article internal links return 200.


### Refreshed: what-is-semantic-model — 2026-11-26
- Preserve slug, author and publication date; lastmod updated. This is an intent-specific definition refresh, not a new tutorial.
- Correct the one-source-only definition; show orders/customers datasets, completed_revenue metric, region dimension and relationship using exact fragments from the existing downloadable example. Include responsive model-map visuals.
- Remove invented accuracy percentages, the invalid semantic-view SQL example and inaccurate claims about warehouse semantic views. Explain Power BI/semantic-view terminology briefly without turning this into a vendor tutorial.
- Sources: existing semantic-model-examples model and expected results; Microsoft Power BI semantic-model overview; Snowflake semantic-view overview; Datus semantic-modeling and DOSI documentation.
- Evidence boundary: the saved GSC sample contains no rows for this blog URL; the semantic model #16 observation belongs to the documentation URL, not this article. This is foundational content maintenance, not a proven traffic quick win.
- Validation: full build/SEO checks passed; editorial retro check 13 pass, 2 warnings, 0 failures. Warnings: concise refresh below new-post length target; downloadable YAML requires explicit route verification.
- Branch: blog/refresh-what-is-semantic-model. Operator approved PR submission; not merged or published.

- Final review verification: desktop and direct mobile loads show the correct responsive model diagram, no broken images or page overflow; five FAQ schema entries and the downloadable model/related links return 200.

## Data Ontology Example: A Retail Model for AI Agents
- Slug: data-ontology-example; primary keyword: data ontology example. Type: Tutorial. Gate A: KEEP, distinct graph/mapping walkthrough linked to existing calculation-focused Northstar article.
- Scope: eleven actual business concepts and eleven named relationships, separate ontology/mapping/model files, eight synthetic customer results, qualification versus approved membership, multi-hop record queries.
- Validation: DOSI CLI 0.2.2 model validation and CSV database reconstruction; all eight results match saved expectations; A/B flags, multi-hop line query and membership query execute. Both diagrams checked against all eleven declared edges.
- Sources: operator Northstar fixture, DOSI ontology reference, Datus OntologyAnalyst docs, SaaS ontology diff code/tests inspected. No production action workflow claimed.
- Images: generated retail editorial cover and actual source-derived desktop/mobile ontology graphs. Category: Semantic Layer.
- Links: what-is-ontology, dosi-semantic-layer-northstar-example, semantic-layer-based-ontology, ontology-for-ai-agents-five-approaches, data-context-layer-evaluation; solution hub /solutions/ontology/. Reciprocal from existing Northstar article. Preserve the ontology definition as the glossary destination.
- Audit: full build/SEO passed (78 marketing pages, 125 articles); editorial checker 14 pass, 4 download route warnings, 0 failures. Local page/image/download checks recorded in research notes.
- Branch: blog/data-ontology-example. Operator approved PR submission; not merged or published.
- Date: 2026-11-26



## Operationalizing Semantic Models and Ontology with Datus
- Slug: operationalize-semantic-model-ontology. Primary: operationalizing semantic models. Type: Product (implementation overview). Gate A KEEP: lifecycle and consumption, distinct from artifact-construction and validation tutorials. Operator selected.
- Source direction: operator's 25-slide business-knowledge deck, especially slides 7–13, 15–18, 23–25; confirmed lifecycle: documents/schemas/BI/ETL evidence → agent draft → human review → Git-managed accepted changes → shared consumption. Northstar replaces fitness example. No Semantic Hub emphasis.
- Scope: knowledge/model/ontology separation; qualification versus membership approval; Git is recommended team process, not automatic deployment; Datus Agent/Codex/Claude via configured supported tools; chatbot, reports, dashboards and apps; human confirmation of actions.
- Boundaries: no automatic universal drift detection, Git deployment, approval of discovered rules, complete BI migration or ontology action authorization. DOSI ontology interface is marked experimental in current docs. SQL policy applies to configured supported live paths; exports are separate distribution events.
- Sources: user's deck, Datus semantic_modeling/gen_visual_dashboard/gen_visual_report docs; DOSI agents/ontology reference; SaaS SQL Policy docs and review source inspected. Databricks reference is structural inspiration only; no copied passages/figures or vendor capability comparison.
- Links: data-ontology-example, validate-business-rules-ai-agents, row-level-security-ai-analytics; solution hubs semantic-layer/composable-analytics. Reciprocal from retail example. Glossary unchanged. Category Semantic Layer.
- Images: original native vector cover and responsive lifecycle. Editorial: 13 pass, 1 warning (6 authoritative links retained), 0 failures.
- Branch: blog/operationalize-semantic-model-ontology. PR: https://github.com/Datus-ai/Datus-website/pull/157. Status: open; operator approved submission. Date: 2026-11-30.

- Review update: nine per-step Northstar illustrations with desktop/mobile variants; graph, Git branch, consumer and permission details. Removed the duplicate lifecycle figure from the artifact section; prose preserved. Local review only.

- Consumer figure correction: DOSI shared business definitions fan out to four peer experiences (chatbot, HTML report, dashboard, business application), with neutral connectors and no sequential arrows; mobile uses a shared branching spine.


## AI Data Exploration: Investigate Changes with Shared Metrics
- Slug ai-data-exploration; keyword AI data exploration. Type Product implementation overview. Gate A KEEP: complete investigation and evidence, distinct from the legacy Ask/Explore UI release or model authoring. Operator-selected; prior US export 70/month KD25, not newly refreshed.
- Fictional Northstar dialogue clarifies customer value and compares candidate explanations, preserves calculation/scope and inspects linked records. No actual time-series result, simulated execution log or independent evaluation claimed.
- Sources: current Datus AskMetrics source; OntologyAnalyst docs; DOSI attribution guide and ontology reference. Exa search verified intent. Attribution is accounting for change, not causal proof. New metrics/groupings require authoring and review; incomplete sources remain explicit.
- Visuals: native vector investigative cover and responsive hypothesis/evidence diagram. Category Agentic Analytics. Reciprocal from retail ontology example.
- Links: semantic-model-examples, data-ontology-example, validate-business-rules-ai-agents, row-level-security-ai-analytics, solutions/ai-bi; Studio CTA. Glossary unchanged.
- Branch blog/ai-data-exploration. PR https://github.com/Datus-ai/Datus-website/pull/158. Status open; not merged. Date 2026-11-30.
- Refreshed 2026-12-17: Opened with the customer value investigation and a reusable prompt for a two-month check.

- Operator visual revision: replace the SVG cover with a built-in image-model editorial illustration following Datus VI (purple/ivory/charcoal, semantic lens and evidence paths). Web JPEG saved at blog/public/images/ai-data-exploration/cover-generated.jpg. Local review only.

- Reused website media in exploration draft: existing 60-second compressed AI/BI film (preload none), Studio semantic explorer and Northstar concept/rule screenshot, all explicitly separate from this illustrative investigation. No duplicated media files.

- Submission: rebased onto latest main; full build/SEO passed for 78 marketing routes and 127 articles. Final generated cover and reused website video/screens included.


### Refreshed: dbt-semantic-layer-metricflow — 2026-11-30
- Operator-approved refresh; preserve URL, title/description, author and publication date. lastmod updated; independent branch blog/refresh-metricflow-current. PR https://github.com/Datus-ai/Datus-website/pull/159; status open, not merged.
- Correct engine/platform separation, version-scoped Ossie support and existing dbt MCP capability. Remove unqualified automatic correctness, feedback/PR-staleness claims, unverified adoption statistics, unsupported warehouse lists and sweeping portability/production-serving licensing history.
- Replace inconsistent mixed-spec YAML with a transparent fictional calculation contract (230 net, 250 completed gross, 450 all orders; margin80/net230≈34.78%). Arithmetic checked, not a new MetricFlow integration test. Current YAML guide linked; no executable config claimed.
- Add responsive BI/API/MCP parallel-consumer architecture, concrete existing-MetricFlow agent workflow, compatibility gates and scoped Datus authoring/runtime positioning. Preserve legacy numbered section anchors where possible.
- Sources: current official MetricFlow overview, latest YAML spec, dbt MCP overview/tools and Semantic Layer consumption guide. Historical US/GSC reports motivate intent; no fresh traffic claim.
- Checker retro: 12 pass, 1 converter-route warning, 0 failures; converter route verified HTTP 200. No new article/category/slug or metadata experiment.

- Final refresh submission: rebased onto latest main; full build and SEO passed for 78 marketing routes and 127 articles.

## What Is Decision Intelligence? BI, Ontology and AI Agents
- Slug: decision-intelligence. Target: decision intelligence; supporting definition, BI comparison, platform architecture, ontology and AI agents.
- Angle: educational definition and implementation guide with a verified fictional Northstar membership example. Article type: GlossaryTerm. Gate A: KEEP; operator-selected extension from metrics and ontology to accountable decision processes. Investment score: 4.2/5 (intent, product fit, evidence and differentiated worked example).
- Sources: Nov 30 US keyword research (480/KD31 head;170/KD9 definition; platform320/KD5); OMG DMN; OntologyAnalyst docs; DOSI experimental ontology reference; existing executable Northstar fixture. No additional paid research.
- Evidence: rebuilt synthetic fixture and reran DOSI verifier; eight customers, A IDs1/2/5, B ID1, multi-hop request and unchanged membership terms verified. No production actions or causal outcome claimed.
- Audit: editorial checker 14 pass / 0 warn / 0 fail; manual audit 88/100, P0 pass. SEO metadata, five FAQs, internal links, responsive diagrams and desktop/mobile rendering verified.
- Visuals: selected generated cover C, seven responsive diagram pairs. Unselected covers and superseded diagrams excluded from the submission.
- Internal links added: data-ontology-example, row-level-security-ai-analytics, validate-business-rules-ai-agents, solutions/ontology; reciprocal link from retail example. Glossary updated: no. Category: Agentic Analytics.
- Branch: blog/decision-intelligence. PR: https://github.com/Datus-ai/Datus-website/pull/160. Status: open; not merged. Date: 2026-12-01.


- Refresh prepared 2026-12-08: clarify AI decisioning and DI, separate analytical evidence from policy services and authorized actions, add Northstar acceptance cases and update the responsive architecture diagram. Preserve URL, publication date, title and cover. PR: https://github.com/Datus-ai/Datus-website/pull/191. Status: draft; not merged.

## Generative AI for Data Analytics: A Verified Workflow
- Slug: generative-ai-data-analytics. Primary keyword: generative ai for data analytics. Supporting: generative ai for analytics, how to use generative ai in data analytics, generative analytics.
- Type: GlossaryTerm / implementation overview. Gate A: KEEP. Investment score: 4.2/5; operator selected from the November competitor roadmap. Distinct from ai-data-exploration's iterative investigation and platform selection posts.
- Angle: separate question/definition, tool-executed calculation, explanation review and report distribution. Newly constructed Northstar posting-period example: gross +4.17%, net −4.55%, refunds reconcile the −$500 net change. Decimal arithmetic checked; not a product run or reused Premier membership dataset.
- Sources: existing Nov24 US SEMrush 480/KD22 primary,140/KD31 analytics variant,40/KD26 how-to. Current web/Agent Reach Exa research; IBM generative BI, Google Cloud AI task separation, Anthropic first-party self-service account, current AskMetrics and HTML report docs and local node sources inspected. No performance/adoption statistics repeated.
- Boundaries: AskMetrics existing metrics, no raw SQL fallback; generated HTML is a snapshot; report distribution separate from query permissions. No causal diagnosis or autonomous operational action claimed.
- Visuals: built-in image generation using Datus palette and semantic-lens motif; optimized JPEG; three original desktop/mobile diagram pairs. Example JSON includes definitions, periods, inputs and expected arithmetic.
- Internal links: ai-data-exploration, html-dashboard-data-permissions, validate-business-rules-ai-agents, solutions/ai-bi. Reciprocal from ai-data-exploration. Glossary updated: no. Category: Agentic Analytics.
- Audit: checker14 pass,1 known download-path warning,0fail; full build/SEO pass(78marketing/129articles). Download verified in preview; responsive visual checks recorded locally.
- Branch: codex/blog-generative-ai-data-analytics. PR: https://github.com/Datus-ai/Datus-website/pull/161. Status: open; not merged. Date: 2026-12-01.
- Refreshed 2026-12-17: Added a worked summary of gross sales, refunds and net sales to the FAQ.



### Editorial covers refreshed — 2026-12-01
- Scope: cover images for ai-data-exploration, decision-intelligence, generative-ai-data-analytics and operationalize-semantic-model-ontology.
- Assets: article cover images, alt text and cover manifest; article text and dates unchanged.
- Validation: blog build, SEO and desktop/mobile image checks passed.
- PR: https://github.com/Datus-ai/Datus-website/pull/162. Status: merged.

### augmented-analytics
- Title: What Is Augmented Analytics? A Practical Business Example
- Scope: category overview with a fictional retail example, shared metrics and human review.
- Assets: article, cover image, responsive workflow diagrams and related-article links.
- Category: Agentic Analytics. Date: 2026-12-01.
- Validation: production build, SEO and desktop/tablet/mobile checks passed.
- PR: https://github.com/Datus-ai/Datus-website/pull/163. Status: open; not merged.
- Refreshed 2026-12-17: Added three industry examples and a practical tool evaluation exercise.

### sql-python-ai-analysis-workflow
- Title: SQL and Python for AI Data Analysis: A Practical Workflow
- Scope: a synthetic store refund-rate example connecting defined queries, complete result files, Python checks and a reproducible HTML report.
- Includes: article, responsive workflow and result charts, cover, sample data, analysis script and report.
- Category: Agentic Analytics. Date: 2026-12-02.
- Validation: production build and SEO checks passed; example calculations and invalid-input checks passed.
- PR: https://github.com/Datus-ai/Datus-website/pull/164. Status: open; not merged.

### ai-data-analysis-tools
- Title: AI Data Analysis Tools: How to Choose for Business Data
- Scope: selecting tools by file analysis, inspectable investigation, shared answers and recurring reporting.
- Includes: article, cover, responsive selection diagram, product starting-point comparison and pilot acceptance table.
- Category: Agentic Analytics. Date: 2026-12-02.
- Validation: production build and SEO checks passed.
- PR: https://github.com/Datus-ai/Datus-website/pull/165. Status: open; not merged.
- Refreshed 2026-12-17: Moved five role-based checks ahead of the product comparison and clarified how to run the pilot.


### reuse-or-create-a-metric
- Title: Before You Create a Metric, Check What Already Exists
- Article: /blog/reuse-or-create-a-metric/
- Category: Semantic Layer. Date: 2026-12-24.

### build-ai-context-layer
- Title: Building an AI Context Layer from SQL, Docs and Data Models
- Category: Semantic Layer
- Article: /blog/build-ai-context-layer/
- PR: https://github.com/Datus-ai/Datus-website/pull/155 — awaiting review; not published.

### local-vs-remote-mcp-for-business-data
- Title: How Do AI Coding Agents Access Business Data?
- Article: /blog/local-vs-remote-mcp-for-business-data/
- Category: Data Engineering Agent. Date: 2026-12-24.

### ai-trends-for-data-engineers
- Title: 10 AI Trends Data Engineers Can’t Ignore in 2027
- Scope: 2026 retrospective and 2027 outlook for data engineers, with ten trends and seven linked community discussions.
- Category: Product & Insight. Date: 2026-12-21.
- Article: /blog/ai-trends-for-data-engineers/
- Related reading: platform-native-data-agents-compared, what-is-semantic-layer, agentic-etl-what-changes-beyond-traditional-etl, the-operating-model-of-an-agentic-data-team.
- Validation: production build, SEO, article links and responsive card interaction checks passed.
- PR: https://github.com/Datus-ai/Datus-website/pull/225. Status: merged.
### ai-assisted-decision-making
- Title: AI-Assisted Decision Making With a Human Review Trail
- Article: /blog/ai-assisted-decision-making/
- Category: Agentic Analytics. Date: 2026-12-24.

### ai-trends-for-business-professionals
- Title: 10 AI Trends Business Professionals Can’t Ignore in 2027
- Target keyword: AI trends for business professionals
- Angle: Follow an hour saved with AI through the 2026 workday to see where managers, marketers and operators can invest it in 2027. The engineering companion addresses technical reliability.
- Source direction: operator-specified
- Article type: Research
- Investment Score: 4.4/5   Gate A: KEEP — separate audience, intent and workplace evidence.
- Audit: 88.8/100, grade A (editorial self-assessment). P0 pass. Source links retained for verification. The insight tag drives the category.
- Key sources: https://www.mckinsey.com/capabilities/quantumblack/our-insights/the-state-of-ai , https://academic.oup.com/pnasnexus/article/5/12/pgag371/9231789 , https://supermetrics.com/marketing-data-report-2027 , https://hbr.org/2026/02/ai-doesnt-reduce-work-it-intensifies-it
- Internal links added: ai-analytics-roi, agent-memory-approved-metrics, ai-trends-for-data-engineers (reciprocal), /solutions/semantic-layer/
- Glossary updated: no — a year-end research article.
- Category: Product & Insight
- PR: https://github.com/Datus-ai/Datus-website/pull/229   Status: open draft, based on #228
- Date: 2026-12-21

### ontology-on-starrocks
- Title: How to Build an Ontology on StarRocks for AI Agents
- Article: /blog/ontology-on-starrocks/
- Category: Semantic Layer. Date: 2026-12-25.
- Scope: field-guide adaptation of Harrison Zhao's NEXT QUERY 2026 talk; concepts, mappings, value rules, role equivalences and StarRocks execution.
- Validation: blog check 14 pass / 0 warn / 0 fail; build, prerender, blog build, SEO and browser checks passed.
- PR: https://github.com/Datus-ai/Datus-website/pull/237 — draft.
- Inserted 20 content slides from the official NEXT QUERY 2026 deck (slides 2–21; thank-you omitted), replacing the title slide image with an embedded YouTube video; aligned the Dosi metrics with the slide (60 MB, 16 dialects at recording; current list 20).

### ai-native-semantic-layer-runtime
- Title: How to Build an AI-Native Semantic Layer for AI Agents
- Article: /blog/ai-native-semantic-layer-runtime/
- Category: Semantic Layer. Date: 2026-12-25.
- Scope: engineering companion to ai-native-semantic-layer, adapted from Harrison Zhao's QCon Shanghai 2026 talk.
- Angle: the analysis chain behind a metric query, four semantic-layer breakpoints, an executable semantic runtime, and tools for an agent reasoning loop.
- Validation: blog check 14 pass / 0 warn / 0 fail; build, prerender, blog build, SEO and browser checks passed.
- PR: https://github.com/Datus-ai/Datus-website/pull/236 — draft.
- Added 29 translated English slide figures and a Chinese translation adapted from the team WeChat write-up. Chinese title uses the high-performing WeChat headline, 「我们为什么从 MetricFlow 转向 Apache Ossie」.
### perplexity-computer-forecast-workbook
- Title: Edit a Forecast in Excel and Resume Analysis in Perplexity
- Article: /blog/perplexity-computer-forecast-workbook/
- Category: Agentic Analytics. Date: 2026-12-28.
- Scope: Return a workbook from Excel or Google Sheets to Perplexity Computer, compare versions and reconcile a January renewal forecast.
- PR: https://github.com/Datus-ai/Datus-website/pull/244 — draft.

### deepseek-harness-business-metrics
- Article: /blog/deepseek-harness-business-metrics/
- Scope: Find a shared metric from DeepSeek Harness using Studio sign-in and reproduce a local policy comparison.
- Category: Data Engineering Agent. Date: 2026-12-28.

### semantic-model-validation
- Title: Semantic Model Validation: Does the Warehouse Agree?
- Article: /blog/semantic-model-validation/
- Category: Semantic Layer. Date: 2026-12-28.
- Type: Tutorial. PR: https://github.com/Datus-ai/Datus-website/pull/239 — draft.
- Scope: Dosi 0.2.3 fact probe; model key claims (unique, NOT NULL, foreign key) checked against the warehouse; evidence labels, facts file, validate --facts, narrow --apply, limits and CI.
- Validation: blog check 14 pass / 0 warn / 0 fail; build, prerender, blog build, SEO and browser checks passed. Reciprocal link from semantic-layer-requirements.

### semantic-layer-query-planner
- Title: Semantic Layer Query Planner: How Dosi Writes Native SQL
- Article: /blog/semantic-layer-query-planner/
- Category: Semantic Layer. Date: 2026-12-28.
- Type: Research. PR: https://github.com/Datus-ai/Datus-website/pull/240 — draft.
- Scope: Dosi 0.2.3 new default query planner; warehouse-native planning, relationship graph and fan-out protection, grain/filter/window rules, stable errors, explain, legacy coverage and upgrade checks.
- Validation: blog check 14 pass / 0 warn / 0 fail; build, prerender, blog build, SEO and browser checks passed. Reciprocal link from first-native-apache-ossie-engine.

### ossie-expression-sql
- Title: Apache Ossie 0.3: expression.sql for Portable Metrics
- Article: /blog/ossie-expression-sql/
- Category: Semantic Layer. Date: 2026-12-28.
- Type: Research. PR: https://github.com/Datus-ai/Datus-website/pull/241 — draft.
- Scope: Apache Ossie 0.3.0.dev0 read by Dosi 0.2.3; expression.sql, nonportable_dialects, dataset-scoped metrics and AGG(dataset.metric), parser limits, authoring contract, in-place upgrade.
- Validation: blog check 14 pass / 0 warn / 0 fail; build, prerender, blog build, SEO and browser checks passed. Reciprocal link from what-is-semantic-model. 0.3 sample model validated with local dosi.

### dosi-workload-check
- Title: Dosi Workload Check: Can Your Semantic Model Match Your SQL?
- Article: /blog/dosi-workload-check/
- Category: Semantic Layer. Date: 2026-12-28.
- Type: Tutorial. PR: https://github.com/Datus-ai/Datus-website/pull/242 — draft.
- Scope: Dosi 0.2.3 workload check; four verdicts, generated YAML, equivalence fields, --execute and --facts, reader limits, migration workflow.
- Validation: blog check 14 pass / 0 warn / 0 fail; build, prerender, blog build, SEO and browser checks passed. Reciprocal link from sql-was-never-the-hard-part.

### tableau-semantic-layer
- Title: What Is the Tableau Semantic Layer? Tableau Semantics Guide
- Article: /blog/tableau-semantic-layer/
- Category: Semantic Layer. Date: 2026-12-29.
- Type: Research. PR: https://github.com/Datus-ai/Datus-website/pull/249
- Target keyword: tableau semantic layer. Secondary: tableau semantics, does tableau have a semantic layer, tableau semantic layer dbt, metrics store.
- Scope: the three things called the Tableau semantic layer — classic published data sources, Tableau Pulse metric definitions, Tableau Semantics in Data 360 / Tableau Next; metrics store distinction; external semantic-layer connections; where agents stop.
- Validation: blog check 14 pass / 0 warn / 0 fail; build, prerender, blog build and test:seo passed; EN/ZH parity checked.

### convert-tableau-to-ossie
- Title: Convert Tableau to Ossie: Official Converter vs Datus Path
- Article: /blog/convert-tableau-to-ossie/
- Category: Semantic Layer. Date: 2026-12-29.
- Type: Tutorial. PR: https://github.com/Datus-ai/Datus-website/pull/249
- Target keyword: convert tableau to ossie. Secondary: tableau to ossie, Tableau classic converter, Tableau semantic layer.
- Scope: solution-level comparison of the official Apache classic file converter (Route A) with Datus's dashboard path (Route B: definitions and semantic model to an Ossie-compatible YAML model, dashboard rebuilt as a Datus report or dashboard). Includes the two-paths figure, pilot choice and validation.
- Validation: blog check 14 pass / 0 warn / 0 fail; build, prerender, blog build and test:seo passed; EN/ZH parity checked.

### datus-tableau-plugin
- Title: Datus Tableau Plugin: Rebuild Tableau Dashboards on DOSI
- Article: /blog/datus-tableau-plugin/
- Category: Semantic Layer. Date: 2026-12-29.
- Type: Product. PR: https://github.com/Datus-ai/Datus-website/pull/249
- Target keyword: Datus Tableau plugin. Secondary: Tableau dashboard migration, Tableau dashboard rebuild, Tableau to Ossie, Tableau to DOSI.
- Scope: solution-level Datus Tableau path (metric definitions and semantic model to an Ossie-compatible YAML model, dashboard rebuilt as a Datus report or dashboard); solution diagram, 22-second release-video demo, workflow steps, limits, comparison with the official file converter and pilot choice. Local trial CTA removed.
- Validation: blog check 14 pass / 0 warn / 0 fail; build, prerender, blog build and test:seo passed; EN/ZH parity checked.

### how-ai-agents-choose-metrics
- Title: How Does an AI Agent Know Which Metric to Use?
- Article: /blog/how-ai-agents-choose-metrics/
- Category: Semantic Layer. Date: 2026-12-29.
- Scope: Metric selection at query time, contrasting order-month and activity-month net sales with a cross-month refund.
- Example: DuckDB ledger, model, executed DOSI SQL, monthly results and a reproducible check.

### ai-context-layer-semantic-grounding
- Title: AI Context Layer: Why AI Agents Need Semantic Grounding
- Article: /blog/ai-context-layer-semantic-grounding/
- Category: Semantic Layer. Date: 2026-12-30.
- Type: Research. Source direction: operator-provided draft, “Demystifying the AI Context Layer: Why AI Agents Need Semantic Grounding to Eliminate Hallucinations”; no public URL supplied.
- Scope: why raw text-to-SQL fails (metric drift, grain/fan-out, permission boundaries); AI context layer as a superset of the semantic layer; semantic grounding; paired semantic-layer studies (IEEE Cloud Summit 2026, 60 questions / 4 LLMs; arXiv 2604.25149, 99 questions / 3 LLMs) plus independent raw-schema benchmarks BIRD and Spider 2.0 and other academic suites; vendor-run dbt removed and the 75→95 illustration deleted; definitions, joins, security, MCP delivery and evals; a dedicated Datus mapping.
- Relation to existing coverage: distinct from build-ai-context-layer (a worked build sequence) and why-text-to-sql-fails-without-a-semantic-layer (text-to-SQL failure argument); this is the architecture-and-governance guide.
- Validation: check-post 14 pass / 0 warn / 0 fail; build, prerender, blog build, test:seo and browser checks; EN/ZH parity.
- Internal links: why-text-to-sql-fails-without-a-semantic-layer, what-is-semantic-layer, build-ai-context-layer, dosi-mcp-semantic-layer-for-agents, semantic-model-validation, row-level-security-ai-analytics.
- Reciprocal links added from build-ai-context-layer and data-context-layer-evaluation.
- Visuals: new Codex CLI image-generated cover (cover-generated.jpg, 1200x750) plus two responsive bilingual concept diagrams: context-layer-map (semantic core inside the AI context layer) and semantic-grounding-flow (question → select → compile → enforce → answer), each with desktop/mobile and localized labels.
- [Omni vs Cube: Choosing a Semantic Layer for BI and AI Agents](/blog/omni-vs-cube/) · Buyer comparison, performance and agent evaluation, and a metric reconciliation example. [PR #227](https://github.com/Datus-ai/Datus-website/pull/227).

### tableau-to-datus-migration-validation
- Title: Migrating from Tableau to Datus: Can You Trust the Numbers?
- Article: /blog/tableau-to-datus-migration-validation/
- Category: Semantic Layer. Date: 2026-12-30.
- Scope: Worksheet dependencies, denominator and date checks, role-based sign-off and reuse in an Agent report.
- Example: Five receipts, a reviewed-rule sample model and generated SQL. DOSI/DuckDB results checked against an independent aggregation.

### which-tableau-dashboards-to-retire
- [5 Types of Tableau Dashboards to Review Before Migration](/blog/which-tableau-dashboards-to-retire/) (2026-12-30, English and Chinese).
- Five types of Tableau dashboards to review before migration, including missing usage records, manual rebuilds, failed validation and overlapping calculations. Includes a sample SQL query, a decision table, a five-case CSV inventory and a Datus Tableau plugin pilot that checks two sales definitions before consolidating dashboards.
- The companion Tableau migration validation guide covers testing a dashboard after it has been selected for a rebuild.

### dbt-duckdb-parquet-metric
- [How to Deduplicate Parquet Orders with DuckDB and dbt](/blog/dbt-duckdb-parquet-metric/) (2026-12-31, English and Chinese).
- Reconcile weekly Parquet deliveries by order revision with dbt and DuckDB, test replays and conflicts, and check DOSI and SQL sales totals against independent weekly expectations.
- Links from dbt-semantic-layer-metricflow and the parquet glossary entry.
