---
title: "ChatGPT Data Analysis with a Semantic Layer"
description: "Ground ChatGPT data analysis in shared metrics. See how Datus and DOSI supply reviewed definitions for the Data plugin to create reports and dashboards."
author: "Evan Paul"
date: 2026-12-09
lastmod: 2026-12-28
heroImage: /images/chatgpt-data-analysis-semantic-layer/cover.webp
heroImageAlt: "Illustrative ChatGPT analysis conversation grounded in shared metric definitions served by DOSI."
heroLayout: stacked
head:
  - - meta
    - name: keywords
      content: "ChatGPT data analysis, ChatGPT semantic layer, ChatGPT Data plugin, ChatGPT reports, ChatGPT dashboards, Datus, DOSI"
  - - meta
    - property: og:title
      content: "ChatGPT Data Analysis with a Semantic Layer"
  - - meta
    - property: og:description
      content: "Ground ChatGPT data analysis in shared metrics. See how Datus and DOSI supply reviewed definitions for the Data plugin to create reports and dashboards."
  - - meta
    - property: og:type
      content: article
  - - meta
    - property: og:url
      content: https://datus.ai/blog/chatgpt-data-analysis-semantic-layer/
  - - meta
    - property: og:image
      content: https://datus.ai/images/chatgpt-data-analysis-semantic-layer/cover.webp
  - - meta
    - name: twitter:card
      content: summary_large_image
  - - link
    - rel: canonical
      href: https://datus.ai/blog/chatgpt-data-analysis-semantic-layer/
---

# ChatGPT Data Analysis with a Semantic Layer

## TL;DR

A semantic layer gives ChatGPT shared business definitions. Datus helps build and review the model; DOSI executes supported queries. With an approved connection, the Data plugin can turn the results into analysis, reports, and dashboards.

## From a question to an answer you can check

OpenAI's Data plugin guide recommends a semantic layer alongside a warehouse connection. That pairing matters when a question such as “Which customers qualify for our Premier program?” depends on decisions that column names cannot express: which orders count, how returns affect margin, and what the business means by a qualified customer.

The useful workflow connects those decisions to an analysis people can inspect. Your team defines and reviews the business model. A semantic runtime executes supported requests against the configured data. ChatGPT works with the returned results to explain a finding, explore a follow-up, or build a report. Changing the presentation should not silently change the definition behind a number.

## Why a database connection needs business definitions

**ChatGPT data analysis with a semantic layer** means giving the assistant an agreed vocabulary of metrics, dimensions, and relationships, with a supported way to query them. The connection supplies access to data; the [semantic layer](/blog/what-is-semantic-layer/) supplies the business meaning a query should preserve. Together, they let an analyst ask a new question without starting each conversation by reconstructing the company's definitions from table names.

OpenAI's <a href="https://help.openai.com/en/articles/20001518-using-the-data-plugin-in-chatgpt-work-and-codex" rel="nofollow noopener">Data plugin guide</a> explicitly recommends authoritative definitions and queries. Separately, its <a href="https://openai.com/index/inside-our-in-house-data-agent/" rel="nofollow noopener">in-house data agent engineering account</a> describes how joins, filters, null handling, and missing context can invalidate analysis. That account concerns an internal tool, rather than a description of every public ChatGPT workflow. Its lesson is relevant: finding a plausible table and producing executable SQL leave business assumptions to resolve.

Take customer margin. A source might contain order value, refunded value, product cost, shipping cost, and payment fees. Two queries can execute successfully while including different costs or using different refund dates. The resulting charts can each look reasonable. A team needs an explicit calculation and scope before either number becomes a basis for deciding which customers receive a benefit.

The same issue appears when the assistant explains the result. “High value” might refer to revenue, contribution margin, future potential, or an existing membership tier. A model can calculate one of those concepts correctly while answering a different question from the one the business intended. Shared definitions narrow that ambiguity; clarifying the user's purpose and checking the selected definition remain part of the analysis.

## Separate business modeling, query execution, and presentation

The architecture has three responsibilities: establish meaning, calculate from that meaning, and communicate the result. Keeping those responsibilities visible helps a team change its preferred assistant or report format without rebuilding the metric for each interface. It also makes a disagreement easier to investigate: the problem may be in the business definition, the query scope, or the interpretation rather than in the chart itself.

| Responsibility | What it contributes | What a reviewer checks |
|---|---|---|
| Business modeling | Named metrics, entity relationships, scope, and business rules | Does the model express the team's intended definition? |
| Semantic execution | Discovery, supported queries, generated SQL, and results | Does the request use the intended metric and grain? |
| Analysis and presentation | Explanation, follow-ups, reports, and dashboards | Does the output describe the returned evidence accurately? |
| Access and distribution | Approved identities, source permissions, and sharing choices | Can this person query and receive this data? |

Datus can help a team turn business knowledge and source structure into a semantic model that people review. DOSI is the semantic execution component: it validates compatible Apache Ossie definitions and compiles supported requests into warehouse SQL. ChatGPT can be a consumer of that shared layer. The same asset can also support a Datus Agent conversation or another compatible client; those interfaces do not need separate copies of the Premier rule.

<picture><source media="(max-width: 600px)" srcset="/images/chatgpt-data-analysis-semantic-layer/shared-model-flow-mobile.svg"><img src="/images/chatgpt-data-analysis-semantic-layer/shared-model-flow.svg" alt="Business knowledge becomes a reviewed Datus model; DOSI serves approved queries for ChatGPT Data reports and dashboards." loading="lazy"></picture>

An ontology adds named business concepts and relationship paths when the question needs them. For example, a customer places orders, an order contains lines, and return events affect the customer's margin. Those relationships help the assistant identify the business objects involved in a request. The calculations still need executable definitions; a relationship graph alone does not decide whether a particular refund belongs in this reporting period.

## Build and review the model with Datus

Start with one recurring business question and the evidence needed to answer it. Give the modeling workflow relevant business documents, source schemas, and existing SQL or transformation logic. These inputs often reveal different parts of the same definition: a business document names the policy, while a production query shows the exclusions and time boundaries the current report actually applies.

Datus Agent can assist this authoring work; the <a href="https://docs.datus.ai/dev/subagent/semantic_modeling/" rel="nofollow noopener">semantic-modeling guide</a> documents the workflow. Human review establishes which interpretation the team intends to share. When a document and a historical query disagree, preserve the disagreement as a question for the owner rather than allowing the most convenient source to become authoritative by accident.

Consider Northstar, the fictional retail example used here. Its **Premier A** policy requires at least $3,000 in customer contribution margin, at least six qualifying delivered orders, and an order return rate no higher than 20%. The model freezes the delivered-order window from September 20, 2025, inclusive, to September 20, 2026, exclusive. It also excludes test orders, employee purchases, and unresolved customer identities, and scopes related facts consistently.

Those details explain what a reusable model delivers. A request for “Premier customers” no longer has to guess whether cancelled orders count or whether gross order value is an acceptable substitute for margin. The margin definition accounts for refunds, product cost, recoverable product cost, outbound shipping, payment fees, and return handling. The business owner can review that logic before a report presents the resulting shortlist as a commercial recommendation.

Keep the reviewed model in version control and compare its outputs with a trusted reference. The public <a href="https://github.com/Datus-ai/Datus-website/tree/ec48ce6c39d066612d96ea290e435584fe05798d/blog/public/examples/dosi-northstar" rel="nofollow noopener">Northstar example</a> contains the synthetic source tables, model, ontology overlay, independent reference SQL, and recorded results. Its customer selection is executed by DOSI; its cohort rollup uses explicit DuckDB SQL around that selection. That distinction matters when reproducing the example: a reference calculation should not be mistaken for a different native query surface.

## Make the reviewed model available to ChatGPT

ChatGPT needs a connection to the semantic tools, with the appropriate workspace and source access. A model file on a laptop is not automatically available to a hosted conversation. DOSI documents both local stdio and Streamable HTTP interfaces in its <a href="https://dosi.datus.ai/agents/mcp-server/" rel="nofollow noopener">MCP server guide</a>. The transport and deployment must match the client that will consume the model.

For ChatGPT, follow OpenAI's <a href="https://help.openai.com/en/articles/12584461-connecting-custom-mcp-servers-in-chatgpt" rel="nofollow noopener">custom MCP connection requirements</a>, including its supported endpoint or tunnel options, authentication, and workspace approval. Confirm that the intended user can see the required tools and access the configured source. A local coding-agent plugin installation and a ChatGPT workspace connection are separate setup tasks, even when they serve the same semantic definitions.

<section id="try-northstar" class="northstar-cta" aria-labelledby="northstar-title">
<h3 id="northstar-title">Find Premier A customers with ChatGPT</h3>
<p>Download the <a href="/examples/data-ontology-example/northstar-ontology-example.zip" download>Northstar sample ZIP</a> and extract it into a fresh folder. The sample needs Python 3 with the <code>duckdb</code> package and <a href="https://dosi.datus.ai/install/">DOSI CLI</a> <a href="https://github.com/Datus-ai/dosi-dist/releases/tag/v0.2.2">0.2.2</a> on your path.</p>

```northstar-prompt
@Data If Data is already available in this chat, continue with the analysis below. Otherwise, help me enable it first. Guide me to Plugins → Data → Install plugin, then ask me to select Data in this chat. If my workspace restricts installation, tell me what to request from the administrator. Wait until Data is available before starting.

Which Northstar customers qualify for Premier A? Use this synthetic sample:
https://datus.ai/examples/data-ontology-example/northstar-ontology-example.zip

In the freshly extracted northstar-ontology-example folder on my computer, check dosi --version. On macOS or Linux, if DOSI is missing or the version differs from 0.2.2, install that version inside the sample folder:
curl -fsSLo install-dosi.sh https://dosi.datus.ai/install.sh
DOSI_VERSION=0.2.2 DOSI_INSTALL_DIR="$PWD/.dosi/bin" XDG_DATA_HOME="$PWD/.dosi/share" sh install-dosi.sh
export PATH="$PWD/.dosi/bin:$PATH"
dosi --version

Once the output reads dosi 0.2.2, continue in the same terminal with Python 3 and its duckdb package. If the workspace has authorized access to my local terminal and sample folder, run:
python3 setup_demo.py --database northstar.duckdb
python3 verify.py --db northstar.duckdb

Otherwise, walk me through those steps in my local terminal and ask me to upload the newly generated verification.json after PASS. Use its eligible_query rows to report each qualifying customer's name, contribution margin, qualifying orders and return rate. Cite the query evidence.

Please respond in English.
```

<p>First time using Data? Open Plugins, select Data and choose <strong>Install plugin</strong>. If installation is restricted, ask your workspace administrator to enable Data for your role. <a href="https://help.openai.com/en/articles/20001518-using-the-data-plugin-in-chatgpt-work-and-codex" rel="nofollow noopener">OpenAI’s Data setup guide</a>.</p>
<p>If the link is blocked, open a new conversation in ChatGPT Work or Codex. Select Data and paste the prompt above if the draft is empty.</p>
</section>

DOSI's <a href="https://dosi.datus.ai/mcp/" rel="nofollow noopener">MCP reference</a> describes discovery, preview, and execution tools. An assistant can discover a metric or dataset, inspect its meaning, and use a supported query rather than deriving a fresh formula from raw columns. Where an ontology is configured, concept descriptions and paths can also help resolve which relationship the question refers to. The model, the selected query, and the returned evidence each remain reviewable.

The Northstar reference produces this Premier A shortlist. These are fictional sample values with a fixed scope, not customer production data or a live ChatGPT answer:

| Customer | Contribution margin | Qualifying orders | Order return rate |
|---|---:|---:|---:|
| Maya Chen | $7,325.24 | 8 | 12.50% |
| Daniel Brooks | $3,308.16 | 7 | 0.00% |
| Sofia Rivera | $3,188.49 | 6 | 16.67% |

A useful follow-up asks why a particular customer was excluded. In the same sample, Lucas Martin has $5,415.29 in margin and nine qualifying orders, but a 33.33% order return rate. The answer should identify that failed condition and its supporting values. It should not infer the causes of Lucas's returns or recommend changing the policy without additional evidence.

## Create reports and dashboards from the same results

Ask the Data plugin to package the checked results for the audience that needs them. OpenAI documents interactive dashboards, reports, and follow-up refinement in the <a href="https://help.openai.com/en/articles/20001518-using-the-data-plugin-in-chatgpt-work-and-codex" rel="nofollow noopener">Data guide</a>. The layout can change while the selected definition remains fixed: the executive report may lead with a shortlist, while a dashboard makes the supporting customer values easier to explore.

For a commercial review, request a concise report with the qualification rule, reporting window, selected customers, and important exceptions. Ask for a dashboard when the team needs to compare customer margin, order count, and return rate interactively. Both should retain the customer-level meaning of the returned rows. A chart filtered to three customers should not label its totals as if they describe the entire customer base.

```text
Turn the checked Northstar result into a commercial review report
and a dashboard. Keep the same Premier A definition and reporting
window in both outputs.

Show the qualifying customers, margin, order count, and return rate.
Explain why Lucas is excluded. Include the definition and source
scope with the outputs. Use a clean light layout with purple accents.
Do not substitute a new revenue or margin calculation for the model.
```

<picture><source media="(max-width: 600px)" srcset="/images/chatgpt-data-analysis-semantic-layer/report-dashboard-example-mobile.png"><img src="/images/chatgpt-data-analysis-semantic-layer/report-dashboard-example.png" alt="Illustrative Northstar report and dashboard using the same Premier A definition and recorded customer values." loading="lazy"></picture>

The visual above illustrates two ways to present the sample; it is not a capture of a live ChatGPT product session. The reference cohort has $13,821.89 in margin across 21 qualifying orders from the three selected customers. Those totals describe this selected cohort. Keeping that label visible is part of preserving the business definition when the assistant changes the format.

Presentation still requires analytical judgment. For a cohort return rate, use the reviewed numerator and denominator rather than taking an unweighted average of customer percentages. For a trend, request the appropriate time breakdown instead of treating a shortlist snapshot as a time series. These are questions about the shape of the analysis, and the assistant needs to make them explicit even when every individual metric is well defined.

Report style is also a reusable choice. A finance review can use a dense table with reconciliation notes; an operational dashboard can emphasize comparisons and exceptions; a management report can use a shorter narrative and fewer charts. A team can standardize a template without copying the underlying metric calculation into that template. The presentation describes and displays the result supplied by the semantic layer.

## Keep access, freshness, and review attached to the output

Query access and report sharing are different decisions. A person authorized to query a source may create an output containing data that should not go to a wider audience. OpenAI's publishing guidance notes that a site can contain copied analysis data. Review the recipients and included fields when distributing a report; a static export does not automatically re-run the original warehouse permission check for each reader.

For a connected or embedded dashboard, configure the identity and server-side policies appropriate to each request. Confirm table, row, and column restrictions in the actual deployment rather than assuming that a shared model grants them. The [HTML dashboard permissions guide](/blog/html-dashboard-data-permissions/) explains this boundary in more detail. The model defines business meaning; the access setup determines who may receive the data behind it.

Freshness deserves the same attention. Record which definition and reporting window an output used, along with the time of its query or refresh. A saved report is a view of an analysis at a point in time. If the Premier policy changes or late refunds arrive, decide whether the report needs a new query, a new definition version, or an annotation explaining the difference from the earlier result.

Review should cover the request as well as the number. The assistant may choose the wrong period, omit a segment, or draw a stronger conclusion than the evidence supports. Reconcile a familiar question against a known report, then test a follow-up that changes the scope. This gives the team a practical way to check that shared definitions survive both the initial answer and the next turn of the conversation.

<div id="7.-reuse-the-model-across-interfaces"></div>

## Reuse the model across interfaces

A semantic model becomes more useful when more than one interface can consume its definitions. One team member can explore a question in ChatGPT, another can work in Datus Studio, and an engineer can use a compatible coding agent. Each client still needs its own supported connection and permissions. Consistency comes from selecting the same reviewed definitions and scope, not from the clients sharing a brand or a conversational style.

<picture><source media="(max-width: 600px)" srcset="/images/chatgpt-data-analysis-semantic-layer/cross-interface-reuse-mobile.svg"><img src="/images/chatgpt-data-analysis-semantic-layer/cross-interface-reuse.svg" alt="ChatGPT Data, Datus Studio, and coding agents consume one reviewed business model through DOSI, with a supported connection and access checks for each client." loading="lazy"></picture>

Datus fits on both sides of that workflow: it helps teams develop and review the business model, and DOSI provides semantic execution for supported consumers. Apache Ossie supplies the open model specification; DOSI is source-available under Elastic License 2.0, while Datus Agent is Apache-2.0 open source. Compatibility and extension support should be checked for the interfaces a team actually uses; sharing a model does not establish arbitrary cross-warehouse federation.

There are situations where a smaller setup is sufficient. An analyst exploring a one-off spreadsheet with a clear definition can use the file directly and inspect the resulting calculations. A team with an established semantic layer may connect that existing source rather than rebuild it. The additional modeling work is most useful when definitions recur, multiple people ask related questions, or the same metric appears in several reports and agent interfaces.

That is the practical value of combining shared definitions with flexible generation. The team can change the question, assistant, or report layout while keeping an inspectable business model behind the answer. [Operationalizing a semantic model and ontology](/blog/operationalize-semantic-model-ontology/) describes the broader lifecycle: draft, review, version, share, and maintain the knowledge that those experiences consume.

## Conclusion

ChatGPT makes it easier to move from a business question to an explanation or a useful output. A reviewed semantic layer gives that process a stable starting point for metrics and relationships. Datus can help build that foundation; DOSI can serve it through supported interfaces; the Data plugin can use the results to create the report or dashboard your audience needs.

Start with one recurring question and a reference answer your team trusts. Explore the [Datus semantic-layer workflow](/solutions/semantic-layer/) or [book a demo](/book-a-demo/) around that example, then check the first answer, its follow-up, and the output before expanding the rollout.

## Frequently asked questions

### Can ChatGPT use a semantic model built with Datus?

Yes, when the reviewed model is exposed through a compatible, authorized connection available to the ChatGPT workspace. DOSI offers MCP tools for supported semantic queries, and ChatGPT supports custom MCP connections subject to account and workspace requirements. Configure and test that path first. Having a local model or installing a plugin in another client does not automatically make the model available in ChatGPT.

### Can the Data plugin create reports and dashboards from semantic results?

Yes. After querying the connected semantic source, ask Data to turn the checked results into the required report or dashboard. State the audience, reporting window, metrics, and preferred format. Review the generated output for correct labels, scope, and interpretation before sharing it. Available publishing options and source actions depend on the workspace, installed tools, and access.

### Does an ontology replace metric definitions?

An ontology describes business concepts and their relationships; metric definitions describe calculations and scope. In the Northstar example, customer, order, and return relationships help establish what the question refers to, while the margin and return-rate definitions determine which values to calculate. The two can work together. Use the [semantic layer and ontology comparison](/blog/semantic-layer-vs-ontology/) for the distinction and modeling choices.

### Does a semantic layer guarantee an accurate ChatGPT answer?

No. It supplies reviewed definitions and a constrained query surface, but the assistant can still choose an unsuitable metric, period, filter, or interpretation. The model itself can also contain an error. Check the request, generated SQL or available query evidence, and returned result against a trusted reference. Important decisions still need the appropriate business review.

### Should every analysis start with a new semantic model?

No. Reuse an established semantic layer when it already defines the relevant business concepts and metrics. A clearly scoped one-off file analysis may need no additional model at all. Build or extend the shared layer when definitions need to persist across people, recurring analyses, reports, and agent interfaces, and give those definitions an owner who can review changes.

## Related articles

- [What Is a Semantic Layer?](/blog/what-is-semantic-layer/)
- [Operationalizing Semantic Models and Ontology with Datus](/blog/operationalize-semantic-model-ontology/)
- [HTML Dashboards: Data, Permissions, and Production Responsibilities](/blog/html-dashboard-data-permissions/)
- [Semantic Layer vs Ontology: Why AI Agents Need Both](/blog/semantic-layer-vs-ontology/)
