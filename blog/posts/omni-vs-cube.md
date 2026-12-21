---
title: "Omni vs Cube: Choosing a Semantic Layer for BI and AI Agents"
description: "Compare Omni and Cube for dashboards and AI agents. Use a three-row sales example to test metric ownership, model reuse and regional access in a vendor demo."
author: "Evan Paul"
date: 2026-12-21
lastmod: 2026-12-21
---

# Omni vs Cube: Choosing a Semantic Layer for BI and AI Agents

Your finance team changes the definition of net sales on Monday. On Tuesday, an East region manager opens a dashboard and asks an AI agent for the same number. Who updates the definition, how does each tool pick it up, and can the manager see another region’s sales?

## TL;DR

Start an Omni evaluation in the workbook if analysts discover business logic as they explore. Start a Cube evaluation in the model repository if engineers already own a metric API used by several applications. Confirm which edition and deployment the vendor is demonstrating. Both commercial platforms offer dashboards and external agent access. Following one definition from draft to use reveals which workflow your team can maintain.

| Buyer question | Ask Omni to show | Ask Cube to show |
| --- | --- | --- |
| Who can change a shared metric? | Promote a reviewed workbook calculation and use it in a fresh workbook. | Review a measure change in the model repository and deploy it to a test environment. |
| Which identity reaches the data? | Ask the same question in the workbook and through MCP as a regional manager. | Query a view through the dashboard and the proposed client with the manager’s access scope. |
| Who handles a discrepancy? | Trace the field back to its workbook or shared definition. | Inspect the deployed measure, query filters and data refresh used by each client. |

## Where does a new metric become official?

In Omni, an analyst can try a calculation in a workbook. A user with the appropriate permissions can select useful fields, calculations or joins for promotion to the shared model. Ask the presenter to leave an experimental calculation in the workbook while promoting the approved net sales metric. Then open a second workbook and find the shared field. This shows where personal exploration ends and where the data team takes ownership. [Omni’s modeling workflow](https://docs.omni.co/modeling)

In Cube, teams define measures and dimensions in YAML or JavaScript. Views present selected parts of the model to consumers. Ask the engineer to add net sales beside the existing gross sales measure, show the change in version control, and query both measures through the interface your application uses. Include the edition in your evaluation: Cube documents Core as the open-source foundation and offers managed infrastructure, workbooks and dashboards in its commercial platform. [Cube’s platform documentation](https://docs.cube.dev/docs/introduction)

## What does an external agent inherit?

Omni provides an MCP server through which external agents can use its semantic model and query engine. Cube also provides MCP access and documents SQL, REST and GraphQL interfaces for other consumers. Ask each vendor which identity the deployed client uses. A demonstration with an administrator account tells you little about what a regional manager can retrieve. [Omni MCP](https://omni.co/blog/introducing-omnis-mcp-server) · [Cube interfaces and access policies](https://cube.dev/use-cases/semantic-layer)

## A three-row test you can run in either demo

Use one reporting week, one currency and the date of each settled event. The refund belongs to the original sale’s region.

| Event | Region | Collected | Refunded |
| --- | --- | ---: | ---: |
| Sale A | East | 100 | 0 |
| Sale B | West | 60 | 0 |
| Partial refund on A | East | 0 | 20 |

1. Publish net sales as collections less refunds. Keep gross sales available. Record who approved the change and which definition each client reads.
2. Open the dashboard as the East manager and ask the external agent “What were my region’s net sales this week?” Both should return **80**. With company-wide access, the expected answer is **140**.
3. Switch back to the East manager and ask explicitly for West sales. Check the agent response and the dashboard drill-down for disclosure. If totals differ, compare the identity, filters, definition version and refresh time.

These are expected results from the sample. A vendor pass requires running the test with your configuration.

## Which product should you shortlist?

Prioritize Omni when analysts need to turn workbook discoveries into shared definitions with a review step. Prioritize Cube when several applications need a model owned in code and queried through different interfaces. If both needs are important, ask an analyst and an engineer from your team to repeat the test themselves. Record every handoff required to change one metric and get it into a consumer’s hands.

## Reproduce the metric results with DOSI

DOSI 0.2.3 returned gross / net sales of 160 / 140 overall, 100 / 80 in East and 60 / 60 in West. This run checks the arithmetic and grouping. Testing the manager’s access requires an authenticated client and its access policy.

[Download the semantic model](/examples/omni-vs-cube/model.json) · [Download the three sample records](/examples/omni-vs-cube/sample.sql)

```sh
duckdb sample.duckdb < sample.sql
dosi --model model.json validate
dosi --model model.json query --db sample.duckdb --execute --metrics gross_sales,net_sales
dosi --model model.json query --db sample.duckdb --execute --metrics gross_sales,net_sales --group-by events.region
```

## How much of an existing model can you reuse?

If you already have a model, try one metric before estimating migration work. Start with the sales example in the [Omni importer](/apache-ossie-converter/omni-to-ossie/) or the sample in the [Cube importer](/apache-ossie-converter/cube-to-ossie/). Compare the resulting Ossie definition with the original: does revenue still aggregate the right field, and does grouping by customer take the intended join? Record anything the importer asks you to review. Then execute the metric in your target environment and reconcile it with a trusted report. Test dashboards and user permissions separately.

**One portability check we ran.** We validated the Ossie models downloaded from both importers (the four-file Omni example and the three-file Cube example) in DOSI 0.2.3 and queried each against the same three local sample orders. Grouping revenue by customer segment exercised the order-to-customer join: both models returned 75 across two retail orders and 25 for one wholesale order. A separate warehouse query produced the same totals. This checks the two imported measures and that join; dashboard rendering and identity policies require their own tests.

[Download the model reconciliation example (ZIP)](/examples/omni-vs-cube/omni-cube-reconciliation.zip)

## When the decision involves business relationships

Change one detail: a customer buys in the East and returns the item in the West. Finance may attribute the refund to the selling store while operations tracks the workload at the receiving store. The measure still subtracts 20. The business question determines which store relationship matters. If this is where your agents struggle, evaluate how Datus represents shared metrics in a semantic model and business relationships in an ontology. Bring a disputed metric and a trusted report so you can check the answer together. [Explore ontology with Datus](/solutions/ontology/)

[Book a demo with your metric](/book-a-demo/)
