---
title: "Before You Create a Metric, Check What Already Exists"
description: "Learn when to reuse a metric, filter it, derive a new measure or define a separate one. Test the choice with orders, refunds and an example teams can review."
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

Every new metric gives a team another definition to maintain. If two dashboards calculate the same thing independently, a policy change reaches only the dashboards someone remembers to update. Reuse has a cost, too. If two teams need different answers and share one definition, correcting the number for one team can quietly change it for the other.

## TL;DR

Ask the requester what the existing metric would get wrong. If they want to see the same measure for a different group, reuse it with a filter or breakdown. If they need a different calculation, find out whether the approved measures already give you its ingredients. Create a separate definition when the business needs to preserve a distinct rule.

## How do you tell whether two requests mean the same thing?

Start with the decision the reader will make. Then ask the owner of the closest approved metric to finish this sentence in ordinary language: “We count ___ once per ___, include it when ___, and assign it to the period in which ___.” Compare that answer with the request. Two teams can use different words for the same calculation, or the same words for different events.

**A change in who you want to see usually belongs in the query.** If the calculation stays the same when you switch regions or group by sales channel, the metric can serve all those views. Check that the grouping field has the meaning the requester expects. A territory assigned to a salesperson can differ from the country where the customer received the order.

**A change in what counts belongs in the definition.** Ask whether both rules need to remain valid. If Finance has corrected a mistake in its only approved rule, review a revision and check the reports that depend on it. If Finance and Operations each have a legitimate use for a different rule, give each measure a clear name and owner. If the new request combines existing measures, as a rate does, reference those measures so future corrections flow through.

The quickest way to settle a disagreement is to ask both owners for one transaction they would report differently. Write down the expected answer before comparing SQL. Here is what that test looks like for a refund.

## Compare the definitions on one order

Consider a €100 sale to a customer in France on March 31. The company refunds €20 on April 2. Assume one currency, no tax and no other transactions. Ask Finance which month to restate when the refund arrives.

| Reporting rule | March | April | Two-month total |
| --- | ---: | ---: | ---: |
| Attribute the refund to the original sale | €80 | €0 | €80 |
| Recognize it when the refund settles | €100 | −€20 | €80 |

Checking the total would approve both definitions. Run the comparison by month and the difference becomes visible. Now filter either series to France. The dates and calculations stay intact. An analyst can save that filtered view without introducing a second expression that must change whenever Finance updates its policy.

“European” still deserves a question. Does it refer to the customer's billing country, the shipping destination, or the sales team's territory? A sale billed in France and delivered in the US distinguishes those meanings. Once the requester picks a field, record it with the saved view. If the approved model already offers billing country, this is a query-time choice. If the business needs a new territory assignment, review the mapping and its effective date first.

## What to inspect before proposing a new name

Start with the words the business uses, including aliases. Read each candidate's expression and source, then check its grain, time field, units, eligible orders and owner. Include pending changes in the search. Two teams may independently be halfway through reviewing the same request.

For a requested refund rate, write a tiny acceptance test. Suppose one group has €10 in refunds on €100 of sales, and a second has €90 on €300. The combined amount-based refund rate should be €100 / €400, or **25%**. Averaging the two group rates gives 20%. The expected total tells a reviewer to derive the rate from two additive amounts at the requested grain. A return *count* divided by number of orders would answer a different question and needs its own name.

A review note can fit in four lines:

```text
Request: European net sales by channel
Reuse: Finance net sales, attributed to original order date
Slice: billing country in the approved Europe grouping
Acceptance test: the March 31 French order contributes €80 to March
```

## How the Datus workflow handles a near match

The DOSI plugin's Semantic Hub authoring workflow describes how to search existing and pending definitions, compare candidates and ask the user to choose before writing a new definition. Its guidance includes using a filter, deriving a metric and keeping an independent definition. Check the plugin revision your team uses when evaluating this workflow. <a href="https://github.com/Datus-ai/dosi-plugins/pull/32" rel="nofollow noopener">Public change to the authoring workflow</a>

Try asking your coding agent, “We need European net sales. Show the nearest definitions, their date fields and any pending proposals. Let me choose before you write a file.” Check that the comparison includes the refund date. Select reuse and inspect the working tree for an unexpected new metric. Then repeat with settlement-date reporting. The resulting proposal should explain when the two measures diverge and who needs each one.

A search returning no matches only covers the models and proposals available to the current account. Ask the domain owner about aliases or restricted projects before registering another canonical name. After approval, keep a link to the chosen definition in the dashboard so the next request starts from the same place.

## Conclusion

A metric earns a separate definition when a reader can point to a transaction, period or total for which the approved metric gives the wrong business answer. Keep that distinguishing example alongside the definition. It gives the next analyst a practical test for reuse.

## Frequently asked questions

### Should every regional dashboard get its own metric?

Use the approved metric with the agreed region dimension. Review a new definition if the regional policy changes the calculation, currency treatment or eligibility rules.

### What if two measures have different names and identical totals?

Compare them at the lowest useful grain and across a boundary such as a refund, cancellation or month end. Equal totals for one period provide little evidence that two rules agree.

### Who approves a new definition?

The business owner should settle the intended meaning. A data reviewer can then check the implementation against known transactions and record the decision alongside the model.

### How do we detect a duplicate before a merge?

Include open proposals in the search. Give reviewers both expressions, groupings and a boundary-case order, so they can decide whether the difference belongs in the model or in a report filter. <a href="https://github.com/Datus-ai/dosi-plugins/pull/31" rel="nofollow noopener">Semantic Hub discovery workflow</a>

## Related articles

- [When agent memory conflicts with approved metrics](/blog/agent-memory-approved-metrics/)
- [From SQL to business metrics](/blog/sql-to-business-metrics/)
- [A reproducible DOSI semantic layer example](/blog/dosi-semantic-layer-northstar-example/)
