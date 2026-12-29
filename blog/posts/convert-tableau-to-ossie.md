---
title: "Convert Tableau to Ossie with Apache: What Survives?"
description: "Convert Tableau to Ossie with Apache's Tableau classic converter. See the exact commands, what survives, the classified losses, and how to validate results."
showHeroDescription: false
author: "Evan Paul"
date: 2026-12-29
lastmod: 2026-12-29
heroImage: "/images/convert-tableau-to-ossie/cover-generated.webp"
heroImageAlt: "Editorial illustration: a Tableau data source file passes through the Apache Ossie converter into a semantic model, with a loss report beside it."
head:
  - - meta
    - name: keywords
      content: "convert tableau to ossie, tableau to ossie, Tableau classic converter, Tableau data source to Apache Ossie, Tableau semantic layer"
  - - meta
    - property: og:title
      content: "Convert Tableau to Ossie with Apache: What Survives?"
  - - meta
    - property: og:description
      content: "Convert Tableau to Ossie with Apache's Tableau classic converter. See the exact commands, what survives, the classified losses, and how to validate results."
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

# Convert Tableau to Ossie with Apache: What Survives?

Most Tableau developers use "data source" for the connection, tables, joins, calculated fields and field metadata a worksheet queries. That object is not the dashboard. A `.tds` file can hold one data source definition; a `.twb` workbook can hold several data sources alongside worksheets and dashboards; a `.tdsx` or `.twbx` package carries the definition with its assets. A published data source is a server object that other workbooks reference. A dashboard is a layout of worksheets and marks that queries those definitions at run time.

"Convert Tableau to Apache Ossie" is therefore a claim about the semantic definition, not the visual artifact. The useful question is which object a tool reads, what it can carry into a vendor-neutral model, and what it records as lost. Two tools answer two versions of that question. If your input is a classic data-source file, the path is the Apache Ossie Converters' Tableau classic converter. If your input is a Tableau Cloud or Server dashboard or workbook estate and you want Datus context or a rebuild plan, the path is Datus's Tableau plugin.

## TL;DR

- **"Converting Tableau to Ossie" moves a Tableau semantic definition — datasets, fields, relationships, calculations — into a vendor-neutral model. It does not move the dashboard.** Sheet layout, marks, filters and actions stay with Tableau.
- **A classic data-source file takes Route A.** Apache's open-source Tableau classic converter (`ossie-tableau convert`) reads `.tds`, `.twb`, `.tdsx` and `.twbx`, writes one `.ossie.yaml` per data source, and records what it cannot represent in a classified `.loss.json`.
- **A Tableau Cloud or Server estate takes Route B.** Datus's Tableau plugin is an experimental, read-only source-sync path: discovery through REST and Metadata, a checksummed source bundle, offline inspect, then context export or a DOSI rebuild preflight. It is not a `.twb` → `.ossie.yaml` converter and does not publish to Tableau.
- **A conversion or a preflight is a candidate, not numerical proof.** Reconcile representative metrics in Tableau and the destination engine before trusting the result.
- **Losses are grouped, not opaque.** Each has a category (`preserved`, `parked`, `approximated`, `dropped`) and a severity; `--strict` or `--strict-kinds` can gate a chosen class of loss.
- **Start with one small data source, validate, then widen.** On the server path, start with one dashboard or project, inspect its coverage, then extend.

**The Tableau classic converter** is the file-level route: a classic Tableau data source in, an Apache Ossie semantic model plus a `.loss.json` report out. The sections below compare the two paths, then walk Route A and Route B.

## 1. The Tableau object you are actually converting

Start with the artifact. In a classic Tableau workflow, a data source holds connection details, logical tables, relationships or joins, fields, calculated fields and field metadata.

| Tableau object | What it holds | What a semantic conversion can take |
| --- | --- | --- |
| `.tds` file | one data-source definition: connection, tables, joins or relationships, fields, calculations, metadata | the dataset, field, relationship and aggregate-metric definition |
| `.twb` workbook | one or more data sources, plus worksheets, dashboards, parameters | each data source's definition; worksheets and dashboards are out of scope |
| `.tdsx` / `.twbx` package | a data source or workbook with its assets | the inner definitions; the classic converter reads archives in memory |
| published data source | a server object on Tableau Cloud or Server that workbooks reference | server-side source evidence through the Datus plugin, not a file conversion |
| dashboard or worksheet | layout, marks, shelves, filters, actions, worksheet context | not a semantic model; no automated dashboard → Ossie conversion |

A `.tds` is a serialized data-source definition, not a chart. A `.twb` can contain several data sources and also the worksheets and dashboards that read them, but a converter that opens the workbook can still only carry the data-source layer. A published data source is not a local file at all: it lives on Tableau Cloud or Server and is referenced by workbooks. A dashboard is a visual artifact — layout, marks, filters, actions and the worksheet context a table calculation depends on.

The destination is also a definition, not a runtime. An Apache Ossie document describes datasets, fields, relationships and metrics in vendor-neutral YAML; a [semantic layer](/blog/what-is-semantic-layer/) is the layer that serves such definitions to consumers. Apache Ossie has no representation for shelves, marks, dashboard layout, actions or the visualization context in which a table calculation is evaluated. If a process offers to turn a dashboard into Ossie in one step, ask which part it is reading: usually the source definitions, not the worksheet logic.

The broader Tableau semantic layer includes more than one `.tds`: it is the set of definitions Tableau's query engine uses for source fields, calculation logic, relationships and permissions, and the [Tableau semantic layer guide](/blog/tableau-semantic-layer/) covers that surface. A conversion maps the part that fits a declarative semantic model. It is not a promise that Tableau's calculation engine can be reproduced exactly by another engine.

## 2. Two paths: the official converter and the Datus plugin

Keep the artifact straight and the tool choice becomes simple. A classic Tableau data-source file is work for the official Apache converter. A Tableau Cloud or Server estate, where the goal is Datus context or a dashboard rebuild plan, is work for the Datus Tableau plugin.

| | Official Tableau classic converter (Route A) | Datus Tableau plugin (Route B) |
| --- | --- | --- |
| Input | classic files: `.tds`, `.twb`, `.tdsx`, `.twbx` | a Tableau Cloud or Server estate: sites, projects, workbooks, dashboards, published data sources, Prep flows |
| What it does | reads a file or directory and writes one Apache Ossie `.ossie.yaml` per data source, plus `manifest.json` and `.loss.json` | discovers and syncs selected assets through REST and Metadata APIs into a checksummed source bundle; supports offline inspect, context export and a read-only DOSI binding/rebuild preflight |
| Not part of it | worksheets and dashboards; a Tableau Server connection | a `.twb` → `.ossie.yaml` file conversion; writes to Tableau; rendering or publishing a dashboard; proof of numerical equivalence |
| Ownership and maturity | Apache Ossie Converters, open source | Datus, experimental, read-only |
| First step | convert one small data source and read its loss report | sync one dashboard or project, then inspect the bundle |

The official converter lives in the [Apache Ossie Converters repository](https://github.com/apache/ossie-converters). The [converter overview](/blog/apache-ossie-converters/) places it in a hub-and-spoke set around the [Apache Ossie standard](https://ossie.apache.org/), the open interchange format previously called [Open Semantic Interchange (OSI)](/blog/open-semantic-interchange-osi/). Its [Tableau README](https://github.com/apache/ossie-converters/tree/main/tableau) is the reference for the commands in this guide; the converter was added in [PR #82](https://github.com/apache/ossie-converters/pull/82), merged on 23 November 2026. It also ships an optional reverse command, `to-tds`, which writes a logical-layer `.tds` from an Ossie model; Snowflake and BigQuery are the registered warehouses.

The Datus Tableau plugin is a separate, experimental, read-only path for Datus. It discovers Tableau Cloud or Server assets and syncs a dashboard, project or site into a checksummed source bundle; offline inspect verifies it; context export supplies reference SQL; a DOSI binding/rebuild preflight checks chart bindings before any visual rebuild. It is not a `.twb` → `.ossie.yaml` file converter, it does not push to Tableau, and a passing preflight is not a rendered or published dashboard or a proof that the numbers match. The [Datus Tableau plugin guide](/blog/datus-tableau-plugin/) covers the full workflow, and the [Tableau integration page](/integrations/tableau/) is the product overview.

Figure 1 maps the classic file route and marks the Datus site-sync route beside it.

<figure><picture><source media="(max-width: 600px)" srcset="/images/convert-tableau-to-ossie/conversion-flow-mobile.svg"><img src="/images/convert-tableau-to-ossie/conversion-flow.svg" alt="The classic Tableau to Apache Ossie file conversion path. ossie-tableau convert reads .tds, .twb, .tdsx and .twbx files, writes one .ossie.yaml per data source plus manifest.json and a .loss.json report. Datasets, fields, relationships, unions, many aggregate metrics and metadata can cross; LOD and table calculations, data blending, parameters, row-level security, extracts, file or published sources and some wildcard tables remain classified losses. Review the loss report before trusting the model. Worksheets and dashboards stay outside this converter." loading="lazy" decoding="async"></picture><figcaption>Figure 1. The classic Tableau → Apache Ossie conversion path: the converter writes a semantic model plus a classified loss report; worksheets and dashboards stay outside its scope. The separate Datus Tableau plugin uses a site source-sync path, not this file converter. Source: Apache Ossie Tableau converter README, December 2026.</figcaption></figure>

## 3. Route A: run the official converter on one small data source

Route A starts with a file and ends with a semantic-model candidate and a report. Choose one small classic data source first — ideally one you can describe in a sentence: a few warehouse tables, a join or relationship, and a few aggregate calculations.

The converter uses `uv`; the README's first-run commands are:

```sh
cd tableau
uv sync

# Tableau -> Ossie
uv run ossie-tableau convert <file-or-dir> -o out/
```

The argument accepts one file or a directory. A `.twbx` or `.tdsx` archive is read in memory, without extraction, and every inner `.twb` or `.tds` is converted. Output names are prefixed with the inner file name when there is more than one. For a single file, the README's naming pattern is `<file>__<datasource>.ossie.yaml`; each data source also receives a `.loss.json`.

One run leaves three kinds of output. They answer different questions.

| Output | The question it answers |
| --- | --- |
| `.ossie.yaml` for a data source | What the converter kept: datasets, fields, relationships, metrics |
| `manifest.json` | Which files and data sources were processed, which were skipped, and which runs failed |
| `.loss.json` for a data source | What could not be represented, how it was classified, and what the converter suggests you do about it |

Read them in that order: manifest, loss, YAML. The manifest is the run-level index — every output, skipped data source and failure. A missing or skipped data source shows up there before it shows up as a missing document. The loss report tells you whether a document is complete or partial. Only then open the YAML for the datasets, fields, relationships and metrics that came through.

Two safety limits apply: XML with `DOCTYPE` or `ENTITY` declarations and archive members larger than 256 MiB are rejected with exit code 1. Repeat runs can use `--no-clobber` to refuse overwrites and `-q` to print only problems.

## 4. Route A: read the loss report at the level you need

The converter's policy is that nothing is dropped silently: each element it cannot represent becomes a loss entry. The documented fields are `kind`, `name`, `detail`, `category`, `severity` and `remedy`. The shape of one entry is:

```json
[
  {
    "kind": "<loss kind, for example lod>",
    "name": "<the object the loss refers to>",
    "detail": "<what could not be represented>",
    "category": "parked",
    "severity": "warning",
    "remedy": "<the action the converter suggests>"
  }
]
```

A shape, not a particular run's output. You do not need to memorise every `kind` before you can read a report. Triage by category first, then severity.

| Category | What it means |
| --- | --- |
| `preserved` | Stashed and re-emitted, so the round trip is lossless |
| `parked` | Stashed and restorable |
| `approximated` | Close but not identical |
| `dropped` | Only the loss record remains |

Category tells you what kind of survival you are looking at. `preserved` and `parked` entries are stashed in a `TABLEAU` extension inside the Ossie document, and a round trip can restore them; they are not executable semantics for another consumer. `approximated` entries became something close, and the `detail` field says how close. `dropped` entries exist only in the report. Reading only the number of losses misses this distinction.

Severity tells you how loudly the tool treats it: `info`, `warning` or `error`. `--strict` turns any error-severity loss into exit code 1; `--strict-kinds k1,k2` turns the kinds you list into failures. Either flag works with either command. That lets a pipeline fail on a security loss such as `row_level_security` while allowing a `folder` warning. A run with no recorded losses means nothing was classified; it does not prove the numbers agree.

After category and severity, read `name` and `remedy`. A `blend` loss tells you the relationship was defined in a worksheet; a `file_source` loss says the data source has no warehouse table behind it.

## 5. Route A: validate before you trust the result

An exit code says the file was written, not that a metric returns the same number. A conversion is therefore a syntax and semantic candidate, not numerical proof.

The **retrieved** expression is the formula the converter read from the Tableau file, kept in the TABLEAU dialect. The **modeled** expression is the warehouse SQL the converter writes from its calculation catalogue for the inferred warehouse; the README describes a metric as carrying a TABLEAU expression plus warehouse SQL when the catalogue can translate the formula. If it cannot, the metric keeps its Tableau form and the report says `sql_untranslated`: downstream tools that need SQL must translate it themselves. A best-effort window SQL can be marked `sql_unreconciled` when live Snowflake values did not match Tableau's table-across addressing; `expression_approximated` marks a function translated to its closest SQL equivalent.

The converter does not run your metric on the warehouse and compare it with Tableau. `--warehouse-type {snowflake,bigquery}` overrides connection-class detection, and only those two warehouses are registered. An unregistered connection class is translated as generic ANSI SQL and recorded as `unknown_warehouse`, so check it against the real database. The README says the BigQuery mapping was checked against live BigQuery — a dialect check, not your metric.

To validate, pick the metrics that matter and evaluate them from the generated model. Compare the same query in Tableau and the destination engine at the same grain, with the same filters, null handling and time zone. Use a business grouping and a filter on a nullable column rather than one total. A row count on the base dataset is a first check, not a substitute for the metric comparison. Record the Tableau query, the Ossie query and the difference beside the loss report.

## 6. Route A: what survives, in more detail

With the report understood, the detailed mapping is easier. The converter keeps the table-level semantic definition and leaves worksheet context to the loss report. For other import sources such as Cube, dbt, Omni and Power BI, see the [semantic model import guide](/blog/convert-semantic-models-to-ossie/).

### Datasets, fields and names

Datasets come from `object-graph` objects in modern files or top-level relations in legacy files, including the inner `.twb` of a `.twbx`. A warehouse table name that differs from the Ossie dataset name is recorded as an `ai_context` synonym. Fields keep type, dimension-or-measure role, time flag, caption as a label and description. Captions and remote column names that differ from the Ossie name become `ai_context.synonyms`, and structured `ai_context` round-trips through `<user:ossie-ai-context>`.

### Relationships, joins and unions

Relationships come from `object-graph` equality expressions, including multi-column `AND` joins, and from legacy `join` trees. Cardinality comes from `unique-key` hints. The first distinct key marked for a dataset becomes `primary_key`; later keys stay on `unique_keys`. Only equality joins between table columns are converted. A non-equality relationship is recorded as `relationship`, and an assumed cardinality as `relationship_cardinality`. A union relation becomes a single `UNION [ALL]` dataset; members with differing columns become a NULL-padded `UNION ALL` with `union` approximated, and unknown column metadata keeps only the first member. Custom SQL is supported; with `@named` query parameters it is kept verbatim as `query_parameter`, because those parameters remain unbound.

### Aggregate metrics and count columns

Aggregate calculations over physical columns become metrics. A field reference inside the converted expression uses `[dataset].[field]`; a reference to another metric is a bare identifier when the name is legal, and `metric_inlined` records when it is not. Mixed or cross-dataset aggregates are kept, with `sql_untranslated` when warehouse SQL cannot be produced. Number of Records becomes `COUNT(*)`. A single-table row-level calculation becomes a TABLEAU-dialect field.

The count column of each logical table — `[__tableau_internal_object_id__].[<object>]`, shown as `<table> (Count)` — becomes a `COUNT(*)` metric in that dataset's `metrics` for every table. A calculation that only counts that column can therefore reference the dataset-scoped count. Other metrics, including those that reference the count, are model-scoped.

### Metadata, extension stashes and the reverse direction

Metadata without a first-class Ossie field is not automatically lost. Hidden flags, semantic role, default aggregation and format, folder, legacy join type and the named connection are kept as `TABLEAU` `nonportable_extensions`. Unconverted calculations are preserved verbatim in a document-level `TABLEAU` extension; unknown `<datasource>` children are stashed as `unmodeled_xml` and replayed by `to-tds`. That stash is what makes the loss report honest about a two-way tool: a round trip can restore what the Ossie side cannot express, while the loss record keeps the gap visible to every other consumer.

The optional reverse direction writes a logical-layer `.tds` from an Ossie model. `to-tds` requires a string `source` for each dataset; it rejects structured table sources before writing the TDS or its loss report. It writes `<model>.tds` plus `<model>.tds.loss.json`; the TDS contains no credentials. Snowflake and BigQuery are the supported connection types, and no extract is written. The README's command shape is below; bracketed arguments are optional.

```sh
uv run ossie-tableau to-tds model.ossie.yaml [--warehouse-type snowflake] \
  --server <account>.snowflakecomputing.com --warehouse WH --database DB --schema SCH [--role ROLE] -o out/
```

The reverse direction reports its own losses, including `dataset_metric`, `untranslatable_expression`, `relationship_key_synthesized` and `datatype_defaulted`.

## 7. Route A: what becomes a classified loss, in groups

You rarely need the loss catalogue end to end. These groups change a migration decision; begin with the kinds in your file and read their `remedy`.

### LOD and table calculations

`lod` and `table_calc` are classified losses. A whole-formula `{AGG(x)}`, `{FIXED : AGG(x)}` or `TOTAL(AGG(x))` can be emitted as a metric with a window SQL form and a `lod_translated` approximation; `INCLUDE` and `EXCLUDE`, dimensioned `FIXED`, `RUNNING_*`, `RANK` and `LOOKUP` remain losses. A table calculation depends on the worksheet's addressing, which is not part of the data source, so `table_calc` is parked rather than guessed. `RAWSQL` passthrough is a `rawsql` loss; a `RAWSQL_*` call over resolvable columns can become a SNOWFLAKE field with `rawsql_translated`.

Row-level calculations become fields only for single-table, resolvable cases; otherwise they appear as `row_level_calc` or a related reference loss. A formula that references an unconverted calculation is marked `calc_reference` or `unresolved_reference`. These are where "convert the data source" and "reproduce the dashboard" diverge.

### Parameters, security, extracts and sources

Parameters are not modeled. Referenced parameters are kept in a `TABLEAU` extension with a `parameters` warning; a parameter reference in a calculation is a `parameter_ref` loss. `--inline-parameters` substitutes the current value and records `parameter_inlined` as an approximation: the calculation no longer follows parameter changes. Row-level security is an error-severity `row_level_security` loss; enforce it in the warehouse. A data source filter is not applied — Ossie has no filter construct — and is kept as `datasource_filter`; initial SQL is kept as `initial_sql`.

An extract is a cached copy of a warehouse table; the converter writes the live connection and records `extract` as parked metadata. A file source such as Excel or CSV is dropped as `file_source`; load it into a warehouse table and point the data source at it. A published data source is a server-side reference, dropped as `published_datasource`; convert that published source itself. BigQuery wildcard tables and custom SQL with `@param` query parameters are kept verbatim as `wildcard_table` or `query_parameter`: the text survives, but it may not run until you replace the placeholder.

### Approximations and warehouse coverage

Some conversions finish with a warning rather than a gap. Union members with differing columns become a NULL-padded `UNION ALL` (`union`, approximated). A warehouse connection class that is not registered is treated as generic ANSI SQL and recorded as `unknown_warehouse`; `postgres` and `redshift` are the README's examples. An expression translated to the closest function with no exact equivalent carries `expression_approximated`; a best-effort window SQL may carry `sql_unreconciled` when live Snowflake values did not match Tableau's table-across addressing. The remedy text says to check the result.

Data blending is its own kind: `blend`, a dropped warning. Blends are defined in worksheets and link data sources by fields, so the converter reads each source alone. Repeated sources with the same connection and tables are each converted as `duplicate_datasource`; a data source with no tables is a `no_tables` error. For a source of warehouse tables, equality joins, unions and aggregate calculations, the report is short. The more it depends on worksheet context or its environment, the more the report reads like a work plan.

## 8. Route B: the Datus Tableau plugin, end to end

Route B starts from a Tableau Cloud or Server estate, not from a file. There is no `.twb` to point a converter at, and the definitions that matter may depend on a site, a project, permissions and a published data source. The Datus Tableau plugin is an experimental, read-only way to capture that evidence for Datus. It is not the official converter.

Its path has four stages:

1. **Discovery and selection.** It reads sites, projects, workbooks, dashboards, published data sources and Prep flows through the Tableau REST and Metadata APIs. A site is chosen explicitly, and a sync selects a dashboard, a project or (only on request) a whole site.
2. **A checksummed source bundle.** `sync run` writes a local bundle with manifests, source identity, assets, dependencies, queries and coverage. The manifest records checksums, so a snapshot can be verified later. A partial snapshot is saved and returns exit code 1: something was incomplete, not that every object failed.
3. **Offline inspection.** `sync inspect --summary` verifies the bundle's manifest and checksums and returns a compact summary. A missing definition, an inaccessible dependency or an unsupported calculation remains visible as a coverage gap.
4. **Context or preflight.** `context export-dashboard` copies one dashboard's sources into reference SQL context for a Datus project; `plan` derives reviewable SELECT models from a downloaded native Prep flow; `datus tableau rebuild` is a read-only DOSI binding/rebuild preflight. Its `ready_for_metric_validation` result means the proposed bindings passed that check. It does not mean a metric ran, a dashboard was rendered or anything was published.

The plugin is read-only to Tableau: it does not publish, delete content, run a Prep flow or refresh an extract. It needs the Metadata API and native download permissions for complete definitions; without them the bundle records coverage gaps. LOD expressions, table calculations and unknown transforms can block individual charts. A preflight is not proof of numerical equivalence, and a source bundle is evidence, not a finished migration.

So the answer to "Can Datus convert Tableau dashboards to Ossie?" is no, not as an automated dashboard-to-Ossie file conversion. Datus's supported path is source evidence plus a preflight against DOSI; rebuilding a visual dashboard is a separate host workflow. The [Datus Tableau plugin guide](/blog/datus-tableau-plugin/) has the full workflow and command reference.

## 9. Choose a path and widen the migration

Start with one object, not with an estate. Both routes follow the same discipline: read the evidence, validate the result, then widen.

1. **Name the artifact and the outcome.** A classic data-source file means Route A; a Tableau Cloud or Server estate means Route B. Decide whether you need a portable model, Datus context or a rebuild plan.
2. **Route A: convert one small data source.** Run the converter on one file, read the manifest and loss report, and keep the output directory.
3. **Route A: validate the metrics that matter.** Compare representative metrics before adding files; then widen from one file to a directory or a format.
4. **Route B: sync one dashboard or project.** Inspect coverage and checksums before selecting more assets; review permissions and partial coverage as evidence.
5. **Route B: pick the next use deliberately.** Context export, a Prep plan and a rebuild preflight answer different questions.
6. **Keep the evidence with the model.** Store the manifest, loss report, coverage and query comparisons together.

The sequence is deliberately narrow: a loss you do not understand on the first data source will be harder to interpret after a directoryful. Widen from one file to a directory, or from one dashboard to a project, only after the first report makes sense; `--strict-kinds` can then gate the batch.

## 10. Where Datus and DOSI fit

Route A does not require Datus. The official converter is open source and produces an Apache Ossie document you can hand to any compatible consumer. Datus becomes relevant when the problem is wider than a file: context from a live Tableau estate, a repeatable snapshot of dashboards and sources, governed metrics in DOSI, or a plan to rebuild dashboards against those metrics. Datus is an open-source data engineering agent; DOSI is its semantic layer engine and reads Apache Ossie models.

The fit is a sequence rather than a substitution. Use Route A to get a portable definition out of a classic file. Use Route B and DOSI when the estate, not the file, is the unit of work. If your only need is the file, the smaller Apache tool is the right one; adding Datus would not make the conversion more complete. Neither tool claims to reproduce every worksheet, and both make the gaps visible.

## Conclusion

The answer to "what survives?" is two-part. A classic Tableau data source can become an Apache Ossie semantic model through the open-source converter, which keeps the structural definition and many aggregate calculations and records the rest as classified losses. A Tableau Cloud or Server dashboard is not an input to that converter; it is an estate that the Datus Tableau plugin can synchronize as evidence, inspect offline, and preflight for a DOSI rebuild. Pick the route by the artifact in front of you, validate before you trust the output, and widen only after the evidence makes sense.

## Frequently asked questions

### Is the Datus Tableau plugin the same as the official converter?

No. Apache's Tableau classic converter is a file-level, open-source tool that reads `.tds`, `.twb`, `.tdsx` and `.twbx` and writes an `.ossie.yaml` per data source plus a classified loss report. The Datus Tableau plugin is a separate experimental, read-only path for Tableau Cloud or Server: discovery, a checksummed source bundle, offline inspect, context export and a DOSI binding/rebuild preflight. It is not a `.twb` → `.ossie.yaml` converter and does not publish to Tableau.

### Can Datus convert Tableau dashboards to Apache Ossie?

Not as an automated dashboard-to-Ossie conversion. Datus's supported path is source evidence and a rebuild preflight: synchronize the estate, inspect coverage, export context or check chart-to-metric bindings against DOSI. Dashboard layout, marks and worksheet logic are not turned into an Ossie file. Rebuilding a visual dashboard is a separate workflow, and a `ready_for_metric_validation` preflight is not a rendered or published dashboard or proof of numerical equivalence.

### What does "convert Tableau to Apache Ossie" actually convert?

It converts a semantic definition: datasets, fields, relationships, metadata and the aggregate calculations that fit an Apache Ossie model. It does not convert a dashboard's layout, marks, actions or worksheet-only logic. A classic `.tds` or `.twb` data source is work for the Apache converter. A Tableau Cloud or Server estate is work for the Datus Tableau plugin's source-evidence and preflight path.

### Which Tableau files does `ossie-tableau convert` read?

It reads the four Tableau classic formats: `.tds` and `.tdsx` for data sources, `.twb` and `.twbx` for workbooks. Packaged files are read in memory with no extraction, and every inner `.twb` or `.tds` is converted. Each data source becomes its own Ossie YAML document, with `manifest.json` and a `.loss.json` per data source. Worksheets and dashboards are out of scope.

### What happens to my LOD and table calculations?

They are reported, not silently dropped. `lod` and `table_calc` are classified losses, and the original calculation is stashed in a `TABLEAU` extension. A whole-formula `{AGG(x)}`, `{FIXED : AGG(x)}` or `TOTAL(AGG(x))` may be emitted as a metric with a window SQL form under `lod_translated`; `INCLUDE` and `EXCLUDE`, dimensioned `FIXED`, `RUNNING_*`, `RANK` and `LOOKUP` stay losses. Rebuild them as window or subquery metrics in the destination and compare results at more than one grain.

### Is a successful conversion proof that my metrics are correct?

No. A conversion is a syntactic and semantic candidate, not numerical proof. The converter does not execute the metric or compare its value with Tableau. Warehouse SQL is produced when the calculation catalogue can translate the formula, and approximations are recorded in the loss report rather than silently accepted. Validate representative metrics against the destination engine before relying on the model, and treat `sql_untranslated`, `sql_unreconciled` and `expression_approximated` entries as items to test.

## Related articles

- [Apache Ossie Converters: YAML to dbt, Cube and More](/blog/apache-ossie-converters/) — the converter landscape this Tableau spoke belongs to.
- [Convert Semantic Models to Ossie: Cube, dbt and More](/blog/convert-semantic-models-to-ossie/) — the import path for other source formats and how diagnostics steer it.
- [What Is a Semantic Layer? Definition, Architecture & Example](/blog/what-is-semantic-layer/) — the model, metric and consumer vocabulary this conversion preserves.
- [Open Semantic Interchange: From OSI to Apache Ossie](/blog/open-semantic-interchange-osi/) — the standard and its history.
- [The Tableau Semantic Layer](/blog/tableau-semantic-layer/) — the broader Tableau surface this file converter does not model.
- [The Datus Tableau Plugin](/blog/datus-tableau-plugin/) — Tableau Server synchronization and DOSI-based dashboard rebuilding.
