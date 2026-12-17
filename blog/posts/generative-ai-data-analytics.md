---
title: "Generative AI for Data Analytics: A Verified Workflow"
description: "Learn how generative AI for data analytics connects business questions to shared metrics, verified calculations and reports, with a practical retail example."
author: "Evan Paul"
date: "2026-12-01"
lastmod: "2026-12-17"
heroImage: "/images/generative-ai-data-analytics/cover-editorial.jpg"
heroImageAlt: "Ask, Calculate, Verify: an illustrative comparison of gross sales increasing 4.17 percent and net sales decreasing 4.55 percent"
head:
  - - meta
    - name: keywords
      content: "generative AI for data analytics, generative AI for analytics, how to use generative AI in data analytics, generative analytics, generative BI, AI analytics workflow"
  - - link
    - rel: canonical
      href: https://datus.ai/blog/generative-ai-data-analytics/
---

# Generative AI for Data Analytics: A Verified Workflow

## TL;DR

Generative AI helps turn business questions into queries, explanations and reports. A dependable workflow gives it shared definitions, executes calculations through appropriate tools, and checks that the final narrative matches the evidence and the reader's access.

## What is generative AI for data analytics?

**Generative AI for data analytics uses models that generate language or code to help people frame questions, prepare analytical requests, interpret computed results and communicate findings.** The model works with data tools and business context; generating a plausible explanation is different from executing a calculation or demonstrating that an explanation is true.

A sales manager might ask, “How did sales perform last week, and what should I include in the weekly update?” An AI assistant can help clarify the measure, request the relevant comparison and draft a report. The useful answer depends on what sales means, which period is complete and what the supporting records actually show. These requirements stay important even when the interface feels like a simple conversation.

The term covers more than a chatbot over a spreadsheet. It includes assisted query authoring, document extraction, analytical summaries and generated charts or reports. <a href="https://www.ibm.com/think/topics/generative-business-intelligence" rel="nofollow noopener">IBM describes generative BI</a> as an application of generative AI to business intelligence work. For a data team, the practical question is which part of that work should use generation and which part needs an explicit definition, executable calculation or human review.

This guide follows a small retail reporting example from question to finished explanation. It uses Northstar Living as a fictional setting, with newly constructed weekly figures chosen to make the arithmetic easy to inspect. These figures are independent of the existing Premier membership dataset. They illustrate a calculation and review process, rather than a captured Datus session or a measured customer outcome.

## Generative AI, predictive analytics and AI agents: different jobs

Generative AI, predictive models and agents can work together, but they describe different things. A language model can draft a query or summarize a result. A predictive model estimates an uncertain quantity using an evaluated method. An agent coordinates tools and follow-up work to pursue a task. Calling all three “AI analytics” can obscure what evidence a particular answer requires.

| Capability | Main contribution | Retail example | What to check |
| --- | --- | --- | --- |
| Generative AI | Produces language, code or presentation | Draft a weekly sales explanation | Does the explanation match the calculated result? |
| Semantic computation | Applies a defined calculation to data | Compute net merchandise sales | Are the definition, dates and aggregation correct? |
| Predictive analytics | Estimates an unknown or future value | Forecast next week's demand | Was the model evaluated on an appropriate baseline and time split? |
| AI agent | Coordinates available tools and steps | Clarify sales, query measures, inspect results, prepare a report | Did each step preserve scope and permissions? |

These roles do not require separate products, and a platform may offer several of them. The distinction concerns the job being performed. <a href="https://docs.cloud.google.com/bigquery/docs/ai-introduction" rel="nofollow noopener">Google Cloud's AI overview</a>, for example, separates code assistance, conversational analytics, generative functions and predictive ML tasks. Treat that separation as an architectural clue rather than assuming a generated answer includes every capability.

A forecast also needs different evidence from a historical comparison. A language model can explain the output of a forecasting tool, but a fluent prediction alone is not a validated forecast. Likewise, an agent that finds a change in refunds has identified something to investigate, not necessarily the business cause. Choose the analytical method before deciding how confidently the result should be presented.

## Where generative AI helps across the analytics workflow

Generative AI is useful where a person would otherwise translate between business language, technical artifacts and an audience's preferred explanation. The work can begin before a query: finding a relevant policy document, identifying an ambiguous term or drafting a question for the metric owner. It can also continue after the calculation, when an analyst needs to turn several results into a concise update.

| Stage | Useful generated work | Responsibility that remains explicit |
| --- | --- | --- |
| Prepare context | Draft documentation from existing SQL, schemas and business notes | A knowledgeable owner reviews the business meaning |
| Frame the question | Suggest missing dates, populations or comparisons | The requester selects the intended scope |
| Obtain evidence | Prepare supported metric requests or analytical code | Tools execute; reviewers check definitions and data |
| Interpret results | Summarize changes and propose follow-up questions | Findings remain distinct from untested explanations |
| Communicate | Produce charts, HTML reports or audience-specific summaries | Numbers, provenance and distribution still need review |

For a one-off analysis of an approved local file, a lightweight assistant may be enough. A shared enterprise measure needs a stronger contract because other users and reports will reuse it. The same word can refer to booked orders, delivered merchandise or recognized revenue. A new prompt should not quietly create a new company definition each time someone asks about sales.

This is a practical engineering problem as well as a modeling problem. In its <a href="https://claude.com/resources/articles/how-anthropic-enables-self-service-data-analytics-with-claude" rel="nofollow noopener">first-party account of self-service analytics</a>, Anthropic's data team describes ambiguity, stale context and retrieval as failure modes, and emphasizes human ownership of definitions. That is an implementation account, not an independent benchmark. Its useful lesson here is to make business meaning discoverable and maintainable before judging the quality of the prose.

<figure><picture><source media="(max-width: 600px)" srcset="/images/generative-ai-data-analytics/workflow-mobile.svg"><img src="/images/generative-ai-data-analytics/workflow.svg" alt="A business question moves through shared definitions, tool-executed calculations, evidence review and a generated report; people own scope and approval" loading="lazy" decoding="async"></picture></figure>

## Start with the business question and an explicit metric

Northstar's manager asks whether sales improved between two complete weeks. Before calculating, the analyst needs to resolve what sales means for this update. Gross merchandise sales show a different view from merchandise sales after posted refunds. Neither is automatically the right answer for every report; the requested business purpose determines which definition applies.

For this example, the selected measure is **net merchandise sales**, defined as eligible merchandise sales minus posted merchandise refunds. Both components use their own posting dates within the reporting week. Refunds can therefore relate to purchases from an earlier week. This is a posting-period view, not a cohort view that attributes every refund back to the original purchase week.

The example uses the same permitted store population and USD throughout. Weeks run Monday to Monday in UTC: November 9–16 and November 16–23, 2026, with the end boundary excluded. The toy calculation excludes tax, shipping, discounts and currency conversion rather than pretending to implement a complete accounting policy. In a production model, the metric owner must specify how each relevant component behaves.

> **Manager:** Compare net merchandise sales for those two weeks. Show gross sales and refunds separately, and keep the same stores and USD throughout.
>
> **Assistant:** I will use the posting-period definition. A refund posted in the second week can relate to an older order, so the comparison will not by itself establish how that week's purchases performed after all future returns.

The dialogue illustrates the intended clarification; it is not an agent transcript. Its purpose is to make the choice inspectable before presenting a number. A good workflow preserves this scope through follow-ups and the final report. If the requested measure does not exist, creating and reviewing it is a separate task from selecting a familiar-sounding field.

## Execute the calculation instead of asking the model to guess

After choosing the definition, calculate through a suitable execution engine. For a modeled measure, use its supported query interface. For a new calculation, keep the exploratory logic and assumptions visible until an owner accepts them for reuse. The model can help prepare the request, but the answer should come from the executed data operation rather than a generated number.

Northstar's constructed weekly inputs make the distinction concrete. Gross merchandise sales rise from $12,000 to $12,500. Posted refunds rise from $1,000 to $2,000. Applying the selected formula produces the following comparison, with percentage change calculated against the first week.

| Measure | Nov 9–16 | Nov 16–23 | Change | Change vs. first week |
| --- | ---: | ---: | ---: | ---: |
| Gross merchandise sales | $12,000 | $12,500 | +$500 | +4.17% |
| Posted merchandise refunds | $1,000 | $2,000 | +$1,000 | +100.00% |
| Net merchandise sales | $11,000 | $10,500 | −$500 | −4.55% |

An answer saying “sales improved by 4.17%” would be using the gross measure. That calculation can be correct while answering a different question from the manager's net-sales request. The important check is the link between the chosen definition and the reported claim. A polished chart cannot resolve a metric mismatch after the fact.

The arithmetic also provides a useful reconciliation: the $500 increase in gross sales minus the $1,000 increase in refunds equals the $500 decrease in net sales. No statistical model is needed to establish that identity. The [synthetic input and expected results](/examples/generative-ai-data-analytics/weekly-sales.json) make the example inspectable. The numbers were checked with decimal arithmetic; this does not constitute an executed warehouse query, semantic-model integration test or end-to-end agent evaluation.

<figure><picture><source media="(max-width: 600px)" srcset="/images/generative-ai-data-analytics/gross-net-mobile.svg"><img src="/images/generative-ai-data-analytics/gross-net.svg" alt="Gross merchandise sales increase from 12000 to 12500 dollars, while net sales fall from 11000 to 10500 because posted refunds increase by 1000 dollars" loading="lazy" decoding="async"></picture></figure>

## Verify the explanation as well as the number

A numerical check establishes the result under the stated inputs; it does not validate every sentence the model might write about it. The example supports a precise description: posted refunds more than offset the increase in gross sales. It does not establish why refunds increased or whether the underlying issue is product quality, return timing or an operational change. Those explanations need additional records and an appropriate investigation.

The next useful request would inspect the relevant refund population, dates and any available reason categories. It should retain the same posting-period definition and permitted stores. If a follow-up switches to purchase cohorts, that is a new analysis and needs a new label. Our [AI data exploration guide](/blog/ai-data-exploration/) explains how such follow-up questions can evolve without silently changing the original comparison.

Completeness matters too. Real reporting must establish whether both weeks have the required source coverage and whether late postings are still expected. A tool's successful response does not prove the inputs are complete. If the system lacks a freshness check or reconciliation source, the result should identify that gap rather than assume the period has settled.

A useful review separates three layers. First check that the requested scope and metric are the intended ones. Then reconcile the calculations and inspect data limitations. Finally read the explanation for unsupported interpretation, wrong units, reversed comparisons or a claim of causation that the analysis never tested. An extra model reviewing the answer can help flag issues, but it is not an independent source of business truth.

| Draft claim | What the example supports |
| --- | --- |
| “Sales increased.” | Only the gross measure increased; the requested net measure fell. |
| “Refunds explain the arithmetic decline in net sales.” | Yes: the component changes reconcile to the net change. |
| “A product defect caused the decline.” | Not established by these inputs. |
| “The second week will recover next week.” | No forecast was built or evaluated. |

The difference between a supported result and a useful hypothesis should remain visible in the final answer. A suggestion to inspect refund cases can be valuable even when no root cause is established. That is a sound next step for an analyst, rather than an incomplete answer that needs a more confident ending. Preserve the uncertainty that changes what someone should do next.

## Generate a report that preserves the evidence

Once the comparison is reviewed, generative AI can organize the result for the intended audience. A manager may want three headline measures and a short explanation; an analyst may need the definition, period and supporting table. Both versions should retain the same computed facts. Changing the style or length should not change the metric or add a new conclusion.

For Northstar, the opening could say: “Net merchandise sales fell 4.55% between the two specified weeks. Gross sales rose by $500, while posted refunds rose by $1,000. The comparison identifies the accounting components of the decline; refund causes require further investigation.” This is a sample narrative derived from the constructed inputs, not a captured report-generation result.

The report should preserve enough context for another person to interpret it correctly. Include the reporting window, population, unit and refund treatment alongside the evidence. When a result comes from a live system, retain a query or result reference and the retrieval time. A compact source block makes the report easier to check without turning the main explanation into a technical log.

Distribution is a separate check from query authorization. An HTML file with customer data embedded in it can be copied or forwarded independently of the original session's access controls. Live reports need a protected query path, while exported snapshots need a permitted audience and handling policy. The [HTML dashboard and data permissions article](/blog/html-dashboard-data-permissions/) covers that distinction.

<figure><picture><source media="(max-width: 600px)" srcset="/images/generative-ai-data-analytics/report-contract-mobile.svg"><img src="/images/generative-ai-data-analytics/report-contract.svg" alt="A useful generated report keeps the result, metric definition, reporting window, evidence references and unresolved questions together" loading="lazy" decoding="async"></picture></figure>

## How Datus connects business context, analysis and reports

Datus connects the prepared business context to agent-based analysis and its outputs. Datus Agent can assist with model construction from supported source knowledge, while people review meaning and scope. DOSI executes supported semantic requests over the resulting models. The same accepted definitions can then support analytical conversations and visual outputs without requiring each presentation to invent its own calculation.

For existing measures, the <a href="https://docs.datus.ai/dev/subagent/ask_metrics/">AskMetrics workflow</a> resolves metric questions and uses DOSI-backed execution. Its documented scope is existing metrics: it does not fall back to raw SQL when no suitable metric exists. For Northstar's reporting task, the team would first need a compatible net-sales model with the intended refund treatment. The toy arithmetic above illustrates what to verify; it is not evidence that this exact workflow was run in Studio.

The <a href="https://docs.datus.ai/dev/subagent/gen_visual_report/">HTML report workflow</a> can build a report around available metrics or supplied analytical SQL and show it inline in SaaS. Its documented HTML output contains a snapshot of the data at generation time, rather than automatically re-querying as readers view it. That makes the audience, freshness and source references important parts of review. Datus Agent is Apache-2.0 open source, DOSI is source-available under Elastic License 2.0, and Studio is commercial; Apache Ossie supplies the open modeling standard.

## How to start using generative AI in data analytics

Begin with one repeatable question whose current answer can be checked. A weekly sales update is a manageable starting point because its definition, audience and expected output are explicit. Keep the existing trusted report or manual calculation as a reference. Evaluate the whole workflow before expanding to less familiar data or more sensitive decisions.

Use a small evaluation set that includes an ordinary question and the cases that commonly change the answer. For this example, include gross versus net wording, a partial week, a refund for an earlier purchase and a user with a narrower store scope. Record whether the system selected the right definition and period, calculated correctly and kept the narrative within the evidence. A single successful demonstration cannot establish reliability across these cases.

Measure review effort alongside generation time. If analysts must reconstruct the calculation from scratch every time, a quick first draft may not reduce the total work. Also track corrections that reveal missing definitions or misleading documentation. Review those corrections before incorporating them into shared models or instructions, as described in [validating business rules for agent reuse](/blog/validate-business-rules-ai-agents/).

Keep the deployment proportionate to the task. A static, approved-file analysis may only need controlled data handling and a careful reviewer. A shared service over live enterprise data needs maintained definitions, identity-aware access, source-quality checks and a deliberate process for changing context. The useful improvement is a workflow that produces an answer people can verify with less effort.

## Conclusion

Generative AI for data analytics is most useful when it helps connect a question, a computed result and an explanation that the evidence supports. Northstar's example shows why these links matter: rising gross sales can coexist with falling net sales, and a reconciled change still does not establish its business cause. A dependable workflow keeps those distinctions visible from the first question to the shared report.

Explore the [Datus AI/BI solution](/solutions/ai-bi/) with one reviewed business measure and a question your team already understands. Define the expected answer, check the calculation and inspect the narrative before sharing it. Expand from that foundation as the data, permissions and review process become ready.

## Frequently asked questions

### What is generative AI for data analytics?

It is the use of models that generate language or code to assist analytical work, including question clarification, query preparation, interpretation and report creation. Reliable numerical answers still depend on appropriate execution tools, definitions and source data. A generated explanation should be checked against the results it describes.

### Can generative AI summarize analytics results?

Yes. Give it the calculated figures, their definitions and the comparison period. In the [illustrative weekly sales data](/examples/generative-ai-data-analytics/weekly-sales.json), gross sales rose $500 while refunds rose $1,000. Net sales fell $500, from $11,000 to $10,500, a 4.55% decline. A useful summary explains that arithmetic and leaves the reason for the extra refunds open until someone checks the underlying records.

### How is generative AI different from predictive analytics?

Generative AI produces content such as text, code or a presentation. Predictive analytics estimates an unknown or future quantity using a model that needs evaluation. They can work together: a generative assistant can help prepare a forecasting task or explain a forecast, while the predictive method supplies the estimate and its assessed limitations.

### Can generative AI calculate business metrics accurately?

It can coordinate a calculation through tools, but the result must use the intended definition, dates, scope and data. A valid computation of gross sales can still be the wrong answer to a net-sales question. Review both the chosen meaning and the executed calculation rather than judging accuracy from the prose alone.

### Do we need a semantic layer for every AI analysis?

No. A bounded analysis of an approved file may not need a shared semantic service. A semantic layer becomes useful when multiple people and applications need consistent, reusable business measures. Its presence does not remove source-data problems or guarantee that an agent selected the right measure.

### Can an AI-generated HTML report stay up to date automatically?

Only if its implementation includes an appropriate refresh or live-query mechanism. A self-contained report with embedded data is a snapshot. Refresh scheduling, authorization and permitted distribution need explicit design; they do not follow automatically from generating HTML.

## Related articles

- [AI Data Exploration: Why Did Customer Value Drop?](/blog/ai-data-exploration/)
- [HTML Dashboards: Who Owns the Data and Permissions?](/blog/html-dashboard-data-permissions/)
- [How Should AI Agents Validate Business Rules Before Reusing Them?](/blog/validate-business-rules-ai-agents/)

For how AI assistance extends beyond generation to preparation, exploration and review, read [What Is Augmented Analytics? 3 Examples and Tools](/blog/augmented-analytics/).
