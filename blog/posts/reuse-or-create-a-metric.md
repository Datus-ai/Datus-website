---
title: "Before You Create a Metric, Check What Already Exists"
description: "Decide when to reuse, filter, derive or create a metric. Compare the Datus authoring workflow with practices at Uber and Airbnb, then test a month-end refund."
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

A metric is a promise about what a number means. Anyone who uses it should be able to change the reporting period, audience or dashboard and still rely on the same counting rule. That promise is what makes a metric worth reusing. It also tells you when reuse would be a mistake: two teams may legitimately need different rules for the decisions they make.

When a request comes in, the first job is to compare its meaning with what the team already measures. A name search gives you candidates. To decide among them, you need the definition, the business decision it serves and an owner who can explain where its rules stop applying.

## How do you decide whether two metrics mean the same thing?

First establish **what gets counted**. Identify the unit, the event that makes it eligible, the date it belongs to and the way it rolls up. Then establish **which records the reader wants to see**. A change in audience, time window or grouping can often be expressed in the query. A change in eligibility, attribution date or denominator can change the answer even when both teams look at exactly the same records.

| What differs from the approved definition? | Decision | What the team maintains |
| --- | --- | --- |
| Only the name or wording | Reuse the existing metric and record the business alias. | One calculation people can find using either term. |
| The audience, reporting window or breakdown | Apply a supported filter or dimension. Check that the metric can be evaluated at the requested grain. | The shared calculation and a report configuration. |
| A new calculation can be expressed using approved measures | Derive a measure from those inputs. Specify how the result should aggregate. | A new formula with explicit dependencies. |
| A different business rule must coexist with the original | Give it a distinct definition and owner. Document where the two rules diverge. | Two deliberately different measures. |

There is a fifth outcome worth catching. Sometimes the request exposes a mistake in the approved definition. If everyone agrees that the old rule should be retired, review a correction and identify the reports and historical periods it changes. Publishing another metric leaves future readers to discover for themselves which one to trust.

## How Datus puts the reuse decision before the edit

The DOSI plugin’s Semantic Hub authoring workflow gives an agent a useful job before it writes anything. The agent searches by business terms, inspects the definitions behind close matches and checks pending additions. It then presents the choices to the author. A helpful comparison names the precise difference in the rule and explains who would get a different answer. Merely presenting two similar metric names leaves the hard work with the requester.

The business owner decides whether that difference matters. The author can choose reuse, a query-time filter, a derivation or an independent definition, or stop there. If the choice requires a model change, it can go through merge-request review. Choosing an option in the conversation and approving a shared model change are separate decisions. This behavior is documented in the plugin’s authoring guidance. <a href="https://github.com/Datus-ai/dosi-plugins/pull/32" rel="nofollow noopener">DOSI metric reuse workflow</a>

## How other data teams keep definitions reusable

**Uber moved common variations into the query.** Its engineering team describes finding many versions of completed trips split by city and reporting interval. In uMetric, consumers can supply dimensions and filters at query time. The lesson for a smaller catalog is practical: if a regional dashboard needs its own copy of a metric just to choose a city, improve how people can slice the existing measure. <a href="https://www.uber.com/us/en/blog/umetric/" rel="nofollow noopener">Uber Engineering’s account of metric standardization</a>

**Airbnb made the same definitions available where people consume them.** Its Minerva platform takes facts and dimensions and serves aggregates to downstream applications through a shared interface. That addresses a different failure: an approved definition can exist in the catalog while reports and experiments still calculate their own versions. When reviewing a reuse request, check whether the requester’s actual tool can consume the approved measure. A catalog link alone cannot make that happen. <a href="https://medium.com/airbnb-engineering/how-airbnb-achieved-metric-consistency-at-scale-f23cc53dea70" rel="nofollow noopener">Airbnb Engineering on metric consistency</a>

## Test the decision on one refund

Suppose Sales asks for European net sales. Finance already deducts refunds from the month of the original order and its model includes billing country. On those terms, Sales can reuse Finance’s metric with a regional filter. Now Operations adds a requirement: its monthly report needs to show deductions when the money was actually refunded. Would that change be visible on the same transaction?

![A €100 March sale with a €20 April refund yields €80 over both months under either rule. Only the month that absorbs the refund changes.](/images/reuse-or-create-a-metric/refund-month.svg)

Yes. For a French order paid on March 31 and partially refunded on April 2, Finance reports €80 in March and zero in April. Operations needs €100 in March and −€20 in April. Both rules reconcile to €80 across the period. Comparing only the total would conceal the very reason Operations asked for another definition.

Take that test into the review. Ask each owner which month they expect to change, record the expected monthly amounts and link the decision to the definition. The next person who asks for “European net sales” can see which report to reuse and why the other one exists.

## Related articles

- [How an AI agent chooses between two net sales metrics](/blog/how-ai-agents-choose-metrics/)
- [When agent memory conflicts with approved metrics](/blog/agent-memory-approved-metrics/)
- [From SQL to business metrics](/blog/sql-to-business-metrics/)
- [A reproducible DOSI semantic layer example](/blog/dosi-semantic-layer-northstar-example/)
