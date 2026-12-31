---
title: "How to Test an AI-Generated Dashboard Before You Share It"
description: "Test an AI-generated dashboard with fixed data, independent SQL and a five-step checklist. Catch missing filters and double counting before you share it."
showHeroDescription: false
heroImage: "/images/regression-test-ai-dashboard/cover.jpg"
heroImageAlt: "A magnifying glass reveals a duplicated bar in a dashboard next to a filter control."
author: "Evan Paul"
date: 2026-12-31
lastmod: 2026-12-31
head:
  - - meta
    - name: keywords
      content: "AI-generated dashboard, dashboard testing, dashboard regression testing, SQL validation, DOSI"
---

# How to Test an AI-Generated Dashboard Before You Share It

It's Monday morning. The dashboard is ready for the sales meeting. You ask an AI agent to add a chart showing which products sold. The chart looks great. Then someone asks why the number above it went up.

That number was the one thing you didn't ask the agent to change.

Testing an AI-generated dashboard starts with a simple agreement. **What should change after this edit, and what should stay exactly the same?** Write down both answers while you still have the old version. They give you a way to catch a mistake even when every chart renders.

## TL;DR

To test an AI-generated dashboard, freeze the data and keep the last approved dashboard. Check a few totals independently, try each filter and trace unexpected changes back to individual records. Finally, read the headline as if you were the person about to act on it.

[Download the five-deal example and run both errors locally](/examples/regression-test-ai-dashboard/dashboard-check.zip). The data is synthetic. You'll see how two different edits turn a correct $160 into the same convincing $260.

<div id="save-the-version-you-already-trust" class="legacy-heading-anchor" aria-hidden="true"></div>

## What should I save before an AI agent edits a dashboard?

Save a copy of the original dashboard, its data snapshot, viewer role, time zone and active filters so both versions can be checked under identical conditions. A new sale booked between runs can look exactly like a regression.

In a <a href="https://www.theinformationlab.co.uk/community/blog/dbt-charts-first-look/" rel="nofollow noopener">first look at dbt Charts</a>, a reviewer described an AI assistant rewriting the YAML and dropping charts they'd wanted to keep. It’s a good reason to make edits in a copy.

If your dashboard lives in code, as it can in <a href="https://www.getdbt.com/blog/dbt-charts-analytics-built-for-ai-agents" rel="nofollow noopener">dbt Charts</a>, compare the files too. Look for changes to shared filters, joins and metric definitions outside the chart you requested.

For our sales meeting, the new chart should show product detail. The existing headline should still count each won opportunity once, at its full value, in the region where it closed. The sales lead signs off on that rule before anyone checks the SQL.

<div id="look-inside-the-total-that-changed" class="legacy-heading-anchor" aria-hidden="true"></div>

## Why can a dashboard total increase after adding a product chart?

Adding a product chart can break a region filter or repeat the full deal amount for every product line. To tell the two apart, inspect the deal IDs before the dashboard sums them.

Here are all the opportunities in our example. The dashboard opens on East, with December 2026 selected. A and B are the only deals that belong in the headline.

| Deal | Region | Status | Close date | Amount | Product lines |
| --- | --- | --- | --- | ---: | ---: |
| A | East | Won | Dec 1 | $100 | 2 |
| B | East | Won | Dec 31 | $60 | 1 |
| C | West | Won | Dec 18 | $100 | 1 |
| D | East | Lost | Dec 18 | $90 | 1 |
| E | East | Won | Jan 1, 2027 | $70 | 1 |

The edited tile says **$260**. Knowing that it's $100 too high gets you surprisingly little. Two deals are worth $100 each.

<figure><picture><source media="(max-width: 600px)" srcset="/images/regression-test-ai-dashboard/check-mobile.svg"><img src="/images/regression-test-ai-dashboard/check.svg" alt="East bookings should be $160. Including a West deal or counting an East deal twice both give $260." loading="lazy" decoding="async"></picture><figcaption>Two sales dashboards can be wrong by exactly the same amount. Check which deal IDs contributed to the total.</figcaption></figure>

If you see **A, B, C**, check the region filter. C belongs to West. The filter might still say East on screen even though the tile's query now includes both regions.

If you see **A, A, B**, check the join. The product chart needs two lines for A. Joining those lines to the deals table repeats the full $100 on each row. The count of distinct deals is still two, so checking that count alone would miss the error.

Keep the headline at one row per deal. If it needs a line count, summarize the lines by deal ID before joining. To show dollars by product, you'll also need line amounts or an agreed way to split the $100. A list of product names won't tell you how much each one earned.

<div id="give-the-dashboard-an-independent-answer-to-match" class="legacy-heading-anchor" aria-hidden="true"></div>

## How do I validate a dashboard metric with independent SQL?

Write a separate SQL query against the source records using the approved business rule, then compare its result with the dashboard for each filter setting. A screenshot can tell you that a number changed, but the original could have been wrong too.

```sql
select region, sum(amount) as won_bookings
from opportunities
where stage = 'won'
  and closed_on >= date '2026-12-01'
  and closed_on < date '2027-01-01'
group by region
```

The query leaves out the product table because each opportunity already carries its full value. The dates in this example are calendar dates. If your CRM stores timestamps, agree on the reporting time zone before choosing the boundaries. A sale just after midnight can fall on different dates for two offices.

If you don’t have SQL access, ask the sales lead for an approved export of the won deals, including IDs, regions and amounts. You can run the same check by grouping that export by region.

Now click through the actual dashboard. Save this table alongside the edited version and fill in what you saw.

| Action | Expected result | What to inspect if it fails |
| --- | --- | --- |
| Open December, East | $160 from A and B | D is lost. E closed in January. |
| Switch to West | $100 from C | Does the headline listen to the region control? |
| Select both regions | $260 from A, B and C | Check that each deal contributes once. |
| Return to East | $160 again | Look for a stale tile or a chart selection that stayed active. |

That $260 is correct in one view and misleading in another. A useful test always names the filter state alongside the number.

<div id="keep-the-check-for-the-next-edit" class="legacy-heading-anchor" aria-hidden="true"></div>

## How can you keep bookings consistent when AI edits a dashboard?

Keep the definition of bookings outside the chart code and have each new view request the same metric. For a single sales meeting, a saved SQL query and a short filter checklist may be all you need.

The case for a shared metric gets stronger when the sales lead asks for a weekly dashboard, a monthly report and an answer in chat. If each request generates fresh SQL, someone has to check three versions of the rule. The rule is short enough to write on the whiteboard. **Count the full value of each won deal once, in its region, by close date.**

<figure><picture><source media="(max-width: 600px)" srcset="/images/regression-test-ai-dashboard/shared-metric-mobile.svg"><img src="/images/regression-test-ai-dashboard/shared-metric.svg" alt="Three separately written bookings queries compared with a dashboard, report and chat using one shared DOSI metric." loading="lazy" decoding="async"></picture><figcaption>One definition gives the team a common number to check. The region control and the written summary still need a browser test.</figcaption></figure>

In a [Datus AI/BI workflow](/solutions/ai-bi/), a team can give the agent a reviewed metric to use across reports and dashboards. [DOSI](https://dosi.datus.ai/python/) runs that definition. The agent can change the layout or request a different grouping. Asking for dollars by product is a separate business decision, because the team still needs to decide how to allocate deals with multiple lines.

## How can I regression-test a dashboard metric with DOSI?

Save the approved bookings metric in DOSI and compare its regional results with independent SQL on a fixed dataset after each dashboard edit. The [five-deal project](/examples/regression-test-ai-dashboard/dashboard-check.zip) uses a December view in [DuckDB](https://dosi.datus.ai/connectors/duckdb/) and defines `opportunities.won_bookings` in `sales.yaml`. The metric sums the amounts on won deals.

Unzip the download, enter `dashboard-check` and run the following with Python 3.12 on macOS or Linux.

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
python check.py
```

The script checks the reference SQL against the hand-counted amounts. It then reproduces both mistakes, checks the repaired join and compares DOSI's generated query results with the reference by region. Our run with Python 3.12.14, DuckDB 1.5.6 and dosi-engine 0.2.5 returned **East $160 and West $100**.

Try the same check on one of your tiles. Pick a region with a known win, compare the displayed amount with the SQL and DOSI results, then switch regions and switch back. If both queries agree but the tile stays put, check the filter binding and cache. The script reproduces the query errors locally. Only the browser check exercises the real control.

<div id="read-the-sentence-someone-will-repeat-in-the-meeting" class="legacy-heading-anchor" aria-hidden="true"></div>

## How do I check an AI-written dashboard summary after filters change?

Switch regions and verify that the summary still matches the displayed amount, region and reporting period before sharing the dashboard.

Imagine the summary above the chart says “East booked $260 in December.” Even after you fix the tile, that sentence can survive in a text block, an exported slide or a scheduled email.

Check the axis labels and units too. If the story is written for a single view, label it with that scope. Save the reviewed version, data cutoff and reviewer's name with the result.

Before you share the link, ask the person who owns the number one last question. **If someone repeats just one sentence from this dashboard on Monday, which records would you show them to back it up?**

## Frequently asked questions

<div id="can-i-ask-the-same-agent-to-test-its-own-dashboard%3F" class="legacy-heading-anchor" aria-hidden="true"></div>

### Can the AI agent that built my dashboard test it?

Yes, if you give the agent independently verified results and ask it to show the rows behind each difference. An agent that invents both the test and the calculation can repeat the same mistaken assumption.

### How do I test a dashboard if I can't see the SQL?

Export underlying rows when available. Compare their IDs, amounts and filter scope with an approved report. If the export only contains totals, ask the owner for the records behind one tile before signing off.

<div id="should-every-number-stay-the-same-after-an-edit%3F" class="legacy-heading-anchor" aria-hidden="true"></div>

### Should every dashboard metric stay the same after a chart edit?

Only metrics outside the intended change should stay the same on a fixed snapshot. If the edit changes how bookings are defined, record the expected difference and which tiles should inherit it. Keep the old baseline until the owner approves the new one.

<div id="what-if-the-totals-match-but-the-chart-looks-different%3F" class="legacy-heading-anchor" aria-hidden="true"></div>

### Why can a dashboard chart look different when totals match?

A change in axis scale, grouping or units can change the story without changing the sum. Check for missing categories too. A monthly grouping can hide a bad week.

## Related articles

- [Who owns the data and permissions behind an HTML dashboard?](/blog/html-dashboard-data-permissions/)
- [How agents build views from shared metrics](/blog/composable-analytics-agent-built-dashboards/)
- [Compare a semantic model with an existing SQL workload](/blog/dosi-workload-check/)
- [Validate a semantic model with known answers](/blog/semantic-model-validation/)
