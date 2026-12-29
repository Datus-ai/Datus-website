---
title: "Convert Tableau to Ossie: Official Converter vs Datus Path"
description: "Convert Tableau to Ossie: compare the official Apache file converter with Datus's path that turns definitions into an Ossie model and rebuilds dashboards."
showHeroDescription: false
author: "Evan Paul"
date: 2026-12-29
lastmod: 2026-12-29
heroImage: "/images/convert-tableau-to-ossie/cover-generated.webp"
heroImageAlt: "Editorial illustration: a Tableau data source file passes through the Apache Ossie converter into a semantic model, with a loss report beside it."
head:
  - - meta
    - name: keywords
      content: "convert tableau to ossie, tableau to ossie, Tableau classic converter, Tableau data source to Apache Ossie, Tableau semantic layer, Datus Tableau plugin, Tableau dashboard conversion"
  - - meta
    - property: og:title
      content: "Convert Tableau to Ossie: Official Converter vs Datus Path"
  - - meta
    - property: og:description
      content: "Convert Tableau to Ossie: compare the official Apache file converter with Datus's path that turns definitions into an Ossie model and rebuilds dashboards."
  - - meta
    - property: og:type
      content: article
  - - meta
    - property: og:url
      content: https://datus.ai/blog/convert-tableau-to-ossie/
  - - meta
    - property: og:image
      content: https://datus.ai/logo_dark.svg
  - - meta
    - name: twitter:card
      content: summary_large_image
  - - link
    - rel: canonical
      href: https://datus.ai/blog/convert-tableau-to-ossie/
---

# Convert Tableau to Ossie: Official Converter vs Datus Path

Most Tableau developers use "data source" for the connection, logical tables, joins, calculated fields and field metadata a worksheet queries. That object is not the dashboard. A `.tds` file can hold one data source definition; a `.twb` workbook can hold several data sources alongside worksheets and dashboards; a `.tdsx` or `.twbx` package carries the definition with its assets. A published data source is a server object other workbooks reference. A dashboard is a layout of worksheets and marks that reads those definitions at run time.

These are two different jobs. One is a file conversion: turn a classic Tableau data-source definition into Apache Ossie. The other is a solution-level migration: turn a Tableau dashboard's metric definitions and semantic model into an Ossie-compatible YAML model, then rebuild the dashboard itself as a Datus report or dashboard built on that model. The Tableau layout is not serialized into an Ossie file; the visual artifact is rebuilt as a Datus artifact. This guide compares both paths by what they take, what they deliver and where they stop.

## TL;DR

- **Converting a Tableau data source and converting a Tableau dashboard are different jobs with different destinations.** A classic data-source file becomes an Apache Ossie model. A dashboard's definitions become a model, and the dashboard is rebuilt as a Datus report or dashboard.
- **Route A is Apache's official file converter.** The Tableau classic converter in Apache Ossie Converters reads classic `.tds`, `.twb`, `.tdsx` and `.twbx` data-source definitions, writes Apache Ossie YAML plus a classified loss report, and does not read or rebuild dashboards.
- **Route B is Datus's Tableau path.** It turns a Tableau Cloud or Server dashboard's metric definitions and semantic model into an Ossie-compatible YAML model, then rebuilds the dashboard as a Datus report or dashboard built on that model. It is experimental and read-only to Tableau.
- **The two paths are complementary, not substitutes.** Route A exports a definition from a file. Route B migrates a dashboard and its meaning into Datus.
- **Neither result is numerical proof.** Converted definitions and rebuilt dashboards must be validated against representative Tableau results before anyone relies on them.

## 1. What you are actually trying to move

Tableau's semantic definition lives in its data sources. A data source contains the connection, logical tables, joins and relationships, fields, calculated fields and metadata that worksheets query. A `.tds` is one such definition serialized to a file; a `.twb` workbook can hold several data sources and the worksheets and dashboards that use them; `.tdsx` and `.twbx` packages carry those artifacts with their assets. A published data source is a server object that workbooks reference. A dashboard is a visual artifact: layout, marks, filters, actions and the worksheet context a table calculation depends on.

A data source is reusable; a dashboard is a consumer of it. One data source can feed many workbooks, and one workbook can use the same field differently on each sheet. That asymmetry explains why a data-source definition can travel as a model while the dashboard layout cannot. The data source is the declarative part. The dashboard carries per-view choices about field instances, filters, sorting, date granularity, marks and actions. A file-level converter can read the first; a dashboard migration must interpret the second as well.

| Tableau object | What it is | Which path can use it |
| --- | --- | --- |
| `.tds` / `.tdsx` | one data-source definition and its assets | Route A, the Apache file converter |
| `.twb` / `.twbx` | one or more data sources plus worksheets and dashboards | Route A reads the data-source definition; worksheets and dashboards stay out of scope |
| published data source | a server object referenced by workbooks | Route B, Datus reads from Tableau Cloud or Server |
| dashboard | a visual artifact built on data sources | Route B turns its definitions into an Ossie-compatible model and rebuilds the dashboard as a Datus report or dashboard |

Apache Ossie is a vendor-neutral YAML description of datasets, fields, relationships and metrics; a [semantic layer](/blog/what-is-semantic-layer/) is the layer that serves such definitions to consumers. Tableau's semantic layer is broader than one `.tds`: it includes the definitions, calculation behavior and permissions Tableau's query engine uses, and the [Tableau semantic layer guide](/blog/tableau-semantic-layer/) covers that surface. A conversion to Ossie maps the part of these definitions that fits a declarative model. It does not serialize Tableau worksheets: marks, layout and view-level calculation context have no equivalent in an Ossie document.

It also helps to name three possible outputs. One is a portable semantic definition: an Apache Ossie model for a classic data source. Another is an Ossie-compatible semantic model derived from the definitions a dashboard uses. The third is a rebuilt report or dashboard in a destination tool. The first two are models, and the third is a working analytics experience. A plan that says "convert the dashboard" without naming which output it wants will set the wrong expectation.

Meaning transfers only as far as the source and destination share the concept. Dataset grain, fields, relationships, metrics and definitions are shared ground. Filters, permissions, query behavior and presentation are engine-specific. A good migration keeps those differences visible rather than hiding them inside a successful-looking export.

The object tells you which route applies. A classic data-source file is work for the official Apache converter. A Tableau Cloud or Server dashboard, where the output is a semantic model and a rebuilt report or dashboard, is work for Route B. They can both be part of a migration programme, but one does not do the other's job.

Figure 1 shows the two destinations.

<figure><picture><source media="(max-width: 600px)" srcset="/images/convert-tableau-to-ossie/two-paths-mobile.svg"><img src="/images/convert-tableau-to-ossie/two-paths.svg" alt="comparison of two paths: Apache classic file converter turns classic Tableau data-source files into an Apache Ossie model and loss report without rebuilding dashboards; Datus turns a Tableau dashboard's metric definitions and semantic model into an Ossie-compatible YAML model and rebuilds the dashboard as a Datus report or dashboard based on that model." loading="lazy" decoding="async"></picture><figcaption>Figure 1. Two paths with different destinations: the Apache converter exports a data-source definition; Datus turns a Tableau dashboard's definitions into an Ossie-compatible semantic model and rebuilds the dashboard as a Datus report or dashboard. Based on the Apache Ossie Tableau converter README and Datus Tableau plugin README, December 2026.</figcaption></figure>

## 2. Route A — Apache's official file-level converter

Route A is the file-level converter. The Tableau classic converter is part of the open-source [Apache Ossie Converters repository](https://github.com/apache/ossie-converters). The [converter overview](/blog/apache-ossie-converters/) places it among the spokes around the [Apache Ossie standard](https://ossie.apache.org/), the open interchange format previously called [Open Semantic Interchange (OSI)](/blog/open-semantic-interchange-osi/). Its [Tableau README](https://github.com/apache/ossie-converters/tree/main/tableau) is the reference for its scope; the converter was added in [PR #82](https://github.com/apache/ossie-converters/pull/82), merged on 23 November 2026.

It reads classic data-source files — `.tds`, `.twb`, `.tdsx` and `.twbx` — and writes one `.ossie.yaml` per data source plus a classified `.loss.json` report. A workbook is read for its data-source layer; worksheets and dashboards are out of scope. The converter does not connect to Tableau Server and cannot rebuild a dashboard. It also offers an optional reverse command that writes a logical-layer `.tds` from an Ossie model; Snowflake and BigQuery are the registered warehouses.

The minimal official workflow is a single command family:

```sh
cd tableau
uv sync
uv run ossie-tableau convert <file-or-dir> -o out/
```

The loss report is not optional reading: the converter's policy is that nothing is dropped silently. Each element it cannot represent becomes a classified loss with a remedy. Datasets, fields, equality relationships, unions and many aggregate calculations can cross; LOD and table calculations, data blending, parameters, row-level security, extracts and file or published sources can become classified losses. For a solution decision, the list matters only where it touches the definitions your destination needs. A short validation note follows in Section 6.

A file-level converter is deliberately bounded. Its input is known, its output is inspectable, and a run can be repeated and diffed. That makes it a good fit for a definition someone wants to review, version, compare or load into another Ossie-compatible tool. The boundary is just as clear: no classic file, no conversion. A published data source that exists only on Tableau Cloud, or a dashboard whose logic depends on the current worksheet, is outside what the command can see.

The loss report is a review document, not a footnote. A team can decide which losses matter for its destination before anyone attempts a query. If the model is only going into version control or an interchange review, some losses may be acceptable; if it will replace a governed metric, the same loss can be a blocker.

Route A is a good fit when you have an exported classic data-source definition and need a portable Ossie model, for example to bring a legacy definition into another Ossie consumer. It is not a dashboard migration: no layout, marks or worksheet logic is rebuilt.

## 3. Route B — Datus's Tableau path

Route B starts with the dashboard. Datus's Tableau path, delivered through the experimental Datus Tableau plugin, reads a Tableau Cloud or Server dashboard and the sources and definitions behind it. It turns the dashboard's metric definitions and semantic model into an Ossie-compatible YAML model, then rebuilds the dashboard itself as a Datus report or dashboard built on that model. The Tableau layout is not serialized into the Ossie file; the layout is source material for the rebuild.

Unlike Route A, this is not a `.tds`/`.twb` file converter and it does not begin with a file. It is a solution-level migration: the unit of work is a dashboard and its semantic model, and the destination is a working report or dashboard built on that model. In that sense the dashboard path converts Tableau dashboards to Ossie: the definitions go into an Ossie-compatible model, and the visual artifact is reconstructed in the destination. It is not a promise that Tableau layout becomes Ossie YAML.

The path is experimental and read-only to Tableau: it does not publish to Tableau, delete content or run a Prep flow. It reads the selected dashboard and its supporting definitions from Tableau's APIs, captures their dependencies, and records what it can and cannot cover. Some Tableau logic — LOD expressions, table calculations, permissions or unavailable definitions — can block a chart or require a manual decision. This is a rebuild path with validation gates, not an automated conversion that should be trusted because it finished. The [plugin guide](/blog/datus-tableau-plugin/) covers the workflow and its limits; the [Tableau integration page](/integrations/tableau/) is the product overview.

## 4. The fundamental difference

The difference is the unit of work and the destination, not a winner. Route A operates on a definition in a file and stops at an interchange model. Route B operates on a dashboard in a live estate and continues to a rebuilt experience. Both can be useful; the common mistake is to ask one to do the other's job.

| | Route A — official Apache converter | Route B — Datus Tableau path |
| --- | --- | --- |
| Unit of work | a classic Tableau data-source definition | a Tableau Cloud or Server dashboard and its semantic definitions |
| Input | `.tds`, `.twb`, `.tdsx`, `.twbx` | a live Tableau dashboard or workbook estate and its dependent sources |
| What you get | Apache Ossie YAML per data source plus a classified loss report | an Ossie-compatible YAML model from the definitions, and the dashboard rebuilt as a Datus report or dashboard |
| Destination | an open semantic model you can take to another Ossie consumer | Datus, with the report or dashboard built on the model |
| Where it stops | does not read dashboards or rebuild visuals; unsupported logic is a recorded loss | experimental and read-only to Tableau; some Tableau logic can block a chart or need validation; layout is rebuilt, not serialized |
| Best fit | exporting or migrating a classic data-source definition | migrating a Tableau dashboard as a working analytics experience into Datus |

A team can use both: convert a classic definition with Route A, then rebuild the dashboard experience with Route B. The artifacts remain distinct. The official converter cannot read a dashboard, and the dashboard path is not the official `.tds`/`.twb` converter. That route converts the dashboard by carrying its metric definitions and semantic model into an Ossie-compatible YAML model and rebuilding the visual artifact as a report or dashboard. If your definitions arrive from another format such as Cube, dbt, Omni or Power BI, the [semantic model import guide](/blog/convert-semantic-models-to-ossie/) covers those routes.

The trade-off is scope, not quality. The file route is narrower, easier to audit and needs no live Tableau estate; it stops at the model. The dashboard route attempts more, so it carries more dependencies: permissions, source availability, worksheet logic and a destination that must render. Choose by how much of the original experience must survive, not by which tool sounds more capable.

An Ossie-compatible model is the durable part of either migration. Dashboards, report layouts and widget configurations are specific to their consumer; moving them again is another project. If the model is solid, a later rebuild has a foundation. If the model is wrong, a faithful-looking dashboard can hide the problem until someone asks a different question.

## 5. How to choose and run a small pilot

Choose by the artifact and the output, then test the choice on one object before widening.

1. **Name the artifact.** A classic `.tds`/`.twb` data-source definition points to Route A. A Tableau Cloud or Server dashboard, with its metric definitions and sources, points to Route B.
2. **Name the output.** Route A gives you an Apache Ossie model and a loss report. Route B gives you an Ossie-compatible YAML model and a Datus report or dashboard rebuilt on it. If you need only a definition, a dashboard rebuild is extra; if you need the dashboard experience, Route A stops short.
3. **Pilot on one object.** Pick a small data source or a dashboard with a known answer. For Route A, read the loss report before the model. For Route B, inspect the source coverage and the rebuilt result.
4. **Validate before widening.** Compare a handful of representative metrics and views with Tableau, then add files, dashboards or teams.

A pilot is a decision exercise, not a demonstration. Before widening, record the artifact, the intended output, the validation result and the known losses or blocked charts. That record makes a later go/no-go decision concrete. It also stops a small ambiguity from becoming a portfolio-wide surprise.

A first object should have an owner and a known answer. If no one can state what a dashboard is supposed to calculate, neither route can validate it; fix that before choosing a tool.

Route A needs no Datus. Datus, and its DOSI semantic layer, enters with Route B, when the destination is a governed report or dashboard built on an Ossie-compatible model. If your destination is another Ossie consumer and a classic file is what you have, the Apache converter is the smaller and more direct tool.

## 6. Validation before trust

Both routes produce candidates, not proof. A converted model can parse, an Ossie-compatible model can validate, and a rebuilt dashboard can render, without reproducing the same numbers. Tableau's calculation context, grain, filters and time zones are easy to get subtly wrong.

A useful test set is deliberately small: one direct aggregate, one grouped metric, one time comparison and one filtered total. Compare the same grain, filter, null rule and time zone. A difference is information: it may point to a grain error, a filter that belongs on the other side of an aggregate, a join that fans out, or a calculation whose context was lost. Record the source query and the destination query next to the result, so a reviewer can repeat the comparison without opening the original dashboard.

Visual checks sit beside the numbers. A rebuilt report or dashboard should be inspected for field labels, default filters, date handling and permissions, not only whether it renders. A screenshot is not a result set. The numbers and the way they can be filtered are the acceptance criteria.

For Route A, remember that a Tableau-dialect expression and a generated warehouse SQL expression are different claims: the converter may keep the original and write modeled SQL from its calculation catalogue, and it does not run the metric for you. For Route B, compare the rebuilt report or dashboard with the source views and treat blocked charts or missing definitions as open work. Record the difference and the source query next to the output; widen only when the comparison is boring.

## Conclusion

Two paths, two destinations. Route A is a file-level conversion from a classic Tableau data-source definition to Apache Ossie, with a classified loss report. Route B is Datus's Tableau path: it turns a dashboard's metric definitions and semantic model into an Ossie-compatible YAML model and rebuilds the dashboard as a Datus report or dashboard built on that model. Pick by the artifact and the outcome, and validate both before you rely on the numbers.

<div class="post-cta"><a class="btn btn-primary btn-lg" href="/integrations/tableau/#try-locally">Try the Tableau path locally in your Datus Agent</a></div>

## Frequently asked questions

### Is the Datus Tableau plugin the same as the official converter?

No. The official Apache Ossie Converters' Tableau classic converter is a file-level tool for classic `.tds`, `.twb`, `.tdsx` and `.twbx` data-source definitions. It writes Apache Ossie YAML and a classified loss report and does not read or rebuild dashboards. Datus's Tableau path is a solution-level migration: it turns a Tableau dashboard's metric definitions and semantic model into an Ossie-compatible YAML model and rebuilds the dashboard as a Datus report or dashboard. It is not the official file converter.

### Can Datus convert Tableau dashboards to Apache Ossie?

Yes, with two linked outputs. Datus turns the dashboard's metric definitions and semantic model into an Ossie-compatible YAML model, and it turns the dashboard itself into a Datus report or dashboard built on that model. The Tableau layout is not serialized into an Ossie file; the visual artifact is rebuilt as a Datus artifact. This is a solution-level path through Tableau Cloud or Server, not the official `.tds`/`.twb` file converter. Coverage is experimental, so validate the rebuilt result.

### Does the official converter read Tableau dashboards?

No. The Apache Tableau classic converter reads classic data-source files and writes an `.ossie.yaml` per data source plus a classified loss report. Worksheets and dashboards are out of scope. It cannot rebuild a dashboard. Use Datus's Tableau path for a Tableau Cloud or Server dashboard and its semantic model.

### Which Tableau files does the official converter read?

It reads the four classic formats: `.tds` and `.tdsx` for data sources, `.twb` and `.twbx` for workbooks. Packaged files are read in memory, and every inner `.twb` or `.tds` is converted. Each data source becomes its own Ossie YAML document with a matching `.loss.json` report. Worksheets and dashboards are out of scope.

### What happens to the Tableau dashboard layout?

The layout is not serialized into an Ossie file. Datus uses the dashboard as the unit of work, turns its metric definitions and semantic model into an Ossie-compatible YAML model, and rebuilds the visual artifact as a Datus report or dashboard. The original Tableau layout informs that rebuild; it does not become marks, layout or worksheet context in an Ossie document. The official Apache converter does not read dashboards at all.

### Is a successful conversion or rebuild proof that the numbers match?

No. A conversion is a syntax and semantic candidate, and a rebuilt dashboard is a candidate too. Neither proves numerical equivalence with Tableau. Compare representative metrics and views at the same grain, filters, null handling and time zone, and treat blocked charts, missing definitions and recorded losses as open work. Validate before anyone relies on the result.

## Related articles

- [Apache Ossie Converters: YAML to dbt, Cube and More](/blog/apache-ossie-converters/) — the converter landscape this Tableau spoke belongs to.
- [Convert Semantic Models to Ossie: Cube, dbt and More](/blog/convert-semantic-models-to-ossie/) — the import path for other source formats and how diagnostics steer it.
- [What Is a Semantic Layer? Definition, Architecture & Example](/blog/what-is-semantic-layer/) — the model, metric and consumer vocabulary this conversion preserves.
- [Open Semantic Interchange: From OSI to Apache Ossie](/blog/open-semantic-interchange-osi/) — the standard and its history.
- [The Tableau Semantic Layer](/blog/tableau-semantic-layer/) — the broader Tableau surface this conversion maps.
- [The Datus Tableau Plugin](/blog/datus-tableau-plugin/) — Tableau Server synchronization and DOSI-based dashboard rebuilding.
