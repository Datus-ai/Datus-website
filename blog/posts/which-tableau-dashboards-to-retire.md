---
title: "5 Types of Tableau Dashboards to Review Before Migration"
description: "Which Tableau dashboards can you retire before a BI migration? Find unused workbooks, hidden dependencies and duplicate reports with a downloadable inventory."
showHeroDescription: false
heroImage: "/images/which-tableau-dashboards-to-retire/cover.jpg"
heroImageAlt: "A hand files a dashboard away while its bar chart continues into a morning email."
author: "Evan Paul"
date: 2026-12-30
lastmod: 2026-12-31
head:
  - - meta
    - name: keywords
      content: "Tableau dashboards, Tableau dashboard retirement, Tableau migration checklist, BI migration, Tableau stale content"
---

# 5 Types of Tableau Dashboards to Review Before Migration

When a dashboard takes 47 seconds to load, moving to a faster platform sounds like a pretty good idea. Then someone asks how many of the 6,000 workbooks on the server anyone still opens.

That question changed the course of a proposed $6.2 million migration at AT&T, according to <a href="https://thinklytics.com/case-studies/att-tableau-rationalization" rel="nofollow noopener">Thinklytics, the consultancy that reviewed the deployment</a>. The team found 4,380 workbooks with no recorded views in a year. Even if you’ve already picked your next BI platform, it’s worth asking the same question before you pay to rebuild everything.

## TL;DR

Start with five kinds of Tableau dashboards that deserve a second look. Some can go. Others hide a calculation, a delivery deadline or a permission rule that still matters. The trick is deciding **what needs to make the trip** before you start moving it.

## The workbooks nobody opens still have work to do

An unused workbook can have a surprisingly busy night. A scheduled extract refresh still runs, reads data and writes it to disk. If that job shares a queue with the morning sales report, people waiting for the sales numbers have a reason to care about a workbook they’ve never seen.

Thinklytics used Tableau’s REST API to inspect usage, last access and extract sizes. The team gave workbook owners 30 days to flag exceptions, retired dormant workbooks and rebuilt the 40 most-used executive dashboards with optimized extracts. Thinklytics reports that average load time fell from 47 seconds to nine. AT&T could stay on its existing platform.

> “That’s when we realized we were about to spend $6 million fixing a problem we had mostly created ourselves.”
>
> — AT&T’s director of analytics engineering, quoted by Thinklytics

The year of inactivity and the month of notice were choices that team made. For your own audit, ask when someone last had a reason to open the view. A controller preparing for the next quarterly close can tell you exactly why a tab with two quiet months behind it still matters.

On Tableau Server, start with <a href="https://help.tableau.com/current/server/en-us/adminview-stale-content.htm" rel="nofollow noopener">Stale Content</a>. Its threshold ranges from 1 to 120 days. Check individual tabs in **Traffic to Views** too. A busy dispatch dashboard can keep a workbook looking healthy long after the route pilot on the next tab ended.

## The quietest dashboards can disappear from your audit

Imagine asking for a list of every dashboard, sorted by visits, and scrolling straight to the bottom. The last row says “1.” Where are the zeros?

If you started with a log of visits, they never made it onto the list.

In Tableau Cloud’s Admin Insights, start with <a href="https://help.tableau.com/current/online/en-us/adminview_insights_site_content.htm" rel="nofollow noopener">Site Content</a>. It includes the views that exist today. Then look for matching access records in **TS Events**. A left join keeps every dashboard in the inventory, even when there’s no matching visit.

Here’s the query pattern for two exported tables with simplified column names. The dates are illustrative. Check that your event history covers the entire period.

```sql
SELECT v.site_luid, v.item_id, v.item_name
FROM site_content AS v
LEFT JOIN ts_events AS e
  ON e.site_luid = v.site_luid
 AND e.item_type = v.item_type
 AND e.item_id = v.item_id
 AND e.event_type = 'Access'
 AND e.event_date >= '2026-10-02'
 AND e.event_date <  '2026-12-01'
WHERE v.item_type = 'View'
  AND v.view_type = 'Dashboard'
  AND e.event_id IS NULL;
```

Keep the dates in the join. If you move them into the `WHERE` clause, the rows with no visit date disappear again. What’s left on your shortlist is a set of views with **no recorded access in that window**. Next, find out who still gets the results.

## The most expensive feature to rebuild might be the one nobody uses

A dashboard may take minutes to copy and days to put back to work. A link points to the old server. A saved view opens on the wrong region. A filter that checks `USERNAME()` expects a login the new site no longer uses.

Tableau’s <a href="https://help.tableau.com/current/guides/migration/en-us/cloud_migration_part7.htm" rel="nofollow noopener">manual Server-to-Cloud migration checklist</a> calls out subscriptions, custom views and user or group names in row-level security rules. Check which of these your migration method carries over before estimating the rebuild.

Then ask the person using the report to show you their morning.

Suppose the dispatch lead reads a screenshot in her inbox. She skips the map and goes straight to the late orders. By seven, she needs to know which stores to call. The map could disappear tomorrow. The email couldn’t.

<figure><picture><source media="(max-width: 600px)" srcset="/images/which-tableau-dashboards-to-retire/delivery-mobile.svg"><img src="/images/which-tableau-dashboards-to-retire/delivery.svg" alt="Today a dashboard snapshot reaches the dispatch lead by email. A proposed replacement sends a short late-order list. Both paths must let the same person call the same stores by seven." loading="lazy" decoding="async"></picture><figcaption>The dispatch lead can test a smaller replacement by comparing the calls she would make from each email. Keep the old delivery running until she signs off.</figcaption></figure>

Try sending a short list to an authorized reviewer alongside the old snapshot. Would she call the same stores, on time? Could she tell a morning with no delays from a morning when the feed failed? Make sure she sees only her region. Once those checks pass, you may be able to leave the entire interactive dashboard behind.

## A failed migration check tells you what needs a closer look

Two dashboards can look identical and give different answers the moment someone clicks a filter. That’s why the most useful part of <a href="https://www.wayam.ai/customers/bi-migration" rel="nofollow noopener">Wayam AI’s account of a 1,200-dashboard migration</a> is what happened when an automated comparison failed. An analyst investigated. The owner had to confirm the replacement before the old workbook could be switched off.

Give the reviewer a question that can expose a change in meaning. If East accounts for 60% of company sales, should selecting East leave its share at 60% or take it to 100%? Both results are possible. Only the person using that number can tell you which comparison the report promised.

Have the owner [try the same filter in Tableau and the new report](/blog/tableau-to-datus-migration-validation/). If the numbers diverge, keep the original available while you trace which rows each calculation counts.

## A dozen copies can hide one rule worth keeping

Someone saves a copy of Daily Sales for the East region. Someone else moves a filter. Finance makes one small change to the formula. A year later, the migration spreadsheet lists a dozen dashboards with almost the same name.

Pick a day with a training order. Suppose the register processes a $100 customer order and a $20 training order. Operations expects to reconcile $120 of register activity. Finance expects $100 in sales. Pick an ordinary day and you’d never notice the difference.

Compare the [calculated fields behind the views](/blog/datus-tableau-plugin/) before choosing a favorite. Regional copies might collapse into a single dashboard with a filter. The training-order exception deserves its own named measure, even if the finance team is happy to give up its copy.

## A retirement checklist for the migration meeting

Put one view on each row. Give the team two decisions to make. **Do we need to rebuild this?** And **can we turn off the original today?** The dispatch lead might happily say no to both.

| What you find | What to check | What to do |
| --- | --- | --- |
| An idle workbook still refreshes | Last business cycle and shared data sources | Retire it in stages once the owner confirms the work has ended. |
| A dashboard is missing from the visit log | History coverage, subscriptions and embeds | Hold it until you know who receives the output. |
| A feature needs a manual rebuild | The action, deadline and access rules | Test a simpler delivery method with the intended user. |
| A migrated view fails a check | The first filter, measure or role that changes the answer | Keep the original running through review. |
| Several variants look alike | One transaction that should produce different totals | Consolidate copies and preserve distinct rules. |

[Download the retirement inventory (CSV)](/examples/which-tableau-dashboards-to-retire/retirement-inventory.csv). The five sample rows give you a starting point for recording evidence, sign-off and a recovery contact. Before withdrawing access, notify the people affected and test how you’d restore the report in time for its next deadline.

## How to keep both sales figures in one Datus report

Suppose Finance is happy to give up its copy of Daily Sales. At the next close, though, someone will still ask where that extra $20 went.

That’s a good reason to try the experimental [Datus Tableau plugin](/integrations/tableau/) on those two views. Select each dashboard in turn. The plugin reads its calculations and data sources without changing anything in Tableau. Datus uses the supported definitions to build a semantic model compatible with Apache Ossie.

Look for the rule that excludes training orders. If it’s missing or ambiguous, check the original with Finance before you go any further. Keep **Register activity** and **Sales** as separate metrics in the model. Now you can put them side by side in one report and ask Datus Agent a question against those same definitions.

> For [store] on November 30, show register activity and sales side by side. How much of the difference came from training orders?

In our example, Operations should see **$120**, Finance should see **$100**, and the training order should explain the full **$20** gap. If both columns say $100, check whether the sales filter ended up excluding training orders from register activity, too.

<figure><video controls playsinline preload="metadata" poster="/images/datus-tableau-plugin/tableau-plugin-demo-poster.jpg" style="width:100%;height:auto;aspect-ratio:16/9;border-radius:8px" aria-label="Tableau dashboard demo: convert to Datus in one click, explore in chat, preview a report draft, and publish it."><source src="/images/datus-tableau-plugin/tableau-plugin-demo.mp4" type="video/mp4">Your browser cannot play this video.</video><figcaption>In this 22-second Datus Studio demo, the team starts with a Jaffle Shop dashboard in Tableau, asks which store led net sales and publishes a Weekly Store Brief using the same model.</figcaption></figure>

[Try the plugin with one pair of dashboards](/blog/datus-tableau-plugin/#5.-when-to-choose-it-and-how-to-start). Use the Daily Sales row in the CSV to record a day when the totals should differ. Keep both originals available until each team has checked the numbers and access with its own account.

## Conclusion

The most interesting thing about the AT&T story is how the question changed. A team trying to make thousands of workbooks run faster ended up concentrating its effort on the 40 executive dashboards people used most.

If you had to pay to rebuild every dashboard tomorrow, **which ones would you ask for again?** For Daily Sales, you might ask for one report, two numbers and a way to explain the difference.

## Frequently asked questions

### Is 90 days without views enough to retire a Tableau dashboard?

It’s a useful reason to investigate. Check whether those days included a real opportunity to use the dashboard. For an annual review, find the prior year’s output or ask the owner to walk through the last review before deciding.

### What if the workbook owner has left?

Ask the team responsible for the business process to nominate a reviewer. Give that person a sample output, the last known audience and the next expected deadline. Keep the view on hold with a review date while ownership is unclear.

### Can I retire one dashboard in a workbook that people still use?

Yes, if you can isolate that view safely. Check shared worksheets, actions, direct links and workbook subscriptions. Test the remaining tabs and the next scheduled output on a copy before changing the published workbook.

### What should a Tableau retirement inventory include?

Record the view ID and link, owner, decision, business cycle, observed usage window, recipients, dependencies, proposed disposition, evidence, sign-off and recovery route. Give each item a next review date so unresolved questions come back to a named person.

## Related articles

- [How to convert Tableau definitions to Apache Ossie](/blog/convert-tableau-to-ossie/)
- [Where Tableau keeps business logic in its semantic layer](/blog/tableau-semantic-layer/)
