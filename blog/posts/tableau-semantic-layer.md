---
title: "What Is the Tableau Semantic Layer? Tableau Semantics Guide"
description: "The Tableau semantic layer is three things in 2026: a published data source's model, Tableau Pulse metrics, and Tableau Semantics. Here's how they differ."
showHeroDescription: false
author: "Evan Paul"
date: 2026-12-29
lastmod: 2026-12-29
heroImage: "/images/tableau-semantic-layer/cover-generated.webp"
heroImageAlt: "Editorial illustration: three overlapping layer cards connect to a metric node, labeled Tableau Semantics and Tableau semantic layer."
head:
  - - meta
    - name: keywords
      content: "tableau semantic layer, tableau semantics, does tableau have a semantic layer, tableau semantic layer dbt, tableau metrics layer, metrics store, tableau metrics store"
  - - meta
    - property: og:title
      content: "What Is the Tableau Semantic Layer? Tableau Semantics Guide"
  - - meta
    - property: og:description
      content: "The Tableau semantic layer is three things in 2026: a published data source's model, Tableau Pulse metrics, and Tableau Semantics. Here's how they differ."
  - - meta
    - property: og:type
      content: article
  - - meta
    - property: og:url
      content: https://datus.ai/blog/tableau-semantic-layer/
  - - meta
    - property: og:image
      content: https://datus.ai/logo_dark.svg
  - - meta
    - name: twitter:card
      content: summary_large_image
  - - link
    - rel: canonical
      href: https://datus.ai/blog/tableau-semantic-layer/
---

# What Is the Tableau Semantic Layer? Tableau Semantics Guide

## TL;DR

- **Tableau doesn't have one thing called "the semantic layer."** As of December 2026, the name covers three things: the data model inside a published data source, Tableau Pulse metric definitions, and Tableau Semantics in Data 360 and Tableau Next. Only the last one is actually a product called Tableau Semantics.
- **Classic Tableau's layer is a data model, not a standalone service.** A published data source bundles logical relationships, physical joins and unions, and calculated fields. Workbooks on Tableau Cloud, Server, and Desktop reuse it.
- **Tableau Pulse adds metric definitions on one published data source.** The definition holds the measure, aggregation, time dimension, and filters behind the metrics people follow.
- **Tableau Semantics is a separate product.** Salesforce's FAQ lists it as generally available (GA) to Tableau Next customers on Tableau+ and to Data 360 customers, and says you can't get it without Data 360.
- **"Metrics Store" is Tableau's name for governed metrics inside Tableau Semantics.** It isn't a synonym for the whole layer.
- **Agents can query Tableau, but the definitions usually stay there.** Tableau Semantics imports Apache Ossie 0.1.1 files with caveats: Salesforce Help says calculated fields and metrics aren't translated, and changes aren't synchronized.

**The Tableau semantic layer** can mean a data model inside a published data source, a metric definition that drives Tableau Pulse, or the semantic layer in Data 360 and Tableau Next. Those aren't three names for one feature. They keep definitions in different places, serve different consumers, and run on different engines. Here's where each one lives, what it's good for, and where the boundary sits when you ask an agent to use the same definition outside Tableau.

## 1. What people mean by "Tableau semantic layer"

> **A Tableau semantic layer is where Tableau keeps your definitions: tables and columns become named dimensions, metrics, and calculations.** As of December 2026 that happens in three different places: the data model of a classic published data source, Tableau Pulse's metric definitions, and Tableau Semantics inside Data 360 and Tableau Next. They share vocabulary but not storage, execution, or licensing.

All three expose fields with business names and calculations that are supposed to mean the same thing in every view. But if you're deciding where to define `net_revenue` or `active_customer`, you need to know which layer you mean, where it lives, and who can execute it. None of the three, on its own, gives an outside agent a model it can carry to another engine. Naming the layer first is also the only way to compare it with dbt, Cube, Looker, or a warehouse-native semantic view.

<figure><picture><source media="(max-width: 600px)" srcset="/images/tableau-semantic-layer/three-layers-mobile.svg"><img src="/images/tableau-semantic-layer/three-layers.svg" alt="Three adjacent Tableau semantic-layer concepts: a classic published data source on Tableau Cloud or Server governs relationships, fields and calculations for Tableau workbooks; Tableau Pulse metric definitions sit on one published data source and define measures, time and filters for Pulse metrics and digests; Tableau Semantics in Data 360 and Tableau Next defines semantic models, metrics and goals for Tableau Next and Agentforce. Only the third is the product Tableau calls Tableau Semantics. The three share vocabulary, not storage, execution or licensing." loading="lazy" decoding="async"></picture><figcaption>Figure 1. Three adjacent concepts, not one product: a classic published data source, a Tableau Pulse metric definition, and Tableau Semantics in Data 360 / Tableau Next. Based on Tableau Help and Salesforce documentation, December 2026.</figcaption></figure>

| What a team calls it | Where it lives in December 2026 | What it governs | Main consumer |
| --- | --- | --- | --- |
| The classic Tableau data model | A published data source in Tableau Cloud or Server, authored in Desktop or the web | Logical relationships, physical joins and unions, fields and calculations | Tableau workbooks |
| Tableau Pulse metric definitions | Tableau Cloud, built from one published data source | Measure, aggregation, time dimension, filters and metric display | Tableau Pulse insights and digests |
| Tableau Semantics | Data 360 and Tableau Next | Semantic models, metrics, goals and agent context | Tableau Next, Agentforce, Tableau through its semantic connector |

One question tells you which layer you're looking at: where does the definition live? If it's a field in a published data source that a workbook can drag onto a shelf, you're in classic Tableau's data model. If it's a definition that produces the metrics and digests people follow, you're in Tableau Pulse. If it's a semantic model in Data 360 that Tableau Next and Agentforce query, you're in Tableau Semantics. The answer decides how far that definition can travel.

So does Tableau have a semantic layer? Yes, in all three senses. Only Tableau Semantics is the product Salesforce and Tableau call a semantic layer and ship with Data 360 and Tableau Next. It isn't the same thing as a published data source, and you don't switch it on inside a Tableau workbook.

## 2. Classic Tableau: the data model inside a published data source

Start with the data source you use every day. Every Tableau data source has a data model; <a href="https://help.tableau.com/current/pro/desktop/en-us/datasource_datamodel.htm" rel="nofollow noopener">Tableau's Help</a> describes it as a diagram that tells Tableau how to query the database tables. It has two layers. The logical layer is the canvas you see first. Relationships connect logical tables there, and you don't pick a join type up front: Tableau does that at query time from the fields and the context of the analysis. The physical layer sits one level down, where joins and unions merge physical tables into a flat table. Each logical table holds at least one physical table.

The separation is the useful bit. You can keep a data source normalized, relate `orders` to `customers` on `customer_id`, relate the date table, and let Tableau work out the query. Inside the logical table that holds several physical tables, you can add joins and unions where you need them. Rename fields, add captions, and build calculated fields. Say you have `orders.amount_usd`, `orders.refund_usd`, and a calculation that subtracts refunds for completed orders: the relationship, the filter rule, and the output field all live in that one data source.

The thing you share is the published data source (PDS). Tableau's Help describes it as a standalone asset on Tableau Cloud or Server; workbooks connect to it, and updates flow through to those workbooks. That's the mechanics behind "define it once." Publish an `Orders` source with its relationships and calculations, and analysts can build workbooks on top instead of rebuilding the joins. Since Tableau 2026.2, you can also extend and compose a PDS: override semantic definitions such as a field name or a new calculation and publish the result, or relate several published sources into a new one.

Here's the boundary. A classic PDS carries Tableau expressions, Tableau relationship behavior, and Tableau permissions. Its calculations can include level-of-detail (LOD) expressions whose result depends on the worksheet. It isn't a portable model that another SQL engine can read and execute. That doesn't make it shallow. It means the semantics are tied to Tableau's query engine. [Our conversion guide](/blog/convert-tableau-to-ossie/) shows what survives a move to Apache Ossie and what gets recorded as a loss.

## 3. Tableau Pulse: metric definitions built on a published data source

Tableau Pulse layers a metric contract on top of that model. <a href="https://help.tableau.com/current/online/en-us/pulse_create_metrics.htm" rel="nofollow noopener">Its documentation</a> says every metric has a metric definition behind it. The definition is the single source of truth for the metadata used by all metrics based on it. You choose a measure or an aggregated dimension, an aggregation such as sum or average, a time dimension, and any filters that define the value. Tableau creates the first metric, and people follow metrics, not definitions.

The definition-versus-metric distinction matters when you're counting objects. The definition is the parent: measure, time dimension, options. A metric is an instance with a particular set of filters and time selection; change the region or the period and you get another metric from the same definition. That's why one definition can feed many followed metrics. It also means a fix at the definition level reaches every metric built on it — which is the governance reason Pulse exists.

Pulse's data-source rule is where Tableau's model really shows. A metric definition connects to one published data source. Tableau's help says it can't be a source embedded in a workbook, and it can't be several sources or a data blend unless you combine the data before publishing. You need a measure that can be summed, averaged, or otherwise aggregated; a day/week/month/quarter/year time dimension; and at least one usable dimension. Extracts, live connections, and virtual connections all work. If your metric spans two systems, you have modeling to do before you have a metric definition.

This layer is narrower than a semantic layer in the full sense. It defines metrics and how they appear; the PDS underneath still owns the relationships, fields, and calculations. Pulse's definition only works because that data source exists. If you used Tableau before Pulse, you may remember the old Metrics feature; Tableau's help notes it was retired in February 2024 when Pulse launched. A "Tableau metric" today is not that old feature.

## 4. Tableau Semantics: the semantic layer in Data 360 and Tableau Next

Tableau Semantics is the one with semantic layer in its product name. <a href="https://www.salesforce.com/analytics/tableau-semantics/" rel="nofollow noopener">Salesforce's product page</a> calls it an AI-infused semantic layer integrated into Data 360 and Tableau Next. A semantic model holds data objects, their relationships, definitions such as calculations and measures, and metrics. The Semantic Query Generator takes a business question from a dashboard, app, or agent and turns it into SQL using those definitions. Metrics sit on top of semantic models. Data Cloud was renamed Data 360 on October 14, 2025, so older pages still say Data Cloud.

This isn't an upgraded PDS. Tableau Semantics runs on the Salesforce data platform, and you create its semantic models in Data 360 or Tableau Next. Salesforce's FAQ, checked in December 2026, lists it as generally available to Tableau Next customers as part of the Tableau+ edition and to Data 360 customers. The same FAQ says Tableau Semantics isn't available without Data 360. Salesforce Help adds that Tableau Plus customers need the TableauEinsteinPlatform license. Those are licensing facts, not small print: they decide whether you have the feature at all.

Tableau has built a few bridges. The Tableau Semantics connector lets Tableau Desktop and Tableau Cloud query a semantic model; Tableau Server goes through the Salesforce Data Cloud connector. A Tableau Next customer can also connect a published data source in Tableau Cloud directly to a semantic model in Data 360. Salesforce Help describes that as using existing Tableau content without migrating data or metadata. It doesn't make the PDS the canonical model; the PDS becomes the external query source for a separate semantic model, and Help limits the capability to Tableau Next customers.

Tableau's side has limits too. The semantic connector passes aggregated data into Tableau, so extracts aren't available, and Help lists features that don't carry across: sets, combined fields, and viewing the underlying data. That isn't a connector bug; a semantic layer that compiles metric requests doesn't hand every client raw rows. It does set expectations for an agent: the connector is a query path into the model, not a mirror of the warehouse. Turning a request into SQL is also a planning problem of its own, which is why [semantic-layer query planning](/blog/semantic-layer-query-planner/) matters once joins and grain are involved.

## 5. Metrics store, metric layer, semantic layer: which is which?

Tableau uses the capitalized **Metrics Store** for a governed, central view of organizational metrics. Tableau's write-up on Tableau Semantics describes it as centralizing metrics in a single source of truth, setting goals, triggering actions, and using AI assistance to deduplicate, clean, and maintain definitions. Salesforce's product page describes the same area as working across semantic models. "Metrics store" may sound like a database when you first hear it. In Tableau's usage it's a governance capability inside Tableau Semantics, not a separate install and not a synonym for the whole layer.

A metric layer is the other term you'll run into. It's the metrics-focused part of a semantic layer: definitions, calculations, grain, filters, and dimensions that make a key performance indicator (KPI) portable across consumers. The wider semantic layer also holds the dataset relationships, entities, and query path that make those metrics computable. [Our guide to the metric layer](/blog/what-is-metric-layer/) lays that out in full. For this post, the short version: you can have a semantic layer without metrics, but a metric layer without a model underneath is just a list of numbers waiting for a query.

Tableau's own docs are careful about the phrase "Tableau metrics layer". They use **metric definitions** in Tableau Pulse and **metrics** in Tableau Semantics; "Metrics Store" is their governance label. If someone says "Tableau metrics layer", treat it as a description of whichever metric definition catalog they mean, not as a product name. That keeps the comparison honest and stops you asking for a feature that no license line lists.

| Subset | What it is | What it is not | Where the label appears in Tableau |
| --- | --- | --- | --- |
| Semantic layer | The whole model: dataset relationships, dimensions, metrics, definitions and the path that compiles a request | A list of KPI names; a full layer needs a query path | Tableau Semantics; the classic data model and Pulse definitions are adjacent but narrower |
| Metric layer | The metrics-focused subset: each KPI's calculation, grain, filters and dimensions | The full dataset and relationship model | Tableau Semantics metrics; Tableau Pulse metric definitions |
| Metrics store | The governed inventory of metrics, their ownership, goals and maintenance | The query engine or all semantic metadata | The "Metrics Store" capability in Tableau Semantics |

Three words, three questions. A semantic layer answers "how does this business concept become a queryable number?" A metric layer answers "what is the single official calculation for this KPI?" A metrics store answers "who owns these definitions, what goal applies, and how do we keep duplicates out?" You may need one, two, or all three. Names become a problem only when a license, API, or agent assumes that buying one gets you the other two.

## 6. Tableau's dbt and Snowflake connections: what's actually supported

If you searched for a Tableau semantic layer dbt setup, you're probably asking one question: can Tableau query dbt's metrics directly? Yes, through the dbt Semantic Layer's Tableau connector, with conditions. <a href="https://docs.getdbt.com/docs/platform-integrations/semantic-layer/tableau" rel="nofollow noopener">dbt's docs</a> describe it as a live connection through Tableau Desktop, Tableau Server, or Tableau Cloud. You need dbt v1.6 or later, Tableau Desktop 2021.1 or later, and a dbt account with a configured Semantic Layer. A creator installs the connector from Tableau Exchange, enters the dbt host, environment ID, and token, then queries the exposed metrics, dimensions, and entities from a worksheet. It's a real semantic-layer connection, not a data dump.

The conditions are the part people skip. dbt's docs say extracts aren't supported because the connection is live. They also list custom SQL, initial SQL, table extensions, cross-database joins, and some calculated-field functions as unsupported, and note that descriptive labels set in the metric layer may not show up in Tableau. If your workbook needs an extract, a custom join, or a calculation outside the supported set, it won't behave like a workbook built on a PDS. "Connected to dbt" is true; "every Tableau feature works" is not.

A Snowflake semantic view takes a different route. As of December 2026, Snowflake documents exporting a semantic view to a Tableau data source file as a Preview feature introduced on March 5, 2026. Calling `SYSTEM$EXPORT_TDS_FROM_SEMANTIC_VIEW` returns Tableau Data Source XML validated against Tableau Desktop 2025.2; you save it as a `.tds` file and open it in Tableau Desktop. That gives you a file generated from Snowflake's model, not a live dbt-style connection. Snowflake's docs also list limits for the Tableau path: no extracts, no Measure Values field, and restricted behavior for measures and non-numeric metrics. Both the Preview status and the limits belong in the decision.

These paths aren't interchangeable. Ask what Tableau gets and what it gives up.

| Path | What Tableau receives | Direction and timing | Limits to check |
| --- | --- | --- | --- |
| dbt Semantic Layer connector | A live semantic-layer connection to defined metrics, dimensions and entities | Tableau queries dbt at worksheet time | No extracts; some Tableau features and calculations unsupported |
| Snowflake semantic view export | A generated Tableau data source (`.tds`) file | One-way export; Preview as of December 2026 | No extracts; measure and Count restrictions; repeat the export to refresh |
| Tableau Semantics connector | A live connection to a Tableau semantic model | Tableau queries the model | Aggregated data; no extracts; semantic-model controls take precedence |
| Apache Ossie import | A new Tableau semantic model built from an Ossie file | File converted with the Apache Ossie Salesforce Converter, then created through the Tableau Semantics Connect API | Ossie 0.1.1 only; calculated fields and metrics not translated; no sync |

The common thread: Tableau is the consuming front end. For every path, the model owner and Tableau have to agree on which fields are exposed and which Tableau features are safe. A connector can make a semantic layer reachable without making it identical to Tableau's own model. Before you promise a colleague that a dashboard will support an extract, a custom calculation, or a view of the underlying rows, check the limits.

## 7. Where Tableau's model boundary stops for external agents

Tableau isn't closed to agents. Tableau's MCP (Model Context Protocol) server gives an external agent a supported way into Tableau's APIs, and Tableau Next MCP lets an agent query Tableau Semantics and search Tableau content. An agent can ask a question through those paths and get a governed answer. The detail that matters is where the work happens: the agent sends a request to Tableau, and Tableau's semantic model supplies the definitions and compiles the query. The agent gets a query surface, not the model.

That difference shows up when you want the same definition to run somewhere else. A classic PDS carries Tableau relationships, Tableau calculations, and Tableau permissions. A Tableau Semantics model runs in Data 360 and is queried through Tableau Next, Agentforce, or the connector. An agent that only works through those interfaces is fine. An agent that needs the definition in another warehouse, a notebook, or a multi-step plan that validates joins and grain has to rebuild it from docs or raw tables — and that's where metric drift starts.

Tableau has moved toward the open model, but only part of the way. <a href="https://help.salesforce.com/s/articleView?id=analytics.c360_a_sl_osi_support_tab_semantics.htm&amp;language=en_US&amp;type=5" rel="nofollow noopener">Salesforce Help's page on Apache Ossie in Tableau Semantics</a> says Tableau Semantics supports Apache Ossie 0.1.1; other versions aren't supported. It also says calculated fields and metrics aren't translated, and changes in the external model aren't synchronized into Tableau Semantics. The object and field API names in the Ossie file must match the API names in Data 360. A file goes through the Apache Ossie Salesforce Converter and then the Tableau Semantics Connect API to become a Tableau semantic model; it isn't a shared runtime with the external tool. The documented path runs from an Ossie file into Tableau, and after that Tableau owns the model.

That boundary is why an open, executable semantic model matters. Apache Ossie is an open specification for datasets, relationships, fields, and metrics. DOSI reads compatible Ossie models, validates them, and compiles supported metric requests into SQL for the target warehouse. DOSI exposes a command-line interface, a REST API, and an MCP server, so an agent can ask for a metric instead of inventing a join. The difference from an import is where the model can execute and who can carry it. [The expression format](/blog/ossie-expression-sql/) is what makes a calculation portable; a [query planner](/blog/semantic-layer-query-planner/) is what decides whether a request can still be answered correctly at the grain you asked for.

Datus works on that open path rather than replacing the Tableau layer. The Datus Agent is open source and can build and maintain semantic context from existing sources; DOSI is the execution engine under the Elastic License 2.0, separate from the Apache Ossie standard. For classic Tableau sources, the Apache Ossie Converters project has a Tableau converter, and [our guide](/blog/convert-tableau-to-ossie/) walks through its commands and loss report. If you still run Tableau Server, the experimental [Datus Tableau plugin](/blog/datus-tableau-plugin/) syncs selected assets into checksummed source bundles and runs a read-only binding preflight for dashboard rebuilds. Neither tool claims to reproduce every worksheet; both make the gaps visible.

The honest advice is conditional. If every consumer of a metric is a Tableau workbook, a Pulse digest, or an Agentforce assistant, Tableau's own layers are the shortest path, and an extra open model is extra work. Apache Ossie plus an execution engine earns its place when a second consumer can't live inside Tableau: a separate warehouse, an agent that needs to compile its own SQL, or a review process that wants the definition in git. The question then isn't which vendor owns the best semantic layer. It's whether the model can leave the interface that created it.

## 8. How to choose: start from where the model has to run

Choosing gets easier once you name the destination. Start with the consumer that needs the number and the engine that will compute it. The table below is a starting point, not a license recommendation; editions and connectors change.

| If the requirement is... | Start with... | Then verify... |
| --- | --- | --- |
| Reuse relationships and calculated fields across Tableau workbooks | The classic data model in a published data source | Whether the workbook needs an extract, an LOD expression or a feature the shared source supports |
| Follow KPI values and trends in Tableau Cloud | Tableau Pulse metric definitions | The source must be a single published data source with a valid measure and time dimension |
| Govern semantic models and metrics for Tableau Next and Agentforce | Tableau Semantics in Data 360 | Entitlement, Data 360 setup, and whether the existing PDS can be connected |
| Query dbt metrics from a Tableau worksheet | The dbt Semantic Layer connector | Live-only limits, dbt version and the Tableau features the dashboard needs |
| Use a Snowflake semantic view in Tableau | A Snowflake semantic view exported to a Tableau data source | Preview status, extract limits and the supported measure types |
| Let another engine or agent execute the same definition | An Apache Ossie model plus an execution engine such as DOSI | Whether the expressions and requested grains are supported, and who owns the model |

Two checks catch most mistakes. First, ask where the definition lives and whether the consumer can query it. A Tableau Pulse metric doesn't become available to dbt because both call it a metric. Second, check what "connect" means in the vendor's own documentation. A live semantic-layer connection, a generated `.tds` file, and an imported semantic model differ in refresh behavior and feature coverage. One page of official docs usually tells you which column a connector belongs in.

## Conclusion

The Tableau semantic layer isn't one object to put next to dbt or Cube. The classic data model, Pulse metric definitions, and Tableau Semantics each keep meaning in a different place and serve a different consumer. The decision that matters is where you can execute a definition: workbook, Pulse digest, Tableau Next conversation, or another engine entirely. Tableau Semantics' limited Apache Ossie import shows the boundary is moving. It doesn't yet make a Tableau model a portable, executable contract.

If your consumers stay inside Tableau, use the layer Tableau gives you. If an agent or a second warehouse has to use the same definition, design for an open model and an execution path from the start. The [Tableau integration](/integrations/tableau/) page shows how Datus connects to Tableau; [what a semantic layer is](/blog/what-is-semantic-layer/) covers the wider category.

<div class="post-cta"><a class="btn btn-primary btn-lg" href="/integrations/tableau/#try-locally">Try the Tableau path locally in your Datus Agent</a></div>

## Frequently asked questions

### Does Tableau have a semantic layer?

Yes, but it depends on which part of Tableau you mean. As of December 2026, Tableau Cloud, Server and Desktop have a data model inside published data sources; Tableau Pulse has metric definitions built on one published data source; and Tableau Semantics is the semantic layer integrated into Data 360 and Tableau Next. Only the last is the separately named semantic-layer product. Salesforce says Tableau Semantics isn't available without Data 360.

### What is the difference between Tableau Semantics and Tableau Pulse?

Tableau Semantics is the semantic layer in Data 360 and Tableau Next; it stores semantic models, metrics and the definitions that agents query. Tableau Pulse is a Tableau Cloud experience whose metric definitions sit on a classic published data source. A Pulse definition describes how a measure is aggregated and over what time; a Tableau Semantics model describes the data objects, relationships, calculations and metrics that Tableau Next and Agentforce can query.

### Can Tableau connect to the dbt Semantic Layer?

Yes. dbt documents a live Tableau connector available through Tableau Exchange for Tableau Desktop, Tableau Server and Tableau Cloud. It requires dbt v1.6 or later and a configured Semantic Layer. The connection is live, so extracts aren't supported, and dbt lists custom SQL, cross-database joins and some calculations as unsupported. Check those limits against the workbook before assuming parity with a published Tableau data source.

### Is the Tableau Metrics Store a separate product?

No. Tableau uses "Metrics Store" for the capability in Tableau Semantics that centralizes organizational metrics across semantic models, with goals, actions and AI-assisted maintenance. Salesforce's product page describes the same area as centralized metrics; Tableau's own write-up uses the Metrics Store name. It isn't a standalone feature of Tableau Desktop and not a synonym for the whole semantic layer.

### Does Tableau Semantics import Apache Ossie models?

Yes, with limits. Salesforce Help says Tableau Semantics supports Apache Ossie 0.1.1 and that other versions aren't supported. It also says calculated fields and metrics aren't translated, the external model isn't synchronized, and object and field API names must match Data 360. A file is converted with the Apache Ossie Salesforce Converter and created through the Tableau Semantics Connect API. Treat it as a one-way import, not a round-trip.

### Is Tableau Semantics generally available?

Salesforce's FAQ, checked in December 2026, says Tableau Semantics is generally available to Tableau Next customers as part of the Tableau+ edition and to Data 360 customers. Salesforce also says it isn't available without Data 360. Tableau Help notes that Tableau Plus customers need the TableauEinsteinPlatform license. Confirm the current entitlement with Salesforce before planning a deployment.

## Related articles

- [What is a semantic layer?](/blog/what-is-semantic-layer/) — the definition, architecture and failure modes behind the category.
- [What is a metric layer?](/blog/what-is-metric-layer/) — the metrics-focused subset, and how it differs from a semantic layer.
- [How to convert Tableau to Apache Ossie: what survives?](/blog/convert-tableau-to-ossie/) — the classic Tableau converter, its loss report and its boundaries.
- [Datus Tableau plugin: sync and rebuild Tableau dashboards](/blog/datus-tableau-plugin/) — the experimental read-only path from Tableau Server assets to a DOSI binding preflight.
- [Apache Ossie 0.3: expression.sql for portable metrics](/blog/ossie-expression-sql/) — the expression format that makes a metric portable.
- [Semantic layer query planner: how Dosi writes native SQL](/blog/semantic-layer-query-planner/) — joins, grain, filters and the SQL each warehouse receives.
