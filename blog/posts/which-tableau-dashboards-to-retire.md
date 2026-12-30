---
title: "Which Tableau Dashboards Should You Retire Before Migration?"
description: "Decide which Tableau dashboards to retire, consolidate or rebuild before a BI migration. Check usage, subscriptions and dependencies with a free CSV template."
showHeroDescription: false
heroImage: "/images/which-tableau-dashboards-to-retire/cover.jpg"
heroImageAlt: "A hand files a dashboard away while its bar chart continues into a morning email."
author: "Evan Paul"
date: 2026-12-30
lastmod: 2026-12-30
head:
  - - meta
    - name: keywords
      content: "Tableau dashboards, Tableau dashboard retirement, Tableau migration checklist, BI migration, Tableau stale content"
---

# Which Tableau Dashboards Should You Retire Before Migration?

You can leave a Tableau dashboard out of a BI migration when the work it supported has ended, or when someone has tested another way to do that work. Before you switch off the original, check who still receives it, which calculations other reports rely on and how you’d restore it if you missed something.

One question tends to change the migration list more than a count of recent views. **If this dashboard disappeared on Monday, who would have to do something differently?** The answer might be a manager who hasn’t opened Tableau in months.

## TL;DR

Use low traffic to pick the first dashboards to investigate. Check a full business cycle, ask the person who acts on the result and trace any scheduled delivery or shared data source. Sometimes the only thing worth rebuilding is a short list of exceptions that has to reach the right inbox by 7 a.m.

[Download the Tableau retirement inventory (CSV)](/examples/which-tableau-dashboards-to-retire/retirement-inventory.csv) to work through four sample decisions with your team. Replace the illustrative rows with your own views and keep the evidence alongside each decision.

## Which dashboards belong on the migration list?

Give each dashboard a provisional decision before anyone starts estimating the cost of rebuilding it. A team that jumps straight to estimates ends up pricing all the tabs, charts and filters someone once asked for. The person doing the work today may need only one of them.

| What you find | Decision | Evidence to request |
| --- | --- | --- |
| Someone still makes a recurring decision here and needs the interactive view. | **Keep and migrate** | A date, a named user and the steps they take in the view. |
| Another report or delivery method could cover the same job. | **Consolidate** | A side-by-side test of the exception, audience and deadline that matter. |
| The work has ended and the owner has cleared dependencies and retention requirements. | **Retire in stages** | Written sign-off, notice to affected users and a tested recovery plan. |
| The owner is missing, usage history is incomplete or a dependency is unresolved. | **Hold** | A named investigator, a specific unanswered question and a review date. |

Keep two decisions separate in your tracker. **Will we rebuild this view?** determines how much work goes into the migration. **Can we turn off the original?** depends on what’s already working in its place. A “no” on the first question can coexist with a “keep running until Friday” on the second.

## How do you find unused Tableau dashboards?

A supply chain analytics lead <a href="https://www.reddit.com/r/analytics/comments/1k0s6um/guidelines_for_when_to_remove_a_dashboard/" rel="nofollow noopener">asked other teams about their cleanup rules</a>. Their team moved dashboards to an archive after two months without a recurring viewer. Readers spotted a problem with the schedule. A quarterly report could land in the archive just as someone was about to use it again.

### On Tableau Server, go from workbook to view

Start with <a href="https://help.tableau.com/current/server/en-us/adminview-stale-content.htm" rel="nofollow noopener">Stale Content</a>. It flags workbooks and data sources by time since last access. The threshold can range from 1 to 120 days. That range controls the report, so even its longest setting tells you little about a year-end process.

Next, use the **Traffic to Views** administrative view to look at the individual views in a workbook. Imagine a workbook with a daily dispatch dashboard and a second tab for an abandoned route pilot. The daily visits keep the workbook active. A review limited to stale workbooks would never put the pilot tab on your list.

### On Tableau Cloud, start with the whole inventory

In Admin Insights, open <a href="https://help.tableau.com/current/online/en-us/adminview_insights_site_content.htm" rel="nofollow noopener">Site Content</a>. Filter to `Item Type` = View and `View Type` = Dashboard. Keep the parent workbook ID and view title. Use **TS Events** for activity and **Subscriptions** to investigate scheduled deliveries. Record the dates your history actually covers. A blank search for last December means very little if your earliest event is in March.

Start with that inventory and add activity to it. Starting with the event log drops the very views you’re trying to find. In Tableau Prep, summarize view access events by `Item ID` and `Item Type`, then left join that summary to Site Content on those fields. If you combine sites, include `Site LUID` in both the grouping and the join.

Keep subscriptions separate until you’ve counted the recipients. Suppose a dashboard has two recorded visits and three recipients. Joining each visit to each recipient gives you six rows. Count those rows as visits and a quiet dashboard suddenly looks three times as popular. Also check subscriptions to the parent workbook, which you’ll miss if you only search for the view name.

Label a missing match **“no observed activity in this window”** until you’ve checked coverage. Try the same method on a view you know was opened yesterday and one you know has a subscription. If either control fails, fix the inventory before you send the owner a retirement notice.

### How much history is enough?

Write down the last date the team would reasonably have opened the report. If the controller uses a dashboard on the first working day after a quarter closes, a review conducted on March 30 could miss the next use by just a few days. Ask to see what happened at the previous close. If your logs don’t reach that far, a saved close packet can help the controller identify the right tab.

For an incident dashboard, even a full year of history might contain no relevant event. Ask the on-call lead to use the report during a drill. Can they identify the affected region and pull up the cases they need? If the runbook already points somewhere else, try that route too. A working alternative gives you a reason to retire the old view that another month of waiting won’t.

## Follow the report all the way to the person using it

A <a href="https://help.tableau.com/current/online/en-us/subscribe_user.htm" rel="nofollow noopener">Tableau subscription</a> can put a snapshot of a view or workbook in someone’s inbox as an image or PDF. A recipient can act on that snapshot without opening the dashboard. An active schedule alone also tells you very little about whether anyone reads the email.

Suppose the dispatch lead looks at a screenshot every morning and calls stores with late orders. She never touches the map. She needs three things from the table below it — the store, the order number and the time the truck was due. She starts calling at seven.

<figure><picture><source media="(max-width: 600px)" srcset="/images/which-tableau-dashboards-to-retire/delivery-mobile.svg"><img src="/images/which-tableau-dashboards-to-retire/delivery.svg" alt="Today a dashboard snapshot reaches the dispatch lead by email. A proposed replacement sends a short late-order list. Both paths must let the same person call the same stores by seven." loading="lazy" decoding="async"></picture><figcaption>The dispatch lead can test a smaller replacement by comparing the calls she would make from each email. Keep the old delivery running until she signs off.</figcaption></figure>

Ask her to forward an approved, redacted example of the last message she acted on. Check the date shown, the region, the delivery time and the rows she picked. Now you have an acceptance test for a replacement. Send a trial list to an authorized reviewer and ask which calls they would make, including on a morning when no orders are late.

**An empty list has two meanings.** The trucks could all be on time, or the overnight feed could have failed. A useful replacement shows when the data last refreshed and distinguishes a successful run with no exceptions from a run with missing data. That small detail might matter more than every chart on the old dashboard.

### Try the replacement on three mornings

You can run this check with a copy of last week’s dispatch records and an authorized test inbox. Pick a date with known delays. Add a second date when everything arrived on time. For the third run, deliberately withhold the fresh input in the test environment.

| Input | What the lead should see | What the lead should do |
| --- | --- | --- |
| Two late orders, both for East | The two order IDs, due times and store name | Call East once about both orders |
| All trucks on time, feed current | A dated confirmation of zero exceptions | Make no calls |
| Yesterday’s feed still present | A visible stale-data warning | Verify the feed before calling stores |

On the first run, include an additional late order from a different territory. Check that it stays out of the East lead’s email. A list that reveals every region to every recipient would fail the test even if the counts looked perfect.

Then time the actual handoff. If the overnight job finishes at 6:58 and the replacement lands at 7:08, the calculation passed and the workflow failed. Keep the old subscription running until someone owns the timing fix. Enter that person’s name and the date of the next trial in the inventory.

### Look for people outside the Tableau audience list

Check embedded views in portals, links in operating procedures and recurring spreadsheet exports. Ask the team that runs the portal which URL it uses. Ask an analyst who downloads a CSV what they do with it next. A single regular viewer may be supplying an entire weekly meeting.

For a shared published data source, use <a href="https://help.tableau.com/current/online/en-us/dm_lineage.htm" rel="nofollow noopener">Tableau Catalog lineage</a> where available to find downstream workbooks. What you can see depends on permissions and coverage. Confirm gaps with an administrator, and keep a separate decision for each shared source or refresh. Removing the pilot tab gives you no reason to stop a refresh that still feeds dispatch.

## How do you tell whether two dashboards are duplicates?

Put both owners in front of a day when the underlying data gets awkward. A quiet Tuesday can make two different sales measures look interchangeable. Try a day with a training order, a return or a store that changed regions.

Take two hypothetical dashboards labeled **Daily Sales**. The operations team uses a total that includes training transactions to reconcile register activity. Finance excludes those transactions from sales. Here’s the smallest test that exposes the difference.

| Test input | Register activity | Finance sales |
| --- | ---: | ---: |
| One $100 customer order | $100 | $100 |
| The same order plus a $20 training order | $120 | $100 |

If you migrate only the more popular dashboard, one team loses a number it needs. Give the two measures distinct names and preserve the training-order flag. Then ask whether both audiences can work from one report with the appropriate access. If their permissions or tasks differ, sharing the calculations across separate views may be the simpler choice.

This is a good point to inspect the [calculated fields behind the Tableau dashboard](/blog/datus-tableau-plugin/). For a pilot, the experimental [Datus Tableau integration](/integrations/tableau/) reads the selected dashboard and its dependencies without changing Tableau. Datus can turn supported definitions into an Ossie-compatible semantic model and rebuild a report on that model.

Give the person reviewing the model both test orders and the two expected totals. Ask them to trace where the training flag is applied, then run each measure under the relevant user role. The [Tableau migration validation walkthrough](/blog/tableau-to-datus-migration-validation/) shows how to do a similar check when the difference hides in a filter. The business owners still decide which numbers need to survive.

## What goes in the retirement inventory?

Use one row per view in the [CSV template](/examples/which-tableau-dashboards-to-retire/retirement-inventory.csv). The four sample rows cover a quarterly close, a morning dispatch email, a completed route pilot and a regional view whose owner has left. Each row has room for the owner’s evidence and the next check. Store the working copy with the same care you give the source reports. A link to a restricted example usually beats a spreadsheet full of customer details.

A short owner interview can fill several columns at once. Ask the person to walk you through their last use, starting wherever they started that morning. You’ll learn different things from someone who opens a bookmarked, filtered link and someone who starts on the workbook’s home page.

- **What changed because of the number you saw?** Write down the action, the deadline and who was responsible.
- **When did the usual rule last give the wrong answer?** Keep one exception the replacement must handle.
- **Who would call you if this didn’t arrive?** Invite that person to check the proposed replacement.

A team with a hundred views can start by grouping them by owner and business process. Review the finance tabs together while the controller has the last close packet open. Record a separate outcome for each view. You may find that one tab needs to stay interactive, one can become a scheduled file and a third survives only as a link in an outdated checklist.

### What if nobody claims the view?

Suppose the regional workbook still gets a handful of visits, but the person who published it left six months ago. Ask the project lead to identify the team responsible for the underlying decision. Send them the view link and ask which of their recurring meetings uses it. Put the item on hold and assign a date to resolve ownership.

At that review, bring whatever evidence you found. A bookmarked link in the current operating procedure gives you a person to talk to. A link in a retired procedure is a lead you can close once its owner confirms the replacement. If you still can’t establish who accepts the risk of removal, escalate to the person accountable for the process. Leaving a blank owner field shouldn’t quietly decide what gets switched off.

## How to retire a dashboard without losing the way back

Consider a regional pilot that ended last spring. The pilot lead confirms the weekly review stopped, the replacement operating report covers ongoing work and nobody needs to recreate the pilot’s interactive charts. That’s enough to leave the pilot dashboard out of the rebuild estimate. Here’s how to handle the existing copy.

**Mark the exact view for retirement.** Save its link, workbook, project, owner and decision date. Check whether other tabs are still in use. Ask the owner what records must be kept and whether access to the original is required. Save the approved version and document the permissions, refreshes, connections and schedules needed to run it.

**Give people a specific way to object.** A vague “Do you still need this?” makes keeping everything the safest reply. Send the notice to the last known users, subscribers and owners of any linked tools. A message like this gets you a more useful answer.

> We plan to retire the Route Pilot view after Friday’s review. Dispatch will keep its daily report. If you still use Route Pilot, please send the date you’ll next need it, the action you take and the field you need by Thursday. Contact the BI team if you need access restored.

**Rehearse recovery before cutting access.** Have an authorized colleague recover the saved version in a restricted test location, reconnect it and reproduce a known result under an appropriate role. Check any delivery settings separately, without accidentally sending a second live report. Record who can restore service and how long it took. If recovery would take longer than the time left before the next business deadline, keep the original available.

**Check back at the next relevant event.** For dispatch, watch the next morning run. For finance, agree on a close date with the controller. When a missing dependency surfaces, restore the affected workflow, record the gap and reopen the decision. Follow your organization’s retention and deletion process for final removal.

### What counts as sign-off?

Write a decision someone else can act on. For the dispatch example, a completed entry might read like this once the trial passes.

> The East lead confirmed that both messages produced the same call list. The new email arrived before seven on each trial and flagged the missing feed. Stop the old subscription after Thursday’s run. The BI team can re-enable it before Friday’s dispatch if the new message fails.

## Conclusion

A good migration inventory tells the next analyst why each view is there. “Two views last quarter” leaves them guessing. “The controller uses this drill-down to clear exceptions on the last working day of the quarter” gives them a user, a deadline and a test. Start with the quietest dashboard whose absence you can’t yet explain.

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
