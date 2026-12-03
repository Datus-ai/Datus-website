---
title: "SQL and Python for AI Data Analysis: A Practical Workflow"
description: "Combine SQL and Python for AI data analysis: preserve shared metrics, export complete results, compare store refund rates, and build a report you can check."
author: "Evan Paul"
date: "2026-12-02"
lastmod: "2026-12-02"
heroImage: "/images/sql-python-ai-analysis-workflow/cover.jpg"
heroImageAlt: "Query once, analyze deeper: a store refund review connects SQL and Python to a checked analytical result"
head:
  - - meta
    - name: keywords
      content: "SQL and Python for data analysis, SQL Python workflow, AI data analysis workflow, tools for combining SQL and Python in data analysis workflows, shared metrics, HTML reports"
  - - link
    - rel: canonical
      href: https://datus.ai/blog/sql-python-ai-analysis-workflow/
---

# SQL and Python for AI Data Analysis: A Practical Workflow

## TL;DR

Use SQL or a semantic engine to produce a well-defined dataset, Python to analyze it, and an Agent to help organize the work. Keep the full results, calculation rules and checks connected so the final report can be reproduced.

## Why SQL and Python belong in the same workflow

**A SQL and Python data analysis workflow uses database queries to select and aggregate the intended data, then Python to perform further checks, statistical analysis or presentation.** An AI Agent can help coordinate these tasks. The useful handoff is an explicit dataset with a known meaning, rather than a number copied from chat.

Consider a retail operations manager asking which stores have unusually high refund rates. SQL can count eligible orders and refunded orders. Python can check the counts, calculate intervals and build a comparison. Neither tool can decide what the company means by a refund without a definition. An Agent also needs to know whether the question concerns order counts, refunded amounts or returned products.

This guide follows a synthetic Northstar example through that handoff. The downloadable Python example actually runs on the supplied fixture. The surrounding Datus workflow describes documented capabilities and the configuration they require; it is not a recording of a live Studio session. The purpose is to make the calculation and its limits inspectable before the result becomes a business recommendation.

## Give SQL, Python and the Agent different responsibilities

SQL belongs close to the data when the task involves selection, joins and aggregation. Python is useful when a bounded result needs additional processing, a statistical method or a particular output format. The Agent can help connect the question to those operations and explain their results. Keeping these responsibilities explicit makes it easier to identify where an error entered the analysis.

| Component | Responsibility in this example | What to check |
| --- | --- | --- |
| Reviewed metric or SQL | Define eligible orders and count refunded orders per store | Population, refund policy, grain and permissions |
| Complete result file | Carry the selected dataset into analysis | Completion, columns, row counts and source identity |
| Python | Validate counts, compute rates and intervals, render results | Script, inputs, assumptions and numerical output |
| Agent | Help plan the work and communicate the evidence | Tool results support the narrative |
| Reviewer | Decide what the finding justifies | Statistical limits, business context and next action |

These are complementary responsibilities, not a requirement to move every calculation into Python. If the database already returns the required answer, an additional script may add maintenance without improving the result. Likewise, an exploratory notebook can be appropriate for an analyst who already understands the data. Introduce the extra layer because the question needs it, and preserve a clear boundary between an accepted business metric and an experimental calculation.

<figure><picture><source media="(max-width: 600px)" srcset="/images/sql-python-ai-analysis-workflow/workflow-mobile.svg"><img src="/images/sql-python-ai-analysis-workflow/workflow.svg" alt="A reviewed query produces a complete result file; Python checks and analyzes it, and the checked output feeds a report" loading="lazy" decoding="async"></picture></figure>

The distinction also helps when a team adopts a [semantic layer](/blog/what-is-semantic-layer/). Python can consume a defined measure without becoming a second place where the business formula is independently maintained. If an analyst needs a different interpretation, name it as a separate analysis. Do not silently redefine a familiar metric midway through the workflow.

## Define the refund question before collecting data

For this example, refund rate means **the share of eligible orders with at least one refund within 30 days of delivery**. Count each order once, even if it has multiple refund events. This is a binary order outcome, not the amount refunded divided by revenue. Those two measures can move differently and support different operational questions.

Use a delivered-order cohort from September 1 through September 30, 2026, with refund observation through October 30. The common observation window gives the last delivered orders time to reach the chosen horizon. A recent store should not appear to have a lower rate simply because its orders have had fewer days in which to be refunded. In a real project, the model owner needs to confirm the time zone, eligibility rules and handling of cancellations or missing delivery dates.

The fictional dataset has one row per store, with `store_id`, `orders` and `refunded_orders`. Store identifiers stay strings so values such as `001` retain their leading zeros. Each store's numerator is a subset of its denominator. Preserve the definition alongside the file, because a CSV header alone cannot tell a later reader how those counts were produced.

| Store | Eligible orders | Refunded orders | Observed rate |
| --- | ---: | ---: | ---: |
| 001 | 1,000 | 50 | 5.0% |
| 002 | 40 | 4 | 10.0% |
| 003 | 800 | 80 | 10.0% |
| 004 | 200 | 0 | 0.0% |

These are constructed counts, not Northstar customer results. They expose an important analytical issue: stores 002 and 003 share the same observed rate but have very different amounts of evidence. Ranking both at the top does not tell the operations manager how confidently to interpret either result. The next analytical step should make that difference visible.

## Move a complete result—not a chat preview—into Python

A visible table is not proof that the complete result is available for analysis. Chat interfaces can present a limited or compressed view. Copying the displayed rows into a script can change the population without changing the apparent question. Treat the handoff as a data artifact whose scope can be checked, rather than assuming that everything visible in the conversation is the dataset.

Datus documents a dedicated <a href="https://docs.datus.ai/dev/tools/query_exports/">complete-result export tool</a>, `export_query`, which writes CSV or Parquet into a server-side project workspace. Its completion metadata distinguishes a successful authorized query export from a preview. A file's existence alone is insufficient, and one completed query does not establish that every planned query finished. The documented export path also has workspace and size limits; it is not available in every client configuration.

A SQL-file-based export can use a call shaped like this, after the project has created and reviewed the referenced query:

```python
# Agent tool-call shape; not a standalone Python SDK function.
export_query(
    sql="sql/refund_review/store_counts.sql",
    output_file="exports/refund_review/store_counts.csv",
)
```

For metric-led work, retain the semantic query and the selected definition with the resulting data. If the follow-up needs a SQL-based export, check that its query preserves the intended population and grouping. A separately written SQL query is not automatically equivalent to a semantic request. The handoff should make that relationship reviewable instead of relying on the Agent's assurance that the numbers match.

Export only the fields the downstream task needs. This example requires aggregate counts, not customer identifiers or individual refund records. Smaller authorized extracts reduce unnecessary data movement and simplify review. If detail-level investigation becomes necessary, make it a separate scoped request with its own access checks and purpose.

## Validate the handoff before doing statistics

Start Python with input checks. Confirm the expected columns, unique store keys, valid integer counts and the relationship between numerator and denominator. Compare the row count and covered stores with the intended query scope. These checks catch structural mistakes before a chart turns them into a convincing business story.

The supplied script also compares its totals against the example contract. It expects 2,040 eligible orders and 134 refunded orders. Those checks help detect accidental edits or missing fixture rows; they do not independently establish that a real warehouse is correct. In production, reconcile against a separately trusted reference with the same definition, period and permitted population.

```python
import csv

with open("sample-store-counts.csv", newline="") as f:
    rows = list(csv.DictReader(f))

ids = [r["store_id"] for r in rows]
if len(ids) != len(set(ids)):
    raise ValueError("Duplicate stores")

for r in rows:
    n, k = int(r["orders"]), int(r["refunded_orders"])
    if n <= 0 or not 0 <= k <= n:
        raise ValueError("Invalid order counts")
```

This short excerpt shows the first checks; the downloadable script also verifies expected stores and totals. A zero denominator needs an explicit missing or undefined result, not a fabricated zero rate. Missing stores also deserve investigation rather than automatic filling. Both cases can reflect coverage, permissions or business eligibility, so the appropriate response depends on the contract.

File parsing choices matter as well. CSV has no intrinsic schema, so identifiers, dates and amounts need deliberate interpretation. Teams using pandas can refer to its <a href="https://pandas.pydata.org/docs/user_guide/io.html" rel="nofollow noopener">I/O documentation</a> for typed imports and supported formats. The example uses Python's standard library so readers can reproduce the arithmetic without installing an analytical package.

## Use Python to expose the uncertainty behind a ranking

Python's additional contribution here is an interval around each observed proportion. The example uses the Wilson method described in the <a href="https://www.itl.nist.gov/div898/handbook/prc/section2/prc241.htm" rel="nofollow noopener">NIST confidence-interval reference</a>. Under a binomial sampling model, the interval helps communicate sampling uncertainty. It does not account for every source of error in business data.

<figure><picture><source media="(max-width: 600px)" srcset="/images/sql-python-ai-analysis-workflow/refund-rates-mobile.svg"><img src="/images/sql-python-ai-analysis-workflow/refund-rates.svg" alt="Synthetic store refund rates with 95 percent Wilson intervals; store 002 has a wider interval than store 003 despite the same 10 percent observed rate" loading="lazy" decoding="async"></picture><figcaption>Computed from the downloadable synthetic counts. Intervals illustrate sampling uncertainty, not a causal finding or a formal store-to-store comparison.</figcaption></figure>

For store 002, four refunded orders out of 40 produce a 10.0% rate and an approximate 95% Wilson interval of 4.0%–23.1%. Store 003 has 80 refunded orders out of 800, also 10.0%, with an interval of about 8.1%–12.3%. The wider interval makes store 002's limited evidence visible. It does not establish that store 003 is statistically different from another store.

Store 004 illustrates a different trap. No refunds among 200 orders gives an observed rate of zero, while the upper end of its interval is about 1.9%. A zero count is not evidence that future refund probability must be zero. The chart should preserve that distinction instead of labeling the store risk-free.

The assumptions matter as much as the formula. Multiple orders from the same customer, shared promotions or store-level operational changes can create dependence that a simple binomial model ignores. Incomplete observation windows and inconsistent eligibility introduce different problems altogether. A more serious comparison may require a different statistical design, adjustment for customer mix or a planned test. An Agent should not turn interval overlap, or the absence of overlap, into a substitute for that design.

## Reconcile the overall metric before writing the conclusion

The overall order-level refund rate comes from total refunded orders divided by total eligible orders. In this fixture, 134 divided by 2,040 is approximately 6.57%. The simple mean of the four store percentages is 6.25%, which answers a different question by giving each store equal weight. A report should identify which calculation it uses rather than switch between them under the same label.

Python makes the distinction easy to check:

```python
orders = sum(int(r["orders"]) for r in rows)
refunded = sum(int(r["refunded_orders"]) for r in rows)
overall_rate = refunded / orders
```

The interpretation should stay close to the evidence. A suitable summary is that the equal observed rates at stores 002 and 003 come with different sample sizes and uncertainty. Investigating refund reasons or customer mix would require additional data. The current file cannot explain why a refund occurred, identify the responsible process or recommend an intervention with a measured expected effect.

That boundary is useful for [AI data exploration](/blog/ai-data-exploration/). It tells the reviewer what the current analysis has established and which follow-up request is justified. A polished narrative should not fill the remaining gaps with a plausible operational explanation. Preserve unanswered questions alongside the result so the next person can continue the work.

## Turn the checked result into an HTML report

The report should communicate the calculation without requiring readers to inspect every line of Python. Show the question, cohort, refund definition, observed rates, sample sizes and the limitations of the interval. Keep the input and script accessible to the people authorized to review them. That gives the business reader a concise answer and the analyst a way to reproduce it.

<a href="/images/sql-python-ai-analysis-workflow/sample-report.html">Open the generated Northstar example report</a>. It was produced by the supplied Python script from the synthetic counts, rather than by a live Agent session. The chart, table and summary use the same calculated output. The example deliberately includes its scope and statistical limitations instead of presenting a ranked list as a decision.

<iframe src="/images/sql-python-ai-analysis-workflow/sample-report.html" title="Synthetic Northstar report generated by the downloadable Python script" loading="lazy" style="width:100%;height:650px;border:1px solid #dcded4;border-radius:6px"></iframe>

Download <a href="/images/sql-python-ai-analysis-workflow/sample-store-counts.csv">the counts</a>, <a href="/images/sql-python-ai-analysis-workflow/sample-contract.json">the example contract</a> and <a href="/images/sql-python-ai-analysis-workflow/analyze.py">the script</a> into the same folder. Run `python3 analyze.py` to create the JSON result, chart and HTML report locally. The script reads its neighboring files and writes its outputs there, so use a folder where you can create files. No database connection is required for this constructed example.

For a recurring business report, file delivery is a separate responsibility from database access. An HTML page containing embedded values carries those values wherever the file goes. Changing a user's database permissions later does not remove the contents of an earlier export. The [HTML dashboard data and permissions guide](/blog/html-dashboard-data-permissions/) explains why the report's audience, refresh method and execution path need their own review.

## How Datus connects the workflow

Datus Agent can coordinate metric discovery, queries, project files and permitted tool execution. Where configured, DOSI supplies executable semantic definitions and compiles supported requests to SQL. Python then works on the authorized result instead of independently reconstructing the metric's business meaning. This gives the team a practical division of work while retaining the model and query as evidence.

The repository's <a href="https://github.com/Datus-ai/Datus-agent/blob/main/datus/tools/func_tool/bash_tool.py">Bash execution tool</a> supports running programs through the configured command-permission path. A deployment still needs the appropriate runtime, packages, workspace and permissions for a Python task. Reading code support is not proof that every hosted session exposes the same tools. Confirm what the selected Agent or subagent can access before describing the workflow as available to its users.

For presentation, Datus documents an <a href="https://docs.datus.ai/dev/subagent/gen_visual_report/">HTML report generation workflow</a>. Bringing a separate statistical artifact into that process requires checking its inputs and how the report uses it; generating a report does not automatically rerun or verify arbitrary Python. Datus Agent is open-source, while DOSI uses the Elastic License 2.0. Teams should choose the configured workflow they need, with a human reviewing its definition, computation and distribution.

## Make the workflow repeatable

A repeatable analysis preserves more than the final HTML. Keep the metric or reviewed query, input scope, export metadata, analysis script and output together. Record any manual correction that changes the population or interpretation. When the definition changes, rerun the dependent analysis deliberately rather than patching only the report's headline.

Save a stable input identifier or file hash with the script version when the analysis is repeated. A filename such as latest.csv does not establish which result a report used. If a new export has a different population or definition, retain the earlier artifact and label the change. That makes a changed conclusion explainable without asking a future reviewer to reconstruct an old chat.

Check the transitions as well as individual tools. A query can be correct while the export is incomplete, a script can be correct while its input has the wrong cohort, and a report can faithfully display an inappropriate statistic. A useful review follows the same dataset through each handoff. This is why a clear data contract remains valuable even when an Agent performs the mechanical work.

For a small team, a reviewed notebook or script may be enough. More frequent workflows can need version control, scheduled execution and explicit ownership, but those are implementation choices rather than automatic properties of an AI analysis tool. Start by making one result reproducible. Add automation where the task and the responsibility boundaries are already understood.

## Conclusion

SQL and Python work well together when the handoff preserves the meaning and completeness of the data. The Agent helps connect the tasks; it does not make the denominator, assumptions or sharing rules disappear. Judge the workflow by whether another person can check and reproduce its conclusion.

Explore the [Datus AI/BI solution](/solutions/ai-bi/) or try [Datus Studio](https://studio.datus.ai/) with one analysis your team can verify. For the upstream task of turning existing queries into definitions, read [From Existing SQL to Reusable Business Metrics](/blog/sql-to-business-metrics/).

## Frequently asked questions

### Should I use SQL or Python for data analysis?

Use SQL for suitable database selection, joins and aggregation. Use Python when the resulting dataset needs statistical methods, additional checks or a particular output. Many workflows use both. Keep an existing metric's definition explicit when moving its results between tools.

### Can an AI Agent analyze the rows shown in chat?

It can reason about a preview, but that preview may not be the complete query result. A complete analysis needs an appropriately scoped dataset and evidence that the intended export finished. Check row coverage and metadata rather than treating a displayed table as proof of completeness.

### Does Python need its own warehouse credentials?

Not when it only processes an authorized exported file. Direct database access from Python is a different architecture with its own connection and policy requirements. This example uses a synthetic CSV and needs no database credentials.

### Does a higher refund rate prove a store has a problem?

No. Sample size, customer mix, observation windows and the definition of a refund all matter. The interval in this example illustrates uncertainty under a specific model. It does not identify a cause or replace a properly designed comparison.

### Is the example report a live dashboard?

No. It is a static HTML output containing the values generated from the fixture. It does not query a database or refresh itself. A live dashboard needs a separate authorized execution and refresh path.

## Related articles

- [AI Data Exploration: Investigate Changes with Shared Metrics](/blog/ai-data-exploration/)
- [From Existing SQL to Reusable Business Metrics](/blog/sql-to-business-metrics/)
- [HTML Dashboards: Who Owns the Data and Permissions?](/blog/html-dashboard-data-permissions/)
