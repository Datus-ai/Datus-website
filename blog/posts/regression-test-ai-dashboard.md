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

Save a snapshot of the data and the original dashboard. Check a few totals independently, try each filter and trace unexpected changes back to individual records. Finally, read the headline as if you were the person about to act on it.

[Download the five-deal example and run both errors locally](/examples/regression-test-ai-dashboard/dashboard-check.zip). The data is synthetic. You'll see how two different edits turn a correct $160 into the same convincing $260.

## Save the version you already trust

An edit can reach further than the chart you're looking at. In a <a href="https://www.theinformationlab.co.uk/community/blog/dbt-charts-first-look/" rel="nofollow noopener">first look at dbt Charts</a>, a reviewer described an AI assistant rewriting the YAML and dropping charts they'd wanted to keep. That's one person's experience. It suggests a useful habit for anyone who asks an agent to edit a dashboard.

Keep the original. Make the change in a copy. If your dashboard lives in code, as it can in <a href="https://www.getdbt.com/blog/dbt-charts-analytics-built-for-ai-agents" rel="nofollow noopener">dbt Charts</a>, compare the files too. Look for changes to shared filters, joins and metric definitions outside the chart you requested.

Use the **same data snapshot** for both versions. A new sale booked between runs can look exactly like a regression. Save the viewer role, time zone and active filters with the snapshot so a colleague can repeat the check.

For our sales meeting, the new chart should show product detail. The existing headline should still count each won opportunity once, at its full value, in the region where it closed. The sales lead signs off on that rule before anyone checks the SQL.

## Look inside the total that changed

Here are all the opportunities in our example. The dashboard opens on East, with December 2026 selected. A and B are the only deals that belong in the headline.

| Deal | Region | Status | Close date | Amount | Product lines |
| --- | --- | --- | --- | ---: | ---: |
| A | East | Won | Dec 1 | $100 | 2 |
| B | East | Won | Dec 31 | $60 | 1 |
| C | West | Won | Dec 18 | $100 | 1 |
| D | East | Lost | Dec 18 | $90 | 1 |
| E | East | Won | Jan 1, 2027 | $70 | 1 |

The edited tile says **$260**. Knowing that it's $100 too high gets you surprisingly little. Two deals are worth $100 each. Look at the rows feeding the calculation before the dashboard sums them.

<figure><picture><source media="(max-width: 600px)" srcset="/images/regression-test-ai-dashboard/check-mobile.svg"><img src="/images/regression-test-ai-dashboard/check.svg" alt="East bookings should be $160. Including a West deal or counting an East deal twice both give $260." loading="lazy" decoding="async"></picture><figcaption>Two sales dashboards can be wrong by exactly the same amount. Check which deal IDs contributed to the total.</figcaption></figure>

If you see **A, B, C**, check the region filter. C belongs to West. The filter might still say East on screen even though the tile's query now includes both regions.

If you see **A, A, B**, check the join. The product chart needs two lines for A. Joining those lines to the deals table repeats the full $100 on each row. The count of distinct deals is still two, so checking that count alone would miss the error.

Keep the headline at one row per deal. If it needs a line count, summarize the lines by deal ID before joining. To show dollars by product, you'll also need line amounts or an agreed way to split the $100. A list of product names won't tell you how much each one earned.

## Give the dashboard an independent answer to match

A screenshot tells you that a number changed. It can't tell you whether the old number was right. For an independent check, start with the original opportunities and the rule the sales lead agreed to. Leave the product table out of this query.

```sql
select region, sum(amount) as won_bookings
from opportunities
where stage = 'won'
  and closed_on >= date '2026-12-01'
  and closed_on < date '2027-01-01'
group by region
```

The dates in this example are calendar dates. If your CRM stores timestamps, agree on the reporting time zone before choosing the boundaries. A sale just after midnight can fall on different dates for two offices.

Now click through the actual dashboard. Save this table alongside the edited version and fill in what you saw.

| Action | Expected result | What to inspect if it fails |
| --- | --- | --- |
| Open December, East | $160 from A and B | D is lost. E closed in January. |
| Switch to West | $100 from C | Does the headline listen to the region control? |
| Select both regions | $260 from A, B and C | Check that each deal contributes once. |
| Return to East | $160 again | Look for a stale tile or a chart selection that stayed active. |

That $260 is correct in one view and misleading in another. A useful test always names the filter state alongside the number.

## Keep the check for the next edit

Once the sales lead has agreed on the metric, save the definition somewhere the next analyst or agent can reuse it. In the download, [DOSI](https://dosi.datus.ai/python/) reads `sales.yaml` and calculates `opportunities.won_bookings` by region on a [local DuckDB database](https://dosi.datus.ai/connectors/duckdb/). The December view sets the date range. The metric sums won deals.

Unzip the download, enter `dashboard-check` and run the following with Python 3.12 on macOS or Linux.

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
python check.py
```

The script checks the reference SQL against the hand-counted amounts. It then reproduces both mistakes, checks the repaired join and compares DOSI's generated query results with the reference by region. Our run with Python 3.12.14, DuckDB 1.5.6 and dosi-engine 0.2.5 returned **East $160 and West $100**.

The example tests the queries. It can't see a disconnected dropdown or a chart that cached yesterday's answer. Compare the numbers in the browser too. When you find a bug, keep the smallest set of records that would expose it next time.

## Read the sentence someone will repeat in the meeting

Imagine the summary above the chart says “East booked $260 in December.” Even after you fix the tile, that sentence can survive in a text block, an exported slide or a scheduled email.

Read the headline, axis labels, units and time period together. Change the region and watch what happens to the commentary. If the story is written for a single view, label it with that scope. Save the reviewed version, data cutoff and reviewer's name with the result.

Before you share the link, ask the person who owns the number one last question. **If someone repeats just one sentence from this dashboard on Monday, which records would you show them to back it up?**

## Frequently asked questions

### Can I ask the same agent to test its own dashboard?

Yes. Give it the expected results and ask for the records behind each difference. If the agent invents the test and the calculation from the same assumption, both can agree on the wrong answer.

### How do I test a dashboard if I can't see the SQL?

Export underlying rows when available. Compare their IDs, amounts and filter scope with an approved report. If the export only contains totals, ask the owner for the records behind one tile before signing off.

### Should every number stay the same after an edit?

Only the ones outside the agreed change. If the change is a new definition of bookings, record the expected difference and which tiles should inherit it. Keep the old baseline until the owner approves the new one.

### What if the totals match but the chart looks different?

Check the axis baseline, grouping, missing categories and units. A new date grouping can hide a bad week even while the monthly sum stays correct.

## Related articles

- [Who owns the data and permissions behind an HTML dashboard?](/blog/html-dashboard-data-permissions/)
- [How agents build views from shared metrics](/blog/composable-analytics-agent-built-dashboards/)
- [Compare a semantic model with an existing SQL workload](/blog/dosi-workload-check/)
- [Validate a semantic model with known answers](/blog/semantic-model-validation/)
