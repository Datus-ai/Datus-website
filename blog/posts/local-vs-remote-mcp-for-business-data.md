---
title: "How Do AI Coding Agents Access Business Data?"
description: "Compare local and remote MCP for business data. Follow a metric from discovery to execution in Codex or Claude Code, with a Datus Studio and DOSI example."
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

An AI coding agent can answer a business question when it can find the definition your team uses and ask an authorized tool to run it against the right data. Those are separate capabilities. An analyst may be able to read Finance’s definition of refunds while having access to only a sample of the transactions.

## TL;DR

Start by deciding what the agent should be able to do. A developer testing a metric change needs a model they can edit and a dataset with known answers. A team using the approved version needs a shared place to find it. Codex and Claude Code can use MCP tools for either task. Where the tool runs, where the definition lives and which account can read the rows are three separate choices.

## What does the agent need to answer one question?

Take “How much did we refund in April?” The agent needs to learn whether Finance assigns a refund to the month of purchase or the month the money goes back. Then it needs a tool that can apply that rule to transactions and return the result. A list of table names settles neither question.

Model Context Protocol gives a client a way to discover and call the tools a server exposes. One tool might retrieve a model. Another might generate SQL or run a query. The capabilities available to a particular user depend on the configured server and its permissions. <a href="https://modelcontextprotocol.io/docs/learn/architecture" rel="nofollow noopener">MCP architecture</a>

![The same coding agent can request an approved model from a remote Studio workspace and ask local DOSI to run that model against a configured data source.](/images/local-vs-remote-mcp-for-business-data/model-and-query.svg)

## When should the tool run locally?

Choose a local runtime when you need to inspect a change before it reaches the team. Imagine a $100 order placed in March with a $20 refund settled in April. Under a settlement-date policy, the expected April refund is **$20**. Change the date field to order date and April refunds for that order drop to **$0**. Either version produces $20 across the two months combined. A test that asks only for the total will miss the error.

With a local DOSI model and a small DuckDB fixture, ask the coding agent to show the refund definition, preview its SQL and run it for April. Inspect the date used in the query and compare the returned amount with the expected one. Keep the model revision and fixture together so a colleague can repeat the check. A local runtime can also query a remote warehouse through its configured connection. Where the server starts tells you little about where the underlying rows live. <a href="https://dosi.datus.ai/mcp/" rel="nofollow noopener">DOSI MCP tools</a>

## What does a shared Studio connection add?

A local test tells you how the file in front of you behaves. When two analysts disagree about April, the next question is which file Finance actually approved. With Studio MCP enabled and the appropriate workspace access, an analyst can ask their coding agent to locate that shared definition and retrieve the model for review. A teammate using a different client can refer to the same revision. <a href="https://github.com/Datus-ai/dosi-plugins#connect-datus-studio-optional" rel="nofollow noopener">Datus Studio connection guide</a>

The two connections have different owners. The Studio identity determines which project and definition the analyst can retrieve. If the analyst then runs the downloaded model locally, the local DOSI connection determines which database the query reaches. Downloading the approved definition gives a developer enough information to test the policy on a fixture. Answering for all of Finance’s transactions also requires access to that data source.

## How can two analysts verify they got the same answer?

Give one analyst Codex and the other Claude Code. Give them access to the same approved model and the one-order fixture. Ask each to return the following evidence with their answer.

| Ask for | What to compare |
| --- | --- |
| “Find Finance’s refund definition.” | The workspace, model revision and rule for assigning a refund to a month. |
| “Show me the query for April.” | The settlement date in the query and the intended data source. |
| “Run it on the sample order.” | April refunds of $20 under the settlement-date rule. A missing connection or missing permission should be visible before anyone relies on a number. |

If the answers differ, compare the revisions first, the generated queries second and the data sources third. If they agree, change the date rule in a local copy and rerun April. Seeing the expected change gives the team a stronger test of the connection than two agents repeating the same number.

## Frequently asked questions

### Can a developer review a metric without production credentials?

Yes. A developer can inspect an authorized model and test it on a local sample. Verifying a live production total requires access to the intended production data.

### Does connecting a remote MCP server grant the agent warehouse access?

Check what the service exposes. A server that returns model files can support discovery and review. A server that executes queries also needs a database connection with the appropriate permissions. For a production workflow, check which credentials it uses and which result fields your AI client receives.

## Related articles

- [DOSI as a semantic layer for agents over MCP](/blog/dosi-mcp-semantic-layer-for-agents/)
- [ChatGPT data analysis with a semantic layer](/blog/chatgpt-data-analysis-semantic-layer/)
- [Claude Code integration](/integrations/claude-code/)
