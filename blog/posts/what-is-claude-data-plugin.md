---
title: "What Is the Claude Data Plugin? Setup and Data Access"
description: "Learn how the Claude Data plugin handles SQL, charts and dashboards, how to connect data, and when shared metric definitions matter for business analysis."
author: "Evan Paul"
date: 2026-08-22
lastmod: 2026-12-28
head:
  - - meta
    - name: keywords
      content: "Claude Data plugin, Anthropic Data plugin, Claude for data analysis, Claude Code data analysis, warehouse MCP, shared metrics, HTML dashboards"
  - - meta
    - property: og:title
      content: "What Is the Claude Data Plugin? Setup and Data Access"
  - - meta
    - property: og:description
      content: "Learn how the Claude Data plugin handles SQL, charts and dashboards, how to connect data, and when shared metric definitions matter for business analysis."
  - - meta
    - property: og:type
      content: article
  - - meta
    - property: og:url
      content: https://datus.ai/blog/what-is-claude-data-plugin/
  - - meta
    - property: og:image
      content: https://datus.ai/logo_dark.svg
  - - meta
    - name: twitter:card
      content: summary_large_image
  - - link
    - rel: canonical
      href: https://datus.ai/blog/what-is-claude-data-plugin/
heroImage: /images/what-is-claude-data-plugin/editorial-cover.svg
heroImageAlt: "Abstract layered lines and a central node on a purple background"
---

## TL;DR

The **Claude Data plugin** packages analysis workflows for SQL, data exploration, charts, HTML dashboards, and review. It works with files or connected tools. For recurring business metrics, check the definition, execution identity, and source behind the answer as well as the presentation.

## What is the Claude Data plugin?

The Claude Data plugin is Anthropic's analyst workflow package for Claude. It provides reusable instructions for investigating data, writing queries, producing visualizations, and checking an analysis before sharing it. Anthropic lists it as a verified **Data** plugin in the <a href="https://claude.com/marketplace/plugins/data" rel="nofollow noopener">Claude Marketplace</a>.

A useful starting question is: “Can Claude analyze the data I already have?” With an uploaded file or pasted query result, it can help explore that extract. With an appropriately configured connection, it can use tools to retrieve data. The difference matters when you move from a one-off investigation to a recurring number that colleagues expect to match across reports.

The plugin organizes how Claude approaches the work. A connected database, a saved extract, and an executable metric service each supply a different kind of context. Before choosing the connection, decide whether you need to inspect unfamiliar records, draft a new calculation, or reuse an approved business definition.

## What the plugin adds

The plugin supplies analysis skills, rather than a new database. Its <a href="https://github.com/anthropics/knowledge-work-plugins/tree/main/data/skills" rel="nofollow noopener">current skill directory</a> includes the following tasks:

| Skill | What it helps you do | What you should inspect |
| --- | --- | --- |
| `analyze` | Investigate a question and assemble an answer | Data source, population, and supporting calculations |
| `explore-data` | Profile a dataset and look for quality issues | Coverage, missing values, and unexpected categories |
| `write-query` | Draft SQL for the available database | Joins, filters, grain, and execution permissions |
| `create-viz` | Produce charts from the analysis | Labels, scales, and the underlying values |
| `build-dashboard` | Build an interactive HTML presentation | Embedded data, refresh behavior, and sharing |
| `validate-data` | Review methodology, calculations, and conclusions | Checks performed and issues left unresolved |

The workflow can be helpful even when you are already comfortable with SQL. For example, you might know how to calculate trial conversion but want help exploring segments, checking an incomplete cohort, and presenting the result. Keeping those tasks together reduces the amount of analysis guidance you have to repeat in each request.

There is also a `data-context-extractor` skill for gathering company-specific knowledge and maintaining reference files. That is a useful way to capture terminology, table meanings, and common query patterns. Written guidance helps Claude choose an approach; an executable metric definition additionally gives consumers a shared calculation to call. A team can use both.

## Install it and confirm the available tools

Install Anthropic's **Data** plugin from the marketplace available in your Claude environment. For Claude Code, the <a href="https://github.com/anthropics/knowledge-work-plugins/blob/main/data/README.md" rel="nofollow noopener">official repository</a> gives these shell commands:

```bash
claude plugin marketplace add anthropics/knowledge-work-plugins
claude plugin install data@knowledge-work-plugins
```

After installation, check the skills exposed by your installed version. The marketplace description uses short commands such as `/analyze` and `/validate`; the current repository names its validation skill `validate-data`. Use the command or skill picker in your client to select the installed entry rather than assuming every example names the same version.

The available environment also matters. Anthropic's <a href="https://support.claude.com/en/articles/13837440-use-plugins-in-claude" rel="nofollow noopener">plugin usage guide</a> describes plugins in Claude chat, Desktop, Cowork, and Claude Code, with differences in how local components run. A local MCP server available to Claude Code does not automatically become a cloud-accessible connector. Confirm that your chosen client can reach and authenticate to the server you intend to use.

Installing a plugin does not authorize access to a warehouse. Check the configured endpoint, credentials, visible tools, and allowed operations separately. The plugin's <a href="https://github.com/anthropics/knowledge-work-plugins/blob/main/data/CONNECTORS.md" rel="nofollow noopener">connector guide</a> explicitly labels its Snowflake and Databricks entries as placeholders with no MCP URL configured. Those names in the package are setup prompts, not evidence of a working connection to your account.

## Three ways Claude can access analytical data

**The data path determines what Claude can inspect and which calculations it can reuse.** File analysis, warehouse SQL, and metric queries can all support useful work, but they carry different evidence. Choose the path for the question, then make its scope visible in the answer.

<picture><source media="(max-width: 640px)" srcset="/images/what-is-claude-data-plugin/data-paths-mobile.svg"><img src="/images/what-is-claude-data-plugin/data-paths.svg" alt="Three alternative data paths into Claude analysis: an uploaded snapshot, SQL through a warehouse MCP server, or metric queries through DOSI and a reviewed semantic model. Each can feed charts and reports." loading="lazy" width="1200" height="690"></picture>

### Files and pasted query results

Files are a practical starting point for a bounded investigation. You can inspect a CSV, compare columns, explore distributions, and build a chart without setting up a live warehouse connection. The analysis is grounded in the supplied extract, including any filters and transformations that happened before export.

Record the extraction time and population alongside the answer. A file containing trials that have already converted cannot answer the conversion rate for all trials unless the missing population is supplied elsewhere. A recent-looking chart can also contain an old snapshot. These are properties of the input, so they need attention even when the calculations within the file are correct.

### SQL through a warehouse MCP server

A warehouse connection lets Claude use the metadata and query tools that the server actually exposes. That can support schema exploration and new SQL for questions that do not have a prebuilt metric. Inspect the executed query, the role or credentials used, and the result returned by the database.

MCP is the tool interface; it does not prescribe a metric definition or one universal permission model. If the tool accepts arbitrary SQL, Claude may need to construct the calculation. If it exposes a curated query or metric, the server can constrain that choice. Check the actual tool contract rather than treating every warehouse MCP connection as equivalent.

### Metrics through a semantic service

A metric service lets a client request a named calculation with a defined set of dimensions and filters. The service compiles or executes the model's calculation, while Claude can help select the request, interpret the result, and present it. Our [semantic MCP architecture guide](/blog/dosi-mcp-semantic-layer-for-agents/) explains this division of work.

The remaining checks still matter: did the agent select the right metric, region, period, and level of detail? Does the execution path enforce the intended access rules? A shared definition reduces repeated calculation logic, but the client can still ask a poorly scoped question or overstate what the returned data explains.

## A practical example: trial conversion

**The same business question needs the same population and observation window to produce comparable answers.** Consider an illustrative subscription analysis: “What share of January trials became paying customers within fourteen days?” The example below describes the checks to perform; it is not a reported customer result.

First agree what counts as a trial and a successful payment. A non-null `paid_at` field may represent a payment outside the observation window, a test account, or a payment later reversed. January trials also need enough time to complete the agreed window. A report prepared before that window closes should say which cohorts remain incomplete.

With a CSV, confirm that the extract includes both converted and unconverted trials. Ask Claude to show the denominator, exclusion rules, and cohort cutoff before charting a percentage. If the file lacks the necessary payment events, the useful answer is a request for those inputs or a clearly limited analysis of what is present.

With warehouse SQL, inspect the join between trials and payments. Multiple payment rows can duplicate a trial if the query counts joined rows rather than the intended trial population. Save the executed SQL and compare a small set of known records. A query that runs without error still needs that business-level check.

With a semantic model, request the reviewed conversion metric and its supported cohort dimension. Preserve the metric version, filters, observation window, and returned result with the analysis. If the model does not express the required window or exclusions, ask the owner to review the definition before treating a convenient substitute as the same metric.

<section id="try-trial-conversion" class="northstar-cta" aria-labelledby="try-trial-conversion-title">
<h3 id="try-trial-conversion-title">How many trials converted within 14 days?</h3>
<p>First <a href="/examples/trial-conversion/trial-conversion.zip" download>download and extract the trial conversion sample</a>. It includes synthetic records, a semantic model and a local DuckDB database. In Claude web, run the commands in your own terminal and attach result.json. Claude Code with authorized terminal access can run them for you. If the draft opens empty, use Copy prompt.</p>

```claude-prompt Run the local DOSI example with Claude
Help me run the 14-day trial conversion example locally with DOSI. Use the article’s trial-conversion.zip (https://datus.ai/examples/trial-conversion/trial-conversion.zip). Start in the extracted folder containing model.yaml. If you have authorized access to that local terminal, run the steps there. Otherwise give me the commands for my terminal and wait for me to attach result.json.

Check dosi --version. This example was tested with 0.2.3. If missing, confirm my OS. On macOS or Linux, walk me through the README commands to install 0.2.3 inside the sample folder, set PATH and check the version again. For other environments check https://dosi.datus.ai/install/ first.

From the extracted folder run:
dosi validate --model model.yaml
dosi query --model model.yaml --connections local.yaml --db trials.duckdb --metrics converted_trials,mature_trials,pending_trials,conversion_rate --execute --format json > result.json

Use the actual rows and SQL in result.json to report converted, mature and pending trials and the conversion rate. Use seed.sql to explain the duplicate payment and the day-14 boundary. If a command fails, diagnose the error first. Then ask if I want to map the same rule to my own trial and payment fields. Please respond in English.
```

</section>

This request is an analysis brief, not an access-control mechanism. The tools and execution environment must implement the allowed operations. The brief helps the reviewer see whether the answer matches the intended question.

## What validation and HTML dashboards establish

**The plugin's validation workflow is an analysis review aid.** Its source asks Claude to inspect assumptions, population selection, joins, incomplete periods, aggregation, and the evidence behind conclusions. The output is a review with findings and caveats, rather than an independent certification that a metric or permission boundary is correct.

For the trial example, ask for a concrete check: compare a few known trials, reconcile the numerator and denominator, or inspect whether a late payment entered the wrong cohort. Record what was checked and what remains untested. A general statement that the analysis “looks reasonable” provides less evidence than a small reproducible reconciliation.

HTML changes how results are presented and shared. A dashboard built from embedded query results is a snapshot unless a refresh mechanism is implemented. Changing a role on the live database does not remove data already copied into an HTML file. If the report performs live queries, check how it authenticates and which identity the backend uses; read more about [HTML dashboard data and permissions](/blog/html-dashboard-data-permissions/) before distributing it.

For production use, keep four things with the output: the source and extraction time, the calculation or metric version, the applied scope, and the checks performed. This makes a later review possible without asking someone to reconstruct the analysis from a chart alone.

## Where Datus fits

**Datus helps teams build business context that analytical agents can reuse.** Datus Agent assists the creation of semantic models from existing knowledge and data assets; people review the definitions before sharing them. DOSI executes compatible Apache Ossie models, so a supported agent can request a defined metric instead of reconstructing its calculation for each question.

For Claude Code, the <a href="https://dosi.datus.ai/agents/claude-code/">DOSI plugin guide</a> documents the Datus-provided plugin and its MCP tools. This is a separate integration from Anthropic's Data plugin. The two can play complementary roles: analytical instructions guide the work, while a configured DOSI connection provides model discovery and metric queries. Installing either plugin does not ensure Claude chooses the intended tool; verify the actual calls and returned evidence.

Datus Studio provides another place for teams to work with that shared context. The [Datus semantic layer solution](/solutions/semantic-layer/) describes the overall approach. Datus Agent is open source under Apache 2.0; DOSI uses Elastic License 2.0, and Datus Studio is commercial. The open Apache Ossie standard is distinct from those product licenses.

For a one-off file investigation, the Data plugin and a well-described extract may be sufficient. When the same definition must serve multiple agents or reports, evaluate the shared model and its execution path. [Bring one metric and your existing stack to a Datus demo](/book-a-demo/) to discuss that workflow.

## Conclusion

The Claude Data plugin is useful for organizing analytical work from an initial question through queries, charts, and review. Choose the data path that fits the task, then preserve enough evidence to check the answer. Recurring business analysis benefits from reviewed definitions and an execution path whose identity, permissions, and refresh behavior are understood.

## Frequently asked questions

### What is the Claude Data plugin?

It is Anthropic's Data plugin, a package of analytical skills for Claude. It helps with SQL, dataset exploration, visualizations, HTML dashboards, and reviewing an analysis. The data available to it depends on the files and tools configured in the client where it runs.

### Can I use Claude for data analysis without a warehouse connection?

Yes. You can provide a CSV, spreadsheet, or pasted query result and ask Claude to analyze that extract. Check that the file contains the required population and fields, and label its extraction time. It will not reveal records or updates absent from the supplied data.

### Does installing the plugin connect my Snowflake or Databricks account?

No. You still need a configured, authenticated connection and appropriate permissions. The repository includes placeholder entries for those two warehouses. Confirm the endpoint and tools available in your environment before asking Claude to execute a query.

### Is the validation skill a guarantee that an answer is correct?

No. It guides a review of methods, calculations, and presentation. Inspect the checks actually performed, reconcile important results with a reference, and keep unresolved assumptions visible. Business approval and access-control enforcement remain separate responsibilities.

### Can Claude query an existing semantic model?

Yes, when an accessible tool service exposes the relevant model or metrics. Confirm the supported model format, client connection, authentication, and available query tools. With DOSI, verify the chosen metric, filters, and result rather than assuming every data question will automatically use the semantic path.

### Does a generated HTML dashboard keep the warehouse permissions?

That depends on how it retrieves and shares data. An HTML file containing embedded results carries a copy of those values. A live dashboard depends on its backend authentication and query policy. Test the deployed path for the intended viewers and avoid treating the HTML format itself as a permission system.

## Related articles

- [What is a data agent?](/blog/what-is-data-agent/)
- [Semantic MCP: shared metrics for agents](/blog/dosi-mcp-semantic-layer-for-agents/)
- [Row-level security for AI analytics](/blog/row-level-security-ai-analytics/)
