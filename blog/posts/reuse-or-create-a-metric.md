---
title: "Before You Create a Metric, Check What Already Exists"
description: "Learn when to reuse a metric, filter it, derive a new measure or define a separate one. Test the choice with orders, refunds and an example teams can review."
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

“Can we get European net sales?” sounds like a request for a new metric. It could be a request for a regional view of the number Finance already reports. It could also come from a team that books refunds in a different month. The dashboard label would look much the same. The maintenance commitment would be quite different.

## TL;DR

Ask for one transaction the existing metric would count differently. If the requester wants the same calculation for fewer customers, save a filtered view. If the answer combines approved measures, derive it from them. A separate definition earns its place when the business needs two distinct rules to remain valid.

## Where would the numbers first disagree?

Find the closest approved definition and ask its owner and the requester to describe what counts, in which units, and on which date. Then give them the same order. A French customer paid €100 on March 31 and received a €20 refund on April 2. For this example, there is no tax or currency conversion.

| Which rule does the report follow? | March net sales | April net sales | Across both months |
| --- | ---: | ---: | ---: |
| Apply the refund to the original sale | €80 | €0 | €80 |
| Apply the refund when it settles | €100 | −€20 | €80 |

Both reports pass a check against the two-month total. The disagreement appears only when someone closes the March books. That tells the reviewer exactly which question to take to Finance. Should a refund restate the original month, or should it appear in the settlement month?

## Which part of the request deserves its own definition?

**“Just show me Europe.”** If the requester accepts Finance’s date rule, keep that measure and filter the approved geography field. Settle what *Europe* means first. An order billed in France and shipped to the US will appear in different reports depending on whether the filter uses billing or delivery country.

**“Show refunds as a share of sales.”** This changes the calculation. If approved measures already supply the refund amount and the gross sales amount on the agreed basis, derive the rate from their totals. A €20 refund on €100 of sales is 20%. Add €300 of sales with no refund and the combined rate is €20 / €400, or **5%**. Averaging the two group percentages would report 10%. Keep that small test with the derived measure.

**“We need both monthly numbers.”** Finance might restate the order month while Operations tracks the month it pays the refund. The March comparison shows why each team needs its own time rule. Give the measures names that expose the distinction, document their owners and keep the same order as a regression test. If Finance simply found a mistake and everyone agrees on the correction, revise the existing definition and check its dependent reports.

## How can a reviewer settle the next request?

Search for business aliases and pending proposals as well as published names. In the DOSI plugin’s Semantic Hub authoring workflow, the agent can present nearby definitions before the author chooses how to proceed. Ask it to show the expression, grain and date field for the closest matches. The business owner can then decide which answer the report owes its readers. <a href="https://github.com/Datus-ai/dosi-plugins/pull/32" rel="nofollow noopener">Semantic Hub authoring workflow</a>

A useful review note for the first request fits in one sentence: “Reuse Finance net sales, filter by billing country, and confirm the March 31 French order contributes €80 to March after the April refund.” Someone reviewing a change six months later can rerun that test without finding the original requester.

## Frequently asked questions

### What if the catalog returns no matches?

Check aliases, the projects you can access and definitions currently under review. Ask the domain owner where the same business number appears on an existing report. A label on a dashboard is often the fastest route back to its underlying definition.

### Who approves a new metric?

The business owner settles the rule and the reporting purpose. The data reviewer verifies the expression against the agreed examples, including a case that distinguishes it from its nearest existing measure.

## Related articles

- [When agent memory conflicts with approved metrics](/blog/agent-memory-approved-metrics/)
- [From SQL to business metrics](/blog/sql-to-business-metrics/)
- [A reproducible DOSI semantic layer example](/blog/dosi-semantic-layer-northstar-example/)
