---
title: "What Is Conversational BI? From Questions to Trusted Metrics"
description: "See how Datus Agent handles follow-up questions in conversational BI. Trace the metric, dates and filters through a DOSI query over MCP using a sales example."
author: "Evan Paul"
date: 2026-10-12
lastmod: 2026-12-21
head:
  - - meta
    - name: keywords
      content: "conversational BI, conversational business intelligence, natural language BI, conversational analytics, chat with data, conversational BI semantic layer"
  - - meta
    - property: og:title
      content: "What Is Conversational BI? From Questions to Trusted Metrics"
  - - meta
    - property: og:description
      content: "See how Datus Agent handles follow-up questions in conversational BI. Trace the metric, dates and filters through a DOSI query over MCP using a sales example."
  - - meta
    - property: og:type
      content: article
  - - meta
    - property: og:url
      content: https://datus.ai/blog/what-is-conversational-bi/
  - - meta
    - property: og:image
      content: https://datus.ai/logo_dark.svg
  - - meta
    - name: twitter:card
      content: summary_large_image
  - - link
    - rel: canonical
      href: https://datus.ai/blog/what-is-conversational-bi/
---

# What Is Conversational BI? From Questions to Trusted Metrics

## TL;DR

**Conversational BI lets you explore business data by asking a question and refining it in plain language.** Ask Datus Agent for quarterly net revenue, then say “Only Europe.” The agent can use the conversation to work out which quarter and metric you mean. DOSI applies the shared calculation to the requested region.

“What was revenue last quarter?” is a starting point. “Only Europe” and “Which channels changed most?” turn that answer into a conversation. A useful assistant shows you which choices carried over so you can spot a change in scope before acting on a number.

## What conversational BI makes easier

Dashboards answer questions someone has already planned for. Conversational BI helps with the next question: the unexpected dip, the unfamiliar segment, or the comparison that needs a different filter.

A sales manager might start with a quarterly total, compare regions, and then look at a particular customer group. An analyst can use the same interaction to explore a result before deciding which report to build. Answers may appear as numbers, tables, charts, or short explanations.

Natural language makes asking easier. It does not automatically make the answer trustworthy. The system still needs to know whether “revenue” includes refunds, which dates to use, and which information the person asking may see.

This connection between conversation and business definitions is not new. An <a href="https://research.ibm.com/publications/conversational-bi-an-ontology-driven-conversation-system-for-business-intelligence-applications" rel="nofollow noopener">IBM research paper on conversational BI</a> describes building dialogue around an underlying business model. Today's language models make the interaction more flexible, but the need for shared meaning remains.

## Which analytics assistants handle follow-up questions?

**Datus Agent can answer follow-ups in the same conversation.** Say you ask for Q3 net revenue, narrow it to Europe, then ask “Which channels made up that total?” The word “that” refers to Europe’s Q3 net revenue. The agent keeps the metric, quarter and region in scope and asks for a breakdown by acquisition channel.

### Following up in Datus Agent

In the Datus CLI, use `/agent ask_metrics` to ask a series of questions about existing metrics. The <a href="https://docs.datus.ai/0.4/subagent/ask_metrics/" rel="noopener">AskMetrics subagent</a> looks up the metric and checks which dimensions it can use for filters and breakdowns. DOSI runs the calculation against the selected data source. If you use the <a href="https://docs.datus.ai/0.4/API/chat/" rel="noopener">Datus chat API</a>, send the next message with the same `session_id` so the agent has the earlier turns.

In the [sales example below](#what-a-useful-conversation-looks-like), the channel split should give you **$360 organic and $240 paid**. That adds up to the $600 you just saw for Europe. If you meant shipping region and the agent used customer region, correct that choice in the conversation and check which field the next answer uses.

### Following up through DOSI over MCP

You can also connect an assistant to the same semantic model through the <a href="https://dosi.datus.ai/mcp/" rel="noopener">DOSI MCP server</a>. The assistant interprets “that total” using its chat history. DOSI handles each request independently, so the assistant must include the quarter and region again when it calls `run_query`. Here are the arguments for the channel question in our example.

```json
{
  "metrics": ["net_revenue"],
  "where_sql": "period = '2026-Q3' AND customer_region = 'Europe'",
  "group_by": [{"field": "sales.channel"}],
  "include_sql": true
}
```

Drop the region from that request and the result changes to **$640 organic and $560 paid**. Both queries run successfully. Only the first answers the follow-up about Europe. With `include_sql` enabled, an analyst can inspect the executed SQL to see exactly which filter the assistant sent.

## How it differs from dashboards and agentic analytics

The distinction is about how you work with the data and who chooses the next step.

| Approach | What it does | Who guides the analysis? |
| --- | --- | --- |
| Dashboard | Shows a prepared view of business performance | The report designer and viewer |
| Text-to-SQL | Turns a question into a database query | The person asking the question |
| Conversational BI | Lets you explore through questions and follow-ups | Usually the user |
| Agentic analytics | Plans and carries out steps toward an analytical goal | The agent, within agreed limits |

With conversational BI, you might say, “Show last quarter, then filter to Europe.” With [agentic analytics](/blog/what-is-agentic-analytics/), you might ask, “Investigate why revenue fell,” and let the agent decide which regions or channels to examine.

These approaches can work together. A dashboard gives you the starting view; conversation helps you explore it; an agent can investigate a larger question. All three benefit from using the same business definitions.

## What a useful conversation looks like

Use these sample figures to check when a follow-up should keep a filter and when it should clear one. Each cell contains net revenue in USD after refunds. Region refers to the customer, and the periods are calendar quarters in 2026. We ran the underlying metric requests through DOSI 0.2.3 over MCP on DuckDB 1.5.5 using these illustrative values. The prompts below show what to ask. The results verify the queries, while each assistant’s interpretation of the prompts needs a separate test.

| Quarter | Customer region | Organic channel | Paid channel |
| --- | --- | ---: | ---: |
| Q2 | Europe | 300 | 200 |
| Q2 | North America | 250 | 250 |
| Q3 | Europe | 360 | 240 |
| Q3 | North America | 280 | 320 |

Europe and North America are the entire dataset. Assume the person asking can see both. In one conversation, try these five turns and compare each answer with the source table.

| What you ask | What should change | Expected net revenue |
| --- | --- | --- |
| “What was net revenue in Q3 2026?” | Start with July through September, all regions and channels. | $1,200 |
| “Only Europe.” | Add the customer region filter. | $600 |
| “Break that down by acquisition channel.” | Group Europe’s Q3 revenue by channel. | $360 organic + $240 paid |
| “Compare that with Q2 2026.” | Add Q2 and keep Europe and both channels. | Organic $300 → $360, paid $200 → $240 |
| “Now show the global Q3 total, all channels.” | Drop Europe, Q2 and the channel grouping. | $1,200 |

The final turn is as revealing as the first follow-up. If the assistant returns $600, it has kept a filter you explicitly cleared. If you simply say “global total” after comparing two quarters, ask it to name the period it used. That separates a missed instruction from an ambiguous question.

The quarter comparison also tells you how much each channel contributed. Organic gained $60 and paid gained $40, accounting for Europe’s $100 increase. To understand why customers spent more, you would need further evidence about traffic, orders or prices.

## Why convincing answers can still be wrong

A fluent explanation and an attractive chart are useful, but neither proves that the analysis is correct. Three problems deserve particular attention.

### The meaning changes mid-conversation

The first answer uses net revenue; the next uses gross sales. Or a regional filter disappears when you ask for a channel breakdown. Each answer may look plausible on its own, while the conversation no longer answers your question.

A [semantic layer](/blog/what-is-semantic-layer/) helps by recording shared definitions of metrics, dimensions, and relationships. The conversational application still has to select the right definition and carry your choices into the next question.

### The calculation counts the wrong thing

Suppose one order has several refund records. Combining those records carelessly can count the same order more than once. Similarly, adding customer counts from different channels may overstate the total if customers appear in more than one channel.

These are business calculation problems, even when the database accepts the query. The [text-to-SQL accuracy problem](/blog/why-text-to-sql-fails-without-a-semantic-layer/) is therefore about more than producing valid SQL: the result must measure what the user actually asked for.

### The explanation says more than the data supports

A channel contributing to a revenue decline does not prove what caused it. Weaker demand, missing data, or a reporting change might produce a similar pattern.

A useful answer separates what the data shows from what still needs investigation. It also says when the source is outdated, a list is incomplete, or access restrictions limit the result. Those details help you decide whether the answer is ready to act on.

## What a trustworthy answer should show

You should not need to read SQL to understand a business answer. A response should name the metric, dates, and important filters, then explain any limits that affect interpretation.

For the retail example, “Q3 2026 net revenue in USD, grouped by acquisition channel, filtered to customer region Europe” is much more useful than an unexplained total. Include the resolved dates, a link to the agreed metric, and when the data was last refreshed. A full quarter on the calendar does not prove that every source has finished loading.

This matters when someone copies a chart into a presentation. The context should travel with the result, so another person can see what was measured. If a correction changes the number, the system should explain whether the change came from a new filter, updated data, or a different interpretation.

## What follows you when you switch assistants?

**A shared model carries the definition of net revenue across tools. A fresh conversation needs the details of your question.** If you start a new chat in another MCP client with “Break that down by channel,” the client may have access to the same metrics and still have no idea which region or quarter you meant.

![Different applications call DOSI, which uses shared Apache Ossie definitions to query a selected database, warehouse or lakehouse.](/images/what-is-conversational-bi/dosi-shared-definitions.svg)

*Datus Agent and other clients can use the same model. Each client supplies the scope for its request.*

Try starting the new chat with “Show Q3 2026 net revenue for European customers by acquisition channel.” With the same model, data snapshot and access, you can check the result against the earlier $360 and $240. If the numbers differ, compare the metric, the filters sent to DOSI and the data each user can access.

DOSI compiles supported requests against compatible [Apache Ossie models](/apache-ossie/) into SQL for the selected data source. A team can review how refunds affect revenue in one place and use that calculation across conversations. The [semantic layer in the agent loop](/blog/semantic-layer-in-the-agent-loop/) explains how an agent discovers and queries those metrics.

## How to evaluate conversational BI

Start with questions your team already asks and answers an analyst can verify. Test a whole conversation, including follow-ups and corrections, rather than judging a single impressive demo.

Use the reference conversation above as a small acceptance test, then replace its fixture with questions and definitions from your own business. Check each turn rather than scoring only the final answer.

| Test | What should happen |
| --- | --- |
| Add “Only Europe” | Apply customer region; preserve the metric and dates |
| Ask for a channel breakdown | Preserve Europe; channel values reconcile to the total |
| Add Q2 for comparison | Apply the same definition in both periods |
| Explicitly request the global Q3 total | Remove the region filter and Q2 comparison |
| Use an ambiguous region name | Clarify the field or show the interpretation |
| Ask with a restricted identity | Enforce access; explain any limited scope |
| Share or export the answer | Retain metric, dates, filters, units, and freshness information |

Permission checks should come from the configured data platform and tools, not from a promise in the chat. If a user can see only Europe, the application must not reveal North America when asked for a global total. It should make that limitation clear instead of presenting a partial result as company-wide performance.

Also test a question the selected sources cannot answer. A helpful response identifies the missing definition or data and suggests a next step; it does not fill the gap with an unsupported number. If your team mainly needs a stable recurring report, a maintained dashboard may already be the simpler choice.

Begin with one business area and an owner for its metric definitions. Expand when the conversations are reliable, rather than assuming that connecting more tables will automatically produce better answers.

## Conclusion

Test conversational BI with a question that gets narrower and then broader. A channel breakdown should still add up to the regional total, and an explicit reset should bring back the full quarter. Try this sequence with Datus Agent or your own MCP client using a [working semantic model](/blog/semantic-model-examples/) and an answer you already know.

## Frequently asked questions

### Does DOSI remember my last question over MCP?

DOSI processes each MCP request independently. The assistant uses the conversation to decide which metric, dates and filters to send with the next request. Ask it to show the selected scope if a follow-up produces a surprising number.

### Is conversational BI the same as text-to-SQL?

No. Text-to-SQL turns a question into a database query. Conversational BI also manages follow-ups, clarifies meaning, and presents the result. It may use text-to-SQL or a semantic engine to answer the question.

### Does conversational BI replace dashboards?

Usually they serve different needs. Dashboards work well for recurring reports, while conversation helps with questions beyond the prepared view. Both should use the same metric definitions so the numbers remain comparable.

### Does conversational BI require a semantic layer?

A team can start with curated queries or existing BI models. A shared semantic layer becomes useful when several assistants need to apply the same refund policy or calculate the same revenue metric. Each assistant still needs to interpret the user’s follow-up and pass the right filters.

### Can conversational BI work across multiple data sources?

Yes, if the application supports those sources and their definitions are aligned. Supporting several sources does not necessarily mean joining them in one query. Check that dates, calculations, and data freshness are comparable before combining results.

### Is conversational BI the same as conversation analytics?

Check the intended task. Conversational BI explores business data through dialogue. Conversation analytics can mean analyzing recorded calls, chats, or support transcripts. Some vendors also use conversational analytics for BI, so the phrase alone is insufficient: compare the data being analyzed and the result the product is designed to produce.

## Related articles

- [What is agentic analytics?](/blog/what-is-agentic-analytics/) — when an agent chooses the next analytical step
- [What is a semantic layer?](/blog/what-is-semantic-layer/) — shared business definitions
- [Why text-to-SQL fails without a semantic layer](/blog/why-text-to-sql-fails-without-a-semantic-layer/) — why valid queries can give misleading answers
- [The semantic layer in the agent loop](/blog/semantic-layer-in-the-agent-loop/) — how DOSI supports deeper exploration
- [Semantic model examples](/blog/semantic-model-examples/) — inspect definitions alongside checked results
- [Datus glossary](/glossary/#conversational-bi) — the short definition and related concepts
