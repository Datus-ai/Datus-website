---
title: "What Is the Tableau Semantic Layer? Tableau Semantics Guide"
description: "The Tableau semantic layer is three things as of 2026: the data model, Tableau Pulse metrics and Tableau Semantics. See how they differ, and where agents stop."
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
      content: "The Tableau semantic layer is three things as of 2026: the data model, Tableau Pulse metrics and Tableau Semantics. See how they differ, and where agents stop."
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

- **Tableau does not have one thing called "the semantic layer."** As of December 2026 the label covers three: the data model in a published data source, Tableau Pulse metric definitions, and Tableau Semantics in Data 360 and Tableau Next. Only the last is a separately named semantic-layer product.
- **Classic Tableau's layer is a data model, not a standalone service.** Published data sources combine logical relationships, physical joins and unions, and calculated fields, and are reused inside Tableau Cloud, Server, and Desktop.
- **Tableau Pulse builds metric definitions on one published data source.** A definition holds the measure, aggregation, time dimension, and filters for the metrics people follow.
- **Tableau Semantics is separate from the classic model.** Salesforce's FAQ lists it as generally available for Tableau Next customers as part of Tableau+ and for Data 360 customers, and says it is not available without Data 360.
- **"Metrics Store" is Tableau's name for a governed metrics capability inside Tableau Semantics.** It is not a synonym for the whole model.
- **Agents can query Tableau, but the definitions usually stay inside Tableau.** Tableau Semantics imports Apache Ossie 0.1.1 files, with limits: Salesforce Help says calculated fields and metrics are not translated and changes are not synchronized.

**The Tableau semantic layer** can mean a data model buried in a published data source, a metric definition that drives Tableau Pulse, or the semantic layer that sits inside Data 360 and Tableau Next. These are not three names for one feature. They differ in where the definition lives, who can consume it, and which engine executes it. This guide separates them, compares them with the related terms *metric layer* and *metrics store*, and then follows the boundary that matters for an external agent: where a Tableau definition stops being a queryable model and becomes data that only Tableau can execute.

## 1. Three meanings of "Tableau semantic layer"

> **A Tableau semantic layer is a governed definition layer that turns data into metrics and dimensions for a Tableau product.** The term in this guide covers three distinct implementations: the data model stored in a classic published data source, the metric definitions used by Tableau Pulse, and Tableau Semantics, the semantic layer built into Data 360 and Tableau Next. They share vocabulary, not execution, packaging, or availability.

The confusion is practical rather than philosophical. All three expose fields with business names, define calculations, and promise that the same number will mean the same thing in more than one view. A team that wants to govern a metric can choose any of the three, but none of them, on its own, gives an external agent a model it can carry to another engine. Naming the layer first is the only way to compare it with dbt, Cube, Looker, or a warehouse-native semantic view.

<figure><picture><source media="(max-width: 600px)" srcset="/images/tableau-semantic-layer/three-layers-mobile.svg"><img src="/images/tableau-semantic-layer/three-layers.svg" alt="Three adjacent Tableau semantic-layer concepts: a classic published data source on Tableau Cloud or Server governs relationships, fields and calculations for Tableau workbooks; Tableau Pulse metric definitions sit on one published data source and define measures, time and filters for Pulse metrics and digests; Tableau Semantics in Data 360 and Tableau Next defines semantic models, metrics and goals for Tableau Next and Agentforce. Only the third is the product Tableau calls Tableau Semantics. The three share vocabulary, not storage, execution or licensing." loading="lazy" decoding="async"></picture><figcaption>Figure 1. Three adjacent concepts, not one product: a classic published data source, a Tableau Pulse metric definition, and Tableau Semantics in Data 360 / Tableau Next. Based on Tableau Help and Salesforce documentation, December 2026.</figcaption></figure>

| What a team calls it | Where it lives in December 2026 | What it governs | Main consumer |
| --- | --- | --- | --- |
| The classic Tableau data model | A published data source in Tableau Cloud or Server, authored in Desktop or the web | Logical relationships, physical joins and unions, fields and calculations | Tableau workbooks |
| Tableau Pulse metric definitions | Tableau Cloud, built from one published data source | Measure, aggregation, time dimension, filters and metric display | Tableau Pulse insights and digests |
| Tableau Semantics | Data 360 and Tableau Next | Semantic models, metrics, goals and agent context | Tableau Next, Agentforce, Tableau through its semantic connector |

A question usually reveals which layer someone is discussing. Where is the definition stored? If the answer is a field in a published data source that a workbook can drag onto a shelf, the subject is classic Tableau's data model. If it is a definition that produces followed metrics and digests, the subject is Tableau Pulse. If it is a semantic model in Data 360 that Tableau Next and Agentforce query, the subject is Tableau Semantics. The answer changes what the definition can reach.

That is also the careful answer to "does Tableau have a semantic layer?" Tableau has semantic modeling in all three places. Only Tableau Semantics is the product Salesforce and Tableau describe as a semantic layer and ship as part of Data 360 and Tableau Next. It is not the same object as a Tableau published data source, and it is not a feature that a Tableau Cloud site turns on inside a workbook.

## 2. The classic layer: the data model inside a published data source

Every Tableau data source has a data model. <a href="https://help.tableau.com/current/pro/desktop/en-us/datasource_datamodel.htm" rel="nofollow noopener">Tableau's Help</a> describes it as a diagram that tells Tableau how to query the database tables. It has two layers. The logical layer is the canvas people see first; relationships join logical tables there, with no join type chosen up front because Tableau picks one from the fields and the context of the analysis. The physical layer is one level down, where joins and unions merge physical tables into a flat table. Each logical table is a container for at least one physical table.

That separation is the useful part of the classic model. A team can leave a data source normalized, relate `orders` to `customers` on `customer_id`, relate the date table, and let Tableau decide how to form the query. Inside the logical table that contains several physical tables, the team can use joins and unions where it needs them. Fields can be renamed, given a descriptive caption, and supplemented with calculated fields. Take a source with `orders.amount_usd`, `orders.refund_usd`, and a calculation that subtracts the refund for completed orders; the table relationship, the filter rule, and the output field all live in that one data source.

The unit people share is the published data source. Tableau's Help describes a published data source as a standalone asset on Tableau Cloud or Server; workbooks connect to it, and an update to it flows to the connected workbooks. This is the practical mechanism behind "define it once." A team can publish the `Orders` source with its relationships and calculations, then let analysts build workbooks on it instead of rebuilding the joins. Since Tableau 2026.2, a published data source can also be extended and composed: a creator can override semantic definitions, such as a field name or a new calculation, and publish the modified version, or relate several published sources into a new one.

The classic layer has an important boundary. It is a Tableau data source with Tableau expressions, Tableau relationship behavior and Tableau permissions. Its calculated fields may include level-of-detail expressions whose result depends on a worksheet's context. It is not a portable model format that another SQL engine can read and execute. That does not make it shallow; it means its semantics are bound to Tableau's query engine. [Our conversion guide](/blog/convert-tableau-to-ossie/) shows what survives when a classic data source is taken to Apache Ossie and what has to be recorded as a loss.

## 3. Tableau Pulse: metric definitions on a published data source

Tableau Pulse adds a metric contract on top of the classic data model. <a href="https://help.tableau.com/current/online/en-us/pulse_create_metrics.htm" rel="nofollow noopener">Its documentation</a> says that behind every metric is a metric definition. The definition is the single source of truth for the metadata that all metrics based on it use. A user selects a measure or an aggregated dimension, an aggregation such as sum or average, a time dimension, and the filters that define the value. Tableau then creates an initial metric, and people follow metrics rather than definitions.

The difference between a definition and a metric matters when a team counts objects. A definition is the parent: the measure, the time dimension and the options. A metric is an instance with a particular filter and time selection; changing the region or the period creates another metric from the same definition. That is why one definition can generate many things people follow. It also means a fix at the definition level reaches every metric that reads it, which is the governance argument for Pulse.

The data-source requirement is where Pulse most clearly inherits Tableau's model. A metric definition connects to one published data source. Tableau's help says it cannot be a source embedded in a workbook, and it cannot be several sources or a data blend unless the data is combined before publishing. It needs a measure that can be summed, averaged or otherwise aggregated; a time dimension at day, week, month, quarter or year; and at least one usable dimension. An extract or a live connection both work, as does a virtual connection. A metric that needs data from two systems therefore has a modeling task before it has a metric definition.

This layer is narrower than a semantic layer in the usual sense. It defines metrics and their presentation; the underlying published data source still owns the relationships, fields and calculations. Pulse's definition survives because that data source exists. Teams that came to Tableau before Pulse may remember the legacy Metrics feature; Tableau's help notes that it was retired in February 2024 when Pulse was released. "Tableau metric" today does not mean that old feature.

## 4. Tableau Semantics: the semantic layer in Data 360 and Tableau Next

Tableau Semantics is the layer with a formal semantic-layer name. <a href="https://www.salesforce.com/analytics/tableau-semantics/" rel="nofollow noopener">Salesforce's product page</a> calls it an AI-infused semantic layer integrated into Data 360 and Tableau Next. A semantic model contains data objects, their relationships, definitions such as calculations and measures, and metrics. The Semantic Query Generator takes a business question from a dashboard, an application or an agent and uses those definitions to produce SQL. Metrics sit on top of semantic models. Data Cloud was renamed Data 360 on October 14, 2025, so older pages may still use the previous name.

The product is not an evolution of a Tableau published data source. It runs in the Salesforce data platform, and its semantic models can be created in Data 360 or Tableau Next. Salesforce's FAQ, checked in December 2026, lists Tableau Semantics as generally available to Tableau Next customers as part of the Tableau+ SKU and to Data 360 customers. It also says Tableau Semantics is not available without Data 360. Salesforce Help adds that Tableau Plus customers need the TableauEinsteinPlatform license to use it. Those are licensing and packaging facts, not incidental footnotes; they determine whether a team has the feature at all.

Tableau has built several bridges between the worlds. A Tableau Semantics connector lets Tableau Desktop and Tableau Cloud query a semantic model; Tableau Server reaches a model through the Salesforce Data Cloud connector. A Tableau Next customer can also connect a published data source in Tableau Cloud directly to a semantic model in Data 360, which Salesforce Help describes as an integration that uses the existing Tableau content without migrating its data or metadata. That is not the same as making the published data source the canonical model. The connection makes the PDS the external query source for a separate semantic model, and the Help page limits the capability to Tableau Next customers.

There are limits on the Tableau side too. Tableau's semantic connector passes aggregated data to Tableau, so extracts are not available, and the Help page lists features that do not carry across, including sets, combined fields and viewing underlying data. This is not a fault in the connector; a semantic layer that compiles metric requests does not hand every client raw rows. It does tell an agent designer what to expect: the connector is a query path into the model, not a mirror of the source warehouse. The step that turns a request into SQL is also a planning problem in its own right, which is why [semantic-layer query planning](/blog/semantic-layer-query-planner/) matters once joins and grain are involved.

## 5. Metrics store, metric layer, semantic layer: the useful distinction

Tableau uses the capitalized term **Metrics Store** for a governed, central view of organizational metrics. The Tableau write-up on Tableau Semantics describes it as a way to centralize metrics in a single source of truth, set goals, trigger actions, and use AI assistance to deduplicate, clean and maintain definitions. Salesforce's product page describes the same area of the product as working across semantic models. Used cold, "metrics store" can sound like a database; in Tableau's wording it is a governance capability inside Tableau Semantics, not a separate install and not a synonym for the entire layer.

A metric layer is the other adjacent term. It is the metrics-focused part of a semantic layer: the definitions, calculations, grain, filters and dimensions that make a KPI portable across consumers. The broader semantic layer also holds the dataset relationships, entities and query path that make those metrics computable. [Our guide to the metric layer](/blog/what-is-metric-layer/) draws that line in full; the short version for this article is that a semantic layer without metrics is possible, while a metric layer without a model underneath is only a list of numbers waiting for a query.

Tableau's own documentation reviewed for this guide is conservative about "Tableau metrics layer." It says **metric definitions** in Tableau Pulse and **metrics** in Tableau Semantics; "Metrics Store" is the governance label it uses. If you encounter "Tableau metrics layer," treat it as a description of whichever metric-definition catalog the author means, not as a product name. That reading keeps the comparison honest and prevents a buyer from asking for a feature that no license line lists.

| Subset | What it is | What it is not | Where the label appears in Tableau |
| --- | --- | --- | --- |
| Semantic layer | The whole model: dataset relationships, dimensions, metrics, definitions and the path that compiles a request | A list of KPI names; a full layer needs a query path | Tableau Semantics; the classic data model and Pulse definitions are adjacent but narrower |
| Metric layer | The metrics-focused subset: each KPI's calculation, grain, filters and dimensions | The full dataset and relationship model | Tableau Semantics metrics; Tableau Pulse metric definitions |
| Metrics store | The governed inventory of metrics, their ownership, goals and maintenance | The query engine or all semantic metadata | The "Metrics Store" capability in Tableau Semantics |

The three words answer three different questions. A semantic layer answers "how does this business concept become a queryable number?" A metric layer answers "what is the one official calculation for this KPI?" A metrics store answers "who owns the definitions, what goal applies, and how do we keep duplicates out?" A team can need one, two or all three. The naming becomes a problem only when a license, an API or an agent assumes that the other two come with the one it bought.

## 6. How Tableau connects to external semantic layers: dbt, Snowflake, and the fine print

A team searching for a Tableau semantic layer dbt setup is usually asking whether Tableau can query dbt's metrics directly. The answer is yes, through the dbt Semantic Layer's Tableau connector, with conditions. <a href="https://docs.getdbt.com/docs/platform-integrations/semantic-layer/tableau" rel="nofollow noopener">dbt's documentation</a> describes the integration as a live connection through Tableau Desktop, Tableau Server or Tableau Cloud. It requires dbt v1.6 or later, Tableau Desktop 2021.1 or later, and a dbt account with the Semantic Layer configured. A creator installs the connector from Tableau Exchange, enters the dbt host, environment ID and a token, and then queries the exposed metrics, dimensions and entities from a worksheet. It is a genuine semantic-layer connection, not a data dump.

The conditions are the story. dbt's documentation says extracts are not supported, because the connection is live. It also lists custom SQL, initial SQL, table extensions, cross-database joins and some calculated-field functions as unsupported, and says descriptive labels configured in the metric layer may not appear in Tableau. A dashboard that needs a Tableau-side extract, a custom join or a calculation outside the supported set will not behave like a workbook built on a published data source. "Tableau is connected to dbt" is true, but it does not mean every Tableau feature is available.

Teams comparing a Tableau Snowflake semantic layer have a different route: a Snowflake semantic view. As of December 2026, Snowflake documents exporting a semantic view to a Tableau data source file as a Preview feature introduced on 5 March 2026. Calling `SYSTEM$EXPORT_TDS_FROM_SEMANTIC_VIEW` returns Tableau Data Source XML that is validated against Tableau Desktop 2025.2; the user saves it as a `.tds` file and opens it in Tableau Desktop. That produces a file from Snowflake's model, not a live dbt-style connection. Snowflake's documentation also lists limits for the Tableau path: no extracts, no Measure Values field, and restricted behavior for measures and non-numeric metrics. Preview status and the limits belong in the decision, not in a footnote.

These paths are not interchangeable. The quickest way to compare them is to ask what Tableau receives and what it gives up.

| Path | What Tableau receives | Direction and timing | Limits to check |
| --- | --- | --- | --- |
| dbt Semantic Layer connector | A live semantic-layer connection to defined metrics, dimensions and entities | Tableau queries dbt at worksheet time | No extracts; some Tableau features and calculations unsupported |
| Snowflake semantic view export | A generated Tableau data source (`.tds`) file | One-way export; Preview as of December 2026 | No extracts; measure and Count restrictions; repeat the export to refresh |
| Tableau Semantics connector | A live connection to a Tableau semantic model | Tableau queries the model | Aggregated data; no extracts; semantic-model controls take precedence |
| Apache Ossie import | A new Tableau semantic model built from an Ossie file | File converted with the Apache Ossie Salesforce Converter, then created through the Tableau Semantics Connect API | Ossie 0.1.1 only; calculated fields and metrics not translated; no sync |

The common thread is that Tableau is the consuming front end. In each path, the model owner and Tableau have to agree on which fields are exposed and which Tableau features remain safe. A connector can make a semantic layer reachable without making it identical to Tableau's own model. Check the limits before you promise a colleague that the dashboard will support an extract, a custom calculation or a view of the underlying rows.

## 7. Where Tableau's model boundary stops for external agents

Tableau is not closed to agents. Tableau MCP gives an external agent a supported path to Tableau's APIs, and Tableau Next MCP lets an agent query Tableau Semantics and search Tableau content. Through those paths an agent can ask a question and get a governed answer. The important detail is where the work happens: the agent sends the request to Tableau, and Tableau's semantic model supplies the definitions and compiles the query. The agent has a query surface, not the model.

That difference becomes visible when the same definition has to run somewhere else. A classic published data source carries Tableau relationships, Tableau calculations and Tableau permissions. A Tableau Semantics model runs inside Data 360 and is queried through Tableau Next, Agentforce or the connector. An agent that works only through those interfaces is fine. An agent that needs to take the definition into another warehouse, a notebook, or a multi-step plan that validates joins and grain has to reconstruct it from documentation or raw tables, and that reconstruction is where metric drift starts.

Tableau has moved toward the open model, but only part way. <a href="https://help.salesforce.com/s/articleView?id=analytics.c360_a_sl_osi_support_tab_semantics.htm&amp;language=en_US&amp;type=5" rel="nofollow noopener">Salesforce Help's page on Apache Ossie in Tableau Semantics</a> says Tableau Semantics supports Apache Ossie 0.1.1; other versions are not supported. The Help page also says that calculated fields and metrics are not translated and that changes in the external model are not synchronized into Tableau Semantics. The object and field API names in the Ossie file must match the API names in Data 360. A file goes through the Apache Ossie Salesforce Converter and the Tableau Semantics Connect API to become a Tableau semantic model; it is not a shared runtime with the external tool. The documented path runs from an Ossie file into Tableau, after which Tableau owns the model.

That boundary is why an open, executable semantic model matters. Apache Ossie is an open specification for datasets, relationships, fields and metrics; DOSI reads compatible Ossie models, validates them, and compiles supported metric requests into SQL for the target warehouse. DOSI exposes CLI, REST, MCP and other interfaces, so an agent can request a metric rather than invent a join. The difference from an import is in where the model can be executed and who can carry it. [The expression format](/blog/ossie-expression-sql/) is the part that makes a calculation portable, and a [query planner](/blog/semantic-layer-query-planner/) is the part that decides whether a given request can still be answered correctly at the requested grain.

Datus works on that open path rather than replacing the Tableau layer. The Datus Agent is open source and can build and maintain semantic context from existing sources; DOSI is the execution engine and uses the Elastic License 2.0, separately from the Apache Ossie standard. For classic Tableau sources, the Apache Ossie Converters project has a Tableau converter, and [our guide](/blog/convert-tableau-to-ossie/) shows its commands and its loss report. For teams still running a Tableau Server estate, the experimental [Datus Tableau plugin](/blog/datus-tableau-plugin/) syncs selected assets into checksummed source bundles and runs a read-only binding preflight for dashboard rebuilds. Neither tool claims to reproduce every worksheet; both make the gaps visible.

The honest advice is conditional. If every consumer of a metric is a Tableau workbook, a Tableau Pulse digest or an Agentforce assistant, Tableau's own layers are the shortest path and an extra open model adds work. The case for Apache Ossie plus an execution engine appears when a second consumer cannot live inside Tableau: a separate warehouse, an agent that needs to compile its own SQL, or a review process that wants the definition in git. Then the question is not which vendor owns the best semantic layer, but whether the model can leave the interface that created it.

## 8. A decision guide: choose by where the model must run

The layer names are easier to choose once the destination is explicit. Start with the consumer that needs the number and the engine that will compute it. The table below is a starting point, not a license recommendation; editions and connectors change.

| If the requirement is... | Start with... | Then verify... |
| --- | --- | --- |
| Reuse relationships and calculated fields across Tableau workbooks | The classic data model in a published data source | Whether the workbook needs an extract, an LOD expression or a feature the shared source supports |
| Follow KPI values and trends in Tableau Cloud | Tableau Pulse metric definitions | The source must be a single published data source with a valid measure and time dimension |
| Govern semantic models and metrics for Tableau Next and Agentforce | Tableau Semantics in Data 360 | Entitlement, Data 360 setup, and whether the existing PDS can be connected |
| Query dbt metrics from a Tableau worksheet | The dbt Semantic Layer connector | Live-only limits, dbt version and the Tableau features the dashboard needs |
| Use a Snowflake semantic view in Tableau | A Snowflake semantic view exported to a Tableau data source | Preview status, extract limits and the supported measure types |
| Let another engine or agent execute the same definition | An Apache Ossie model plus an execution engine such as DOSI | Whether the expressions and requested grains are supported, and who owns the model |

Two checks catch most mistakes. First, ask whether the definition is stored in the place the consumer can query. A Tableau Pulse metric is not available to dbt just because both call it a metric. Second, ask what "connect" means in the vendor's own documentation. A live semantic-layer connection, a generated `.tds` file and an imported semantic model have different refresh and feature behavior. Reading one page of official documentation is usually enough to place the connector in the right column.

## Conclusion

The Tableau semantic layer is not one object to compare with dbt or Cube. Tableau's classic data model, Tableau Pulse metric definitions and Tableau Semantics each hold meaning in a different place, and each serves a different consumer. The decision that matters is where a definition can execute: workbook, Pulse digest, Tableau Next conversation, or another engine entirely. Tableau Semantics' limited Apache Ossie import shows that the boundary is moving; it does not yet make a Tableau model a portable, executable contract.

If your consumers stay inside Tableau, use the layer Tableau gives you. If an agent or a second warehouse must use the same definition, design for an open model and an execution path from the start. See the [Tableau integration](/integrations/tableau/) for how Datus connects to Tableau, and read [what a semantic layer is](/blog/what-is-semantic-layer/) for the broader category.

<div class="post-cta"><a class="btn btn-primary btn-lg" href="/integrations/tableau/#try-locally">Try the Tableau path locally in your Datus Agent</a></div>

## Frequently asked questions

### Does Tableau have a semantic layer?

Yes, in three senses as of December 2026. Tableau Cloud, Server and Desktop have a data model inside published data sources; Tableau Pulse has metric definitions built on one published data source; and Tableau Semantics is the semantic layer integrated into Data 360 and Tableau Next. Only the last is the separately named semantic-layer product. Salesforce says Tableau Semantics is not available without Data 360.

### What is the difference between Tableau Semantics and Tableau Pulse?

Tableau Semantics is the semantic layer in Data 360 and Tableau Next; it stores semantic models, metrics and the definitions that agents query. Tableau Pulse is a Tableau Cloud experience whose metric definitions sit on a classic published data source. A Pulse definition describes how a measure is aggregated and over what time; a Tableau Semantics model describes the data objects, relationships, calculations and metrics that Tableau Next and Agentforce can query.

### Can Tableau connect to the dbt Semantic Layer?

Yes. dbt documents a live Tableau connector available through Tableau Exchange for Tableau Desktop, Tableau Server and Tableau Cloud. It requires dbt v1.6 or later and a configured Semantic Layer. The connection is live, so extracts are not supported, and dbt lists custom SQL, cross-database joins and some calculations as unsupported. Check those limits against the workbook before assuming parity with a published Tableau data source.

### Is the Tableau Metrics Store a separate product?

No. Tableau uses "Metrics Store" for the capability in Tableau Semantics that centralizes organizational metrics across semantic models, with goals, actions and AI-assisted maintenance. Salesforce's product page describes the same area as centralized metrics; Tableau's own write-up uses the Metrics Store name. It is not a standalone feature of Tableau Desktop and not a synonym for the whole semantic layer.

### Does Tableau Semantics import Apache Ossie models?

Yes, with limits. Salesforce Help says Tableau Semantics supports Apache Ossie 0.1.1 and that other versions are not supported. It also says calculated fields and metrics are not translated, the external model is not synchronized, and object and field API names must match Data 360. A file is converted with the Apache Ossie Salesforce Converter and created through the Tableau Semantics Connect API. Treat it as a one-way import, not a round-trip.

### Is Tableau Semantics generally available?

Salesforce's FAQ, checked in December 2026, says Tableau Semantics is generally available to Tableau Next customers as part of the Tableau+ SKU and to Data 360 customers. Salesforce also says it is not available without Data 360. Tableau Help notes that Tableau Plus customers need the TableauEinsteinPlatform license. Confirm the current entitlement with Salesforce before planning a deployment.

## Related articles

- [What is a semantic layer?](/blog/what-is-semantic-layer/) — the definition, architecture and failure modes behind the category.
- [What is a metric layer?](/blog/what-is-metric-layer/) — the metrics-focused subset, and how it differs from a semantic layer.
- [How to convert Tableau to Apache Ossie: what survives?](/blog/convert-tableau-to-ossie/) — the classic Tableau converter, its loss report and its boundaries.
- [Datus Tableau plugin: sync and rebuild Tableau dashboards](/blog/datus-tableau-plugin/) — the experimental read-only path from Tableau Server assets to a DOSI binding preflight.
- [Apache Ossie 0.3: expression.sql for portable metrics](/blog/ossie-expression-sql/) — the expression format that makes a metric portable.
- [Semantic layer query planner: how Dosi writes native SQL](/blog/semantic-layer-query-planner/) — joins, grain, filters and the SQL each warehouse receives.
