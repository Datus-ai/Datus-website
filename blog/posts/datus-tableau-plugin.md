---
title: "Datus Tableau Plugin: Rebuild Tableau Dashboards on DOSI"
description: "The experimental Datus Tableau plugin turns Tableau definitions into an Ossie-compatible YAML model and rebuilds the dashboard as a Datus report or dashboard."
showHeroDescription: false
heroImage: "/images/datus-tableau-plugin/cover-generated.webp"
heroImageAlt: "Editorial illustration: Tableau dashboard cards flow into a governed metric graph through the Datus Tableau path."
author: "Evan Paul"
date: 2026-12-29
lastmod: 2026-12-29
head:
  - - meta
    - name: keywords
      content: "Datus Tableau plugin, Tableau dashboard migration, Tableau dashboard rebuild, Tableau to Ossie, Tableau to DOSI, Tableau source bundle"
  - - meta
    - property: og:title
      content: "Datus Tableau Plugin: Rebuild Tableau Dashboards on DOSI"
  - - meta
    - property: og:description
      content: "The experimental Datus Tableau plugin turns Tableau definitions into an Ossie-compatible YAML model and rebuilds the dashboard as a Datus report or dashboard."
  - - meta
    - property: og:type
      content: article
  - - meta
    - property: og:url
      content: https://datus.ai/blog/datus-tableau-plugin/
  - - meta
    - property: og:image
      content: https://datus.ai/logo_dark.svg
  - - meta
    - name: twitter:card
      content: summary_large_image
  - - link
    - rel: canonical
      href: https://datus.ai/blog/datus-tableau-plugin/
---

# Datus Tableau Plugin: Rebuild Tableau Dashboards on DOSI

If your team still runs on Tableau, you know the feeling. A dashboard works, people trust it, and then someone asks for the same metric in a new report, in another tool, or from an AI agent. The chart is easy to find. The logic behind it — the joins, calculations, filters, and metric definitions — is buried in the workbook.

The Datus Tableau plugin is built to move both layers, not just the picture. It reads a Tableau dashboard and its definitions, turns the metric definitions and semantic model into an **Ossie-compatible YAML model**, and rebuilds the dashboard itself as a **Datus report or dashboard built on that model**. The model is the part you can review and reuse. The visual experience is rebuilt in Datus, not packed into an Ossie file. Let's walk through what that means, how it differs from the official Apache file converter, and how to try it on one dashboard without turning it into a huge migration.

## TL;DR

- **You get two linked outputs.** The metric definitions and semantic model behind a Tableau dashboard become an Ossie-compatible YAML model. The dashboard itself is rebuilt as a Datus report or dashboard that runs on that model.
- **The Datus Tableau plugin is the entry point.** It reads the dashboard and its supporting definitions from Tableau Cloud or Server, so the rebuild starts with the actual source logic instead of guesses.
- **Tableau stays read-only.** No publishing back, no deletes, no flow runs, no extract refreshes.
- **It isn't the official Apache converter.** That one works on classic Tableau data-source files, produces an Apache Ossie model and a classified loss report, and doesn't rebuild dashboards.
- **It's experimental, so validate.** Complex calculations, missing definitions, or permissions can block a chart. Compare the rebuilt result with Tableau before you trust it.

## 1. What the Datus Tableau plugin is for

Here's the problem in plain terms: a Tableau dashboard bundles two things that don't travel the same way. One is the definition layer — the data source's tables, joins, fields, calculations, and metric definitions that decide what a number means. The other is the visual layer — the layout, marks, filters, actions, and worksheet behavior that turn those definitions into something people read. Copy only the picture and the numbers stop meaning the same thing. Copy only the definitions and you don't have a dashboard anymore; you have a model.

The plugin is how you bring both across. You point it at a Tableau Cloud or Server dashboard, and it reads the definitions behind it. Those definitions become an [Ossie-compatible semantic model](/blog/what-is-semantic-layer/) — a governed layer you can review, reuse, and build on. Then the dashboard is rebuilt as a report or dashboard that runs on that model. That's the handoff most teams are missing: the metric logic stops living inside one workbook, and you still get a view people can use. For the Tableau side of the picture, see the [Tableau semantic layer guide](/blog/tableau-semantic-layer/); the [Tableau integration page](/integrations/tableau/) is the product overview.

<figure><picture><source media="(max-width: 600px)" srcset="/images/datus-tableau-plugin/datus-dashboard-flow-mobile.svg"><img src="/images/datus-tableau-plugin/datus-dashboard-flow.svg" alt="Datus's Tableau path: a Tableau dashboard with its metric definitions and semantic model passes through the Datus Tableau plugin into an Ossie-compatible YAML semantic model, then becomes a Datus report or dashboard built on that model. The path is read-only to Tableau and ends with validation." loading="lazy" decoding="async"></picture><figcaption>Figure 1. Datus’s Tableau path reads a Tableau dashboard and its definitions, produces an Ossie-compatible semantic model, and rebuilds the dashboard as a Datus report or dashboard on that model. The path is read-only to Tableau and must be validated. Based on Datus Tableau plugin README, December 2026.</figcaption></figure>

## 2. How the path works, start to finish

Here's the short version:

1. Read the Tableau dashboard and the definitions behind it.
2. Turn those definitions into an Ossie-compatible YAML semantic model.
3. Rebuild the dashboard as a Datus report or dashboard on that model.
4. Validate the numbers and the views against Tableau.

The Datus Studio November 2026 release shows that sequence in motion. In this 22-second excerpt, a Jaffle Shop Tableau dashboard becomes a Datus dashboard in one click, answers “Which store led net sales?” in chat, turns into a Weekly Store Brief report draft, and is published for the team.

<figure><video controls playsinline preload="metadata" poster="/images/datus-tableau-plugin/tableau-plugin-demo-poster.jpg" style="width:100%;height:auto;aspect-ratio:16/9;border-radius:8px" aria-label="Tableau dashboard demo: convert to Datus in one click, explore in chat, preview a report draft, and publish it."><source src="/images/datus-tableau-plugin/tableau-plugin-demo.mp4" type="video/mp4">Your browser cannot play this video.</video><figcaption>Figure 2. Excerpt from the Datus Studio November 2026 release (source 00:07–00:29). A Jaffle Shop Tableau dashboard moves through Datus: the converted model, a chat question, a Weekly Store Brief report draft, and publishing. Real migrations still need validation.</figcaption></figure>

Each step leaves you something you can check: the source read, the model, the rebuilt report or dashboard, and a comparison record. Don't skip the last one. A clean-looking rebuild proves nothing on its own.

**Read the dashboard and its definitions.** The plugin connects to Tableau Cloud or Server and targets a site, project, or dashboard you choose. It reads the dashboard along with its metric definitions, data sources, and semantic model — including the fields and calculations the view depends on, and the relationships that give those fields meaning. It doesn't crawl the whole estate by default. The read is read-only, and anything it can't reach — a missing permission, an unavailable definition — stays visible as a gap. That matters: a gap in the reading isn't proof the dependency doesn't exist.

After a sync, `datus tableau sync inspect <snapshot> --summary` is a good first check: it tells you the snapshot status, asset counts, chart names, dependencies and coverage codes. What it does not do is list formulas. To answer “which calculated fields does this dashboard use?”, start from the selected worksheet and follow its real field references.

### How do I list the calculated fields used by a Tableau dashboard?

“Defined in the workbook” and “used by this worksheet” are different facts. The plugin’s test fixture gives a useful pair. In the `local` worksheet, the rows shelf binds `[sales].[usr:Local:qk]`, and a column-instance maps that to `[Local]`. A second local field, `[Unused]`, sits in the same worksheet-local definitions, but no shelf binding reaches it. Only the first one is on the active path.

Start with the chart record in `assets.json`: read its worksheet bindings and `column-instance` mappings, then the local `datasource-dependencies`. Follow each referenced field into its scoped datasource definition, and use `dependencies.json` to keep track of the links. That is how the plugin gets from `[Local]` to its upstream fields — and where “defined” turns into “actually used.”

| Calculated field | Original formula | Referenced field | Use evidence in the selected worksheet, or item to review |
| --- | --- | --- | --- |
| `[Local]` | `[Scaled] + 1` | `[sales].[Scaled]` | Used: the `rows` binding goes through the column-instance `[usr:Local:qk]` to `[Local]`. Follow the chain to `[sales].[Scaled]` → `[sales].[Shared]` → `[sales].[Amount]`. |
| `[sales].[Scaled]` | `[Shared] * 2` | `[sales].[Shared]` | On the active path. The worksheet also references `other`, where another `[Scaled]` exists; the worksheet-local dependency scope resolves this one to `sales`. |
| `[sales].[Shared]` | `{FIXED : SUM([Amount])}` | `[sales].[Amount]` | Needs review: the used chain reaches this `FIXED` expression. The plugin records `tableau_calculation` and marks the `local` chart unsupported until the semantics are mapped. |
| `[Unused]` | `TOTAL(SUM([Amount]))` | `[sales].[Amount]` | Defined in the worksheet-local dependencies, but no shelf or column-instance reference reaches it. It is not on the used path, so it does not block the `local` chart. |

The useful part is the difference between the last two rows: `[Local]` is a plain `[Scaled] + 1` formula, but its dependency chain hits a `FIXED` expression; `[Unused]` is a table calculation that looks alarming in isolation and does not block a worksheet that never uses it. Both facts matter when you review a snapshot. Do not treat the presence of a formula as evidence that the view depends on it, and do not assume a simple formula is safe without following its references.

The full four-column inventory, including the upstream fields, is in [calculated-field-inventory.csv](/images/datus-tableau-plugin/calculated-field-inventory.csv). It comes from the plugin’s `test_worksheet_local_calculations_instances_and_datasource_scope` fixture; the field names, formulas and chart outcomes are the test’s. Check the flagged items against the Tableau worksheet before you trust a rebuild.


**Turn the definitions into an Ossie-compatible YAML model.** This is the main output, not a chart: a model. The plugin writes the dashboard's metric definitions and semantic model as an Ossie-compatible YAML model — metrics, dimensions, relationships, filters, and the other semantics the dashboard relies on. You can open it and review it. It becomes the shared definition layer for the next report, dashboard, or agent. Check it against the source before you trust it. A Tableau field can depend on context: an aggregation, a filter that applies at a certain stage, a date bucket, or a calculation at another level. If something is missing or outside what the path can express, it should stand out as an open item, not disappear into a plausible-looking metric.

**Rebuild the dashboard as a Datus report or dashboard.** Now the visual part. Datus uses its read of the Tableau source and the semantic model to recreate the dashboard as a Datus report or dashboard, with the metrics coming from that model. The result has its own layout, filters, and interactions. The Tableau dashboard is the reference — its layout isn't serialized into Ossie. That's what people mean when they say the dashboard is rebuilt rather than converted. You get a working experience in Datus, not a Tableau file with a different extension.

**Validate the result.** This is the step people skip, and it's the one that decides whether the migration worked. Compare representative Tableau numbers with the rebuilt results on the same grain, filters, date handling, and time zone. Then look at the report or dashboard itself: labels, default filters, date grouping, and who can see what. A model can parse and a chart can render while still getting the number wrong. The [semantic model validation guide](/blog/semantic-model-validation/) covers the model-side checks. Treat blocked charts as work, not as passes.

## 3. What changes, and what stays the same

The definition is the part worth keeping. Once a Tableau dashboard's metric definitions and semantic model are an Ossie-compatible YAML model, you can review them, version them, and reuse them. The rebuilt report or dashboard just consumes them. That's the difference between this and a one-off sync: the important output isn't a copied chart, it's a governed definition your next report, dashboard, or agent can share.

| Element | What happens in the Datus path |
| --- | --- |
| Metric definitions and semantic model | Turned into an Ossie-compatible YAML semantic model, then reviewed and validated |
| Dashboard layout, marks and interactions | Rebuilt as a Datus report or dashboard on that model; the Tableau layout is not serialized into Ossie |
| Tableau estate | Remains the read-only source; Datus does not write to Tableau |
| Numbers and behavior | Compared with representative Tableau results and views before acceptance |

Not everything comes across automatically. A Tableau dashboard can have a calculation whose result depends on the marks, the table position, or a compute-using setting. It can depend on a definition the plugin can't retrieve, or on access your reading account doesn't have. Those cases can block a chart or need someone to make a call. That's expected. They should show up as visible open items, not get flattened into a metric that looks fine. The promise isn't that every dashboard converts cleanly; it's that you get a rebuild you can validate.

The boundaries are simple once you say them out loud. Tableau is read-only: the plugin reads from it and never posts back, deletes, runs flows, or refreshes extracts. The Tableau layout is input to the rebuild, not something that gets serialized into the model. And what you use in the destination is a report or dashboard on the semantic model — not a new Tableau workbook. Keep those three straight and the rest of the path is much easier to reason about.

## 4. Datus Tableau plugin vs the official Apache converter

Both routes say Ossie and both start with Tableau, so they get mixed up. They solve different problems.

| | Official Apache Tableau converter | Datus Tableau plugin path |
| --- | --- | --- |
| Unit of work | a classic Tableau data-source file | a Tableau Cloud or Server dashboard and its semantic definitions |
| Input | classic `.tds`, `.twb`, `.tdsx` or `.twbx` data-source definitions | a live dashboard and the definitions behind it |
| Output | Apache Ossie YAML per data source plus a classified loss report | an Ossie-compatible YAML semantic model and a Datus report or dashboard rebuilt on it |
| Dashboard | does not read or rebuild dashboards | rebuilds the dashboard as a Datus report or dashboard |
| Best for | exporting a classic definition to an Ossie model | moving a dashboard experience into Datus on a governed model |

The official converter is a file tool. Give it a classic Tableau data-source file and it writes an Apache Ossie model plus a classified loss report. That's the whole job. It doesn't read or rebuild dashboards. This path is different: it starts from a live dashboard, turns its metric definitions and semantic model into an Ossie-compatible YAML model, and rebuilds the dashboard as a report or dashboard on that model. The [Tableau to Ossie comparison](/blog/convert-tableau-to-ossie/) covers the official converter in detail.

You can use both, and neither makes the other pointless. Maybe you convert a classic data source with the official converter and rebuild a dashboard experience with this path. Just don't ask the file converter to rebuild a dashboard — it won't. And don't expect this path to hand you an Ossie file that represents the Tableau layout. It doesn't serialize the layout. The model is Ossie-compatible; the visual result lives in Datus.

One more distinction worth keeping straight: an Ossie model isn't a dashboard. If what you need is an Ossie file from a classic data-source definition, the official converter is the shorter route. If you need the dashboard itself as a working experience, the file route stops before the visual rebuild. The destination is a working report or dashboard; the model is Ossie-compatible, but the visual result isn't an Ossie file.

## 5. When to choose it and how to start

Pick this path when the thing you need is a running report or dashboard in Datus, sitting on definitions people can review. It makes sense if you have a Tableau dashboard with a clear owner and a clear question, and you want those metrics to become shared context for reports, dashboards, and agents. If all you need is to export a classic data-source file to Apache Ossie, stop here and use the official converter. If the dashboard is full of worksheet-level calculations and nobody has written down the definitions, plan for a longer review and start with something small.

Start with one dashboard you already know the answer to. Get the dashboard owner and the metric owners in the room. Write down the business question and the expected numbers. Read the dashboard and its definitions, then check the generated model: do the metrics, dimensions, relationships, and filters mean what the source says? Look for anything marked incomplete. Rebuild the report or dashboard, then compare it with Tableau on the same grain, filters, date handling, and time zone. Check the small things too — labels, default filters, date grouping, access. Only after a reviewer signs off should you move to the next dashboard. That's a much safer path than starting with every dashboard at once.

The plugin needs read access to the Tableau site and the definitions behind the dashboard. Missing access can block part of the model; write that down as a gap, not an assumption. The [official plugin repository](https://github.com/Datus-ai/Datus-Plugins) and the [plugin README](https://github.com/Datus-ai/Datus-Plugins/blob/main/datus-tableau-plugin/README.md) are the reference for the current experimental release. Treat your first dashboard as a test of the definitions, not a demo. A small pilot that records what moved, what changed, and what's still blocked is more useful than a broad conversion with no agreed answer.

## Conclusion

Here's the whole thing in one sentence: Datus's Tableau path takes the definition layer and the visual layer of a Tableau dashboard and gives you two linked results — an Ossie-compatible YAML model for the metric definitions and semantic model, and a Datus report or dashboard rebuilt on that model. The Tableau layout doesn't get serialized into the Ossie file. The dashboard itself is rebuilt in Datus.

Can Datus convert a Tableau dashboard to Ossie? Yes, if you mean those two linked outputs. No, if you expect the layout to turn into YAML. And keep the limits in view: the path is experimental, Tableau stays read-only, and validation is part of the job. Get those straight and you end up with the durable piece — a governed semantic model — plus a report or dashboard your team can actually use.

<div class="post-cta"><a class="btn btn-primary btn-lg" href="/integrations/tableau/#demo">Watch the 22-second Tableau demo</a></div>

## Frequently asked questions

### Is the Datus Tableau plugin generally available?

No — it's experimental, not generally available. The official Datus-Plugins repository lists the plugin that way, and version 0.1.10 is current at the time of writing. It's read-only to Tableau, and you still need to check its output against the source. Command and configuration details can change. Start with one dashboard that has a known answer, review the model and the rebuilt report or dashboard, and record the comparison before you rely on it. Check the official README for the latest requirements.

### Can Datus convert Tableau dashboards to Apache Ossie?

Yes — and the answer has two parts. Datus turns the dashboard's metric definitions and semantic model into an Ossie-compatible YAML model, and it rebuilds the dashboard itself as a Datus report or dashboard built on that model. The Tableau layout is not serialized into the Ossie file; the visual artifact is rebuilt in Datus. This is a solution-level path through Tableau Cloud or Server, not the official `.tds`/`.twb` file converter. Treat coverage as experimental and validate the rebuilt result.

### What happens to the Tableau layout?

The layout doesn't become part of the model. Worksheet structure, marks, filters, and interactions serve as source material for a new Datus report or dashboard built on the semantic model. The rebuilt view has its own layout, so check labels, default filters, date grouping, and access — not just the numbers. The definitions go into an Ossie-compatible YAML model; the visual experience is rebuilt in Datus, not copied as an Ossie document.

### Does the plugin write to Tableau?

No. Tableau is read-only in this path. Datus reads the dashboard and its supporting definitions from Tableau Cloud or Server; it doesn't publish, delete, run a Prep flow, or refresh an extract. The original dashboard stays put while the rebuilt report or dashboard runs in Datus. If permissions or definitions are missing, that can limit what gets read. Treat those gaps as open work — not as proof that a dependency doesn't exist.

### Is the Datus path the same as the official Apache converter?

No. The official Apache Tableau converter is a file-level tool for classic data-source definitions. It writes Apache Ossie YAML plus a classified loss report, and it doesn't read or rebuild dashboards. The Datus path starts with a live Tableau Cloud or Server dashboard, turns its metric definitions and semantic model into an Ossie-compatible YAML model, and rebuilds the dashboard as a Datus report or dashboard. You can use both; pick by the artifact you need.

### Does a rebuilt dashboard prove the numbers match?

No. A model can parse, and a report can render, while still getting the number wrong. Tableau's calculation context, grain, filter order, and time zones are easy to miss. Compare representative metrics on the same grain, filters, and time zone, then check the rebuilt views and their filters. Blocked charts are open work. A successful rebuild is something to review, not proof of numerical equivalence.

## Related articles

- [Migrating from Tableau to Datus: Can You Trust the Numbers?](/blog/tableau-to-datus-migration-validation/) — a five-receipt test for validating store share before replacing a dashboard.
- [What Is the Tableau Semantic Layer? Tableau Semantics Guide](/blog/tableau-semantic-layer/) — the definitions a Tableau dashboard depends on.
- [Convert Tableau to Ossie: Official Converter vs Datus Path](/blog/convert-tableau-to-ossie/) — the file-level converter compared with this dashboard path.
- [What Is a Semantic Layer? Definition, Architecture & Example](/blog/what-is-semantic-layer/) — the governed layer the rebuilt report or dashboard runs on.
