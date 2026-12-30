---
title: "Migrating from Tableau to Datus: Can You Trust the Numbers?"
description: "Follow one store sales metric from Tableau to Datus. Check calculation dependencies, date filters and row access, then reuse the reviewed model in an AI report."
heroImage: "/images/tableau-to-datus-migration-validation/store-share.jpg"
heroImageAlt: "A magnifying glass compares two equal sales totals with different store shares."
author: "Evan Paul"
date: 2026-12-30
lastmod: 2026-12-30
head:
  - - meta
    - name: keywords
      content: "Tableau to Datus migration, Tableau dashboard validation, Tableau calculated fields, dashboard reconciliation"
---

# Migrating from Tableau to Datus: Can You Trust the Numbers?

A store manager opens a rebuilt dashboard and sees that East accounted for 60% of yesterday’s net sales. She clicks **East** and the share jumps to 100%. Has she found a bug? That depends on what the original Tableau worksheet promised. “Share of all stores” and “share of the stores on screen” look identical until someone touches the filter.

That is the question worth asking when **migrating from Tableau to Datus**. In a <a href="https://www.linkedin.com/feed/update/urn:li:activity:7543818738463305729/" rel="nofollow noopener">discussion about BI migration</a>, analyst Collins Ehigiegba raised the issue of what happens to years of measures, time calculations and access rules when a formula cannot be translated. He posed an evaluation question. Here is how a Tableau team can answer it for one of its own dashboards.

## TL;DR

The [Datus Tableau integration](/integrations/tableau/) reads a selected Tableau Cloud or Server dashboard and its dependencies. The supported definitions feed an Ossie-compatible semantic model. Datus uses the model to rebuild a report or dashboard, while the original stays available for comparison. Start with one question the owner can answer from memory. Keep the source result, the corresponding model revision and a test that would catch a plausible wrong answer. For store share, that test changes the date, the visible stores and the identity of the viewer.

The short Studio demo shows why a team would do this work. A Jaffle Shop dashboard becomes a Datus dashboard. A user asks which store led net sales, then creates a Weekly Store Brief. The worked example below uses five separate, synthetic receipt rows so you can inspect the arithmetic yourself.

<figure><video controls playsinline preload="metadata" poster="/images/datus-tableau-plugin/tableau-plugin-demo-poster.jpg" style="width:100%;height:auto;aspect-ratio:16/9" aria-label="Datus Studio demo showing a Jaffle Shop Tableau dashboard, a question about net sales and a Weekly Store Brief."><source src="/images/datus-tableau-plugin/tableau-plugin-demo.mp4" type="video/mp4"></video><figcaption>The 22-second Jaffle Shop demo follows a dashboard into a team report. The test below examines the meaning of one metric along that path.</figcaption></figure>

## 1. Find the formulas the worksheet actually uses

Ask for the worksheet behind the number people quote in meetings. A workbook may contain old pilots, retired calculations and several fields called Sales. Migrating every field in alphabetical order gives yesterday’s experiments the same priority as the numbers used to close the books. Start at the mark, shelf or filter that uses the field, and follow the references upstream.

A [test in the Tableau plugin](https://github.com/Datus-ai/Datus-Plugins/blob/30c3f1af08e5af9d1b1c8d395bbd8abaf91f6849/datus-tableau-plugin/tests/test_calculation_dependencies.py) shows why. One worksheet uses a local field whose formula is just `[Scaled] + 1`. The referenced sales field doubles another field. Follow that reference and you finally reach `{FIXED : SUM([Amount])}`. Someone reviewing only the first line might approve ordinary addition and miss the fixed total underneath. Another data source has a field with the same name and a different definition. Picking by name would give this worksheet the wrong calculation.

The plugin follows the worksheet’s references and flags the affected chart for review. In the same fixture, a local definition contains `TOTAL(SUM([Amount]))`, but no binding in the worksheet uses it. Its presence alone does not hold up that view. For a team with hundreds of inherited measures, the distinction pays off immediately. The owner gets a short list of decisions attached to charts people use. The [plugin guide](/blog/datus-tableau-plugin/) includes the field inventory and explains how to inspect a source snapshot.

## 2. Give one difficult metric an explicit denominator

Take store share. In another workbook fixture, the plugin encounters `SUM([Amount]) / TOTAL(SUM([Amount]))`. The table calculation depends on which marks belong to the calculation and how the sheet partitions them. The plugin flags it. A green check on a plain sales chart in the same workbook does not clear this one.

Here is a useful question for its owner: “If East has 60 in net sales and West has 40, what should East show when I select it?” Suppose finance wants **60% of company sales for the selected day**, and authorized headquarters staff may see the company denominator. Write that decision in the model review. Another dashboard might legitimately want 100% of the visible selection. It would need a different definition or label. Tableau’s <a href="https://help.tableau.com/current/pro/desktop/en-us/order_of_operations.htm" rel="nofollow noopener">order of operations</a> explains why changing the kind of filter can change the answer even when the formula text stays the same.

Once the owner has chosen the rule, DOSI can express a numerator at store level and a denominator at a broader level of detail. In the model linked below, `net_sales` sums the signed receipts. With store as the grouping, `exclude(net_sales)` supplies the total over the stores in the query population. A third metric divides the two. The date predicate limits both sums. Restrict the input to East before either sum, though, and the denominator will shrink too. A dashboard that promises a company share must preserve that population when displaying one store. The [DOSI LOD guide](/blog/dosi-datus-agent-level-of-detail/) explains the grouping behavior.

### Try the five-receipt test

On December 31, East sold 80 and recorded a return of 20. West sold 40. On January 1, East sold 30 and West sold 70. Both days add up to 100. That small coincidence makes this a good migration test. A dashboard could show yesterday’s numbers under today’s date and still pass a check on the company total.

| Selected day | Store | Net sales | All-store net sales | Store share |
| --- | --- | ---: | ---: | ---: |
| December 31, 2025 | East | 60 | 100 | 60% |
| December 31, 2025 | West | 40 | 100 | 40% |
| January 1, 2026 | East | 30 | 100 | 30% |
| January 1, 2026 | West | 70 | 100 | 70% |

These are executed DOSI results checked against an independent DuckDB aggregation. The model was hand-authored to express the agreed rule. We ran DOSI 0.2.3 and the DuckDB CLI 1.5.5 locally. To reproduce the check, save the [five receipts](/examples/tableau-to-datus/receipts.sql) and the [complete semantic model](/examples/tableau-to-datus/store-share.yaml) in an empty directory. Run the December query and repeat with January 1. The [generated December SQL](/examples/tableau-to-datus/december-check.sql) shows the store-level aggregation and the separate denominator.

```sh
duckdb pilot.duckdb < receipts.sql
dosi query --model store-share.yaml --dialect duckdb \
  --metrics net_sales,total_sales,store_share --group-by receipts.store \
  --where "receipts.sale_day = '2025-12-31'" --order receipts.store \
  --execute --db pilot.duckdb
```

For a real migration, export the same two slices from the original Tableau view and hold the data snapshot constant. Keep a copy of the source result alongside the target result. If a refund lands in the warehouse overnight, a workbook extract from yesterday and a live dashboard from today can reasonably disagree. Fixing a formula to hide that difference would introduce a new error. Record the extract time and the date field the worksheet actually uses before investigating the arithmetic.

## 3. Test the moments when a familiar number changes meaning

The year boundary in the receipt test makes a stale day easy to spot. It also invites a harder question: what did the original dashboard mean by “this year”? A retailer’s trading year can open on a different day from the calendar year. Ask the owner for the first date of the trading year and an example from the last closed period. Compare the same store on the day before and the day after that boundary. An answer that matches throughout December can still reset on the wrong January date.

For a rolling share, ask how the total is calculated across days. Reusing the daily percentage and averaging it makes quiet days count as much as busy ones. Imagine a third day when East has 9 of the company’s 10 in net sales. Across that day and December 31, East has 69 of 110, or about 62.7%. Averaging 90% and 60% would produce 75%. Both results are easy to implement. Writing the two numbers next to each other gives finance a concrete way to choose. DOSI supports rolling, cumulative and period-comparison metrics through its [window definitions](https://dosi.datus.ai/datus-extensions/). The business calendar and the aggregation rule still need an owner.

Record what the viewer actually did in Tableau as well. Opening the dashboard on its saved defaults, clicking a store mark, and changing a date selector can trigger different behavior. Give the person reviewing the Datus report the same sequence. If a selection changes the denominator in one product and only hides rows in the other, identical screenshots of the opening state will have concealed the most important difference.

## 4. Check what a store manager can learn from the result

The word “all” in “all-store net sales” has a security implication. An East manager who sees 60 in sales and a 60% share can infer that the company made 100. Removing West’s row from the page would still expose that total. The business owner and access owner should decide whether the inference is acceptable before sharing this metric. A group allowed to see its own receipts might have a different entitlement to company benchmarks.

Use a headquarters identity and an East-only identity to open the rebuilt artifact. Record which rows, totals and drill-downs each is allowed to see. If the policy restricts both the other store and the company denominator, check that the manager cannot obtain them from the report, an underlying query or an Agent follow-up. If the company publishes the benchmark internally, write down that exception so a later reviewer knows why the total is visible. The same receipts support either decision.

The Tableau plugin’s read-only connection protects the source workbook during a pilot. It does not establish that the destination enforces equivalent row access. Configure the target policy, test as each viewer and retain the observed results. Permission to open a Datus report and permission to query a particular store’s rows are two separate checks. The [guide to data permissions in HTML dashboards](/blog/html-dashboard-data-permissions/) explains why checking the published artifact matters. Our receipt example uses a local database without user policies, so this part needs evidence from your environment.

## 5. Decide when the old view can retire

Pick the person who can approve the number and give them one page of evidence. For store share, it should say which worksheet supplied the baseline, whether refunds reduce sales, which calendar applies, which stores belong in the denominator and who can see it. Attach the two exports, the tested model revision and the owner’s decision on any mismatch. An unresolved calculation with no affected consumer can wait. One that changes the store ranking should keep that worksheet in parallel use.

When a difference shows up, write down the smallest action that reproduces it. “East shows 100% after I select its mark on the December view” gives a reviewer both the symptom and the population to inspect. “Sales look wrong” forces somebody else to rediscover the test. Keep the original workbook available until the owner has tried the action on both sides and can explain the outcome. This is particularly helpful when a once-accidental workbook behavior has become something a team depends on.

## Conclusion

Ask the same business question in a second place. In the receipt example the expected leader changes from East to West overnight. Ask the Agent which store led on each date, under the appropriate identity, and compare its answer with the signed-off dashboard. Have the Weekly Store Brief use the same reviewed metric. That second use is the return on the migration work: next week’s report can inherit the team’s decision about refunds, grain and the denominator, instead of asking another analyst to reconstruct it.

## Frequently asked questions

### What happens to Tableau calculations Datus cannot translate?

The plugin records coverage gaps and can block the charts that depend on those calculations. Trace the source dependency, agree on its intended behavior, model a supported equivalent and compare results before signing off on that chart.

### Can I keep using the Tableau dashboard during the pilot?

Yes. The Datus integration reads the selected source on Tableau Cloud or Server. Keep the original available while the team tests the rebuilt Datus artifact against the same dates, identities and filters.

### Does a dashboard migration automatically preserve row-level security?

Verify each destination identity against an explicit access policy. Include totals, drill-downs and Agent queries in the test. An aggregate can disclose information even when another store’s rows are hidden.

### What is the first dashboard worth migrating?

If you’re starting with a long inventory, first [decide which Tableau dashboards can retire](/blog/which-tableau-dashboards-to-retire/). Choose one with a named owner, a recurring business question, and an answer you can check on at least two dates. A familiar report with one tricky measure makes a better first pilot than a workbook nobody is prepared to sign off.

## Related articles

- [Datus Tableau plugin walkthrough and calculation inventory](/blog/datus-tableau-plugin/)
- [How DOSI models metrics at different levels of detail](/blog/dosi-datus-agent-level-of-detail/)
- [Tableau semantic layer and workbook calculations](/blog/tableau-semantic-layer/)
