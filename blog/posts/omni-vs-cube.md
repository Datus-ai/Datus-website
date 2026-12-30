---
title: "Omni vs Cube: Choosing a Semantic Layer for BI and AI Agents"
description: "Omni vs Cube for dashboards and AI agents. Compare metric ownership, embedding, caching and access controls, then test both with a refund and two user roles."
head:
  - - meta
    - name: keywords
      content: "Omni vs Cube, semantic layer for BI, embedded analytics, semantic layer for AI agents"
author: "Evan Paul"
date: 2026-12-21
lastmod: 2026-12-30
---

# Omni vs Cube: Choosing a Semantic Layer for BI and AI Agents

Two teams can ask for “embedded analytics” and need quite different things. An analyst who wants to put an existing dashboard inside a customer portal needs an embedding workflow. A product engineer who wants to draw a chart with the application's own components needs a query interface. Ask which of those jobs you have before comparing the demos.

## TL;DR

**Choose Omni first if your analysts discover the right metric while exploring data and need a way to publish it for everyone else. Choose Cube first if your engineers need to serve the same metric to several clients that already have their own interfaces.** Both products can power a dashboard and answer an AI agent. The difference shows up the next time Finance changes a definition. Who edits it, and which consumers pick up the change? <a href="https://omni.co/semantic-layer" target="_blank" rel="nofollow noopener">Omni semantic layer</a> · <a href="https://docs.cube.dev/docs/introduction" target="_blank" rel="nofollow noopener">Cube platform overview</a>

## Omni vs Cube at a glance

| If your first requirement is… | Start with | What should earn it a place on your shortlist? |
| --- | --- | --- |
| Analysts publish metrics they discover in a workbook | **Omni** | An analyst promotes a reviewed calculation to the shared model. A colleague can use it in a new workbook. |
| An existing BI tool and a custom app need the same KPI | **Cube** | Both clients query one published measure through interfaces they already support. |
| Customers need an embedded dashboard and chat | **Both** | A real customer role can explore its own data. Your team can change a chart or a measure without rebuilding the portal. |
| Many customers open the same report at once | **Test both** | Measure latency, warehouse work and data freshness under your own filters and concurrency. |
| An external agent needs governed answers | **Test both** | The agent selects the right measure, carries the user's permissions into follow-ups and gives an answer you can reconcile. |

## Where does a metric become official?

In Omni, a workbook gives an analyst room to try a definition before colleagues depend on it. Say Finance is deciding how refunds should affect net sales. The analyst can compare two calculations in a workbook, then promote the agreed field to the shared model. A *topic* organizes the fields and joins people can explore together. The useful handoff happens when another analyst opens the sales topic and finds the approved measure without copying the original workbook. <a href="https://docs.omni.co/modeling/develop/model-management" target="_blank" rel="nofollow noopener">Omni model promotion</a> · <a href="https://docs.omni.co/modeling/topics" target="_blank" rel="nofollow noopener">Omni topics</a>

In Cube, engineers define measures, dimensions and joins in YAML or JavaScript. A *view* gives consumers a curated selection from that model. A product team can publish net sales through a view and let a BI client query it through the Postgres-compatible SQL API while a customer portal requests it through REST. When the refund rule changes, the team has one model change to review and two clients to test. Cube Core is the open-source foundation. The commercial platform also offers workbooks, dashboards and Analytics Chat. Specify the edition when you compare it with Omni. <a href="https://docs.cube.dev/docs/introduction" target="_blank" rel="nofollow noopener">Cube model and platform</a> · <a href="https://cube.dev/product/data-apis" target="_blank" rel="nofollow noopener">Cube data APIs</a>

**Already own your metrics in dbt?** Pick one definition that's awkward to move. Omni documents differences in how it handles empty groups and time grains when integrating MetricFlow metrics. Cube's dbt pull can import supported simple metrics when that option is enabled. Try your return-adjusted margin or period comparison, then change it upstream and check what survives the next sync. That exercise tells you whether Finance would end up maintaining two definitions. <a href="https://docs.omni.co/integrations/dbt/semantic-layer" target="_blank" rel="nofollow noopener">Omni's MetricFlow mapping</a> · <a href="https://docs.cube.dev/docs/integrations/dbt/pull-settings" target="_blank" rel="nofollow noopener">Cube's dbt import rules</a>

## An embedded dashboard or a chart your product owns?

Imagine the product team promises a customer a regional sales breakdown. In the first version, the customer can open a dashboard, filter it and ask why returns spiked. The analyst who maintains the report also wants to fix the drill-down next week without waiting for an application release. Try that edit in Omni. It documents embedding its own chat experience alongside governed analytics, as well as connecting a custom agent using a token scoped to the embed user. Also try it in Cube's commercial platform if its workbooks and chat are on your shortlist. Ask the analyst to make the edit from their normal account. <a href="https://docs.omni.co/embed/customization/ai-chat/index" target="_blank" rel="nofollow noopener">Omni embedded chat</a> · <a href="https://docs.cube.dev/docs/introduction" target="_blank" rel="nofollow noopener">Cube platform overview</a>

Now imagine that the chart sits inside a returns workflow. Clicking a point must select the right store, open the application's case history and preserve the user's place in a queue. Here the engineering team may want the data behind the chart and full control of the interaction. Cube's REST or SQL interface is a natural starting point. Have the developer request net sales at the grain the chart needs, then wire a second screen to the same measure. If both screens still implement their own refund formula, the pilot has missed the reason for buying a shared model. <a href="https://cube.dev/product/data-apis" target="_blank" rel="nofollow noopener">Cube data APIs</a>

Put two names in the evaluation notes: who can fix a metric and who can fix the experience around it? A small team may welcome one analyst owning both in a workbook. A product with its own design system may already have a front-end engineer on call for every customer-facing screen. The lower-maintenance choice depends on which team already owns that work.

## What happens when everyone opens the dashboard at 9 a.m.?

Omni can send SQL to your warehouse, reuse cached results and route eligible queries to aggregate tables. A useful demo starts with a popular dashboard, then changes the date range or adds a customer filter. Look at which request reuses a result and which reaches the warehouse. An internal team that mostly reads one morning report has a different workload from customers exploring hundreds of filter combinations. <a href="https://docs.omni.co/analyze-explore/performance/caching" target="_blank" rel="nofollow noopener">Omni query performance and caching</a>

Cube can serve a query from a recent result or a matching pre-aggregation, a summary table built ahead of time. For example, a daily sales rollup by region could serve a regional trend. Asking for individual orders needs finer detail. With the default query path, Cube can go back to the source when no rollup matches. Self-hosting Cube Core also gives your team responsibility for the API instances, refresh worker and Cube Store. Include that work when you compare a managed deployment with running Core yourself. <a href="https://docs.cube.dev/docs/pre-aggregations" target="_blank" rel="nofollow noopener">Cube pre-aggregations</a> · <a href="https://docs.cube.dev/cube-core/architecture" target="_blank" rel="nofollow noopener">Cube Core deployment architecture</a>

For either product, replay the **same** dashboard traffic. Record the 95th-percentile response time for a first load and a repeat load, how much work reached the warehouse, and how long a newly posted refund took to appear. A fast answer based on yesterday's sales might be fine for a board pack and unusable for a store manager.

### How to tell a stale result from a different definition

When two tools show different totals, record the time each query ran and the latest transaction each one includes. If both agree through yesterday but only one includes this morning's refund, investigate the refresh path. If they disagree on a closed week after both refreshes have finished, inspect the metric and joins. Running increasingly large warehouses against the second problem just gives you the wrong number faster.

Keep one popular dashboard filter and one uncommon combination in the trial. The popular one tells you what most users experience on a normal morning. The uncommon one tells you what happens when someone drills into a surprising number. Record both timings and the query path for each. Otherwise the team can walk out of a polished demonstration with a number that describes neither its busiest hour nor its most important investigation.

## Can an AI agent explain the same number to the right person?

A shared measure settles the arithmetic. The agent still has to choose it. When someone asks “What did we sell?”, do they mean gross sales or sales after refunds? Give both measures clear descriptions, then try the question without naming either one. A clarifying question can be the right answer.

Omni's agent works with its model, and external clients can connect through MCP. Check whose permissions apply to the credential you intend to deploy. Omni also lets teams run a set of prompts against a model branch and inspect the answers and tool calls. That's a way to see whether changing the description of *net sales* helped the agent choose it. <a href="https://docs.omni.co/ai/mcp" target="_blank" rel="nofollow noopener">Omni MCP</a> · <a href="https://docs.omni.co/ai/evals" target="_blank" rel="nofollow noopener">Omni Evals</a>

Cube's MCP server lets clients discover model members and run queries. Its evaluation questions live alongside the model in the repository, and a team can run them under a specified security context. Keep a follow-up in the test set: after “What were my region's net sales?”, ask “How about West?” The first answer checks the measure. The follow-up checks whether the same access scope still applies. <a href="https://docs.cube.dev/docs/integrations/mcp-server" target="_blank" rel="nofollow noopener">Cube MCP</a> · <a href="https://docs.cube.dev/admin/ai/evals" target="_blank" rel="nofollow noopener">Cube Evals</a>

### A plausible answer can still use the wrong date

Suppose a sale settles on March 31 and the refund settles on April 2. “What were April's net sales?” could mean cash activity in April, or net sales on orders placed in April. An agent can pick a real measure, generate valid SQL and still answer the other question. This is a good reason to involve the analyst who answers it today. Ask them which wording they would use for each interpretation, which date field matters, and when they would ask the requester to clarify.

Turn that distinction into a pair of evaluation questions. Run them before and after editing the metric description. Save the measure and date field the agent chose, the filters it applied, the number returned and the answer Finance expected. An evaluation score helps flag a regression. The selected fields tell the model owner what to change. A missing definition needs modeling work. Two valid definitions with indistinguishable descriptions call for better labels or a follow-up question. Keep the March/April case separate from the single-week exercise below so the team can tell which change affected the answer.

## A ten-minute demo that can change your shortlist

Give each vendor the same three settled transactions for one week. East collects 100, West collects 60, and East refunds 20 on its sale. Finance counts the refund in the original sale's region. Ask an analyst and an engineer to do three things:

1. **Publish the rule.** Create net sales as collections less refunds. Keep gross sales available. Open a fresh dashboard or client and find the approved measure.
2. **Change the audience.** A company-wide user should see **140** in net sales. An East-only user should see **80** on the dashboard and through the agent. Ask that user for West's total and inspect what the client actually returns.
3. **Change the rule.** Ask Finance what should happen if the customer returns an East purchase at a West store. Trace which definition and join would change, who would approve it, and which dashboards or agent answers the team would retest.

The numbers in step two are expected answers. You can reproduce the arithmetic locally with the [three-row SQL fixture](/examples/omni-vs-cube/sample.sql) and [semantic model](/examples/omni-vs-cube/model.json). DOSI 0.2.3 returned gross sales of 160 and net sales of 140 overall, with net sales of 80 in East and 60 in West. Run the access test separately with your actual dashboard and agent identities.

```sh
duckdb sample.duckdb < sample.sql
dosi --model model.json validate
dosi --model model.json query --db sample.duckdb --execute --metrics gross_sales,net_sales --group-by events.region
```

If migrating an existing model is part of the decision, the [Omni importer](/apache-ossie-converter/omni-to-ossie/) and [Cube importer](/apache-ossie-converter/cube-to-ossie/) provide a second check. We ran their example models in DOSI against the same three sample orders and compared the answers with independent SQL. Both returned **75 for two retail orders and 25 for one wholesale order**. The downloadable test covers two measures and an order-to-customer join. Bring a harder join and a permission rule from your own model to the vendor evaluation. [Download the reproducible comparison](/examples/omni-vs-cube/omni-cube-reconciliation.zip)

## What will this cost to operate?

Give both vendors the same small workload description. Include the number of customers who can sign in, the number likely to arrive together, the dashboard refresh schedule and the share of questions that are one-off explorations. Ask for a quote for the edition you actually tested, including embedded access, the agent features you plan to enable and a development environment. Then add the warehouse work measured during the pilot. This makes the commercial and compute assumptions visible even when vendors use different billing units.

For a self-hosted Cube Core option, ask the engineer who would own it to walk through a failed overnight refresh. Who sees the failure? Can the morning dashboard show how recent the numbers are? How long does a rebuild take after a measure changes? For a managed option, give support the same scenario and ask where your team's responsibility begins. Those answers matter more to a five-person data team than the price of running an idle demo.

### How would we switch one dashboard without risking the rest?

Choose a dashboard with a named owner and a reporting period that has already closed. Write down the number its users rely on, who can see it, and which filters change its meaning. Keep the original available while the owner runs the candidate against the same records. Check a total, a breakdown and one case where a user should see no rows. Save enough detail to reproduce a discrepancy after the demo ends.

Then let the analyst publish one ordinary change, such as introducing a reviewed refund measure beside gross sales. Have someone else consume it from a second client without the analyst coaching them. If that succeeds, you have evidence for expanding the rollout. If it fails, you have a bounded question to take back to the vendor. The team can work out what happened while people continue to use the existing report.

## Conclusion

**Which team would you trust to ship the next change?** If an analyst can take a workbook discovery through review and into tomorrow's dashboard, Omni has demonstrated its value. If an engineer can change one measure and deliver it to your BI tool, portal and agent through their existing interfaces, Cube has demonstrated its value. When both pass, use your measured freshness, response time and maintenance work to break the tie.

## Frequently asked questions

### Can we keep Power BI or Tableau?

Start with the specific workbook your team would keep. Cube advertises a Postgres-compatible SQL interface and a DAX API. Confirm the supported connection and edition for your client, then test a drill-down, a total and an end user's access scope. With Omni, ask how that same external workbook would consume the published measure. A successful embed demonstrates that people can use a dashboard inside a portal. Testing an existing workbook answers the different question of whether you can keep authoring it where you do today. <a href="https://cube.dev/product/data-apis" target="_blank" rel="nofollow noopener">Cube data APIs</a>

### What's the smallest useful agent pilot?

Use a question someone already answers every week and one the agent should ask the user to clarify. Bring an approved answer and the intended audience for each. Have the analyst run both in the native product, then repeat them in the external agent your team uses. Keep the model revision and data snapshot fixed. If the answers diverge, compare the identity, chosen measure and date filter before changing a prompt. Rerun the same pair after the fix.

### Can we use our own agent in an embedded product?

Omni describes a backend flow that issues an MCP token for an embed user. Cube exposes the model through MCP and data APIs. If you already have a chat interface, bring it to the pilot. Have two customers ask the same question from separate sessions and verify their results independently against the warehouse. <a href="https://docs.omni.co/embed/customization/ai-chat/index" target="_blank" rel="nofollow noopener">Omni embedded chat</a> · <a href="https://docs.cube.dev/docs/integrations/mcp-server" target="_blank" rel="nofollow noopener">Cube MCP</a>

### When would we keep the model we already have?

If an existing model already supplies the measures, access rules and interfaces your consumers need, identify the specific handoff that costs time today. It might be getting an analyst's new metric reviewed, delivering it to a second application, or answering a follow-up from a customer. Evaluate a replacement against that handoff. Reproducing the current dashboard is a sensible first checkpoint. Seeing who can make the next change is a better basis for deciding whether a migration is worth it.

## Related articles

- [Cube alternatives](/blog/cube-semantic-layer-alternatives/) compares the options when you need to keep existing applications or move metric definitions.
- [What is a semantic layer?](/blog/what-is-semantic-layer/) explains what the model owns between a warehouse and a dashboard.
- [Semantic model validation](/blog/semantic-model-validation/) covers what to check before a metric change reaches users.
