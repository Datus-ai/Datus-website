---
title: "What Is Databricks Genie? One, Agents and Code Compared"
description: "Choose between Genie One, Genie Agents and Genie Code. See how Unity Ontology supplies business context and check a net revenue calculation against refunds."
author: "Evan Paul"
date: 2026-08-20
lastmod: 2026-12-24
head:
  - - meta
    - name: keywords
      content: "Databricks Genie, Genie One, Genie Agents, Genie Spaces, Unity Ontology, conversational analytics, Unity Catalog, text-to-SQL Databricks, Genie vs Genie Code, AI/BI Genie"
  - - meta
    - property: og:title
      content: "What Is Databricks Genie? One, Agents and Code Compared"
  - - meta
    - property: og:description
      content: "Choose between Genie One, Genie Agents and Genie Code. See how Unity Ontology supplies business context and check a net revenue calculation against refunds."
  - - meta
    - property: og:type
      content: article
  - - meta
    - property: og:url
      content: https://datus.ai/blog/what-is-databricks-genie/
  - - meta
    - property: og:image
      content: https://datus.ai/logo_dark.svg
  - - meta
    - name: twitter:card
      content: summary_large_image
  - - link
    - rel: canonical
      href: https://datus.ai/blog/what-is-databricks-genie/
---


# What Is Databricks Genie? One, Agents and Code Compared

Databricks Genie helps people ask questions about their data and build the workflows behind the answers. Use **Genie One** to explore a business question, a **Genie Agent** to give a team a consistent answer in one domain, and **Genie Code** to build or debug the underlying data pipeline.

**Unity Ontology**, formerly called **Genie Ontology**, supplies business context to agents. To see why that matters, ask a finance team and a growth team which product category drove revenue last quarter. Both teams may have a column called `amount`. Only one may have deducted refunds.

## TL;DR

- Business users can ask follow-up questions in Genie One. Data teams curate Genie Agents with the relevant tables, metrics and examples.
- When the source data needs work, engineers can use Genie Code to change the pipeline and test the fix.
- Unity Ontology helps agents identify the definition a team trusts. To verify a number, check the calculation and the SQL that ran.

## 1. Who should use Genie One, Genie Agents, or Genie Code?

The easiest way to choose is to look at what you need to deliver. These three <a href="https://docs.databricks.com/aws/en/genie/" rel="nofollow noopener">Databricks Genie experiences</a> can play a part in the same investigation.

| Who | Start with | Example task | What to check |
| --- | --- | --- | --- |
| Sales manager | **Genie One** | Find the quarterly revenue dashboard and ask which category grew fastest. | Does the answer cite the finance dashboard and the right quarter? |
| Finance analyst or data steward | **Genie Agent** | Give the sales team a repeatable way to ask about net revenue, with examples for returns. | Does the generated SQL use the approved metric view? |
| Data engineer | **Genie Code** | Investigate a missing refunds partition and add a pipeline test. | Does the test catch the missing data before the dashboard refreshes? |

A manager can ask a new question without waiting for an analyst to write SQL if the data is accessible and the team has already agreed on the measure. A follow-up such as “What about Europe?” should keep the same dates and refund rule and change only the region. A proposal to start counting store credit as revenue needs a decision from Finance.

Older instructions may refer to a **Genie Space**. Databricks now calls that curated workspace a <a href="https://docs.databricks.com/aws/en/genie-agents/" rel="nofollow noopener">Genie Agent</a>. That change is separate from the ontology rename.

## 2. What changed when Genie Ontology became Unity Ontology?

Databricks <a href="https://docs.databricks.com/aws/en/release-notes/product/2026/december#genie-ontology-is-now-unity-ontology" rel="nofollow noopener">announced the new name on December 17, 2026</a>. If you are following an older guide, look under **Unity Ontology** for the business context that Genie uses. Genie One and Genie Code draw on it automatically. External agents can also retrieve that context through MCP.

The distinction that matters for a revenue question is **who defined the rule**. <a href="https://docs.databricks.com/aws/en/unity-ontology/" rel="nofollow noopener">Unity Ontology</a> combines two kinds of knowledge.

- **Learned knowledge** comes from existing work. A dashboard or recurring SQL query might suggest that “revenue” means the amount at checkout.
- **Modeled knowledge** comes from deliberate choices. Finance can document its refund policy in a Page and define net revenue in a metric view. Unity Ontology gives modeled knowledge priority when it conflicts with learned knowledge.

Suppose customers paid $1,000 and received $120 in refunds in the same quarter. The checkout dashboard shows $1,000. Finance expects **$880**. The difference is a business rule. A useful answer lets the reader identify the rule and check that the query applied it once.

For the equivalent decision on Snowflake, see [how Unity Ontology compares with Snowflake Business Ontology and Semantic Views](/blog/snowflake-business-ontology-vs-databricks-genie-ontology/).

## 3. What does a team need to set up?

Start with one decision that people make repeatedly. For the quarterly revenue review, a finance analyst can prepare a [data agent](/blog/what-is-data-agent/) around four inputs.

1. **Approved data.** Select the invoice and refund tables or a metric view that already combines them. Check access with a business user's permissions. A successful test under an administrator's account tells you little about the sales team's experience.
2. **Business rules.** Write down whether a return belongs to the quarter of purchase or the quarter of the refund. Specify which date field to use and what happens when a customer receives store credit.
3. **Examples.** Include a verified query for revenue by category and a second one for a partially refunded order. These show the agent how to join the data and give an analyst a reference for checking its answers.
4. **Test questions.** Ask about a quarter with no returns, a quarter with partial returns and a region the test user cannot access. Review the SQL and results after changes to the tables or the metric.

For an ad hoc question about a new category, the business user can often continue the conversation. If the category is missing from the source tables, an engineer needs to repair the data. If Finance and Sales disagree on the definition, the metric owner needs to resolve it.

## 4. How can a plausible answer be wrong?

Consider a retailer with two datasets in Unity Catalog. The growth team uses `growth.fct_checkout_events` to measure gross merchandise value. Finance uses `finance.fct_invoices` and refunds to report net revenue. A sales manager can read both.

“Which category drove revenue last quarter?” could produce a perfectly valid ranking of checkout amounts. The query runs, the chart looks reasonable and the access checks pass. Yet a category with many returns could lead at checkout and fall well behind once Finance deducts refunds.

For a finance-scoped Genie Agent, point the question at the reviewed `net_revenue` measure. If the available data cannot support the requested breakdown, a good test expects the agent to ask for clarification or explain what is missing. Treat this as a behavior to verify in your workspace.

## 5. Can an external AI agent use Unity Ontology?

Yes. An assistant such as Claude or ChatGPT can use the <a href="https://docs.databricks.com/aws/en/agents/mcp-tools/unity-ontology" rel="nofollow noopener">Unity Ontology tools on the Genie One MCP server</a> to retrieve business definitions and trusted sources within the caller's permissions. The assistant uses its own model to reason about what it finds. It can also propose a draft Page for review.

For the finance example, ask the assistant which refunds count. Then ask it to calculate revenue. The first request needs access to the policy. The second also needs a way to run a query and a definition that implements the policy.

**Where Datus fits.** A team that manages metrics as code can review the refund rule in an [Apache Ossie semantic model](/apache-ossie/). DOSI compiles compatible metric requests into Databricks SQL and sends them to a [Databricks SQL warehouse](/databases/databricks/). The analyst can inspect the model and generated SQL alongside the result. This path requires an explicit mapping of the metric. Connecting the warehouse does not copy Unity Ontology Pages or snippets into DOSI.

## 6. How should you test Genie before a rollout?

Give a business user and an analyst the same three questions, then compare the answers with a small dataset Finance has checked.

| Question | What a reviewer should see |
| --- | --- |
| “What was net revenue last quarter?” | The result matches Finance's calculation after refunds. On the sample above, that is $880. |
| “Break it down by category.” | The categories add back to the same total, with each refund deducted once. |
| “Why does the checkout dashboard show more?” | The answer identifies the gross and net measures and explains the $120 difference. |

Rerun the sequence when a dashboard, source table or business rule changes. Keep the reference query and expected values with the test so the next analyst can reproduce a discrepancy.

## Conclusion

Start with the person asking the question. A sales manager needs a way to explore the numbers. Finance needs a place to maintain what those numbers mean. An engineer needs a way to fix the data behind them. Genie One, Genie Agents and Genie Code serve those different jobs. Unity Ontology helps them share context. A checked example shows whether the calculation matches the intended meaning.

## Frequently asked questions

### What is Databricks Genie?

Genie is a family of Databricks AI tools for exploring data, answering domain-specific questions and developing data workflows. A curated Genie Agent can return SQL, tables and charts for a business question.

### What is a Genie Agent vs a Genie Space?

Genie Space is the earlier name for a Genie Agent. Both refer to the domain-specific experience that a team configures with data, instructions and examples.

### How is Genie different from Genie Code?

Business users can ask questions in Genie One. Data teams configure Genie Agents to answer recurring questions. Genie Code helps technical users write and troubleshoot code, including notebooks and pipelines. See [platform-native data engineering agents](/blog/platform-native-data-agents-compared/).

### Does Genie replace a semantic layer?

No. Teams still need to define measures such as net revenue and decide how to handle returns. Unity Ontology can surface a trusted definition. A semantic layer gives an application a consistent way to calculate it.

### Can I embed Genie in my own app?

The Genie Conversation API lets an application send a question to a Genie Agent and retrieve its answer. If an external assistant only needs the business context, it can use the Unity Ontology MCP tools separately.

### When should we look beyond a single Genie Agent?

A single finance agent is a poor fit for repairing an ingestion pipeline or deciding a disputed accounting rule. For metrics that multiple systems must compute, compare how each system handles the same filters, joins and refund dates before relying on a shared label.

## Related articles

- [What is a data agent?](/blog/what-is-data-agent/) — the category Genie belongs to.
- [What is Cortex Analyst?](/blog/what-is-cortex-analyst/) — Snowflake's counterpart.
- [What is the Claude Data plugin?](/blog/what-is-claude-data-plugin/) — Anthropic's take on the same job.
- [Platform-native data agents compared](/blog/platform-native-data-agents-compared/) — Genie, Cortex Analyst, and the trade-offs.
