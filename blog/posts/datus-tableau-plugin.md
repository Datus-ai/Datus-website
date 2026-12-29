---
title: "Datus Tableau Plugin: Sync and Rebuild Tableau Dashboards"
description: "The experimental Datus Tableau plugin syncs Tableau Server sources into checksummed bundles and runs a read-only DOSI binding preflight for dashboard rebuilds."
showHeroDescription: false
heroImage: "/images/datus-tableau-plugin/cover-generated.webp"
heroImageAlt: "Editorial illustration: Tableau dashboard cards flow through a checksummed source bundle into a governed metric graph."
author: "Evan Paul"
date: 2026-12-29
lastmod: 2026-12-29
head:
  - - meta
    - name: keywords
      content: "Datus Tableau plugin, Tableau dashboard migration, Tableau dashboard rebuild, Tableau source bundle, Tableau to DOSI"
  - - meta
    - property: og:title
      content: "Datus Tableau Plugin: Sync and Rebuild Tableau Dashboards"
  - - meta
    - property: og:description
      content: "The experimental Datus Tableau plugin syncs Tableau Server sources into checksummed bundles and runs a read-only DOSI binding preflight for dashboard rebuilds."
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

# Datus Tableau Plugin: Sync and Rebuild Tableau Dashboards

## TL;DR

- **The Datus Tableau plugin** is an experimental, read-only Tableau Server integration for DOSI-driven dashboard rebuilding. It turns selected Tableau assets into checksummed source bundles and checks whether their charts can bind to real metrics in a Datus project.
- It discovers sites, projects, workbooks, dashboards, published datasources and Prep flows, then snapshots a chosen dashboard, project or whole site with `datus tableau sync run`.
- A bundle is evidence, not a finished migration. `sync inspect --summary` verifies it offline; `context export-dashboard` copies one dashboard's sources into reference SQL context; `plan` derives reviewable SELECT models from a downloaded native Prep flow.
- `datus tableau rebuild` is a read-only binding preflight. `ready_for_metric_validation` means the proposed chart-to-metric bindings and proposed tool calls passed that check. It does not mean a metric ran, a dashboard rendered or anything was published.
- The plugin never publishes to Tableau, deletes content, runs a flow or refreshes an extract. Metadata permissions, partial snapshots, LOD expressions, table calculations and unknown transforms can block charts, so not every dashboard converts cleanly.

**The Datus Tableau plugin** is an experimental plugin for Datus that reads Tableau Server definitions and turns a bounded selection into a checksummed source bundle, then evaluates explicit source-to-metric bindings before any visual rebuild begins. Its output is source evidence and a preflight result, not a converted Tableau workbook or a generated dashboard.

<figure><picture><source media="(max-width: 600px)" srcset="/images/datus-tableau-plugin/source-sync-flow-mobile.svg"><img src="/images/datus-tableau-plugin/source-sync-flow.svg" alt="The Datus Tableau plugin workflow: discover a site and exact assets, write a checksummed source bundle with sync run, inspect it offline, then use rebuild for a read-only DOSI binding preflight. The same bundle can also feed context export-dashboard into reference SQL or plan a downloaded Prep flow into SELECT models. The plugin is read-only to Tableau. ready_for_metric_validation means preflight passed, not that a dashboard was rendered or published. A source bundle is not proof of numerical equivalence." loading="lazy" decoding="async"></picture><figcaption>Figure 1. The Datus Tableau plugin’s read path: discovery, a checksummed source snapshot, offline inspection, then a read-only DOSI binding preflight. The bundle is evidence; preflight is not a rendered or published dashboard. Source: Datus Tableau plugin README and skill references, v0.1.10, December 2026.</figcaption></figure>

## 1. A working Tableau dashboard is more than a workbook file

A Tableau dashboard looks visual, but its numbers come from a chain of decisions that the picture barely shows. The view uses particular field instances, aggregation levels, filter scopes, date parts, sort order, parameters and sometimes calculations that depend on the marks or table position. Two sheets with the same measure name can return different results when one applies a filter before aggregation, groups a discrete month across years, or computes a running total in a different direction. A rebuild that copies the chart type and field labels but drops those choices can produce a confident dashboard with different answers.

This is where [headless BI](/blog/what-is-headless-bi/) makes the destination different from the source. In a headless BI design, a semantic layer holds the metric definition and the presentation layer asks for it. Tableau usually carries more of the analytical intent inside the workbook: layout, mark encodings, an LOD expression, the compute-using direction of a table calculation, and the join or Custom SQL behind a datasource all live near the worksheet. Moving to a [semantic layer](/blog/what-is-semantic-layer/) means deciding which parts of that intent become governed metric definitions and which parts are presentation.

Before those decisions, someone has to establish what the original view is asking. That is the problem the plugin addresses. It does not begin by drawing a similar chart. It begins by capturing the selected source definitions, the dependency graph, the queries and the known coverage gaps, with enough identity to tell one workbook's "Sales" sheet from another's.

## 2. Discovery starts with a site, not a guessed dashboard

Tableau Server hosts multiple sites, and nearly every asset is scoped to one site. The plugin does not silently choose one. Its `status` command reports authentication, the negotiated REST version, Metadata API availability and whether a site is configured. An unset `site_content_url` means "not chosen yet": site-scoped commands refuse with configuration guidance until you choose one, while `status` and `sites list` still sign in to the default site so you can discover the options.

The first discovery pass is deliberately small. Running `sites list` requires a Server Administrator; an account without that permission is asked to obtain the content URL from an administrator rather than being given a guess. `--site CONTENT_URL` on any remote command selects a site for that invocation, and `--site ""` selects the default site. Then `projects list`, `workbooks list`, `dashboards list`, `datasources list` and `flows list` narrow the estate. A workbook can contain several dashboards, and a worksheet or generic view is not automatically one. The plugin uses the returned identifiers, not guessed names or display names, throughout.

```bash
datus tableau status
datus tableau sites list
datus tableau projects list --site Sales
datus tableau dashboards list --project-id PROJECT_LUID
datus tableau sync run --dashboard-id 'dashboard:WORKBOOK_LUID:DASHBOARD_NAME'
```

Synchronization uses exactly one selection mode. `sync run --dashboard-id` takes a dashboard, `--project-id` takes a project and `--all` takes the whole site; the last option is reserved for an explicit whole-site request. The command writes a bundle under `bi_sources/tableau/` and prints its actual `output_dir`. Directory names are derived from the server, site and selection, so separate selections do not overwrite each other. Existing snapshots require `--overwrite`. A partial snapshot is saved for inspection and the command returns exit code `1`; a failed update preserves the previous usable snapshot. That is useful enough to govern a migration: you can look at what was captured, including the gaps, without pretending the snapshot is complete.

## 3. What the source bundle records, and what it cannot prove

A Tableau Server sync depends on more than credentials. The Metadata API must be enabled and accessible, and native download permissions are needed for complete layouts, calculations and processing definitions. Without them, the bundle records the missing permissions and the coverage gaps instead of turning an inaccessible object into an empty dependency list. A partial GraphQL response is not evidence that a datasource does not exist.

The bundle separates several kinds of evidence. `manifest.json` records source identity, selection, status, summary and file SHA-256 hashes. `assets.json`, `dependencies.json`, `queries.json` and `coverage.json` hold the versioned source graph, query provenance and object-level coverage findings. `native/` and `metadata/` carry sanitized native definitions and observed lineage. `sql/` holds retrieved source SQL, while `transforms/`, `models/`, `pipeline.json` and `validation.json` contain derived processing artifacts. The distinction matters: a retrieved source query is evidence; a generated SELECT model is a reconstruction; neither has been executed against the warehouse by the sync.

| Bundle record | What it gives you | What it does not settle |
| --- | --- | --- |
| `manifest.json` | Source identity, selection, status and file SHA-256 hashes | Whether every dependency downloaded |
| `assets.json` and `dependencies.json` | Versioned source graph, object identities and edges | Whether an unsupported calculation can be rebuilt |
| `queries.json` | Query provenance and source identifiers | Whether Tableau's runtime chart SQL was recovered |
| `coverage.json` | Object-level coverage findings and explicit gaps | A clean bill of health |
| `native/`, `sql/`, `models/` | Sanitized definitions, retrieved SQL and generated models | Execution, materialization or numerical equivalence |

The README states the limit plainly: a source bundle is not proof of complete runtime SQL recovery or numerical equivalence. A chart can carry `query_status=runtime_sql_unavailable`. Dataset Custom SQL is a source relation, not a separately verified aggregate query for every chart on it. Missing upstream definitions, unavailable downloads and unsupported calculations remain explicit. `sync inspect` verifies checksums, schema, identities and dependency edges; it does not certify analytical completeness. Teams should treat the bundle as the evidence record they will reason from, not as a certificate that the rebuild is correct.

## 4. Three offline reads: inspect, export, and plan

The first offline read is built for triage. `datus tableau sync inspect bi_sources/tableau/SNAPSHOT --summary` verifies every manifest file checksum and validates the bundle's schemas, asset and query identifiers and dependency edges without credentials. The bounded JSON summary reports asset and query counts, asset kinds, chart IDs and names, coverage code counts, and pipeline and validation counts. It also records when lists or display strings were truncated. Truncated identities are display hints only: bindings must use the full verified records. The command returns no source SQL, formulas, chart layouts or row data, which makes it a useful first look before anyone opens the large native XML or SQL files.

The second read exports a dashboard for project context. `datus tableau context export-dashboard 'dashboard:WORKBOOK_LUID:DASHBOARD_NAME'` snapshots one dashboard's reviewable sources under `reference_sql/tableau/` through the same verified sync machinery. It is the shared BI-plugin convention for putting reference SQL and DOSI metric context into a Datus project. Use it when the job is context initialization or reference SQL, not when the job is to author a visual dashboard. For context alone, the host's `dashboard-bootstrap` workflow loads first, then the Tableau skill selects and exports the source.

The third read is for processing that has not been tied to a dashboard lineage. A downloaded native Prep flow can be planned without a Tableau connection:

```bash
datus tableau plan --flow downloaded.tfl --flow-id local --output prep-plan --dialect duckdb
```

The planner writes a new workspace directory with redacted native evidence, assets, dependencies, coverage, transforms, SQL models, pipeline and validation reports, plus a `plan-manifest.json` with file checksums and the original definition hash. It is an offline plan, separate from the server bundle format, and it is never executed or deployed. Native file inputs need an explicit target binding: a CSV filename, Excel relation or connection attribute is never treated as a warehouse table. Use `--source-bindings bindings.json` to map a full source transform ID to a qualified table and optionally assert an exact column order. Missing mappings appear in `pipeline.json.source_bindings_required` and block the affected models. Physical schemas, types and real data remain unverified after planning.

## 5. The rebuild step is a read-only DOSI binding preflight

Once a bundle and a real metric catalogue exist, `datus tableau rebuild` compares the two. Bindings pin the source manifest SHA-256, each chart's exact source ID, the metric's full subject identity, its datasource and the real model revision. The metric catalogue must come from actual DOSI discovery; an empty or unrelated project model is not evidence that a target metric exists. The command works offline and prints JSON. It performs no metric query, writes no target SQL and creates no dashboard artifact.

```bash
datus tableau rebuild \
  --bundle bi_sources/tableau/SNAPSHOT \
  --bindings bi_rebuild/bindings.json \
  --metric-catalog bi_rebuild/metric-catalog.json
```

For each chart, the preflight compares the source goal with the discovered metric's aggregation, distinctness, numerator and denominator, time axis and grain, timezone, null policy, filters and their stage, LOD behavior and window or table calculations. Differences are recorded rather than erased. A similar label is not enough to select a metric. Bindings need explicit `differences` when the maintained definition behaves differently, and ambiguous metric identities, missing dimensions, invalid grains or unsupported calculations block the affected chart. Other independent charts may still be ready.

For ready charts, the evaluator prints proposed `save_metric_query_template` calls. The actual Datus artifact tool owns compilation, query execution and captured model snapshots. If the installed runtime lacks that tool, the rebuild workflow cannot complete. The status `ready_for_metric_validation` means the preflight accepted the binding and proposed calls. It does not mean the metric engine executed them, that a dashboard was rendered, or that anything was published. The visual workflow still has to run metric trials, validate the metric-backed results, generate visuals and use the existing SaaS publication flow. [Semantic model validation](/blog/semantic-model-validation/) is a separate check of the destination metric's claims about the warehouse.

There is one deliberately narrow exception in the evaluator. A historical upstream ETL definition that is missing can sometimes be bypassed for a chart when an independently complete existing DOSI target satisfies the query, the gap resolution names the exact source asset and the binding evidence is concrete. The source snapshot stays partial, the historical definition is still not synchronized and engine validation is still pending. Unknown transformations, LOD, security semantics, Metadata or download failures and unbuilt target dependencies are not covered by that exception.

## 6. Where dashboards stop: LOD, table calculations and unknown transforms

The plugin is conservative by design, and that is its most important boundary. Tableau's <a href="https://help.tableau.com/current/pro/desktop/en-us/functions_functions_tablecalculation.htm" rel="nofollow noopener">table calculation functions</a> include `TOTAL`, `PREVIOUS_VALUE`, running and window functions, ranking functions, predictive model functions and analytics extension calls. Those computations depend on the partition, addressing and compute-using settings of the view, not just on a field name and a SQL aggregate. A bounded translator cannot preserve that semantics by picking a plausible window clause. An indirect LOD or table calculation blocks its consuming chart. Unused calculation metadata does not block other charts, so a single unsupported sheet does not have to stop an otherwise independent model.

The same caution applies to smaller details. Quoted strings, date and numeric literals and comments follow Tableau's <a href="https://help.tableau.com/current/pro/desktop/en-us/functions_operators.htm" rel="nofollow noopener">calculation syntax</a>, and literal text does not create field references. Date levels also carry meaning: a discrete Month field groups January across years unless a separate year field participates, so replacing it with year-month buckets can change the question even when totals happen to agree. Tableau's <a href="https://help.tableau.com/current/pro/desktop/en-us/dates_levels.htm" rel="nofollow noopener">date levels documentation</a> explains the difference, and the [DOSI level-of-detail guide](/blog/dosi-datus-agent-level-of-detail/) shows why grain is a business decision in the destination. Units deserve the same care: if no currency code or unit is evidenced, the rebuild should leave it unknown rather than infer dollars from a field label.

Prep flows add another class of blocker. The planner has explicit mappings for source, projection, rename, derivation, filter, join, union, aggregation and columns-to-rows pivot operations in supported native flow shapes. It expands containers, loader actions and super-node annotations into scoped operations, and it keeps join input sides and right-field suffixes from the native ports. Unknown variants, ambiguous ports, missing field references, mixed-type unions, unresolved string-to-date parsing and scripts remain blocked. Unsupported branches and their downstream consumers are reported while independent models continue. A generated model is a reviewable definition, not a materialized table; target queries that need an unbuilt upstream dependency should stop rather than fall back to the old source SQL.

## 7. The host workflow still owns the visual rebuild

The plugin supplies interpretation and preflight; it does not own the destination dashboard. That distinction is explicit in the skill design. For a request to convert a Tableau dashboard into a Datus project visual dashboard, the host's `external-bi-dashboard-conversion` skill loads first and governs output selection, metric policy, task order and acceptance. The Tableau skill then supplies native source interpretation, coverage rules and DOSI binding input. If the conversion skill is unavailable, the legacy `dashboard-bootstrap` workflow applies only when the installed host skill still documents visual rebuilding. A permission denial stops conversion, and missing visual workflow support is reported as a host capability gap.

This separation sets the order of work. Source selection and synchronization do not get mixed with metric authoring. The conversion workflow decides whether to reuse existing metrics or author necessary additive metrics, and it validates them before visual generation. Source SQL remains evidence and never becomes an automatic target-query fallback. The visual agent owns metric trials, chart generation and finalization; publication uses the existing Datus SaaS flow. The plugin's README notes that a project without a valid metric catalogue and explicit bindings stays blocked, even if the source bundle is complete.

Version 0.1.10 consolidates the bundled guidance into two entry points: `tableau` for discovery, synchronization and interpretation, and `tableau-setup` for mutable profile configuration. The old `tableau-sync` and `tableau-rebuild` names are now references inside the `tableau` skill. A custom node skill list that names either retired entry must use `tableau` instead; wildcard patterns covering `tableau` continue to work. The release also uses one release consistently across CLI, prompts and skills, so a mismatch between the installed command and observed skill version should stop the run rather than be repaired on the fly.

## 8. Where it sits beside the Tableau semantic layer and file conversion

Two nearby questions deserve a different tool. The [Tableau semantic layer](/blog/tableau-semantic-layer/) article explains the conceptual layer: what it means to express Tableau's analytical intent as governed metrics rather than sheet logic. The plugin is the operational evidence path that feeds that work from a live site. It is not the semantic layer itself, and it does not decide the business definition of a metric.

The [Convert Tableau to Apache Ossie](/blog/convert-tableau-to-ossie/) converter is a different kind of migration again: a classic file converter for `.tds` and `.twb` files. It works from those artifacts and is not a dashboard conversion. The plugin starts from Tableau Server object identities, scoped downloads and a dependency graph, and its result is a checksummed source bundle plus a read-only DOSI preflight. Neither tool makes the other redundant: a team with only source files has a file-conversion path; a team that needs a server dashboard rebuilt needs the source synchronization and the host visual workflow. The official [Tableau integration page](/integrations/tableau/) is the product overview, and the [Datus-Plugins repository](https://github.com/Datus-ai/Datus-Plugins) holds the plugin source and its [README](https://github.com/Datus-ai/Datus-Plugins/blob/main/datus-tableau-plugin/README.md).

The plugin is also honest about its maturity. The repository calls the plugins experimental, the package is version 0.1.10 at the time of writing, and the repository's maturity note says the command surface and configuration schema may still change. The test suite is deterministic and uses SDK doubles and native source fixtures; no production Tableau Server compatibility or real SaaS deployment is claimed until a target environment is verified. The skill treats Server 2023.3 and later as the design baseline, so report the actual REST and Metadata versions from `status` before assuming a feature is available. That is a reasonable posture for source synchronization: the parts that can be checked offline have strong checks, while the parts that depend on a customer site stay explicit.

## Conclusion

The Datus Tableau plugin is best understood as a checkpoint, not a converter. It makes the migration's unknowns visible early: which Tableau objects were captured, which definitions did not download, which calculations block a chart, which metric each chart could bind to, and what still needs a runtime trial. That checkpoint is valuable precisely because a clean-looking chart is not evidence that its numbers survived the move. For a simple dashboard with accessible Metadata and ordinary aggregates, the path can shorten the work of gathering evidence. For a workbook full of LOD expressions, table calculations and downstream Prep dependencies, expect partial coverage, unresolved blockers and human decisions about the semantic model. Plan for that distinction and the plugin gives your rebuild an auditable starting point.

## Frequently asked questions

### Is the Datus Tableau plugin generally available?

No. The official Datus-Plugins repository labels its plugins experimental, and the Tableau plugin package is version 0.1.10 at the time of writing. The repository's maturity note says the command surface and configuration schema may still change. The offline suite uses deterministic SDK doubles and native source fixtures; live Server access, real warehouse queries and SaaS rendering require a configured target environment and are not claimed by those tests. Verify the plugin against your Tableau Server version and permissions before relying on it.

### Does `ready_for_metric_validation` mean the dashboard has been rebuilt?

No. `ready_for_metric_validation` is the result of a read-only binding preflight: the chart-to-metric binding and its proposed artifact tool calls passed that check. The command performs no metric query and writes no target SQL or dashboard. The actual Datus artifact tool still has to compile and run the proposed metric queries, the visual workflow still has to generate and render the dashboard, and publication still uses the existing SaaS flow.

### Does the plugin change anything in Tableau?

No. The plugin reads metadata and native definitions. It does not publish, delete, run a Prep flow or refresh an extract, and its `api call` escape hatch only issues same-origin GET requests. `sync run` writes a local checksummed snapshot; `context export-dashboard` writes local reference SQL context; `plan` writes a local planning directory; `rebuild` prints a read-only preflight report. The snapshot, export and plan writes happen through the plugin's permission rules, which ask before those commands run.

### Why does `sync run` return exit code 1 if it saved a snapshot?

A partial snapshot is still useful. Exit `1` means at least one requested object or dependency was incomplete, not that every object failed; the saved bundle records the coverage gaps for inspection. A failed update preserves the previous usable snapshot. Exit `3` is a configuration problem, such as an unset site, and exit `2` is a usage error. Use `sync inspect` to see what was captured, and do not rewrite checksums to hide a gap.

### What access does the Tableau integration need?

`status` reports authentication, REST version, Metadata availability and `site_configured`. The Metadata API must be enabled and accessible, and native download permissions are needed for complete layouts, calculations and processing definitions. Tableau Cloud and MFA-enabled servers accept only the token (Personal Access Token) auth mode; a username and password login is for servers that allow it. Listing sites requires a Server Administrator. Without that, ask an administrator for the site content URL.

### Can the plugin prove the rebuilt dashboard returns the same numbers?

No. A source bundle is evidence, not proof of complete runtime SQL recovery or numerical equivalence. A chart can lack its runtime SQL, a dataset's Custom SQL is not the chart's aggregate query, and a generated SELECT model is not an executed result. The rebuild path therefore keeps metric validation, result comparison, render checks and publication as separate stages. Compare a known period and follow individual source calculations through the destination metric before treating the rebuild as accepted.

## Related articles

- [Tableau semantic layer](/blog/tableau-semantic-layer/) — how the conceptual layer reframes what a Tableau migration must preserve.
- [Convert Tableau to Apache Ossie](/blog/convert-tableau-to-ossie/) — what the classic `.tds` and `.twb` file converter does and does not cover.
- [What Is a Semantic Layer? Definition, Architecture & Example](/blog/what-is-semantic-layer/) — the destination model behind a DOSI rebuild.
