---
title: "Omni vs Cube: Choosing a Semantic Layer for BI and AI Agents"
description: "Omni vs Cube for BI and AI agents: compare workbook modeling, APIs and rollups. See when Datus fits better and test a shared business metric locally with DOSI."
head:
  - - meta
    - name: keywords
      content: "Omni vs Cube, semantic layer for BI, embedded analytics, semantic layer for AI agents"
heroImage: "/images/omni-vs-cube/cover.jpg"
heroImageAlt: "Omni vs Cube. Analyst workbooks and a modular cube share a violet layer underneath."
heroLayout: stacked
author: "Evan Paul"
date: 2026-12-21
lastmod: 2026-12-30
---

# Omni vs Cube: Choosing a Semantic Layer for BI and AI Agents

If Finance changes how refunds count toward net sales, where should the fix live? An analyst might want to work it out in a workbook and publish the result. An engineer might want one API that serves the revised number to every customer portal. Those are good reasons to compare Omni and Cube. A team that already likes its dashboards may have a third requirement: give an agent the approved rule, see the SQL it runs, and check its answer against Finance's report.

## TL;DR

**Choose Omni** when the workbook is where analysts develop and share metrics. **Choose Cube** when applications need a common query service and the team has a workload worth accelerating. **Shortlist Datus** when your main deliverable is a business definition that an agent can use and a data engineer can verify. Datus Agent can help draft a model from existing SQL and business context. DOSI, the Datus semantic engine, can execute the compatible Apache Ossie model locally before you commit to a change in your BI stack. [See the Datus modeling workflow](/solutions/semantic-layer/).

## Omni vs Cube at a glance

| Product | What it does well | Where the trade-off shows up | What to try |
| --- | --- | --- | --- |
| **Omni** | Analysts can explore in a workbook, promote fields to a shared model and publish a dashboard. | A workbook calculation needs review and promotion before other workbooks can reuse it. Some dbt time comparisons require rebuilding in Omni. | Ask a second analyst to find and use the approved field in a fresh workbook. |
| **Cube** | Engineers can expose shared measures through SQL, REST or GraphQL and accelerate recurring queries with rollups. | A rollup only serves the queries it covers. Self-hosted production adds services to operate. | Add a new dimension to a popular chart and inspect which engine serves it. |
| **Datus + DOSI** | Start from business SQL, review an Ossie model and let an agent query the same definition. | Your team still owns the business rule, source mapping and access checks. Test compute on your target database. | Run one trusted metric locally, inspect its SQL and reconcile the result. |

Have a workbook or model already? [Try the Omni or Cube example with DOSI](#try-one-metric-in-dosi). You can check the numbers before deciding whether to move anything.

## Where Omni falls short for teams keeping their BI stack

Omni makes a strong case when an analyst wants to explore a question, build a field and share a dashboard from one place. Workbook changes give the analyst room to try two definitions before colleagues depend on either. After review, the analyst can promote the chosen field to the shared model. Omni topics group the fields and joins that people use together. <a href="https://docs.omni.co/modeling/develop/model-management" target="_blank" rel="nofollow noopener">Omni model promotion</a> · <a href="https://docs.omni.co/modeling/topics" target="_blank" rel="nofollow noopener">Omni topics</a>

**The gap is between a useful workbook calculation and a definition you can execute elsewhere.** Promotion makes the field reusable within Omni. Connecting an outside agent through Omni's MCP server gives that agent access to Omni. Neither step, by itself, shows that your finance team can run the same calculation in its own environment. There's a concrete translation cost, too. Omni documents that dbt MetricFlow offset and period-over-period metrics need to be rebuilt, and that some filtered aggregations treat empty groups differently. Both details matter if Finance already signed off on a prior-month comparison. <a href="https://docs.omni.co/ai/mcp" target="_blank" rel="nofollow noopener">Omni MCP</a> · <a href="https://docs.omni.co/integrations/dbt/semantic-layer" target="_blank" rel="nofollow noopener">Omni's MetricFlow mapping</a>

**Where Datus fits:** Bring the SQL Finance trusts and the rule for which month owns a refund. Use Datus Agent to draft the metric, review the expression and date field in Datus Studio, then run the reviewed definition through DOSI. That gives the analyst and engineer an artifact they can inspect together. If the team already has Omni model files, the [Omni-to-Ossie converter](/apache-ossie-converter/omni-to-ossie/) offers another starting point. Check one supported metric against its original result before moving a second.

## Where Cube falls short for an agent-first pilot

Cube is a good choice for a product team serving the same measures to several applications. Engineers define measures and joins in code and publish curated views. A BI client can use its Postgres-compatible SQL interface while a custom portal calls REST. The commercial platform also offers workbooks and Analytics Chat. Teams buying that platform should evaluate those features alongside the open-source Cube Core deployment option. <a href="https://cube.dev/product/data-apis" target="_blank" rel="nofollow noopener">Cube data APIs</a> · <a href="https://docs.cube.dev/docs/introduction" target="_blank" rel="nofollow noopener">Cube platform overview</a>

**The trade-off is easiest to see when the first customer for the metric is one agent.** Cube's documented self-hosted production architecture includes API instances, a refresh worker and Cube Store. If your first question is whether an agent calculates net sales correctly, that is a substantial operating commitment for the question at hand. Managed Cube moves infrastructure work to the provider. The team still decides what to pre-aggregate, how fresh the result needs to be, and what should happen when the next question asks for a dimension outside the rollup. <a href="https://docs.cube.dev/cube-core/architecture" target="_blank" rel="nofollow noopener">Cube Core deployment architecture</a> · <a href="https://docs.cube.dev/docs/pre-aggregations" target="_blank" rel="nofollow noopener">Cube pre-aggregation matching</a>

**Where Datus fits:** With DOSI, the first trial takes a model file, the CLI and a supported database such as DuckDB. You can inspect generated SQL and execute it on the same data as a trusted query. Teams that already use Cube can keep the production API and try the [Cube-to-Ossie converter](/apache-ossie-converter/cube-to-ossie/) on one view's underlying model. Model conversion needs its own review. A successful local query does not transfer a tenant policy or a Cube Store rollup. If high-concurrency serving is the reason you chose Cube, measure that workload separately.

## Where Datus fits when an agent needs business context

A request like “show returns by store” hides two reasonable questions. Finance may charge a return to the store that sold the item. Operations may count it at the store that received it. Both teams can agree on the amount and still disagree about which store belongs on the chart. Giving an agent another interface to query the data leaves that choice open.

In Datus, start with one report whose owner can explain the rule. Give Datus Agent the reference SQL, the relevant tables and a short note about the two store roles. Review the proposed metric and join with that owner in Studio. If both interpretations are useful, give each a distinct name. A [Datus ontology](/solutions/ontology/) can describe the business objects and their relationships. The semantic model carries the fields and calculation that DOSI can compile to SQL. The next analyst has a place to look when a return appears under an unexpected store.

That distinction gives you a useful agent trial. Ask for net sales, ask for the same metric by selling store, then ask which dimension accounted for a change between two periods. Inspect the metric and grouping that the agent selected. For a modeled metric and suitable periods, DOSI's attribution tools can break the change into contributions by dimension or formula component. Business teams can use those contributions to choose where to investigate. Establishing why customers made more returns still takes additional evidence. <a href="https://dosi.datus.ai/attribution/" target="_blank" rel="nofollow noopener">DOSI attribution</a>.

**Start with the interface you expect to keep.** For a local trial, the <a href="https://dosi.datus.ai/agents/quickstart/" target="_blank" rel="nofollow noopener">DOSI coding-agent quickstart</a> walks through connecting data, building a model, querying it and inspecting a calculation. For a team review, [see how Datus Studio handles model changes](/solutions/semantic-layer/). Either way, bring a real metric and a trusted result so the person who owns the number can tell you whether the trial passed.

## Try one metric in DOSI

Three transactions are enough to test how a tool handles a refund. East collects 100, West collects 60, and East refunds 20. Finance assigns the refund to the original sale’s region. Can your agent show which line in the metric makes East’s net sales come out to 80?

<section id="try-dosi-with-your-agent" class="northstar-cta" aria-labelledby="dosi-refund-trial">
<h3 id="dosi-refund-trial">Trace one refund with your agent</h3>
<p>Run the sample locally to see gross and net sales side by side, then inspect the SQL behind the difference. Choose Claude or ChatGPT to open the prompt. If the chat opens blank, use Copy prompt and paste it. A session with terminal access can run the sample. In a web-only chat, you can run the commands locally and paste back the results.</p>

```coding-agent-prompt
Run the DOSI refund example locally for me in a fresh scratch directory. Use only the sample data. If you do not have a terminal or cannot fetch the files, give me the local commands and wait for my output before interpreting any results. Check dosi --version and duckdb --version. If either is missing, show me the install step for my OS and ask before installing. Use https://dosi.datus.ai/agent-install.md for DOSI and https://duckdb.org/docs/stable/clients/cli/overview for DuckDB.

Download sample.sql and model.json from this pinned directory (append each filename):
https://raw.githubusercontent.com/Datus-ai/Datus-website/a7f1b279cc8b621d709a5f1540be8ead309dc139/blog/public/examples/omni-vs-cube/

Read the three transactions and the net_sales definition. Create sample.duckdb by running sample.sql in the DuckDB CLI. Then run:
dosi --model model.json validate
dosi --model model.json query --metrics gross_sales,net_sales --group-by events.region
dosi --model model.json query --db sample.duckdb --execute --metrics gross_sales,net_sales --group-by events.region
dosi --model model.json query --db sample.duckdb --execute --metrics gross_sales,net_sales

Show the generated SQL and the actual gross and net sales for East, West and the company. Trace the refund to its row and explain which region absorbed it. Check the totals against the three input rows. If a command fails, show me where it stopped.
```

</section>

For the same test in Omni or Cube, use the [three-row SQL fixture](/examples/omni-vs-cube/sample.sql) and [Ossie model](/examples/omni-vs-cube/model.json) as your reference. Ask an analyst and an engineer to do three things:

1. **Publish the rule.** Create net sales as collections less refunds. Keep gross sales available. Open a fresh dashboard or client and find the approved measure.
2. **Change the audience.** A company-wide user should see **140** in net sales. An East-only user should see **80** on the dashboard and through the agent. Ask that user for West's total and inspect what the client actually returns.
3. **Change the rule.** Ask Finance what should happen if the customer returns an East purchase at a West store. Trace which definition and join would change, who would approve it, and which dashboards or agent answers the team would retest.

With the DuckDB and DOSI CLIs installed, you can check the metric immediately. The first query prints the SQL so you can see exactly how the refund is counted. The second executes the grouped query. With DOSI 0.2.3 we got gross sales of 160 and net sales of **140 overall**, including **80 in East** and **60 in West**. Grouping rows by region verifies the arithmetic. Test authorization in the deployed client with separate user identities.

```sh
duckdb sample.duckdb < sample.sql
dosi --model model.json validate
dosi --model model.json query --metrics gross_sales,net_sales --group-by events.region
dosi --model model.json query --db sample.duckdb --execute --metrics gross_sales,net_sales --group-by events.region
```

If migrating an existing model is part of the decision, the [Omni importer](/apache-ossie-converter/omni-to-ossie/) and [Cube importer](/apache-ossie-converter/cube-to-ossie/) provide a second check. We ran their example models in DOSI against the same three sample orders and compared the answers with independent SQL. Both returned **75 for two retail orders and 25 for one wholesale order**. The downloadable test covers two measures and an order-to-customer join. Bring a harder join and a permission rule from your own model to the vendor evaluation. [Download the reproducible comparison](/examples/omni-vs-cube/omni-cube-reconciliation.zip)

## An embedded dashboard or a chart your product owns?

Imagine the product team promises a customer a regional sales breakdown. In the first version, the customer can open a dashboard, filter it and ask why returns spiked. The analyst who maintains the report also wants to fix the drill-down next week without waiting for an application release. Try that edit in Omni. It documents embedding its own chat experience alongside governed analytics, as well as connecting a custom agent using a token scoped to the embed user. Also try it in Cube's commercial platform if its workbooks and chat are on your shortlist. Ask the analyst to make the edit from their normal account. <a href="https://docs.omni.co/embed/customization/ai-chat/index" target="_blank" rel="nofollow noopener">Omni embedded chat</a> · <a href="https://docs.cube.dev/docs/introduction" target="_blank" rel="nofollow noopener">Cube platform overview</a>

Now imagine that the chart sits inside a returns workflow. Clicking a point must select the right store, open the application's case history and preserve the user's place in a queue. Here the engineering team may want the data behind the chart and full control of the interaction. Cube's REST or SQL interface is a natural starting point. Have the developer request net sales at the grain the chart needs, then wire a second screen to the same measure. If both screens still implement their own refund formula, the pilot has missed the reason for buying a shared model. <a href="https://cube.dev/product/data-apis" target="_blank" rel="nofollow noopener">Cube data APIs</a>

## What happens when everyone opens the dashboard at 9 a.m.?

Omni can send SQL to your warehouse, reuse cached results and route eligible queries to aggregate tables. A useful demo starts with a popular dashboard, then changes the date range or adds a customer filter. Look at which request reuses a result and which reaches the warehouse. An internal team that mostly reads one morning report has a different workload from customers exploring hundreds of filter combinations. <a href="https://docs.omni.co/analyze-explore/performance/caching" target="_blank" rel="nofollow noopener">Omni query performance and caching</a>

Cube can serve a query from a recent result or a matching pre-aggregation, a summary table built ahead of time. For example, a daily sales rollup by region could serve a regional trend. Asking for individual orders needs finer detail. With the default query path, Cube can go back to the source when no rollup matches. Self-hosting Cube Core also gives your team responsibility for the API instances, refresh worker and Cube Store. Include that work when you compare a managed deployment with running Core yourself. <a href="https://docs.cube.dev/docs/pre-aggregations" target="_blank" rel="nofollow noopener">Cube pre-aggregations</a> · <a href="https://docs.cube.dev/cube-core/architecture" target="_blank" rel="nofollow noopener">Cube Core deployment architecture</a>

For either product, replay the **same** dashboard traffic. Record the 95th-percentile response time for a first load and a repeat load, how much work reached the warehouse, and how long a newly posted refund took to appear. A fast answer based on yesterday's sales might be fine for a board pack and unusable for a store manager.

## Can an AI agent explain the same number to the right person?

A shared measure settles the arithmetic. The agent still has to choose it. When someone asks “What did we sell?”, do they mean gross sales or sales after refunds? Give both measures clear descriptions, then try the question without naming either one. A clarifying question can be the right answer.

Omni's agent works with its model, and external clients can connect through MCP. Check whose permissions apply to the credential you intend to deploy. Omni also lets teams run a set of prompts against a model branch and inspect the answers and tool calls. That's a way to see whether changing the description of *net sales* helped the agent choose it. <a href="https://docs.omni.co/ai/mcp" target="_blank" rel="nofollow noopener">Omni MCP</a> · <a href="https://docs.omni.co/ai/evals" target="_blank" rel="nofollow noopener">Omni Evals</a>

Cube's MCP server lets clients discover model members and run queries. Its evaluation questions live alongside the model in the repository, and a team can run them under a specified security context. Keep a follow-up in the test set: after “What were my region's net sales?”, ask “How about West?” The first answer checks the measure. The follow-up checks whether the same access scope still applies. <a href="https://docs.cube.dev/docs/integrations/mcp-server" target="_blank" rel="nofollow noopener">Cube MCP</a> · <a href="https://docs.cube.dev/admin/ai/evals" target="_blank" rel="nofollow noopener">Cube Evals</a>

### A plausible answer can still use the wrong date

Suppose a sale settles on March 31 and the refund settles on April 2. “What were April's net sales?” could mean cash activity in April, or net sales on orders placed in April. An agent can pick a real measure, generate valid SQL and still answer the other question. This is a good reason to involve the analyst who answers it today. Ask them which wording they would use for each interpretation, which date field matters, and when they would ask the requester to clarify.

Turn that distinction into a pair of evaluation questions. Run them before and after editing the metric description. Save the measure and date field the agent chose, the filters it applied, the number returned and the answer Finance expected. An evaluation score helps flag a regression. The selected fields tell the model owner what to change. A missing definition needs modeling work. Two valid definitions with indistinguishable descriptions call for better labels or a follow-up question. Keep the March/April case separate from the single-week exercise below so the team can tell which change affected the answer.

## Conclusion

Keep Omni on the shortlist if analysts want to own the workbook and the dashboard. Keep Cube there if several applications need its APIs or your measurements justify maintaining rollups. **Choose a Datus pilot when the unresolved question is whether an agent can reuse a business definition your team trusts, in the tools you already use.** The quickest way to decide is to pick one contested metric, bring the SQL its owner accepts, and ask the agent for both the number and the calculation.

**[Book a Datus demo with your metric](/book-a-demo/)** to walk through that comparison with the team, or <a href="https://dosi.datus.ai/agents/quickstart/" target="_blank" rel="nofollow noopener">run DOSI in your coding agent</a> to try it locally.

## Frequently asked questions

### Can we keep Power BI or Tableau?

Start with the specific workbook your team would keep. Cube advertises a Postgres-compatible SQL interface and a DAX API. Confirm the supported connection and edition for your client, then test a drill-down, a total and an end user's access scope. With Omni, ask how that same external workbook would consume the published measure. A successful embed demonstrates that people can use a dashboard inside a portal. Testing an existing workbook answers the different question of whether you can keep authoring it where you do today. <a href="https://cube.dev/product/data-apis" target="_blank" rel="nofollow noopener">Cube data APIs</a>

### Can we try Datus while keeping our existing dashboard?

Yes. Leave the dashboard in place and run one compatible metric through DOSI against the same source snapshot. Compare a total, a grouped result and a boundary case, such as a refund in the next reporting period. If they match, give the reviewed definition to an agent and test a follow-up. Your dashboard users can keep working while the team evaluates that path.

### Can we use our own agent in an embedded product?

Omni describes a backend flow that issues an MCP token for an embed user. Cube exposes the model through MCP and data APIs. If you already have a chat interface, bring it to the pilot. Have two customers ask the same question from separate sessions and verify their results independently against the warehouse. <a href="https://docs.omni.co/embed/customization/ai-chat/index" target="_blank" rel="nofollow noopener">Omni embedded chat</a> · <a href="https://docs.cube.dev/docs/integrations/mcp-server" target="_blank" rel="nofollow noopener">Cube MCP</a>

### When would we keep the model we already have?

If an existing model already supplies the measures, access rules and interfaces your consumers need, identify the specific handoff that costs time today. It might be getting an analyst's new metric reviewed, delivering it to a second application, or answering a follow-up from a customer. Evaluate a replacement against that handoff. Reproducing the current dashboard is a sensible first checkpoint. Seeing who can make the next change is a better basis for deciding whether a migration is worth it.

## Related articles

- [Cube alternatives](/blog/cube-semantic-layer-alternatives/) compares the options when you need to keep existing applications or move metric definitions.
- [What is a semantic layer?](/blog/what-is-semantic-layer/) explains what the model owns between a warehouse and a dashboard.
- [Semantic model validation](/blog/semantic-model-validation/) covers what to check before a metric change reaches users.
