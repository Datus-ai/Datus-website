---
title: "dbt MetricFlow Explained: Best Fit, Limits & OSI Options"
description: "MetricFlow fits dbt teams that govern metrics in Git. See where it works, when an Apache Ossie runtime such as Dosi helps, and how to choose for AI agents."
author: "Evan Paul"
date: 2026-06-09
lastmod: 2026-12-18
head:
  - - meta
    - name: keywords
      content: "dbt semantic layer, MetricFlow, MetricFlow architecture, MetricFlow license, MetricFlow Apache 2.0, dbt semantic layer explained, dbt metrics, semantic layer dbt, MetricFlow alternatives, Dosi"
  - - meta
    - property: og:title
      content: "dbt MetricFlow Explained: Best Fit, Limits & OSI Options"
  - - meta
    - property: og:description
      content: "MetricFlow fits dbt teams that govern metrics in Git. See where it works, when an Apache Ossie runtime such as Dosi helps, and how to choose for AI agents."
  - - meta
    - property: og:type
      content: article
  - - meta
    - property: og:url
      content: https://datus.ai/blog/dbt-semantic-layer-metricflow/
  - - meta
    - property: og:image
      content: https://datus.ai/logo_dark.svg
  - - meta
    - name: twitter:card
      content: summary_large_image
  - - link
    - rel: canonical
      href: https://datus.ai/blog/dbt-semantic-layer-metricflow/
---

# dbt MetricFlow Explained: Best Fit, Limits & OSI Options

## TL;DR

MetricFlow powers metric SQL generation in the dbt Semantic Layer. Existing dbt teams can expose reviewed definitions to supported BI tools and AI agents; evaluate authoring, deployment, access and model compatibility before adding another runtime such as DOSI.

<span id="1.-what-dbt-semantic-layer-actually-is"></span>

## What dbt Semantic Layer and MetricFlow each do

**MetricFlow is the open-source metric engine behind dbt's Semantic Layer: it resolves supported metric requests against semantic definitions and constructs SQL for the target data platform.** The surrounding dbt platform provides deployment and consumption workflows. A model definition, an execution engine and a managed service are related components, but they are not interchangeable products.

That distinction answers a common buying question. Choosing an open-source engine does not automatically provide a hosted endpoint, operational monitoring or every commercial integration. Conversely, using a managed service does not mean the metric engine itself has a commercial-only license. Evaluate the component that supplies the responsibility you need, rather than treating the entire stack as one licensing or feature decision.

The current <a href="https://docs.getdbt.com/docs/build/about-metricflow" rel="nofollow noopener">MetricFlow reference</a> identifies its Apache-2.0 license and documents supported environments. It also describes Ossie documents as an alternative modeling input starting with dbt v1.12. Platform and syntax support are version-dependent, so match the documentation to your installed release instead of combining examples from different generations of the YAML specification.

For an established dbt team, keeping metric definitions alongside transformations gives reviewers a familiar place to inspect changes. The important outcome is that consumers request the intended deployed metric. A shared name alone does not establish that a dashboard and agent used the same revision, date scope or permissions. Those conditions belong in any consistency check.

<span id="2.-metricflow’s-architecture:-what-happens-at-query-time"></span>

## What happens when a consumer requests a metric

A metric request specifies what to calculate and how to scope it. The engine resolves the definition, required datasets, dimensions and relationships before constructing the SQL. The database performs the underlying computation. The consumption layer connects that execution path to an application, BI integration or agent.

Consider a request for net revenue by region over a complete month. The model needs to describe the calculation, valid region grouping and relevant time dimension. A customer relationship can supply a region only when the model and join path support that interpretation. If a requested field is absent or the relationship is inappropriate, the team needs a modeling decision, not an agent's guess about which similarly named column to use.

The serving route also matters. A developer validating a local definition and an application querying a deployed Semantic Layer are different operational situations. Configuration, credentials and the applicable product capabilities determine how the request reaches the database. dbt's <a href="https://docs.getdbt.com/docs/use-dbt-semantic-layer/use-sl-intro" rel="nofollow noopener">Semantic Layer usage guide</a> separates configuration, deployment and downstream consumption.

<figure><picture><source media="(max-width: 600px)" srcset="/images/dbt-semantic-layer-metricflow/consumption-mobile.svg"><img src="/images/dbt-semantic-layer-metricflow/consumption.svg" alt="Reviewed dbt metric definitions feed the MetricFlow engine; supported BI clients, API applications and MCP agents consume the configured Semantic Layer while the database executes SQL" loading="lazy" decoding="async"></picture><figcaption>Simplified consumption architecture. BI, API and MCP clients are parallel consumers; local engine usage and managed serving have different configuration and access requirements.</figcaption></figure>

## A concrete metric example: keep the formula and scope explicit

A useful example begins with the business contract before its configuration syntax. For this fictional dataset, define operational net revenue as completed-order amount less explicit refunds, attributed to the order's completion period. This is an illustrative policy for explaining the calculation, not accounting advice or a universal revenue definition. A company must choose its own treatment of refunds, chargebacks and recognition dates.

| Order | Status | Amount | Refund | Included contribution |
| --- | --- | ---: | ---: | ---: |
| A | Completed | $120 | $20 | $100 |
| B | Completed | $80 | $0 | $80 |
| C | Completed | $50 | $0 | $50 |
| D | Cancelled | $200 | $0 | Excluded |

Under those assumptions, the expected net revenue is **$230**, while completed-order amount before refunds is $250. Summing every order amount would produce $450. These are different scopes, not competing implementations of the same definition. A test should distinguish them explicitly rather than accept any plausible-looking total.

A ratio requires the same discipline. If an illustrative margin calculation has net revenue of $230 and cost of goods of $150, margin is $80 and margin divided by net revenue is approximately 34.78%. The numerator is margin; the denominator is net revenue. Dividing net revenue by itself would return one and would not express the margin rate. A zero denominator also needs a deliberate handling rule.

These numbers are arithmetic expectations, not output from a MetricFlow execution in this article. For implementation, use the syntax accepted by the project's version and validate the actual model and generated result. dbt's <a href="https://docs.getdbt.com/docs/build/latest-metrics-spec" rel="nofollow noopener">latest YAML specification guide</a> documents changes from the older format. Do not copy a fragment that mixes both formats and assume a successful parse or equivalent behavior.

Our [semantic model examples](/blog/semantic-model-examples/) offer a separate runnable model walkthrough. They are examples for that model and runtime, not a promise that the same file is a complete MetricFlow project. Source mappings, expression support and test expectations still need to match the chosen implementation.

<span id="6.-practical:-how-to-start-with-metricflow"></span>

## Already using MetricFlow? Connect agents to the definitions you own

An AI-agent requirement does not automatically require replacing an existing metric engine. First establish whether the current Semantic Layer exposes the definitions and operations the agent needs. A useful flow is discovery, dimension inspection, a scoped metric query and inspection of the supporting calculation. The agent should clarify an ambiguous request before selecting a convenient metric.

The <a href="https://docs.getdbt.com/docs/dbt-ai/about-mcp" rel="nofollow noopener">dbt MCP server</a> offers local/self-hosted and remote configurations. Its documented <a href="https://docs.getdbt.com/docs/dbt-ai/mcp-available-tools" rel="nofollow noopener">Semantic Layer tools</a> include metric listing, dimension discovery, metric queries and compiled-SQL inspection. Underlying API availability depends on the account and plan. MCP support is therefore part of dbt's existing offer, not a capability that requires a competing semantic runtime.

For example, an analyst asking “Why did revenue change?” still has to specify the intended definition and periods. The client can discover relevant metrics and available dimensions, then query the approved calculation instead of generating a fresh aggregate over raw tables. Review what the configured tools actually expose and which credentials they use. A tool's presence does not establish that every connected agent has the intended access.

This is also where a BI integration and an agent integration should be compared carefully. Both can consume the same metric, while their defaults, filters and freshness differ. Confirm the deployed definition and query scope before concluding that different numbers indicate an engine error. Test the actual consumption route rather than relying on an integration logo as evidence of identical behavior.

<span id="3.-what-metricflow-does-well"></span>

<span id="4.-where-metricflow-hits-its-limits"></span>

## Where MetricFlow fits well, and what the team still owns

MetricFlow is a relevant choice when your team already builds dbt models and wants metric logic managed with that work. Definitions, review and validation can follow established development practices. The architecture gives analytical consumers a modeled interface instead of asking each one to recreate every calculation. That is a substantive benefit without requiring claims of automatic correctness or universal compatibility.

The team still owns business meaning. Someone must decide which orders count, whether a refund changes the original period and who can approve a revised definition. Those decisions exist with any engine. A pull request records a proposed change and its review; it does not inherently make a definition stale. The quality of the process depends on ownership, available evidence and how changes reach consumers.

Feedback also needs an organizational path. A user can identify an incorrect filter, missing concept or misunderstood question, but those issues need different fixes. Correct the model when the definition is wrong, the request when its scope is wrong, and the source when the data is incomplete. It would be misleading to describe all unresolved feedback as an immutable limitation of MetricFlow.

| Evaluation question | What to verify |
| --- | --- |
| Does the definition answer our question? | Population, grain, time convention and calculation |
| Can the intended clients consume it? | Supported integration or API route, deployment and credentials |
| Can an agent inspect its request? | Available discovery tools, compiled SQL and result context |
| How are changes accepted? | Named owner, review process, tests and deployment responsibility |
| What is portable? | Actual artifact, expressions, mappings and runtime compatibility |

These questions make authoring and operations visible without treating review as an obstacle. A team may legitimately keep exploratory SQL separate from approved metrics until it is understood. The important boundary is that an agent's provisional finding should not silently change the shared definition. [Validating business rules before reuse](/blog/validate-business-rules-ai-agents/) explores that distinction.

## Apache Ossie: shared format, explicit compatibility checks

Apache Ossie, formerly Open Semantic Interchange, supports exchanging semantic information. That shared format is relevant to existing dbt users because current MetricFlow documentation describes version-specific Ossie input support. It is no longer accurate to imply that an external runtime is necessary merely to work with the standard. The better question is what the chosen model and consumer can actually express and execute.

An exchange format does not make all runtimes identical. Check the artifact being exported, calculation expressions, relationships and extensions. A converted semantic manifest is not the same deliverable as editable source YAML in a dbt project. Conversion also does not create transformations, credentials, deployment jobs or access policies. These differences determine the practical cost of reuse.

Use a bounded compatibility exercise before planning a broader move. Select a representative metric, preserve the input data and scope, inspect the converted mapping, then compare expected results on the intended runtime. Include refunds, missing values and a relevant grouping boundary. This is a proposed evaluation process, not a demonstrated end-to-end migration in this article.

The existing [Ossie and MetricFlow comparison](/blog/osi-vs-metricflow/) discusses the relationship between an exchange specification and an execution system. The [semantic model converter](/tools/semantic-model-converter/) is a starting point for supported conversions, subject to its input and output contracts. Keep the original model and review what the conversion preserves before treating it as production-ready.

<span id="5.-extending-metricflow:-osi,-dosi,-and-continuous-context"></span>

## Where Datus can complement an existing dbt stack

Datus is relevant when the remaining work includes gathering expert knowledge, constructing reviewable models or serving compatible definitions through another execution path. Datus Agent helps organize modeling work from supported evidence; DOSI executes compatible semantic requests. This is a way to evaluate additional capabilities around existing investments, not a requirement to remove dbt transformations or replace a working Semantic Layer.

A practical first task might be documenting the refund rule and checking how it appears in the current model. The agent can help identify missing context and propose changes for review. If the team wants DOSI execution, establish the supported artifact and test the corresponding mappings and results. There is no assumption that a dbt project automatically becomes a deployed Datus project or that every extension transfers unchanged.

Keep the operating boundaries explicit. The business owner approves meaning, engineers review and deploy definitions, and configured consumers request the intended revision. Agent assistance can reduce repetitive authoring work without bypassing that process. Datus Agent is Apache-2.0 open source; DOSI is source-available under Elastic License 2.0, and Studio is commercial.

For a focused starting point, see the [Datus semantic layer](/solutions/semantic-layer/) and evaluate one metric with known behavior. A broader runtime comparison belongs in [DOSI vs MetricFlow](/blog/dosi-vs-metricflow/). This overview keeps the initial decision narrower: what already works, what capability is missing, and what evidence would justify adding another component.

### How do I test DOSI alongside an existing dbt metric?

If the goal is to let an agent query a trusted MetricFlow metric, check the <a href="https://docs.getdbt.com/docs/dbt-ai/about-mcp" rel="nofollow noopener">dbt MCP server</a> first. For a second execution path, use a closed month and the same data snapshot, region filters and reporting time zone on both sides.

Get the reference result from dbt. [Review the model mapping](https://dosi.datus.ai/concepts/what-is-osi/), then run the equivalent request through DOSI. Save the model revisions and both SQL statements. Use this blank worksheet to record actual differences, including any rule you rewrote by hand.

| Check | MetricFlow reference | DOSI result | Difference or rule to review |
| --- | --- | --- | --- |
| Monthly total and regional subtotals | | | |
| Refund posted after the sale | | | |
| Order near midnight at month end | | | |
| Missing region or null refund | | | |

Reconcile each case before expanding the trial. A successful model conversion alone tells you little about the result of a specific query.

## Conclusion

MetricFlow gives dbt teams a modeled path from metric definitions to SQL, with supported consumption routes for BI and agents. Its fit depends on the team's data, authoring workflow, deployment and access requirements. Review is part of maintaining trustworthy definitions, not evidence that the architecture is inherently stale.

Keep existing definitions where they serve the need. Evaluate Datus when context authoring or another compatible execution path addresses a specific gap, and verify that gap with a small model and expected results. Shared formats and MCP access are useful foundations; neither replaces business review or integration testing.

## Frequently asked questions

### What is the difference between MetricFlow and the dbt Semantic Layer?

MetricFlow is the metric engine responsible for resolving definitions and generating SQL. The dbt Semantic Layer includes the surrounding workflows for configuring, deploying and consuming those definitions. Distinguish engine capabilities from the account, platform and integration features used to serve them.

### Is MetricFlow open source?

Yes. The current MetricFlow reference identifies Apache-2.0 licensing. That applies to the engine; hosted services and platform capabilities have their own applicable plans and terms. Check the components you intend to deploy rather than assuming all operational services are included with the engine license.

### Can AI agents query existing dbt metrics?

Yes, through supported integrations such as configured dbt MCP Semantic Layer tools. The available tools and APIs depend on the setup and underlying account capabilities. Check discovery, scoped queries, credentials and calculation inspection with the actual client you intend to use.

### Can MetricFlow use Apache Ossie definitions?

Current dbt documentation describes Ossie documents as an alternative semantic-model input starting with dbt v1.12. Match the deployed version and supported model syntax. Shared-format support does not establish that every extension or expression has identical behavior in another runtime.

### When should an existing dbt team evaluate Datus?

Evaluate it when you have a specific need for agent-assisted context/model construction or a compatible DOSI execution path. Preserve useful existing transformations and definitions, and validate any conversion or integration before broader rollout. Neither MCP access nor an open specification alone is a reason to replace a working metric service.

## Related articles

- [DuckDB and dbt for Weekly Parquet Files With Duplicates](/blog/dbt-duckdb-parquet-metric/)
- [Apache Ossie / OSI vs MetricFlow](/blog/osi-vs-metricflow/)
- [DOSI vs MetricFlow](/blog/dosi-vs-metricflow/)
- [Semantic Model Examples](/blog/semantic-model-examples/)
- [How Should AI Agents Validate Business Rules Before Reusing Them?](/blog/validate-business-rules-ai-agents/)
