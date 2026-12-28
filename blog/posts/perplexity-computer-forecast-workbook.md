---
title: "Edit a Forecast in Excel and Resume Analysis in Perplexity"
description: "Edit a Perplexity Computer workbook in Excel or Google Sheets, return the new version, and check how much of a forecast change comes from the revised rate."
author: "Evan Paul"
date: 2026-12-28
lastmod: 2026-12-28
useExactTitle: true
heroImage: "/images/perplexity-computer-forecast-workbook/renewal-forecast.png"
heroImageAlt: "Illustrative forecast rising from $80,000 to $85,000 after a rate change and to $102,000 when February contracts are included."
head:
  - - meta
    - name: keywords
      content: "Perplexity Computer, edit workbook in Excel, edit workbook in Google Sheets, forecast variance, renewal forecast"
  - - meta
    - property: og:title
      content: "Edit a Forecast in Excel and Resume Analysis in Perplexity"
  - - meta
    - property: og:description
      content: "Edit a Perplexity Computer workbook in Excel or Google Sheets, return the new version, and check how much of a forecast change comes from the revised rate."
  - - meta
    - property: og:type
      content: article
  - - meta
    - property: og:url
      content: https://datus.ai/blog/perplexity-computer-forecast-workbook/
  - - meta
    - property: og:image
      content: https://datus.ai/images/perplexity-computer-forecast-workbook/renewal-forecast.png
  - - meta
    - name: twitter:card
      content: summary_large_image
  - - link
    - rel: canonical
      href: https://datus.ai/blog/perplexity-computer-forecast-workbook/
---

# Edit a Forecast in Excel and Resume Analysis in Perplexity

## TL;DR

**Open the workbook from Perplexity Computer, edit it in Excel or Google Sheets, then return to Computer and click Finish editing.** In the same session, ask Computer to compare the new version with the original and recalculate the forecast on the same contracts. In the January example below, the workbook gains $22,000. Only $5,000 of that belongs in the January forecast. You can reproduce the arithmetic with the sample inputs. The editing steps come from Perplexity’s documentation, and the example uses fictional contracts.

<aside class="forecast-kit" id="forecast-starter-kit" aria-labelledby="forecast-kit-title">
<div class="forecast-kit__content">
<strong id="forecast-kit-title">Try the January renewal forecast</strong>
<p>Start with 120 fictional contracts in Excel. Edit the renewal rate, then use the included DOSI model to check which contracts belong in January.</p>
<div class="forecast-kit__actions">
<a class="forecast-kit__download" href="/examples/perplexity-forecast-workbook/forecast-starter.zip" download>Download the starter kit <span aria-hidden="true">↓</span></a>
<a class="forecast-kit__open" href="https://www.perplexity.ai/computer" target="_blank" rel="nofollow noopener noreferrer">Open Perplexity Computer <span aria-hidden="true">↗</span></a>
</div>
</div>
<div class="forecast-kit__art" aria-hidden="true"><i></i><i></i><i></i></div>
</aside>

## How to edit the workbook and resume the analysis

If you downloaded the kit, unzip it and attach <code>january-renewals.xlsx</code> in Computer on the web. Ask it to create an editable workbook preserving the Forecast and Contracts sheets and their formulas. Check that Forecast!B6 shows $80,000. If you already have a Computer workbook, open it in its original session. For Google Sheets, connect Google Drive. For Excel, connect Microsoft 365. Perplexity describes the external copy, the return action and the version menu in its <a href="https://www.perplexity.ai/help-center/en/articles/2026102801-what-are-artifacts" rel="nofollow noopener">artifact editing guide</a>.

1. **Establish the baseline.** Open the workbook in Computer. Record its version, forecast total, renewal rate and count of distinct eligible contract IDs. Note the cell containing the total. For this exercise the baseline is 100 January contracts at 80%, worth $80,000 in expected renewals.
2. **Open the same workbook in your editor.** Use **Edit in Excel** or **Edit in Google Sheets** in the artifact header. You can also choose the editor from the arrow beside **Edit**. Perplexity opens a temporary copy in OneDrive or Google Drive.
3. **Make the planning edit.** In the assumptions tab, change the renewal rate from 80% to 85%. Add a note such as “Revised after January renewal calls.” Check the total before leaving the editor. If the rate is the only change, you should see $85,000.
4. **Return the edit to Computer.** Switch back to Perplexity and click **Finish editing**. Click the version number beside the workbook name and verify that you can select both drafts. On the returned version, check for the 85% input and the note you just added.
5. **Continue in the same session.** Ask a follow-up question using the two version numbers you see. Request the contract count, the total and the formula behind it for each version. If Computer cannot inspect an earlier formula, select that version yourself, click the total cell in the workbook viewer and supply the formula before drawing a conclusion.

## When an agent reopens the forecast, what still counts?

When a forecast goes up after someone edits a workbook, the first question at the planning meeting is usually “What changed?” The analyst who made the edit might remember raising the renewal rate. The agent picking up the workbook needs one more piece of information before it can explain the increase. Which contracts did that rate apply to, and did both versions count the same ones?

On December 22, 2026, Perplexity announced that someone working in Computer on the web could open a workbook in Google Sheets or Excel, edit it, and select **Finish editing**. Computer saves the result as a new version in the same session, where earlier drafts remain available. The announcement covers all Computer web users with the relevant account connected. For spreadsheets, that means Google Drive or Microsoft 365. <a href="https://www.perplexity.ai/changelog/perplexity-for-engineering-gemini-helium-and-editing-in-google-workspace-and-office" rel="nofollow noopener">Perplexity release notes</a>

That history gives the team two versions to compare. Interpreting the difference takes a metric definition and a scenario assumption. The definition says what the business has agreed to count. The assumption captures a judgment about what will happen to that population. A planner should be able to revise a judgment about customers while everyone at the meeting can still tell which customers the forecast covers.

At Datus, our view is that the agent should be able to look up the metric definition. For a forecast, we would put the eligibility rule, date field, and unit in a shared definition, then reference it on the workbook’s assumptions tab. The planner can record the rate there with a sentence explaining the revision. That gives the next analyst enough information to check whether a formula still implements the rule. [Datus semantic layer integrations](/integrations/)

## Where did the extra $22,000 come from?

Here is a deliberate second edit you can use to test the review. The figures below are a worked example. They were calculated independently of Perplexity.

Suppose Finance forecasts the value of contracts expected to renew in January. Its rule counts each contract once, in the month of its contractual renewal date. Exactly 100 contracts are due in January, each worth $1,000 for the renewal term. At an assumed 80% renewal rate, the forecast is 100 × $1,000 × 0.80 = $80,000.

After customer calls, the planner raises the rate to 85% in Excel. With the January population held fixed, the forecast should reach $85,000. But the returned workbook shows $102,000. Its formula now includes 20 February contracts from the rows below the January list. A reviewer can reproduce the total with 120 × $1,000 × 0.85. Of the $22,000 increase, the revised outlook explains $5,000. Applying the new rate to the February rows explains the other $17,000.

### Reproduce both totals in a sheet

Create a tab named `Contracts` with the headers `contract_id`, `renewal_date` and `term_value_usd` in columns A through C. Give each row a different contract ID. In rows 2–101 enter January 15, 2027 as a date and 1000 as the value. In rows 102–121 enter February 15, 2027 and 1000. Put the renewal rate in `Assumptions!B2` and the following formula in an empty summary cell.

```excel
=SUMIFS(Contracts!C2:C121,Contracts!B2:B121,">="&DATE(2027,1,1),Contracts!B2:B121,"<"&DATE(2027,2,1))*Assumptions!B2
```

Both <a href="https://support.microsoft.com/en-gb/excel/functions/sumifs-function" rel="nofollow noopener">Excel</a> and <a href="https://support.google.com/docs/answer/3238496?hl=en" rel="nofollow noopener">Google Sheets</a> document this argument order for `SUMIFS`. The formula sums term values for dates from January 1 up to the start of February. It assumes one row per contract. If a contract ID occurs twice, resolve the duplicate before using the total.

| Calculation | Contracts | Rate | Expected renewal value |
| --- | ---: | ---: | ---: |
| Original January forecast | 100 | 80% | $80,000 |
| January with the revised assumption | 100 | 85% | $85,000 |
| January and February with the revised assumption | 120 | 85% | $102,000 |

To reproduce the third row, change the exclusive upper bound to `DATE(2027,3,1)` with the rate at 85%. Compare the first two rows to measure the rate change on January alone. Then compare the last two to measure the extra contracts at the revised rate. That order matters because the February contracts also receive the higher rate.

### Check the January forecast with DOSI

Which total would Finance get from its contract records? Use the same snapshot that fed the original workbook. Count each contract once, assign it to the month of its contractual renewal date, and sum its term value in USD. Keep the planner’s renewal rate as a separate input.

We ran this check locally with DOSI 0.2.3 and DuckDB on the 120 fictional contracts above. To repeat it, save the [renewal model](/examples/perplexity-forecast-workbook/renewals.yaml) and [contract fixture](/examples/perplexity-forecast-workbook/contracts.sql) in an empty directory. Run these commands there with the DuckDB and DOSI CLIs installed.

```sh
duckdb forecast.duckdb < contracts.sql
dosi query --model renewals.yaml --db forecast.duckdb \
  --metrics eligible_contracts,eligible_value \
  --start-time 2027-01-01 --end-time 2027-02-01 --execute
```

DOSI returned **100 contracts worth $100,000**. The end date is exclusive. Repeat the query with `--end-time 2027-03-01` to include February, and it returns **120 contracts worth $120,000**. Applying the planner’s 85% rate to the January total gives **$85,000**. The extra $20,000 of February contract value explains the remaining **$17,000** in the edited workbook at that rate.

Paste the January result into the same Perplexity session as the returned workbook and ask:

> Finance counts each contract once in its contractual renewal month. Our January check returned 100 contracts worth $100,000 before applying the renewal rate. Compare that with the version I just returned. Which contract IDs counted in its forecast fall outside January? Show their renewal dates, term values and the sheet or cells you used. At 85%, how much did those rows add, and what January forecast should I report? Flag any rows you cannot verify.

## Follow-up questions to paste into Computer

**Start with the evidence.** This question works even when you do not know which cell changed.

> Compare the workbook version I just returned with the version immediately before my edit. Which versions did you inspect? For each, show the renewal rate, date window, distinct contract count, sum of eligible term values and forecast total. Cite the sheet and cell or range behind each number. Flag anything you cannot inspect.

**Isolate the planner’s decision.** Use this once you have identified the two rate inputs and the original contract population.

> Apply the new renewal rate to the original January contract IDs and their original term values. How much does that change the forecast? Reconcile the rest of the difference to added or removed IDs, changed term values or formulas. List any unexplained dollars separately.

**Prepare the meeting note.** Once you have checked the formulas, ask for an answer Finance can use.

> What January forecast should Finance report if the approved rule still counts each contract once in its contractual renewal month? Give the original total, revised January total and reason for the change. Show the two-month scenario separately if relevant, and flag any decision the planner still needs to make.

## Conclusion

The agent can now give Finance an answer it can act on. Keep the planner’s 85% assumption, restore the January date filter, and report $85,000. If the planner intended to include February, label the result as a two-month forecast and compare it with a two-month baseline. Either way, the person reading the forecast can trace the decision from a customer conversation to a changed assumption to the dollars on the page.

## Frequently asked questions

### Where do I click Finish editing?

Return to Perplexity after making your change in Excel or Google Sheets. Click **Finish editing** there, then use the version number beside the artifact name to check the returned workbook. The revised assumption and your edit note give you two quick checks that you are looking at the intended copy.

### What if I want to throw away a trial edit?

Return to Perplexity, choose **Discard** and confirm **Discard changes**. Perplexity’s editing guide says this removes the temporary copy. If you already finished the edit, the earlier draft is available from **Select version**.

### Is comparing the two totals enough?

Two totals tell you the size of a change. To attribute it, you also need the eligible contract IDs and their values. Even matching row counts can hide a substitution, such as one January contract dropping out and a February contract taking its place.

### Did Computer produce the $102,000 result in a live session?

We calculated it from the 120 fictional contracts and the 85% assumption. The walkthrough uses Perplexity’s documented editing workflow. The questions are prompts to try with your own workbook, and the figures in the table are expected results for the sample inputs.

## Related articles

- [When Agent Memory Conflicts with Approved Metrics](/blog/agent-memory-approved-metrics/) follows a change in a business rule through to an existing report.
- [How AI Agents Validate Business Rules Before Acting](/blog/validate-business-rules-ai-agents/) examines what an agent can check before relying on a rule.
- [What Is a Semantic Layer?](/blog/what-is-semantic-layer/) explains how teams share metric definitions across tools.
