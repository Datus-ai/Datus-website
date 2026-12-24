---
title: "Before You Create a Metric, Check What Already Exists"
description: "Decide whether to filter, derive or create a metric. Follow a sale and its refund across month-end to see when two net sales definitions deserve separate names."
showHeroDescription: false
author: "Evan Paul"
date: 2026-12-24
lastmod: 2026-12-24
head:
  - - meta
    - name: keywords
      content: "metric reuse, semantic layer, metric definitions, derived metrics"
  - - link
    - rel: canonical
      href: https://datus.ai/blog/reuse-or-create-a-metric/
---

# Before You Create a Metric, Check What Already Exists

A new dashboard often needs a new view of a familiar number. The hard part is recognizing the request that sounds familiar but changes what the number means. Before adding a metric, ask its future reader one question: **“What would the current number lead you to do wrong?”**

Suppose the European sales lead asks for net sales by month. Finance already reports net sales. If she wants Finance’s number for her customers, a regional filter will do. If she needs to explain why the refund team was busy in April, Finance’s perfectly accurate figure could send her looking in March. Here’s how to tell which request is sitting in front of you.

## What does the team already count?

Start with the report someone actually uses. Ask Finance to show where its net sales figure comes from. A catalog search for “net sales” is useful, but the chart might be labeled “sales after refunds,” and another analyst might already have a change in review. Follow the report back to its definition and read the rule with its owner.

In this example Finance counts a sale on the order date and deducts any later refund from that same order month. The model already includes the customer’s billing country. That gives the sales lead a precise offer: “I can show you Finance’s monthly number for customers billed in Europe. When an April refund comes in for a March order, March will change. Is that what you expect?”

## Find the order that makes the difference visible

Give both teams the same receipt. A customer billed in France paid €100 on March 31. On April 2 the company refunded €20. The sales lead wants to see what the March order ultimately earned. The refund team wants to see when the money went back.

![The same €20 refund reduces March under Finance’s order-date rule and April under the settlement-date rule. Both policies leave €80 across the two months.](/images/reuse-or-create-a-metric/refund-month.svg)

A reconciliation across both months gives €80 either way. Even a reviewer with the correct grand total could approve the wrong dashboard. **The useful test is the March close.** After the refund, Finance expects €80 in March. For a report organized by settlement date, the original €100 stays in March and the €20 deduction falls in April. The two answers describe the same transaction for different decisions.

## What should you save in the model?

| What the requester actually needs | What to save | How to check it |
| --- | --- | --- |
| Finance’s monthly net sales for Europe | A view of the existing metric filtered by billing country | The French order contributes €80 to March after its refund. The same report can still show all regions when the filter is cleared. |
| The share of gross sales refunded for an order cohort | A derived rate referencing approved refund and gross sales amounts for that same cohort | With this order alone, €20 refunded on €100 sold gives 20%. When combining cohorts, divide the summed amounts. |
| Net sales with refunds deducted in the settlement month as well as Finance’s order-month figure | A separately named settlement-date definition with an owner | The refund team sees a €20 deduction in April. Finance can still reproduce its €80 March figure. |

One more possibility is worth catching in review. If Finance says **everyone** should use settlement date because the published model used the wrong field, the team has found a correction. Identify the reports that would change, agree on what happens to closed months, and revise the shared definition. Keeping both rules permanently only makes sense if someone still needs both answers.

## What would you ask the agent before it writes a metric?

In Datus Semantic Hub, the DOSI plugin guides the agent to search business terms, inspect candidate definitions and check pending additions before asking the author which approach to take. Give it the disagreement you need to resolve. <a href="https://github.com/Datus-ai/dosi-plugins/pull/32" rel="nofollow noopener">Metric reuse in the authoring workflow</a>

> Find published or proposed definitions for net sales after refunds. For each close match, show which month gets the €20 refund on our March 31 order. Can I answer the European sales lead with one of these and a billing-country filter?

If the owner confirms the Finance rule, put the approved metric and filter in the dashboard. Leave the March receipt and its expected €80 beside the review decision. The next analyst who asks “Can I reuse this?” will have both a definition to inspect and an order that can prove it.

## Related articles

- [When agent memory conflicts with approved metrics](/blog/agent-memory-approved-metrics/)
- [From SQL to business metrics](/blog/sql-to-business-metrics/)
- [A reproducible DOSI semantic layer example](/blog/dosi-semantic-layer-northstar-example/)
