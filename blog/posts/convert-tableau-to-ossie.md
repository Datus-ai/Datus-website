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

You've probably spent hours on a `.tds`: the joins, the calculated fields, the field names you renamed three times. Then someone opens the dashboard people actually use and asks why a number looks off. The data source and the dashboard are separate pieces, and that distinction is what this article is about. A `.tds` holds one data-source definition: connection, tables, joins, calculated fields and field metadata. A `.twb` workbook can hold several data sources, plus the worksheets and dashboards that use them. `.tdsx` and `.twbx` are packaged versions with their supporting assets. A published data source is a server object that workbooks reference, while a dashboard is the view layer — worksheets, marks, filters, layout — that queries your definitions.

So "convert Tableau to Ossie" can mean two different things. One is a file conversion: take a classic Tableau data-source definition and express it in Apache Ossie. The other is a dashboard migration: take the metric definitions and semantic model behind a Tableau dashboard, turn those into an Ossie-compatible YAML model, then rebuild the dashboard itself as a Datus report or dashboard on that model. The Tableau layout doesn't get serialized into the Ossie file; the visual artifact gets rebuilt in Datus. This guide is about telling the two paths apart and knowing what you'll actually get.

## TL;DR

- **Converting a Tableau data source and converting a Tableau dashboard are different jobs.** A classic data-source file becomes an Apache Ossie model. A dashboard's definitions become a model, and the dashboard itself is rebuilt as a Datus report or dashboard.
- **Route A is Apache's official file converter.** The Tableau classic converter in Apache Ossie Converters reads classic `.tds`, `.twb`, `.tdsx` and `.twbx` data-source definitions, writes Apache Ossie YAML plus a classified loss report, and doesn't read or rebuild dashboards.
- **Route B is Datus's Tableau path.** It turns a Tableau Cloud or Server dashboard's metric definitions and semantic model into an Ossie-compatible YAML model, then rebuilds the dashboard as a Datus report or dashboard on that model. It's experimental and read-only to Tableau.
- **The two paths are complementary, not substitutes.** Route A exports a definition from a file. Route B migrates a dashboard and its meaning into Datus.
- **Neither result proves the numbers match.** You still have to validate converted definitions and rebuilt dashboards against representative Tableau results.

## 1. What you're actually trying to move

By "semantic definition" I mean the data source itself: the connection, logical tables, joins and relationships, fields, calculated fields and metadata that worksheets query. A `.tds` is that definition saved as a file. A `.twb` workbook can hold several data sources, plus the worksheets and dashboards that use them; `.tdsx` and `.twbx` are packaged versions with their assets. A published data source lives on Tableau Cloud or Server and is referenced by workbooks. A dashboard is a different artifact: layout, marks, filters, actions, and the worksheet context a table calculation depends on.

A data source is reusable; a dashboard is one of its consumers. One data source can feed many workbooks, and the same field can be used differently on every sheet. That's why a data-source definition can travel as a model while a dashboard layout can't. The data source holds the declarative part. The dashboard carries per-view decisions: field instances, filters, sort order, date granularity, marks and actions. A file-level converter can read the first. A dashboard migration has to understand the second too.

| Tableau object | What it is | Which path can use it |
| --- | --- | --- |
| `.tds` / `.tdsx` | one data-source definition and its assets | Route A, the Apache file converter |
| `.twb` / `.twbx` | one or more data sources plus worksheets and dashboards | Route A reads the data-source definition; worksheets and dashboards stay out of scope |
| published data source | a server object referenced by workbooks | Route B, Datus reads from Tableau Cloud or Server |
| dashboard | a visual artifact built on data sources | Route B turns its definitions into an Ossie-compatible model and rebuilds the dashboard as a Datus report or dashboard |

Apache Ossie is a vendor-neutral YAML description of datasets, fields, relationships and metrics. A [semantic layer](/blog/what-is-semantic-layer/) serves those definitions to consumers. Tableau's own semantic layer is bigger than one `.tds`: it also includes the calculation behavior, permissions and definitions its query engine uses, and the [Tableau semantic layer guide](/blog/tableau-semantic-layer/) goes into that. An Ossie conversion maps the part of those definitions that fits a declarative model. It doesn't serialize your worksheets: marks, layout and view-level calculation context don't exist in an Ossie document.

It helps to name three possible outputs. One is a portable semantic definition: an Apache Ossie model for a classic data source. Another is an Ossie-compatible semantic model built from the definitions a dashboard uses. The third is a rebuilt report or dashboard in a destination tool. The first two are models; the third is a working analytics experience. If someone says "convert the dashboard" without saying which one they want, you'll expect the wrong thing.

Meaning only travels as far as both sides share the concept. Dataset grain, fields, relationships, metrics and definitions are shared ground. Filters, permissions, query behavior and presentation are engine-specific. Good migrations keep those differences visible instead of burying them inside an export that looks successful.

So start with the object. A classic data-source file is a job for the official Apache converter. A Tableau Cloud or Server dashboard — where the output is a semantic model plus a rebuilt report or dashboard — is a job for Route B. Both can be part of one migration plan, but neither does the other's job.

Figure 1 shows where the two paths end up.

<figure><picture><source media="(max-width: 600px)" srcset="/images/convert-tableau-to-ossie/two-paths-mobile.svg"><img src="/images/convert-tableau-to-ossie/two-paths.svg" alt="comparison of two paths: Apache classic file converter turns classic Tableau data-source files into an Apache Ossie model and loss report without rebuilding dashboards; Datus turns a Tableau dashboard's metric definitions and semantic model into an Ossie-compatible YAML model and rebuilds the dashboard as a Datus report or dashboard based on that model." loading="lazy" decoding="async"></picture><figcaption>Figure 1. Two paths with different destinations: the Apache converter exports a data-source definition; Datus turns a Tableau dashboard's definitions into an Ossie-compatible semantic model and rebuilds the dashboard as a Datus report or dashboard. Based on the Apache Ossie Tableau converter README and Datus Tableau plugin README, December 2026.</figcaption></figure>

## 2. Route A — Apache's official file-level converter

Route A is the file-level converter. The Tableau classic converter lives in the open-source [Apache Ossie Converters repository](https://github.com/apache/ossie-converters). The [converter overview](/blog/apache-ossie-converters/) puts it among the spokes built around the [Apache Ossie standard](https://ossie.apache.org/), the open interchange format formerly called [Open Semantic Interchange (OSI)](/blog/open-semantic-interchange-osi/). Its [Tableau README](https://github.com/apache/ossie-converters/tree/main/tableau) is the scope reference; the converter landed in [PR #82](https://github.com/apache/ossie-converters/pull/82), merged on 23 November 2026.

Feed it a classic data-source file — `.tds`, `.twb`, `.tdsx` or `.twbx` — and it writes one `.ossie.yaml` per data source plus a `.loss.json` report. It reads the workbook's data-source layer only; worksheets and dashboards are out of scope. It doesn't connect to Tableau Server, and it can't rebuild a dashboard. There's also an optional reverse command that writes a logical-layer `.tds` from an Ossie model; Snowflake and BigQuery are the registered warehouses.

Here's the whole official workflow:

```sh
cd tableau
uv sync
uv run ossie-tableau convert <file-or-dir> -o out/
```

The loss report isn't optional reading. The converter's rule is that nothing is dropped silently: anything it can't represent becomes a classified loss with a suggested fix. Datasets, fields, equality relationships, unions and many aggregate calculations make it across. LOD and table calculations, data blending, parameters, row-level security, extracts, and file or published sources can become losses. For a solution decision, what matters is whether a loss touches a definition your destination needs. We'll come back to validation in Section 6.

The file-level path is deliberately bounded. Its input is known, its output is inspectable, and a run can be repeated and diffed. That makes it a good fit when you want to review, version, compare or load a definition into another Ossie-compatible tool. The boundary is just as clear: no classic file, no conversion. A published data source that lives only on Tableau Cloud, or a dashboard whose logic lives in the current worksheet, is outside what this command can see.

The loss report is a review document, not a footnote. You can decide which losses matter for your destination before anyone runs a query. If the model is going into version control or an interchange review, some losses might be fine. If it's going to replace a governed metric, the same loss may be a blocker.

Use Route A when you've got a classic data-source definition to export and need a portable Ossie model. It's also a good way to bring a legacy definition into another Ossie consumer. It isn't a dashboard migration: no layout, marks or worksheet logic gets rebuilt.

## 3. Route B — Datus's Tableau path

Route B starts with the dashboard. Datus's Tableau path, run through the experimental Datus Tableau plugin, reads a Tableau Cloud or Server dashboard along with the sources and definitions behind it. It turns the dashboard's metric definitions and semantic model into an Ossie-compatible YAML model, then rebuilds the dashboard itself as a Datus report or dashboard on that model. The Tableau layout isn't serialized into the Ossie file; it's source material for the rebuild.

Unlike Route A, this isn't a `.tds`/`.twb` file converter and it doesn't start from a file. It is a solution-level migration: the unit of work is a dashboard and its semantic model, and the destination is a working report or dashboard built on that model. That's what it means to convert Tableau dashboards to Ossie on this path: the definitions go into an Ossie-compatible model, and the visual artifact gets rebuilt in the destination. That doesn't mean the Tableau layout becomes Ossie YAML.

The path is experimental and read-only to Tableau: it doesn't publish to Tableau, delete content or run a Prep flow. It reads the selected dashboard and its supporting definitions through Tableau's APIs, captures the dependencies, and records what it can and can't cover. Some Tableau logic — LOD expressions, table calculations, permissions or missing definitions — can block a chart or force a manual call. Treat this as a rebuild path with validation gates, not an automated conversion you trust because it ran. The [plugin guide](/blog/datus-tableau-plugin/) has the workflow and its limits; the [Tableau integration page](/integrations/tableau/) is the product overview.

## 4. The difference that matters

Route A and Route B differ in the unit of work and the destination — not in who wins. Route A works on a definition in a file and stops at an interchange model. Route B works on a dashboard in a live estate and keeps going to a rebuilt experience. Both are useful. The usual mistake is asking one to do the other's job.

| | Route A — official Apache converter | Route B — Datus Tableau path |
| --- | --- | --- |
| Unit of work | a classic Tableau data-source definition | a Tableau Cloud or Server dashboard and its semantic definitions |
| Input | `.tds`, `.twb`, `.tdsx`, `.twbx` | a live Tableau dashboard or workbook estate and its dependent sources |
| What you get | Apache Ossie YAML per data source plus a classified loss report | an Ossie-compatible YAML model from the definitions, and the dashboard rebuilt as a Datus report or dashboard |
| Destination | an open semantic model you can take to another Ossie consumer | Datus, with the report or dashboard built on the model |
| Where it stops | does not read dashboards or rebuild visuals; unsupported logic is a recorded loss | experimental and read-only to Tableau; some Tableau logic can block a chart or need validation; layout is rebuilt, not serialized |
| Best fit | exporting or migrating a classic data-source definition | migrating a Tableau dashboard as a working analytics experience into Datus |

You can use both: convert a classic definition with Route A, then rebuild the dashboard experience with Route B. Keep the artifacts separate. The official converter can't read a dashboard, and the dashboard path isn't the official `.tds`/`.twb` converter. Route B takes the dashboard's metric definitions and semantic model into an Ossie-compatible YAML model, then rebuilds the visual artifact as a report or dashboard. If your definitions come from Cube, dbt, Omni or Power BI instead, the [semantic model import guide](/blog/convert-semantic-models-to-ossie/) covers those routes.

The trade-off is scope, not quality. The file route is smaller, easier to audit and doesn't need a live Tableau site; it stops at the model. The dashboard route tries to do more, so it depends on more: permissions, source availability, worksheet logic and a destination that has to render. Pick based on how much of the original experience has to survive, not on which tool sounds more capable.

An Ossie-compatible model is the part that lasts in either migration. Dashboards, report layouts and widget settings belong to their consumer; moving them again is another project. If the model is solid, a later rebuild has a foundation. If the model is wrong, a good-looking dashboard can hide the problem until someone asks a different question.

## 5. Pick a path and run a small pilot

Start with the artifact and the output. Then test the choice on one object before you widen.

Before you choose, inventory the calculations the worksheet actually uses — not every formula in the workbook. Follow each used field to its upstream references, and separate a plain expression from one that depends on worksheet context. Then check that list against the converter's loss report when Route A is in play: a calculation the worksheet uses and the converter records as a loss is a review item; an unused formula is not a reason to reject the sheet. The [calculated-field inventory](/blog/datus-tableau-plugin/#how-do-i-list-the-calculated-fields-used-by-a-tableau-dashboard%3F) walks through an example.

1. **Name the artifact.** A classic `.tds`/`.twb` data-source definition points to Route A. A Tableau Cloud or Server dashboard, with its metric definitions and sources, points to Route B.
2. **Name the output.** Route A gives you an Apache Ossie model and a loss report. Route B gives you an Ossie-compatible YAML model and a Datus report or dashboard rebuilt on it. If you need only a definition, a dashboard rebuild is extra. If you need the dashboard experience, Route A stops short.
3. **Pilot on one object.** Pick a small data source or a dashboard with a known answer. For Route A, read the loss report before the model. For Route B, inspect the source coverage and the rebuilt result.
4. **Validate before widening.** Compare a handful of representative metrics and views with Tableau, then add files, dashboards or teams.

A pilot is a decision exercise, not a demo. Before you widen, write down the artifact, the intended output, the validation result and the known losses or blocked charts. That record makes a later go/no-go call concrete and keeps a small ambiguity from becoming a portfolio-wide surprise.

A first object should have an owner and a known answer. If nobody can say what a dashboard is supposed to calculate, neither route can validate it. Fix that before you pick a tool.

Route A doesn't need Datus. Datus and its DOSI semantic layer come in with Route B, when the destination is a governed report or dashboard built on an Ossie-compatible model. If you're heading to another Ossie consumer and you have a classic file, the Apache converter is the smaller, more direct tool.

## 6. Check the numbers before you trust them

Both routes give you candidates, not proof. A converted model can parse, an Ossie-compatible model can validate, and a rebuilt dashboard can render without reproducing the same numbers. Tableau's calculation context, grain, filters and time zones are easy to get subtly wrong.

Build a small test set: one direct aggregate, one grouped metric, one time comparison and one filtered total. Compare at the same grain, with the same filter, null rule and time zone. A difference tells you something — a grain error, a filter on the wrong side of an aggregate, a join that fans out, or a calculation whose context got lost. Put the source query and the destination query next to the result so a reviewer can repeat the comparison without opening the original dashboard.

Check the visuals too. A rebuilt report or dashboard needs a look at field labels, default filters, date handling and permissions — not just whether it renders. A screenshot isn't a result set. The numbers, and the way they can be filtered, are the acceptance criteria.

For Route A, remember that a TABLEAU-dialect expression and a generated warehouse SQL expression are different claims. The converter may keep the original and write modeled SQL from its calculation catalogue; it doesn't run the metric for you. For Route B, compare the rebuilt report or dashboard with the source views and treat blocked charts or missing definitions as open work. Record the difference and the source query next to the output. Widen only when the comparison is boring.

## Conclusion

Two paths, two destinations. Route A is a file-level conversion from a classic Tableau data-source definition to Apache Ossie, with a classified loss report. Route B is Datus's Tableau path: it turns a dashboard's metric definitions and semantic model into an Ossie-compatible YAML model, then rebuilds the dashboard as a Datus report or dashboard on that model. Pick by the artifact and the outcome, and validate both before you rely on the numbers.

<div class="post-cta"><a class="btn btn-primary btn-lg" href="/integrations/tableau/#demo">Watch the 22-second Tableau demo</a></div>

## Frequently asked questions

### Is the Datus Tableau plugin the same as the official converter?

Not at all. Apache Ossie Converters' Tableau classic converter works on classic `.tds`, `.twb`, `.tdsx` and `.twbx` data-source definitions. It writes an `.ossie.yaml` per data source and a classified loss report, and it doesn't read or rebuild dashboards. Datus's Tableau path is a different level of work: it takes a Tableau dashboard's metric definitions and semantic model into an Ossie-compatible YAML model, then rebuilds the dashboard as a Datus report or dashboard. It isn't the official file converter.

### Can Datus convert Tableau dashboards to Apache Ossie?

Yes, in two linked outputs. Datus turns the dashboard's metric definitions and semantic model into an Ossie-compatible YAML model. It also rebuilds the dashboard itself as a Datus report or dashboard on that model. The Tableau layout isn't serialized into an Ossie file; the visual is rebuilt as a Datus artifact. This is a solution-level path through Tableau Cloud or Server, not the official `.tds`/`.twb` file converter. It's experimental, so validate the rebuilt result.

### Does the official converter read Tableau dashboards?

No. The Apache Tableau classic converter reads classic data-source files, writes one `.ossie.yaml` per data source and a classified loss report. Worksheets and dashboards are out of scope. It can't rebuild a dashboard. If you're starting from a Tableau Cloud or Server dashboard and its semantic model, that's Datus's Tableau path.

### Which Tableau files does the official converter read?

It reads the four classic formats: `.tds` and `.tdsx` for data sources, `.twb` and `.twbx` for workbooks. It reads packaged files in memory and converts every inner `.twb` or `.tds`. Each data source becomes its own Ossie YAML document with a matching `.loss.json` report. Worksheets and dashboards are out of scope.

### What happens to the Tableau dashboard layout?

The layout isn't serialized into an Ossie file. Datus uses the dashboard as the unit of work, turns its metric definitions and semantic model into an Ossie-compatible YAML model, and rebuilds the visual artifact as a Datus report or dashboard. The original Tableau layout informs that rebuild; it doesn't become marks, layout or worksheet context in an Ossie document. The official Apache converter never reads dashboards at all.

### Is a successful conversion or rebuild proof that the numbers match?

No. A conversion is a syntax and semantic candidate, and so is a rebuilt dashboard. Neither proves numerical equivalence with Tableau. Compare representative metrics and views at the same grain, with the same filters, null handling and time zone; treat blocked charts, missing definitions and recorded losses as open work. Validate before you rely on the result.

## Related articles

- [Apache Ossie Converters: YAML to dbt, Cube and More](/blog/apache-ossie-converters/) — the converter family this Tableau piece belongs to.
- [Convert Semantic Models to Ossie: Cube, dbt and More](/blog/convert-semantic-models-to-ossie/) — how the import path works for Cube, dbt and other formats.
- [What Is a Semantic Layer? Definition, Architecture & Example](/blog/what-is-semantic-layer/) — the model, metric and consumer terms this conversion preserves.
- [Open Semantic Interchange: From OSI to Apache Ossie](/blog/open-semantic-interchange-osi/) — the standard and how it got to Apache Ossie.
- [The Tableau Semantic Layer](/blog/tableau-semantic-layer/) — the larger Tableau surface this file converter doesn't model.
- [The Datus Tableau Plugin](/blog/datus-tableau-plugin/) — source sync and DOSI-based dashboard rebuilding.
