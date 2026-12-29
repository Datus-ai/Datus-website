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

Open a Tableau dashboard and you see one experience: titles, bars, filters and a layout a team has learned to read. Behind that view sit two different assets. One is the definition layer — the data source's relationships, fields, calculations and the metric definitions that decide what a number means. The other is the visual layer — the layout, marks, filters, actions and worksheet context that turn those definitions into a view. A migration that carries only one of them does not move the dashboard.

Datus's Tableau path keeps the two together but treats them differently. It turns a Tableau dashboard's metric definitions and semantic model into an **Ossie-compatible YAML semantic model**, then rebuilds the dashboard itself as a **Datus report or dashboard built on that model**. The definitions become a governed layer; the visual experience is reconstructed in Datus rather than serialized into an Ossie file. This guide explains the path at solution level: what it is for, what it produces, how it differs from the official Apache file converter, and how to test it on one dashboard before widening.

## TL;DR

- **Datus's Tableau path has two linked outputs.** A Tableau dashboard's metric definitions and semantic model become an Ossie-compatible YAML semantic model; the dashboard itself is rebuilt as a Datus report or dashboard built on that model.
- **The Datus Tableau plugin is the front door.** It reads a Tableau Cloud or Server dashboard and its supporting definitions, then gives the Datus rebuild path the source understanding it needs.
- **Tableau is a read-only source.** Datus does not write to Tableau: no publishing, deleting, flow runs or extract refreshes.
- **This is not the official Apache file converter.** That tool turns classic Tableau data-source files into an Apache Ossie model and a classified loss report; it does not rebuild dashboards.
- **The path is experimental and needs validation.** Complex calculations, missing definitions or permissions can block a chart or require review. A rebuilt report or dashboard still has to match the source numbers and views.

## 1. What the Datus Tableau plugin is for

The problem is not that Tableau teams lack dashboards. It is that the meaning inside those dashboards is hard to reuse. A metric may be defined in a published data source, restated in a worksheet calculation, and explained again in the sentence a manager uses to introduce the report. When the same team wants a governed definition for a report, a new dashboard or an AI-assisted question, the Tableau logic has to be recovered and rewritten. Copying a screenshot or a chart type moves only the surface.

The plugin is built for that handoff. It is the front door to a solution-level path: read a Tableau dashboard and its semantic definitions, carry the definitions into an [Ossie-compatible semantic model](/blog/what-is-semantic-layer/), and rebuild the dashboard experience on top of it. The destination is not a Tableau file. It is a report or dashboard whose metrics come from the model, which makes those definitions reusable across later reports, dashboards and agents. For background on the source side, see the [Tableau semantic layer guide](/blog/tableau-semantic-layer/); the [Tableau integration page](/integrations/tableau/) is the product overview.

<figure><picture><source media="(max-width: 600px)" srcset="/images/datus-tableau-plugin/datus-dashboard-flow-mobile.svg"><img src="/images/datus-tableau-plugin/datus-dashboard-flow.svg" alt="Datus's Tableau path: a Tableau dashboard with its metric definitions and semantic model passes through the Datus Tableau plugin into an Ossie-compatible YAML semantic model, then becomes a Datus report or dashboard built on that model. The path is read-only to Tableau and ends with validation." loading="lazy" decoding="async"></picture><figcaption>Figure 1. Datus’s Tableau path reads a Tableau dashboard and its definitions, produces an Ossie-compatible semantic model, and rebuilds the dashboard as a Datus report or dashboard on that model. The path is read-only to Tableau and must be validated. Based on Datus Tableau plugin README, December 2026.</figcaption></figure>

## 2. The flow at solution level

The path has four moves: read the source, build the model, rebuild the dashboard, and validate the result. They stay separate because each produces something a person can review: source understanding, a semantic model, a rebuilt report or dashboard, and a record of whether the result agrees with Tableau. No one output substitutes for the next.

**Read the dashboard and its definitions.** The plugin connects to Tableau Cloud or Server, targets a chosen site, project or dashboard, and reads the dashboard together with the metric definitions, data sources and semantic model behind it. That includes the field and calculation logic the view depends on and the relationships that give those fields meaning. The scope is explicit rather than a default crawl of the estate. The read is read-only to Tableau, and it records what it could not reach. Missing permissions or unavailable definitions remain visible gaps, not silent assumptions.

**Turn the definitions into an Ossie-compatible YAML model.** The central artifact is a semantic model, not a rebuilt chart. The plugin translates the dashboard's metric definitions and semantic model into an Ossie-compatible YAML representation: metrics, dimensions, relationships, filters and the other semantics the dashboard depends on. The model is reviewable and becomes the shared definition layer for what comes next. It should be checked against the source before it is trusted, because a Tableau field can depend on context: an aggregation, a filter stage, a date bucket or a calculation at another level. Where a definition is missing or a calculation is outside what the path can express, that remains an explicit open item.

**Rebuild the dashboard as a Datus report or dashboard.** The visual experience is rebuilt, not serialized. Datus uses its understanding of the Tableau source and the semantic model to recreate the report or dashboard with the metrics that model defines. The result has its own layout, filters and interactions; the original Tableau layout guides the rebuild, but it does not become an Ossie document.

**Validate the result.** The path ends with validation, not with a rendered canvas. Compare representative Tableau numbers with destination results on the same grain, filters, date handling and time zone. Then check the rebuilt report or dashboard itself: labels, default filters, date grouping and who can see what. A model can parse and a visual can render without reproducing the original answer, so both checks matter. The [semantic model validation guide](/blog/semantic-model-validation/) covers the model-side check. Treat blocked charts as open work, not as passed by default.

## 3. What changes, and what stays the same

The durable move is the definition. A Tableau dashboard's metric definitions and semantic model become an Ossie-compatible YAML model that a team can review and reuse. That model carries what a metric means; the rebuilt report or dashboard consumes it. This is why the path is more than a sync job: its main asset is a governed definition that later reports, dashboards and agents can share, not just a copy of the source objects.

| Element | What happens in the Datus path |
| --- | --- |
| Metric definitions and semantic model | Turned into an Ossie-compatible YAML semantic model, then reviewed and validated |
| Dashboard layout, marks and interactions | Rebuilt as a Datus report or dashboard on that model; the Tableau layout is not serialized into Ossie |
| Tableau estate | Remains the read-only source; Datus does not write to Tableau |
| Numbers and behavior | Compared with representative Tableau results and views before acceptance |

Some things do not survive automatically. A Tableau dashboard can use calculations whose result depends on the marks, the table position or a compute-using setting. It can depend on a definition the plugin cannot retrieve, or on access the reading account does not have. Those cases can block a chart or require a reviewer's decision. The path should surface them as open items rather than flatten them into a plausible-looking metric. That is why the result is a validated rebuild, not an automated promise that every dashboard converts cleanly.

Three boundaries matter in practice. Tableau remains the authoritative source for this migration and is read-only; the plugin does not publish back, delete, run a flow or refresh extracts. The Tableau visual layer is source material for the rebuild, not content serialized into the semantic model. And the destination is a report or dashboard on the semantic model, not a new Tableau workbook. People can review the model, steer the rebuild and accept or reject a difference before the result is treated as production-ready.

## 4. Datus Tableau plugin vs the official Apache converter

The two paths are easy to confuse because both mention Ossie and both start with Tableau. They do different jobs, on different objects, with different destinations.

| | Official Apache Tableau converter | Datus Tableau plugin path |
| --- | --- | --- |
| Unit of work | a classic Tableau data-source file | a Tableau Cloud or Server dashboard and its semantic definitions |
| Input | classic `.tds`, `.twb`, `.tdsx` or `.twbx` data-source definitions | a live dashboard and the definitions behind it |
| Output | Apache Ossie YAML per data source plus a classified loss report | an Ossie-compatible YAML semantic model and a Datus report or dashboard rebuilt on it |
| Dashboard | does not read or rebuild dashboards | rebuilds the dashboard as a Datus report or dashboard |
| Best for | exporting a classic definition to an Ossie model | moving a dashboard experience into Datus on a governed model |

The official converter is a file-level tool. It reads classic data-source definitions and writes an Apache Ossie model and a classified loss report. It does not read or rebuild a dashboard. The dashboard path is solution-level: it takes a dashboard as the unit of work, turns its metric definitions and semantic model into an Ossie-compatible YAML model, and rebuilds the visual artifact as a report or dashboard on that model. The [Tableau to Ossie comparison](/blog/convert-tableau-to-ossie/) covers the official converter in detail. Neither tool makes the other redundant: a team can use the official converter for a classic definition and the Datus path for a dashboard experience. The distinction is the artifact and the destination, not a claim that one tool replaces the other.

Not every Ossie model is a dashboard. The official converter's YAML and the dashboard-path model serve different needs. If you only need an Ossie file from a classic data-source definition, the official converter is the direct route. If you need the dashboard itself as a working Datus experience, the file route stops before the visual rebuild. The Datus path's destination is Datus; its model is Ossie-compatible, but the visual result is not an Ossie file.

## 5. When to choose it and how to start

Choose this path when the artifact you need is a running report or dashboard in the destination, anchored to definitions everyone can review. It fits a team that already has a Tableau dashboard with a known owner and purpose, and wants those metrics to become shared context for reports, dashboards and agents. It is not the first move if you only need to export a classic data-source file to Apache Ossie; use the official converter for that. If the dashboard depends heavily on worksheet-level calculations and its definitions are undocumented, expect a longer review and pick a smaller object first.

Start with one dashboard whose answer is known. Name the owner and the metric owners, and write down the business question and the expected numbers. Read the dashboard and its definitions, then review the generated semantic model: metrics, dimensions, relationships and filters should mean what the source says. Look for the points the path marked as incomplete. Rebuild the report or dashboard on that model, then compare the same grain, filters, date handling and time zone against Tableau. Check the visual details too, including labels, default filters, date grouping and access. Only after a reviewer accepts the result should you widen to more dashboards or teams.

The path needs read access to the Tableau site and the definitions behind the dashboard. Missing access can block part of the model; that gap belongs in the pilot record, not in a hidden assumption. The [official plugin repository](https://github.com/Datus-ai/Datus-Plugins) and the [plugin README](https://github.com/Datus-ai/Datus-Plugins/blob/main/datus-tableau-plugin/README.md) are the reference for the current experimental release. The first dashboard is a test of definitions, not a demo. A small pilot that records what moved, what changed and what remains blocked is more useful than a broad conversion with no agreed answer.

## Conclusion

The Datus Tableau plugin matters because it treats a dashboard as two things at once: a definition layer that can become an Ossie-compatible YAML semantic model in Datus, and a visual experience that can be rebuilt as a Datus report or dashboard on that model. That two-output answer is the right response to "Can Datus convert a Tableau dashboard to Ossie?" The definitions go into the model, the dashboard is rebuilt in Datus, and the Tableau layout is not serialized into an Ossie file. The path is experimental, read-only to Tableau and incomplete without validation. Teams that keep those boundaries clear get the durable part — a governed semantic model — and a working report or dashboard to go with it.

<div class="post-cta"><a class="btn btn-primary btn-lg" href="/integrations/tableau/#try-locally">Try the Tableau path locally in your Datus Agent</a></div>

## Frequently asked questions

### Is the Datus Tableau plugin generally available?

No. The official Datus-Plugins repository lists the plugin as experimental, and version 0.1.10 is current at the time of writing. It is read-only to Tableau and needs validation against the source. Command and configuration details may change. For a pilot, use one dashboard with a known answer, review the generated semantic model and the rebuilt report or dashboard, and record the comparison before relying on it. Check the official README for the latest status and requirements.

### Can Datus convert Tableau dashboards to Apache Ossie?

Yes, with two linked outputs. Datus turns the dashboard's metric definitions and semantic model into an Ossie-compatible YAML model, and it rebuilds the dashboard itself as a Datus report or dashboard built on that model. The Tableau layout is not serialized into the Ossie file; the visual artifact is rebuilt in Datus. This is a solution-level path through Tableau Cloud or Server, not the official `.tds`/`.twb` file converter. Coverage is experimental, so validate the rebuilt result.

### What happens to the Tableau layout?

The layout is not serialized into the model. Tableau's worksheets, marks, filters and interactions are source material for a new Datus report or dashboard built on the semantic model. The rebuilt view has its own layout and should be checked for labels, default filters, date grouping and access alongside the numbers. The definitions are carried into an Ossie-compatible YAML model; the visual experience is reconstructed in Datus rather than copied as an Ossie document.

### Does the plugin write to Tableau?

No. Tableau is read-only in this path. Datus reads the dashboard and its supporting definitions from Tableau Cloud or Server and does not publish, delete, run a Prep flow or refresh an extract. The original dashboard stays in place while the rebuilt report or dashboard runs in Datus. Missing permissions or unavailable definitions can limit what can be read, so treat those gaps as open work rather than as evidence that a dependency does not exist.

### Is the Datus path the same as the official Apache converter?

No. The official Apache Tableau converter is a file-level tool for classic data-source definitions: it writes Apache Ossie YAML and a classified loss report and does not read or rebuild dashboards. The Datus path starts from a live Tableau Cloud or Server dashboard, turns its metric definitions and semantic model into an Ossie-compatible YAML model, and rebuilds the dashboard as a Datus report or dashboard. The two can coexist; choose by the artifact you need.

### Does a rebuilt dashboard prove the numbers match?

No. A model can parse and a report can render without reproducing the original numbers. Tableau calculation context, grain, filter order and time zones are easy to get subtly wrong. Compare representative metrics on the same grain, filters and time zone, then check the rebuilt views and their filters. Treat blocked charts as open work. A successful rebuild is a candidate for review, not proof of numerical equivalence.

## Related articles

- [What Is the Tableau Semantic Layer? Tableau Semantics Guide](/blog/tableau-semantic-layer/) — the definitions a Tableau dashboard depends on.
- [Convert Tableau to Ossie: Official Converter vs Datus Path](/blog/convert-tableau-to-ossie/) — the file-level converter compared with this solution-level dashboard path.
- [What Is a Semantic Layer? Definition, Architecture & Example](/blog/what-is-semantic-layer/) — the governed layer the rebuilt report or dashboard runs on.
