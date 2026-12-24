---
title: "How Do AI Coding Agents Access Business Data?"
description: "Ask Claude Code or Codex a sales question, check its answer with DuckDB, and learn when to bring in an approved business metric through Datus Studio MCP."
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

You have Claude Code or Codex open. Someone asks, “What were April sales in the North?” Before you let the agent loose on a warehouse, try a smaller question: **Can it get one number right when you already know how to check it?** You can do that with a sample file on your laptop. If Finance already maintains a sales metric, you can also ask for its definition through your team’s workspace.

The choice depends on what you need today. To learn whether your agent can query data, start with the file. To explain a number from a company report, start with whoever owns its definition. Here’s how the same sales question plays out both ways.

## I have a data file. How do I get my first answer?

Download the [sample orders database](https://dosi.datus.ai/orders-200k.duckdb) into an empty folder. It contains orders, customers and products. You can work through this example without company credentials or a Studio account. Install the DOSI plugin for your client using the <a href="https://github.com/Datus-ai/dosi-plugins#install" rel="nofollow noopener">Claude Code or Codex setup instructions</a>, then open the agent in that folder.

Start with a request whose answer you can recognize: **“Connect to the DuckDB file in this folder. Tell me which file you opened and which tables contain orders and customer regions.”** Check the filename before going further. Now ask the agent to build a semantic model for the sample. One decision belongs to you: should a cancelled order count as a sale? For this exercise, count completed orders only, use the order date and take the region from the customer record.

> Using that definition, give me sales for North in April 2024. Show the number of orders behind the amount and the SQL you used.

An answer you can check is **783,050.67 across 7,956 completed orders**. The sample records an amount without specifying a reporting currency, so keep the number in its original units. The count is useful: if the amount looks unfamiliar, you can tell whether you and the agent even started with the same set of orders.

## The agent gave me a different total. Where do I look?

In this sample, including cancelled orders adds **63,922.66**. An answer of **846,973.33** is a clue that the query may have summed every order status. Ask the agent to break the result down by status before changing the prompt or rebuilding the model.

Here’s the independent DuckDB check. Run it against the same file, or compare it with the SQL the agent returned.

~~~sql
SELECT o.status, COUNT(*) AS orders, ROUND(SUM(o.amount), 2) AS amount
FROM orders AS o
JOIN customers AS c ON c.customer_id = o.customer_id
WHERE c.region = 'north'
  AND o.order_date >= DATE '2024-04-01'
  AND o.order_date < DATE '2024-05-01'
GROUP BY o.status
ORDER BY o.status;
~~~

The completed row gives the answer to the original question. The cancelled row contains 658 orders. If both rows match your query, the connection works and you have narrowed the disagreement to a business rule. If the counts differ, check the file, join and reporting dates before debating what “sales” ought to mean.

## Finance already has this metric. How do I use their version?

When the number is going into a company report, asking an agent to invent a reasonable sales definition creates work for the next person who has to reconcile it. Ask Finance which workspace and model the report uses. If that Datus Studio site has MCP enabled, connect your coding client to the site and sign in with your own account. The <a href="https://github.com/Datus-ai/dosi-plugins/blob/main/docs/studio-mcp.md" rel="nofollow noopener">Studio connection guide</a> covers hosted and self-hosted setups.

Your first question here is different: **“Which Studio account and workspace am I using? Find the sales definition in Finance’s model and show me how it treats cancellations and which date it groups by.”** Read that answer before asking for April’s total. Finance might recognize sales on shipment rather than order date. Your local exercise can be correct and still answer a different question from the monthly report.

![A coding agent can ask Studio for Finance’s sales definition and ask local DOSI to run a model against the sample database. Workspace access and database access are separate.](/images/local-vs-remote-mcp-for-business-data/model-and-query.svg)

MCP is how the coding client calls these tools. Studio can give you an authorized model to inspect or download. Running that model locally also needs a configured data source with the tables it references. A sales definition from your workspace may point to warehouse tables that do not exist in the sample file. To reproduce Finance’s actual result, use the approved model revision and an authorized connection to the same reporting data.

## What should I bring back to the person who asked?

For the sample, you can now say: “North had 783,050.67 in completed orders in April, by order date. That covers 7,956 orders and excludes 658 cancellations.” For a company figure, add the model revision and data source, and keep the SQL available for the person reviewing it.

Try one follow-up in the same conversation: **“Keep the dates and region fixed. How much did excluding cancellations change the answer?”** On the sample, you already have the check: 63,922.66. When the agent can account for that difference, you have a much better basis for trusting the next question you ask it.

## Related articles

- [DOSI as a semantic layer for agents over MCP](/blog/dosi-mcp-semantic-layer-for-agents/)
- [ChatGPT data analysis with a semantic layer](/blog/chatgpt-data-analysis-semantic-layer/)
- [Claude Code integration](/integrations/claude-code/)
