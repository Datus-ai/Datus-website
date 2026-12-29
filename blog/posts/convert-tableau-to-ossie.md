---
title: "Convert Tableau to Apache Ossie: What Survives?"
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
      content: "Convert Tableau to Apache Ossie: What Survives?"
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

# Convert Tableau to Apache Ossie: What Survives?

A Tableau data source holds more than a block of SQL. It names tables, records joins and relationships, and stores the calculations a dashboard reads. The Apache Ossie Converters project now has a converter for that artifact: `ossie-tableau convert` reads classic `.tds`, `.twb`, `.tdsx` and `.twbx` files and writes one Apache Ossie YAML document per data source, alongside a report that says which parts of the original did not survive.

Any plan to convert Tableau to Ossie runs through that report. A successful conversion is not the same as a faithful one, and a converted metric is not the same as a validated number. This walkthrough follows the converter's README and its merged implementation, from the first `uv run ossie-tableau convert` to the checks you should run before an Ossie consumer trusts the result.

## TL;DR

- **`ossie-tableau convert`** is the Tableau classic converter in Apache's `ossie-converters` repository. It accepts `.tds`, `.twb`, `.tdsx` and `.twbx`, writes an `.ossie.yaml` document per data source, and records every unrepresentable element as a classified loss.
- What survives: datasets, fields (type, dimension or measure, time flag, label, description), equality relationships, unions and many aggregate calculations. Tableau's Number of Records becomes `COUNT(*)`.
- Losses carry a `kind`, object `name`, `detail`, `category`, `severity` and `remedy`. Use `--strict` to fail on `error`-severity losses, or `--strict-kinds k1,k2` to fail on the kinds you name.
- LOD and table calculations, data blending, parameters, row-level security, extracts, file or published sources and some wildcard tables are reported as losses. Many are stashed in a `TABLEAU` extension for round-trip, not as executable Ossie semantics.
- The reverse command, `ossie-tableau to-tds`, writes a logical-layer `.tds` from an Ossie model. Snowflake and BigQuery are the registered warehouses.
- Worksheets and dashboards are out of scope. This Apache converter is not the Datus Tableau plugin, which synchronizes Tableau Server sources for DOSI-based dashboard rebuilding.

**The Tableau classic converter** turns a classic Tableau data source into an Apache Ossie semantic model, and a `.loss.json` report is part of the output rather than an optional log. If you plan a migration, that report tells you whether you have a conversion or a rewrite ahead of you. This tutorial walks through the official `ossie-tableau` commands, the parts of a data source that become datasets and metrics, the constructs that survive only as a recorded loss, and the parity checks a successful exit code does not perform.

<figure><picture><source media="(max-width: 600px)" srcset="/images/convert-tableau-to-ossie/conversion-flow-mobile.svg"><img src="/images/convert-tableau-to-ossie/conversion-flow.svg" alt="The classic Tableau to Apache Ossie file conversion path. ossie-tableau convert reads .tds, .twb, .tdsx and .twbx files, writes one .ossie.yaml per data source plus manifest.json and a .loss.json report. Datasets, fields, relationships, unions, many aggregate metrics and metadata can cross; LOD and table calculations, data blending, parameters, row-level security, extracts, file or published sources and some wildcard tables remain classified losses. Review the loss report before trusting the model. Worksheets and dashboards stay outside this converter." loading="lazy" decoding="async"></picture><figcaption>Figure 1. The classic Tableau → Apache Ossie conversion path: the converter writes a semantic model plus a classified loss report; worksheets and dashboards stay outside its scope. The separate Datus Tableau plugin uses a site source-sync path, not this file converter. Source: Apache Ossie Tableau converter README, December 2026.</figcaption></figure>

## 1. What the converter covers, and where it stops

`ossie-tableau` is the Tableau entry in the [Apache Ossie Converters repository](https://github.com/apache/ossie-converters). Its README describes a two-way translator between Tableau classic data sources and Apache Ossie: `ossie-tableau convert` for Tableau → Ossie, and `ossie-tableau to-tds` for Ossie → a logical-layer Tableau data source. The [Tableau converter README](https://github.com/apache/ossie-converters/tree/main/tableau) is the reference for every flag and output name in this guide. The converter was added by [pull request #82](https://github.com/apache/ossie-converters/pull/82), merged on 23 November 2026.

Tableau classic is the `.tds` and `.twb` family. A `.tds` file defines a data source; a `.twb` workbook can contain several; `.tdsx` and `.twbx` package those files with their resources. `convert` accepts all four, and it reads packaged archives in memory rather than extracting them. It does not read worksheets or dashboards, so charts, filters and layout stay outside the conversion. Data blending is defined in worksheets; the converter reports it as a `blend` loss rather than modeling it. If you need Tableau Server synchronization and a dashboard rebuild plan, that is the [Datus Tableau plugin](/blog/datus-tableau-plugin/), not this converter.

The converter sits in a hub-and-spoke set around the [Apache Ossie standard](https://ossie.apache.org/), the open interchange format previously known as Open Semantic Interchange (OSI). The [converters overview](/blog/apache-ossie-converters/) explains how that collection is organized, and [the OSI-to-Ossie history](/blog/open-semantic-interchange-osi/) explains why the format exists. The practical consequence here is one-way scope: a conversion produces a vendor-neutral semantic model, not a new dashboard and not a managed service.

## 2. Prepare the converter and run a first conversion

Start from a clone of the [Apache Ossie Converters repository](https://github.com/apache/ossie-converters) and follow the Tableau README's usage. The converter uses `uv`. These are the commands the README publishes:

```sh
cd tableau
uv sync

# Tableau -> Ossie
uv run ossie-tableau convert <file-or-dir> -o out/
```

The input is a single file or a directory, with `.tds`, `.twb`, `.tdsx` and `.twbx` as the accepted extensions. A `.twbx` or `.tdsx` archive is read in memory with no extraction, and every inner `.twb` or `.tds` is converted. Output names are prefixed with the inner file name when there is more than one. For a single file, the README's naming pattern is `<file>__<datasource>.ossie.yaml`, with a matching `.loss.json` for each data source.

The run writes a `manifest.json` to the output directory. It lists every output, every skipped data source and every failure, which makes it the first file to inspect after a run over a directory. Two safety limits matter before a large run: XML with `DOCTYPE` or `ENTITY` declarations is rejected, and an archive member larger than 256 MiB is rejected; either fails with exit code 1. If outputs already exist, `--no-clobber` refuses to overwrite them, and `-q` limits console output to problems. Both are useful when the conversion becomes a repeatable step rather than a one-off.

## 3. Read the manifest and the loss report

Every element the converter cannot represent should appear in the loss report. The README's policy is explicit: nothing is dropped silently. Each entry is a loss object with a stable `kind`, the `name` of the object it refers to, and fields that make triage possible. The documented fields are `kind`, `name`, `detail`, `category`, `severity` and `remedy`. The shape of one entry looks like this:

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

That is the shape of an entry, not the output of a particular run. Four categories describe what happened to the construct, and three severities describe how loudly to treat it. The difference is what turns a loss count into a migration decision.

| Category | What it means |
| --- | --- |
| `preserved` | Stashed and re-emitted, so the round trip is lossless |
| `parked` | Stashed and restorable |
| `approximated` | Close but not identical |
| `dropped` | Only the loss record remains |

Severity is `info`, `warning` or `error`. `--strict` turns any `error`-severity loss into exit code 1; `--strict-kinds k1,k2` turns the named kinds into failures. Either flag works with either command. That gives a pipeline a way to gate on the losses it cares about — for example, failing on `row_level_security` while allowing a `folder` warning — instead of either ignoring the report or deleting complex sources from the batch. A run with zero recorded losses means the converter found nothing to classify; it still does not mean the numbers agree — a distinction Section 6 takes up.

The categories matter because they describe two different kinds of survival. `preserved` and `parked` entries are stashed in a `TABLEAU` extension inside the Ossie document, and an Ossie-to-TDS round trip can restore them; they are not executable semantic-layer semantics for another consumer. `approximated` entries became something close, and the detail field says how close. `dropped` entries exist only in the report. Reading only the number of losses misses this distinction.

## 4. What survives: datasets, fields, relationships and aggregate metrics

Most of a Tableau data source's structural definition carries over. Datasets come from `object-graph` objects in modern files or from top-level relations in legacy files, including the inner `.twb` of a `.twbx`. A warehouse table name that differs from the Ossie dataset name is recorded as an `ai_context` synonym. Fields keep their type, dimension-or-measure role, time flag, caption as a label, and description. Captions and remote column names that differ from the Ossie name become `ai_context.synonyms`, and structured `ai_context` round-trips through a `<user:ossie-ai-context>` extension. These are the same building blocks a [semantic layer](/blog/what-is-semantic-layer/) uses for every consumer; the converter's job is to keep them, not to rename them. If your definitions currently live in another format, the [import guide for Cube, dbt, Omni and Power BI models](/blog/convert-semantic-models-to-ossie/) covers that direction.

### Relationships, joins and unions

Relationships are built from `object-graph` equality expressions, including multi-column `AND` joins, and from legacy `join` trees. Cardinality comes from `unique-key` hints. The first distinct key marked for a dataset becomes `primary_key`, while later keys stay on `unique_keys`. This is not a full join language: only equality joins between table columns are converted. A relationship that is not an equality join between columns is recorded as a `relationship` loss, and an assumed cardinality is recorded as `relationship_cardinality`. A dummy cross join is reported, not silently preserved.

Union relations become a single `UNION [ALL]` dataset. Members with differing columns become an explicit, NULL-padded `UNION ALL` and produce a `union` approximation; when column metadata is unknown, only the first member is kept. Tables, joins, unions, custom SQL and relationships are the row the README's coverage matrix describes as converting to Ossie datasets and relationships. Custom SQL belongs to that set, but a custom-SQL source with `@named` query parameters is kept verbatim and reported as `query_parameter`, because those parameters remain unbound.

### Aggregate calculations

Aggregate calculations over physical columns become metrics. Each metric can carry a TABLEAU-dialect expression plus warehouse SQL when the converter's catalogue can translate the formula. Inside those expressions, a field reference uses `[dataset].[field]`; a reference to another metric is a bare identifier when the name is a legal identifier, and `metric_inlined` records the case where it is not. Mixed or cross-dataset aggregates are kept, with `sql_untranslated` when the converter cannot produce warehouse SQL for them. Tableau's Number of Records becomes `COUNT(*)`, and a single-table row-level calculation becomes a TABLEAU-dialect field.

The count column of each logical table — `[__tableau_internal_object_id__].[<object>]`, shown in Tableau as `<table> (Count)` — becomes a `COUNT(*)` metric in that dataset's `metrics` for every table. A calculation that only counts that column can therefore become a model metric that references the dataset-scoped count. Other metrics, including those that reference the count, are model-scoped. These are small rules, but they determine whether a metric you expect to find is a model metric, a dataset metric or a field.

### Metadata kept in extensions

Metadata without a first-class Ossie field is not automatically lost. Hidden flags, semantic role, default aggregation and format, folder, legacy join type and the named connection are kept as `TABLEAU` `nonportable_extensions`. Unconverted calculations are preserved verbatim in a document-level `TABLEAU` extension. Unknown `<datasource>` children are stashed as `unmodeled_xml` and replayed by `to-tds`, and non-`TABLEAU` extensions round-trip through `<user:ossie-foreign-extensions>`. That stash is what makes the loss report honest about a two-way tool: a round trip can restore what the Ossie side cannot express, while the loss record keeps the gap visible to every other consumer.

## 5. What becomes a classified loss

The losses are not a generic "unsupported" warning. Each kind names a construct, has a category and severity, and carries a remedy. The full list is generated in the converter repository's `docs/loss-catalog.md`; a few groups matter most when you are deciding whether a migration is viable.

### Calculations that depend on worksheet context

Level-of-detail expressions are the common surprise. The README's limit table classifies `lod` and `table_calc` as losses. A whole-formula `{AGG(x)}`, `{FIXED : AGG(x)}` or `TOTAL(AGG(x))` can be emitted as a metric with a window SQL form and a `lod_translated` approximation; a single-dataset `{FIXED d : AGG(x)}` can become a row-level field. `INCLUDE` and `EXCLUDE`, dimensioned `FIXED`, `RUNNING_*`, `RANK` and `LOOKUP` remain losses. Table calculations depend on the worksheet's addressing, which is not part of the data source, so a `table_calc` is parked rather than guessed. `RAWSQL` passthroughs are `rawsql` losses; a `RAWSQL_*` call over resolvable columns can become a SNOWFLAKE field with `rawsql_translated`.

Row-level calculations become fields only for single-table, resolvable cases; otherwise they appear as `row_level_calc` or a related reference loss. When a formula references another calculation that did not convert, `calc_reference` or `unresolved_reference` marks the chain instead of leaving a broken expression behind. These are the places where "convert the data source" and "reproduce the dashboard" diverge: the value may depend on a row context or a visualization context that a semantic model does not carry.

### Parameters, security and sources

Parameters are not modeled. The ones a data source references are kept in a `TABLEAU` extension with a `parameters` warning, and a parameter reference inside a calculation is a `parameter_ref` loss. `--inline-parameters` substitutes the parameter's current value and records `parameter_inlined` as an approximation: the calculation no longer follows later parameter changes. Row-level security is a `row_level_security` loss with error severity, and the remedy is to enforce it in the warehouse. A data source filter is not applied — Ossie has no filter construct — and is kept as `datasource_filter`; initial SQL is kept as `initial_sql`.

Extracts are treated differently from file sources. An extract is a cached copy of a warehouse table: the converter writes the live connection and records `extract` as parked metadata. A file source such as Excel or CSV is dropped as `file_source`; the remedy is to load the file into a warehouse table and point the data source at it. A published data source is a reference to a definition that lives on the server, so it is dropped as `published_datasource` and the README says to convert the published source itself. BigQuery wildcard tables and custom SQL with `@param` query parameters are kept verbatim and reported as `wildcard_table` or `query_parameter`: the text survives, but it may not resolve to a runnable query until you replace the placeholder.

### Approximations that still need checking

Some conversions finish with a warning rather than a gap. Union members with differing columns become a NULL-padded `UNION ALL` (`union`, approximated). A warehouse connection class that is not registered in the converter is treated as generic ANSI SQL and recorded as `unknown_warehouse`; that is where `postgres` and `redshift` currently land. A two-part table source may be qualified with the connection's database as `source_qualified`. An expression translated to the closest function with no exact equivalent carries `expression_approximated`. A best-effort window SQL may carry `sql_unreconciled` when live Snowflake values did not match Tableau's table-across addressing. For these, the remedy text is the honest part of the report: it says to check the result.

Data blending is its own kind. It is `blend`, a dropped warning: blends are defined in worksheets and link data sources by fields, so the converter reads each data source alone and has nothing to model. Repeated data sources that use the same connection and tables are each converted to their own document and recorded as `duplicate_datasource`, an info-level duplicate rather than a failure. A data source with no tables to convert is a `no_tables` error. If a data source consists of warehouse tables, equality joins, unions and aggregate calculations, the converter can produce a useful semantic model and a short report. The more it depends on worksheet context — blends, table calculations, LOD — or on its environment — files, published sources, row-level security — the more the report reads like a work plan.

## 6. Retrieved SQL is not modeled SQL, and neither is a proof

Two different things travel under the word "SQL" in this output, and the distinction decides how much you can trust the result. The retrieved expression is the formula the converter read from the Tableau file, kept in the TABLEAU dialect. The modeled expression is the warehouse SQL the converter writes from its own calculation catalogue for the inferred warehouse, which is why the README says a metric can carry a TABLEAU expression plus warehouse SQL "when the catalog can translate". If the catalogue cannot translate, the metric keeps its Tableau form and the report says `sql_untranslated`: downstream tools that need SQL must translate it themselves.

The catalogue is dialect-aware. It holds Snowflake templates; other warehouses use per-dialect overrides or a portable allowlist, and the BigQuery mapping has been checked against live BigQuery. Anything else is reported as not translated rather than guessed. `--warehouse-type {snowflake,bigquery}` overrides connection-class detection, and only those two warehouses are registered. An unregistered connection class is not rejected; its expressions are translated as generic ANSI SQL and an `unknown_warehouse` loss is recorded, so check them against the real database. The flag does not add a warehouse to the supported set.

A conversion is therefore a syntax and semantic candidate: the document parses, the shapes are in the right places, and the formulas have a representation that a consumer may accept. It is not numerical proof. The converter does not run your metric on the warehouse and compare it with Tableau, and a clean loss report does not change that. `sql_unreconciled` exists because a best-effort window translation can look right and still disagree with Tableau on live values; `expression_approximated` marks functions with no exact SQL equivalent. Treat those entries as test inputs, not footnotes.

Validate before any consumer depends on the model. Pick the metrics that matter, evaluate them from the generated model, and compare the same query in Tableau and the destination engine: same grain, same filters, same null handling, same time zone. A reconciliation that matches one total can still hide a fan-out that only appears at another grain, so include a grouping the business uses and a filter on a nullable column. A row count comparison on the base dataset is a useful first check, not a substitute for the metric comparison. Record the Tableau query, the Ossie query and the difference beside the loss report; that record is what a reviewer needs when a number later changes.

## 7. Run the reverse direction when you need a Tableau data source

`to-tds` writes a logical-layer `.tds` from an existing Ossie model. The README's command shape is below; the square-bracketed arguments are optional.

```sh
uv run ossie-tableau to-tds model.ossie.yaml [--warehouse-type snowflake] \
  --server <account>.snowflakecomputing.com --warehouse WH --database DB --schema SCH [--role ROLE] -o out/
```

`to-tds` requires a string `source` for each dataset; it rejects structured table sources before writing the TDS or its loss report. It writes one federated connection, one relation per dataset, the object graph with relationships, a column per field and one measure calculation per model metric. It writes `<model>.tds` and `<model>.tds.loss.json`. The TDS contains no credentials, which you supply when publishing. Snowflake and BigQuery are the supported connection types, and no extract is written: the data source has a logical layer, not cached data.

The reverse direction reports its own losses. Only the first metric of each dataset that is exactly `COUNT(*)` becomes the table's count column; other dataset-scoped metrics are not written and produce `dataset_metric`. An expression with no TABLEAU dialect that is not a simple aggregate or a bare column produces `untranslatable_expression`. A join column that is not a declared field is added as a hidden column with `relationship_key_synthesized`, and a field with no datatype gets one with `datatype_defaulted`. Time, timestamp-with-time-zone and opaque types map to the closest Tableau type. This is the round trip the README describes; differences are recorded rather than left for a reviewer to find.

Round-trip parity is not a free property of the format. The TABLEAU extension, the stashes and the loss records are what turn a partial conversion into something traceable. If your goal is only to get a portable definition out of Tableau, `convert` is the direction you need. `to-tds` matters when you want a Tableau data source generated from Ossie — for example, to move a definition into a team that still works in Tableau.

## 8. Converter, Tableau semantic layer and the Datus plugin

Three names sit near each other and are not interchangeable. The Apache converter reads a classic Tableau data source or workbook file and writes Apache Ossie YAML. Tableau's semantic layer is the broader way Tableau defines and serves business meaning; this guide's companion on [the Tableau semantic layer](/blog/tableau-semantic-layer/) covers that surface, and the converter does not model it as a whole. The [Datus Tableau plugin](/blog/datus-tableau-plugin/) is a different product surface: it is experimental Tableau Server source synchronization for DOSI-driven dashboard rebuilding in Datus SaaS.

What the plugin does is discover and synchronize Tableau Server dashboards and their sources: projects, dashboards, data sources, source SQL and Prep dependencies are collected into a verified bundle with a manifest, and a read-only preflight plans the metric and visual rebuild against DOSI. It is aimed at dashboard-level migration, not at converting one `.tds` file to YAML. The Apache converter is aimed at file-level semantic definitions and does not connect to Tableau Server. Neither replaces the other: use the converter when the artifact is a data source or workbook you can export, and use the plugin when the artifact is a server dashboard and the target is a Datus rebuild. The [Tableau integration page](/integrations/tableau/) is the place to see how the Datus side connects.

This boundary matters for expectations. A reader who runs the converter and gets an `.ossie.yaml` should not expect the dashboards to come back. A reader who installs the Datus Tableau plugin should not expect a single `.tds` file to be converted to Ossie by that command. The companion posts cover each path; pick the one that matches the artifact in front of you.

## 9. A migration checklist for the rest of the model

A converted document is a starting point; the migration is the work around it. The following sequence keeps the loss report and validation in the same loop.

1. **Inventory the inputs.** List every `.tds`, `.twb`, `.tdsx` and `.twbx` you intend to convert, note which data sources each workbook contains, and confirm the files are the classic formats the converter accepts.
2. **Run the converter and keep its output.** Point `-o` at a versioned directory, use `--no-clobber` on repeat runs, and store the YAML, the loss files and `manifest.json` together.
3. **Read the manifest first.** It lists each output, each skipped data source and each failure. A skipped data source with a `no_tables` or `published_datasource` loss needs a source fix before it can be a model.
4. **Triage by loss kind, not by count.** Separate `error`-severity entries from approximations, then pick the `--strict-kinds` gate your pipeline should enforce. Keep the accepted losses in the review record.
5. **Rebuild what cannot be carried.** Re-express LOD and table calculations as metrics, replace parameter references with literals or fields, move row-level security into the warehouse, and resolve wildcard or file sources to real tables.
6. **Reconcile the numbers.** Query representative metrics in Tableau and in the destination engine, compare the result at more than one grain, and record the check beside the report.

The order matters. A row-level security loss is not a modeling preference, and a `blend` drop can mean a metric was never in the data source you converted. Fixing the input to avoid the first — pointing the data source at a warehouse table instead of a CSV — is cheaper than writing a replacement in the destination. Treating the report as a checklist also gives you a stopping rule: when the remaining losses are the ones you have deliberately accepted, and the reconciliation agrees, the conversion has done its job.

## Conclusion

The converter's value is that it is honest about the boundary. `ossie-tableau convert` turns datasets, fields, equality relationships, unions and many aggregate calculations into an Apache Ossie model, and records the rest as classified losses instead of dropping it. Whether that model answers the same business question is a separate claim, settled by reconciliation rather than by exit code 0. Read the [converters overview](/blog/apache-ossie-converters/) for the surrounding toolset, then check the losses, rebuild what matters, and compare the rows.

## Frequently asked questions

### Which Tableau files can `ossie-tableau convert` read?

It reads the four Tableau classic formats: `.tds` and `.tdsx` for data sources, `.twb` and `.twbx` for workbooks. Packaged files are read in memory with no extraction, and every inner `.twb` or `.tds` is converted. Each data source becomes its own Ossie YAML document. Worksheets and dashboards are out of scope, so the conversion carries the semantic definition rather than charts or layout. The run also writes a `manifest.json` listing outputs, skipped data sources and failures.

### What happens to my LOD and table calculations?

They are reported, not silently dropped. `lod` and `table_calc` are classified losses, and the original calculation is stashed in a `TABLEAU` extension. A whole-formula `{AGG(x)}`, `{FIXED : AGG(x)}` or `TOTAL(AGG(x))` may be emitted as a metric with a window SQL form under `lod_translated`; `INCLUDE` and `EXCLUDE`, dimensioned `FIXED`, `RUNNING_*`, `RANK` and `LOOKUP` stay losses. Rebuild them as window or subquery metrics in the destination and compare results at more than one grain.

### Is a successful conversion proof that my metrics are correct?

No. A conversion is a syntactic and semantic candidate, not numerical proof. The converter does not execute the metric or compare its value with Tableau. Warehouse SQL is produced when the calculation catalogue can translate the formula, and approximations are recorded in the loss report rather than silently accepted. Validate representative metrics against the destination engine before relying on the model, and treat `sql_untranslated`, `sql_unreconciled` and `expression_approximated` entries as items to test.

### What is the difference between `sql_untranslated` and `sql_unreconciled`?

`sql_untranslated` means the metric kept its TABLEAU expression because the converter could not produce warehouse SQL for it; downstream tools that need SQL must translate it themselves. `sql_unreconciled` means a best-effort window SQL was attached, but live Snowflake values did not match Tableau's table-across addressing, and the README says not to treat the SQL as proven equivalent. The first is a missing translation; the second is a translation that did not agree with observed values. Both warrant a reconciliation query before adoption.

### Does `--warehouse-type` support PostgreSQL or Redshift?

No. Snowflake and BigQuery are the only registered warehouse entries. `--warehouse-type {snowflake,bigquery}` overrides connection-class detection, and only those two names are accepted. A connection class that is not registered — `postgres` and `redshift` are the README's examples — is translated as generic ANSI SQL and produces an `unknown_warehouse` loss. Check those expressions against the real database, or add a warehouse entry with its dialect and overrides before treating the output as final.

### Is the Apache Tableau converter the same as the Datus Tableau plugin?

No. The Apache converter reads a Tableau classic data source or workbook file and writes Apache Ossie YAML. The Datus Tableau plugin is experimental Tableau Server source synchronization for DOSI-driven dashboard rebuilding: it discovers and synchronizes dashboards and their sources into a verified bundle and plans the rebuild. It is not a single-file Tableau-to-Ossie converter. Use the Apache converter for an exported data source; use the plugin when the artifact is a server dashboard and the target is a Datus reconstruction.

## Related articles

- [Apache Ossie Converters: YAML to dbt, Cube and More](/blog/apache-ossie-converters/) — the converter landscape this Tableau spoke belongs to.
- [Convert Semantic Models to Ossie: Cube, dbt and More](/blog/convert-semantic-models-to-ossie/) — the import path for other source formats and how diagnostics steer it.
- [What Is a Semantic Layer? Definition, Architecture & Example](/blog/what-is-semantic-layer/) — the model, metric and consumer vocabulary this conversion preserves.
- [Open Semantic Interchange: From OSI to Apache Ossie](/blog/open-semantic-interchange-osi/) — the standard and its history.
- [The Tableau Semantic Layer](/blog/tableau-semantic-layer/) — the broader Tableau surface this file converter does not model.
- [The Datus Tableau Plugin](/blog/datus-tableau-plugin/) — Tableau Server synchronization and DOSI-based dashboard rebuilding.
