---
title: "An Open Semantic Layer for Data Agents on Apache Doris"
description: "Explore a semantic layer for Apache Doris: how Ossie, DOSI and data agents combine shared metrics, fast query loops and investigations down to detail rows."
author: "Harrison Zhao"
date: 2026-11-15
lastmod: 2026-11-15
heroImage: "/images/open-semantic-layer-apache-doris-data-agents/architecture.svg"
heroImageAlt: "An agent investigation loops through DOSI metric definitions and Apache Doris, then returns evidence to the user."
heroLayout: stacked
head:
  - - meta
    - name: keywords
      content: "Apache Doris semantic layer, semantic layer for data agents, Apache Ossie, DOSI, real-time agentic analytics"
  - - meta
    - property: og:title
      content: "An Open Semantic Layer for Data Agents on Apache Doris"
  - - meta
    - property: og:description
      content: "Explore a semantic layer for Apache Doris: how Ossie, DOSI and data agents combine shared metrics, fast query loops and investigations down to detail rows."
  - - meta
    - property: og:type
      content: article
  - - meta
    - property: og:url
      content: https://datus.ai/blog/open-semantic-layer-apache-doris-data-agents/
  - - meta
    - property: og:image
      content: https://datus.ai/images/open-semantic-layer-apache-doris-data-agents/architecture.svg
  - - meta
    - name: twitter:card
      content: summary_large_image
  - - link
    - rel: canonical
      href: https://datus.ai/blog/open-semantic-layer-apache-doris-data-agents/
---

# An Open Semantic Layer for Data Agents on Apache Doris

## TL;DR

Data agents need shared metric definitions and fast access to both aggregates and detail rows. Apache Ossie defines the model, DOSI turns it into executable SQL, and Apache Doris runs the queries. The goal is to make the whole investigation reliable and responsive, not just its first query.

## From one question to an investigation

A user asks why a number changed. Answering usually takes more than one query: establish the trend, compare periods, break down the change, inspect the underlying records, and explain the finding. Each step adds work, latency and opportunities for a different interpretation of the metric.

That is the starting point of my talk at Apache Doris Summit 2026. We had been building data agents at Datus and using semantic models to give them business context. The next question was how to make that context executable and fast enough to sit inside the agent's reasoning loop.

This article adapts the talk, **Open Semantic Layer for Data Agents: Real-Time Intelligence with Apache Doris**. <a href="https://www.youtube.com/watch?v=wxRW_XxoIAg" rel="nofollow noopener">Watch the full session</a> for the original presentation and benchmark slides.

<div style="position:relative;aspect-ratio:16/9;margin:1.5rem 0"><iframe src="https://www.youtube.com/embed/wxRW_XxoIAg" title="Harrison Zhao: Open Semantic Layer for Data Agents at Apache Doris Summit 2026" loading="lazy" style="position:absolute;width:100%;height:100%;border:0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div>

## One business question becomes a query loop

A dashboard may issue a known set of queries. An investigating agent chooses its next query from the previous result. It must identify the metric, select dimensions and filters, run the calculation, and decide whether it has enough evidence to answer.

The cost of SQL compilation and data retrieval repeats along that path. A fast first answer does not help much if every follow-up introduces another long wait. Likewise, a correct total is not enough if the next breakdown uses a different definition.

This is why the [semantic layer belongs inside the agent loop](/blog/semantic-layer-in-the-agent-loop/). Its job includes preserving meaning across the investigation, while keeping the work needed for each tool call small.

## A metric is more than a prompt

Analysts, dashboards and agents can all write valid SQL and still report different answers. One query filters a business status, another joins at a different grain, and a third uses another definition of the same business term.

A metric needs an explicit calculation and rules for how it can be grouped, filtered and combined. A natural-language description helps the agent discover the right metric; an executable definition determines how that metric is calculated.

Four recurring problems illustrate the difference:

| Problem | What can go wrong | What the model must make explicit |
|---|---|---|
| Join fanout | Joining a fact row to several matching rows duplicates its contribution. | Relationships, keys and aggregation grain. |
| Non-additive measures | Summing ratios or distinct counts produces a misleading total. | How the measure can be recomputed at another grain. |
| Grain mismatch | Measures from different fact tables are combined before their levels of detail align. | Where each measure is calculated and how results align. |
| Dialect differences | Equivalent business definitions require different SQL across engines. | The logical definition, separated from warehouse syntax. |

The agent still needs room for exploration. Some questions require ad hoc SQL or a closer look at individual records. The useful boundary is to keep established calculations stable while allowing the agent to decide what to investigate next.

## Apache Ossie defines the model; DOSI executes it

**Apache Ossie**, formerly Open Semantic Interchange (OSI), gives semantic models a shared representation. Datasets, relationships and metrics describe the business layer separately from any one consumption tool.

A specification alone does not execute a query. It needs a runtime that can interpret the model and turn a metric request into SQL for the target engine. That is DOSI's role in this architecture.

DOSI is implemented in Rust and exposes CLI, MCP and API interfaces. The agent requests a metric with dimensions and filters; the compiler generates the warehouse-specific SQL. On Apache Doris, Doris executes that SQL against the underlying data. These are separate responsibilities: the model defines meaning, the runtime compiles it, and the database performs the calculation.

The model also needs enough expressiveness to avoid an ever-growing collection of nearly identical metrics. Parameterized and derived metrics, window calculations and level-of-detail expressions let related questions share definitions. Teams still need to review those definitions; deterministic compilation cannot repair an incorrect business rule.

The openness here needs a precise distinction. Apache Ossie is the open standard. Datus Agent is open source. DOSI is source-available under the Elastic License 2.0. Using the standard does not make every engine extension portable without checking compatibility.

For the underlying approach, see [why an open semantic standard needs an execution engine](/blog/why-osi-needs-execution-engine/).

## Faster SQL is only part of faster analysis

Once SQL compilation becomes inexpensive, another bottleneck becomes visible: moving results from the database to the client.

An aggregate might return a few rows. A high-cardinality breakdown or detail export can return much more. Converting columnar data into individual row values, encoding those values, and reconstructing a columnar representation at the destination adds work that has nothing to do with the business question.

Apache Doris supports Arrow Flight SQL, and DOSI can use that path to retrieve Arrow batches. An Arrow-capable downstream client can retain the columnar format rather than forcing every result through JSON. The configuration and network requirements are documented in the [DOSI Doris connector guide](https://dosi.datus.ai/connectors/doris/).

This is an opt-in connection path, not a promise that every request becomes faster. A small metric result may see little benefit; a large detail result is a more relevant test. If a downstream interface converts the result back to JSON, that conversion remains part of the end-to-end cost. The [Arrow transfer guide](https://dosi.datus.ai/arrow/) explains which interfaces preserve the columnar path.

The talk includes compilation and transfer benchmarks. Those measurements belong to their workloads and configurations. For your own evaluation, measure compilation, database execution and transfer separately, then measure the complete multi-step investigation.

## Shared semantics make acceleration easier to reason about

Materialized views move repeated computation out of the interactive query path. Doris can transparently rewrite eligible queries to use them, so the application does not need to name the materialized view in every query.

A semantic layer gives the team a more stable workload to optimize. Instead of many independently written interpretations of a metric, requests come through shared definitions. That makes recurring groupings and filters easier to identify, test and accelerate.

The database optimizer still decides whether a rewrite is valid. Model-driven SQL does not guarantee a materialized-view hit. Query shape, supported operations and freshness requirements still matter. Doris documents these conditions in its <a href="https://doris.apache.org/docs/3.x/query-acceleration/materialized-view/async-materialized-view/functions-and-demands/" rel="nofollow noopener">materialized-view query and maintenance guide</a>.

In the talk, I also discuss a longer-term direction: using semantic knowledge to guide acceleration across real-time and lakehouse workloads. Treat that as a direction for development, rather than a claim that DOSI automatically designs and maintains all of that infrastructure today.

## An investigation: why did the error rate go up?

The talk brings the architecture together through an error-rate investigation. The sequence below explains the proposed workflow; it is not a new benchmark run or a report of a production incident.

![Datus Agent requests governed metrics through DOSI, Apache Doris executes the SQL, and results feed the next investigation step.](/images/open-semantic-layer-apache-doris-data-agents/architecture.svg)

First, the agent asks for the error-rate metric at five-minute intervals over the last two hours. The definition must establish which events count as errors and which events belong in the denominator. Doris executes the compiled query, potentially using an eligible materialized view.

Next, the agent investigates which dimensions contributed to the change. DOSI's attribution capability can organize that calculation around the metric instead of requiring the agent to invent a separate query for every possible breakdown. A contribution explains the measured change; it does not, by itself, prove the underlying cause.

The agent then inspects relevant detail rows. This step matters because an aggregate can show where a change is concentrated without showing the records behind it. Keeping detail selection connected to the semantic model helps maintain the same filters and relationships during the drill-down.

If the investigation needs a larger extract, the Arrow path can carry the results to a compatible consumer. Finally, the agent assembles an answer from the trend, the contributing segments and the inspected evidence. Missing evidence should remain an open question rather than becoming a confident explanation.

| Component | Responsibility during the investigation |
|---|---|
| Datus Agent | Interpret the question, choose follow-up work and explain the evidence. |
| DOSI | Apply the semantic definitions and compile metric, attribution and detail requests. |
| Apache Doris | Execute SQL, apply eligible query acceleration and return data. |
| Data team | Review definitions, configure access and freshness, and verify results. |

Datus can also help build business context from existing SQL and other data work. That is the preparation behind the investigation, covered separately in [From Existing SQL to Reusable Business Metrics](/blog/sql-to-business-metrics/).

## Where this fits in the agentic data stack

Catalogs, query engines, table formats and storage remain necessary. An executable semantic layer adds a business-facing contract over those systems: what to calculate, which relationships to follow, and how consumers can reuse the definition.

Datus Agent is one consumer. Other agents can use DOSI through supported interfaces, while teams can keep the warehouse they already operate. Apache Doris is the execution engine in this talk, not a requirement for every deployment of the broader architecture.

The practical takeaway is to evaluate the whole loop. Can the agent reuse the same metric as it moves from a total to a breakdown and then to detail? Can you inspect the calculation? Is the result fresh enough? Where does the investigation spend its time?

Those questions connect semantic correctness with runtime performance. Both matter when a database serves a sequence of agent decisions rather than one isolated request.

## Frequently asked questions

### Does Apache Ossie run queries against Apache Doris?

Apache Ossie defines the semantic model. An execution engine such as DOSI reads that model and compiles requests into SQL. Apache Doris executes the resulting SQL. Keeping these roles separate lets teams reason about business definitions independently of their database's physical execution.

### Does the agent still need to understand the business question?

Yes. A stable calculation does not ensure the agent picked the right metric, period or scope. The agent must clarify ambiguous requests and decide what evidence supports its answer. The semantic layer provides reusable definitions for that work; it does not remove the need to review the model or the answer.

### Does using DOSI guarantee that a Doris materialized view will be used?

No. Shared definitions make recurring queries easier to optimize, but Doris must still find a valid rewrite for the particular query and view. Check the execution plan and freshness behavior in your deployment. The architecture provides a way to organize optimization, not a universal acceleration guarantee.

### Is Arrow necessary for every metric query?

No. It is most relevant when moving larger columnar results, such as detailed extracts or high-cardinality breakdowns, to a compatible consumer. For a tiny aggregate, other parts of the request can dominate. Measure the complete path and choose the result format your client can use.

## Related articles

- [The semantic layer in the agent loop](/blog/semantic-layer-in-the-agent-loop/)
- [An AI-native semantic layer](/blog/ai-native-semantic-layer/)
- [From Existing SQL to Reusable Business Metrics](/blog/sql-to-business-metrics/)
