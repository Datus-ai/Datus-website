---
title: "How Do AI Coding Agents Access Business Data?"
description: "Compare how Claude, ChatGPT and coding agents access Excel and warehouse data, and see how teams use Datus to share metric definitions across departments."
showHeroDescription: false
author: "Evan Paul"
date: 2026-12-24
lastmod: 2026-12-24
head:
  - - meta
    - name: keywords
      content: "AI coding agents, local MCP, remote MCP, business data, Claude Code, Codex"
  - - link
    - rel: canonical
      href: https://datus.ai/blog/local-vs-remote-mcp-for-business-data/
---

# How Do AI Coding Agents Access Business Data?

Giving an AI assistant access to business data requires two decisions. The first is where it should read and calculate: inside an existing workbook, against a file in a coding workspace, or through a service connected to the warehouse. The second is whose rules it should use when it turns those records into a business number. Access answers the first question. An approved metric definition answers the second.

Start with the work you already have. If you need to understand a workbook, the formulas and cells are part of the evidence. If you need a current answer from a warehouse, the relevant evidence includes the query, the data source and the identity that ran it. If several departments need to agree on the result, they also need a definition they can inspect and change together.

## What can Claude and ChatGPT already do with my data?

| Where the work lives | A practical way in | What you can inspect |
| --- | --- | --- |
| An Excel workbook you want to keep working in | Claude for Excel or ChatGPT for Excel adds an assistant inside the workbook. Ask it to trace a formula or explain the inputs to a total. | The sheets, referenced cells, formulas and proposed edits. |
| An export you want to explore once | Upload a supported spreadsheet to Claude or ChatGPT for file analysis. Ask for a calculation, breakdown or chart. | The result against that particular copy of the file and the columns used. |
| A project directory with repeatable analysis | Give Claude Code or Codex access to an authorized working copy and a spreadsheet-reading library. The agent can write a script you can inspect and rerun. | The workbook path, selected sheet or range and the calculation in code. |
| A live warehouse | Use an approved database client from the coding environment, or connect the assistant to a configured service through MCP. Snowflake, for example, can expose Cortex Analyst or SQL execution tools through its managed MCP server. | The role, objects and tools available to that connection, plus the query or result it returns. |

The workbook add-ins are useful when the question concerns the spreadsheet itself. Claude for Excel can point back to cells in its explanations. ChatGPT for Excel can help investigate a formula chain and propose a fix. An uploaded export is useful when you want a snapshot. For a live warehouse, check which tools your administrator enabled: a tool that generates SQL and one that executes SQL offer different kinds of access. [Claude for Excel](https://claude.com/docs/office-agents/excel) · [ChatGPT for Excel](https://help.openai.com/en/articles/20001063-chatgpt-for-excel-and-google-sheets) · [Claude file analysis](https://support.claude.com/en/articles/12111783-create-and-edit-files-with-claude) · [ChatGPT data analysis](https://help.openai.com/en/articles/9213685-extracting-insights-with-chatgpt-data-analysis) · [Snowflake-managed MCP](https://docs.snowflake.com/en/user-guide/snowflake-cortex/cortex-agents-mcp)

## What can a coding agent miss in Excel?

A spreadsheet often carries business decisions in its layout. The published total might reference an adjustments tab, exclude rows marked provisional or use a formula someone changed during the last close. A script that reads the largest sheet and sums a plausible column can bypass all of that. Depending on the library, it may also read a saved formula result without recalculating the workbook.

Start with the number a colleague actually uses. Ask the agent to identify the sheet, cell, source range and adjustments behind it. Compare its calculation with that published cell for a closed period. If the workbook is an export, record the export date. A calculation can reproduce the file perfectly while answering a question about an earlier point in time.

## What changes when the agent queries the warehouse?

A warehouse gives the agent structured tables and live query execution. It also gives it more choices. Should a calculation start from orders, shipments or payments? Can a join bring in several rows for the same order? Which timestamp assigns an event to the month? The database can execute several valid queries that answer different versions of the question.

Use the role intended for the analysis and have the agent show the source, joins, filters and time field. Compare one reporting period with a trusted report. If an approved warehouse metric or semantic view already supplies the business rule, point the agent at that object. Its owner has already done work that would otherwise have to be reconstructed from column names.

## Why can Sales and Finance both get a defensible answer?

A sales team may want the value booked when customers place orders. Finance may want the amount recognized under its reporting policy. Giving both teams the same tables, client and prompt still leaves a business decision unresolved. Whose question should “monthly revenue” answer?

Agree first on the event that counts, the unit, the reporting date, how cancellations and refunds are treated, and who owns changes. If both teams mean the same thing, they can adopt one definition and use dimensions for their own breakdowns. If they genuinely need bookings and recognized revenue, give those measures distinct names and record when to use each. Alignment can mean agreeing on exactly why two figures should differ.

## How Datus makes the agreed definition available to an agent

A team can use Datus Studio’s Semantic Hub to review and share metric definitions. With Studio MCP enabled and appropriate access, someone using Codex or Claude Code can find the model their department uses and inspect its calculation and dependencies. DOSI can execute a compatible definition against a configured data source. A downloaded model still needs a connection to data that matches its source mappings. [Datus Studio MCP guide](https://github.com/Datus-ai/dosi-plugins/blob/main/docs/studio-mcp.md) · [DOSI MCP tools](https://dosi.datus.ai/mcp/)

![The coding agent can retrieve an approved sales definition through Studio and use DOSI with a configured data source to execute it. Workspace access and database access are separate.](/images/local-vs-remote-mcp-for-business-data/model-and-query.svg)

Try this with a number your team already publishes. Pick one closed month. Have Sales and Finance name the metric they expect, then ask the agent to show the definition, reporting date, source and result. If the numbers differ, trace one order across the two reports. That will tell you whether to fix a query, refresh a spreadsheet or bring the owners together to settle a rule.

## Related articles

- [Find your team’s metrics in DeepSeek Harness](/blog/deepseek-harness-business-metrics/)
- [DOSI as a semantic layer for agents over MCP](/blog/dosi-mcp-semantic-layer-for-agents/)
- [ChatGPT data analysis with a semantic layer](/blog/chatgpt-data-analysis-semantic-layer/)
- [Claude Code integration](/integrations/claude-code/)
