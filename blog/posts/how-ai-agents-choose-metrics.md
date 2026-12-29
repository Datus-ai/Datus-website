---
title: "How Does an AI Agent Know Which Metric to Use?"
description: "A €20 refund gives two correct answers for March net sales. See how an AI agent can choose a metric, check its reporting date, and know when to ask for help."
author: "Evan Paul"
date: 2026-12-29
lastmod: 2026-12-29
heroImage: /images/how-ai-agents-choose-metrics/cover.png
heroImageAlt: "Two receipts for the same order show March net sales of €80 by order date and €100 by activity date."
head:
  - - meta
    - name: keywords
      content: "AI agent metric selection, agent-ready metrics layer, net sales, semantic layer"
  - - link
    - rel: canonical
      href: https://datus.ai/blog/how-ai-agents-choose-metrics/
---

# How Does an AI Agent Know Which Metric to Use?

## TL;DR

Ask an analyst for March net sales on one order and you might hear “€80.” Ask the person reconciling March payments and you might hear “€100.” Both have seen the same €20 refund. What each wants to know is **which month should absorb it**.

An AI agent can choose a metric when the question or its reporting context settles that choice. Give it a definition that names the event, the date and the intended use. If two definitions still fit and the answer changes, the agent has one more question to ask before it runs the query.

## One receipt, two answers for March

Order A101 was paid on March 31 for €100. On April 2 the customer received a €20 refund. Imagine opening the report on April 3, when both events are in the ledger. You can now ask two quite different things about March.

A merchandising lead wants to know how much the March order ultimately earned. Allocate the refund to the original order date and March comes to **€80**. A payments analyst wants to reconcile activity during March. The €100 payment cleared in March and the refund belongs to April, so March comes to **€100**.

| Reporting basis | March | April | Both months |
| --- | ---: | ---: | ---: |
| Original order date | €80 | No orders in April | €80 |
| Payment or refund date | €100 | −€20 | €80 |

The empty April cell matters. Grouping the ledger by order month produces just one row, March. Showing an April zero would require a reporting calendar that fills empty months. And if someone asks what the team *knew on March 31*, there’s a third consideration. The April refund wasn’t in the ledger yet. A reporting month and an “as of” date answer different questions.

## What the agent can learn before running SQL

Pinterest’s engineering team describes making the owner, certification level and quality information for a metric available alongside its definition. People see trust information in Superset. Their analytics agent can consult certified definitions and reference queries through its metrics tooling. That suggests a good starting point for anyone turning an existing BI catalog into a source for agents. <a href="https://medium.com/pinterest-engineering/metrics-board-building-an-agent-ready-metrics-layer-2c8fefe68756" rel="nofollow noopener">Pinterest Engineering on Metrics Board</a>

Now suppose both net sales definitions have passed review. A certification can tell the agent that the payments team stands behind its €100. It still takes the date rule to explain why the merchandising lead expects €80. A useful catalog entry gives the agent enough information to distinguish the two *before* it sees either number.

In our runnable example, the two metric IDs end in the same name, `net_sales`. Each belongs to a different dataset in the semantic model. The model exposes the reporting date for each, and the metric description tells the reader where a subsequent refund lands. Both read the same ledger. You can inspect exactly what the agent would have available. [Open the semantic model](/examples/agent-metric-selection/model.yaml).

If you start from a Superset chart, look at the date field behind the month filter. A chart titled “March net sales” that groups by payment date contains a clue its title leaves out. Carry that date rule and the reference query into the metric review. Someone asking “explain this chart” has supplied context that someone opening a fresh chat hasn’t. [How Datus uses Superset chart evidence](/integrations/superset/)

## Try three questions against the same order

Open a question to see which definition fits. The amounts below come from a local DOSI run. The clarification is an example of the response to look for when evaluating an agent.

<details><summary><strong>What did March orders earn after refunds?</strong></summary>
<p>€80, using <code>by_order.net_sales</code>. “March orders” identifies the cohort. Both ledger entries point to order A101, so the April refund reduces the value assigned to March. <a href="/examples/agent-metric-selection/by_order.net_sales.json">Inspect the SQL and March row</a>.</p>
</details>

<details><summary><strong>How much did we refund in April?</strong></summary>
<p>€20 issued, using <code>by_activity.refunds_issued</code>. This question asks for the amount returned to customers. The same event contributes −€20 to April net sales. Reporting the signed net amount here would give the right magnitude with the wrong meaning. <a href="/examples/agent-metric-selection/by_activity.refunds_issued.json">Inspect the refund query and rows</a>.</p>
</details>

<details><summary><strong>What were March net sales?</strong></summary>
<p>In a fresh chat with no agreed reporting default, either definition fits. Ask one question. “Should refunds count in the month of the original order or the month the refund was issued?” If the reader chooses the second, answer “€100 in March, using payment and refund dates.” <a href="/examples/agent-metric-selection/by_activity.net_sales.json">Inspect the activity-date calculation</a>.</p>
</details>

That last exchange is also a practical acceptance test. Give your agent the model and the two ledger entries, start a fresh conversation, and ask the third question. Record the first response. A bare “€80” can pass a numeric check by luck. A response that surfaces the choice, asks about the date and uses your answer on the next turn shows you how the agent selected its metric. Repeat from inside a dashboard with a documented reporting default. There, the agent can answer directly and name the default it used.

## How to check which metric actually ran

Look at the date in the generated SQL. Both net sales queries sum the same signed euro amounts. One groups by `DATE_TRUNC('MONTH', by_order.order_date)` and the other by `DATE_TRUNC('MONTH', by_activity.event_date)`. The monthly rows separate the rules. A check against €80 across the whole period passes under either rule and tells you nothing about which one ran.

The [downloadable example](/examples/agent-metric-selection/refund-example.zip) contains the two ledger entries, the model, the SQL and rows returned for all three metrics, and a small verification script. We ran it with DOSI 0.2.3 and the DuckDB CLI 1.5.5. With those CLIs and Python 3 available, extract the files and run `python3 verify.py` in that directory. It creates a fresh temporary database and checks each monthly row, including the missing April order-month row.

## Conclusion

When you review your own agent, keep the user’s wording beside the selected metric ID, reporting date, filter and result. That gives the business owner something more useful to review than a successful SQL execution. They can say whether the agent answered the question they actually asked. [Follow a reported number back to its sources](/blog/data-lineage-ai-analytics/).

## Frequently asked questions

### Should an agent always ask which metric to use?

A dashboard with a documented definition or a question such as “refunds issued in April” can supply enough context for a direct answer. Ask for clarification when plausible interpretations remain and choosing among them changes what the reader will conclude.

### What belongs in an agent-ready metric definition?

Include a stable identifier, the business question it answers, the records it counts, its date rule and its unit. A reference transaction that falls across a month boundary makes the rule testable. Ownership, review status and data freshness help consumers decide whether to use it for the decision at hand.

### Can the same SQL aggregation give different monthly answers?

Yes. Both net sales queries sum the same signed euro amounts. Changing the date used for grouping moves the refund between months. Inspect the date expression in the SQL as well as the aggregated field. [DOSI query reference](https://dosi.datus.ai/query/)

### What if a certified metric and the user’s wording disagree?

Explain what the certified metric counts and identify the condition that differs. If the user asks for refunds *issued* in April, a metric that assigns refunds to the original order month cannot answer that question on its own. Look for the activity-date measure or ask whether the user intended the order-cohort view.

## Related articles

- [Before you create a metric, check what already exists](/blog/reuse-or-create-a-metric/)
- [Check a semantic model against the warehouse](/blog/semantic-model-validation/)
- [How Datus executes shared metric definitions](/solutions/semantic-layer/)
