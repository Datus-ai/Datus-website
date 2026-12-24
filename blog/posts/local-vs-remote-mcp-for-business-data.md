---
title: "How Do AI Coding Agents Access Business Data?"
description: "Compare local and remote MCP for business data. Follow a metric from discovery to execution in Codex or Claude Code, with a Datus Studio and DOSI example."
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

A coding agent can write valid SQL and still answer the wrong business question. The database knows which rows it can return. Someone in the business knows which rows belong in the measure. To give an agent useful access, a team has to connect those two pieces and decide under whose authority the query will run.

## TL;DR

Give the agent a reviewed definition, a tool that can execute it and credentials for the intended data source. Use a local MCP server when a developer needs to test changes against a known model and dataset. Use a remote MCP server when several people need access to centrally maintained tools or definitions. A team can use both in the same investigation.

## What happens between a question and a number?

Think through the path an analyst would follow. First they look up what the business means by a term. Then they choose the version of that definition that applies to the reporting period. Finally they run the calculation against data they are allowed to read. An agent needs a way to take each of those steps and show which definition and source it used.

Model Context Protocol (MCP) gives a client such as Codex or Claude Code a way to discover and call tools. A server can offer a tool to look up a measure, another to preview SQL, and another to execute a query. Look at the tools the server actually offers. Being able to read a definition establishes its meaning. Running it also requires a reachable database and an identity with permission to read the underlying data. <a href="https://modelcontextprotocol.io/docs/learn/architecture" rel="nofollow noopener">MCP architecture</a>

## When should the connection be local or remote?

**Start locally when the work depends on files a developer is changing.** The client can start a server on the developer's machine, where the server can read a model from a working directory and query a small test database. The developer can change one rule, rerun the same inputs and inspect the difference. That local server can also connect to a remote warehouse if configured to do so. “Local” describes where the tool runs.

**Use a remote service when several people need the same maintained definition.** Each client connects to a service endpoint. The service owner manages the tools and their versions, and the service determines what the authenticated caller may access. Confirm separately which identity reaches the warehouse if a tool executes SQL. Depending on the deployment, it may use a service credential or a user-specific credential.

These choices fit together when a team reviews a model change. An analyst can retrieve the approved model from a shared service, test a revision on a laptop and submit the change for review. The following refund example shows how to tell whether each step worked.

## Follow one refund through a local connection

Start with a small, shareable fixture. An order for $100 ships on March 29 and receives a $20 refund settled on April 2. If Finance reports refunds by settlement date, March should show zero and April should show $20. The example has one purpose. A wrong date field should produce an obvious wrong answer.

With local DOSI, keep the reviewed model and sample database in a workspace the local runtime can access. Ask the client to inspect the measure, identify the date field, preview the SQL and execute the two months separately. Look for the settlement timestamp in the SQL. A plausible $20 total for the two months combined would hide an incorrect date choice.

If discovery works and execution fails, check which connection profile the local process is using. If execution succeeds with an unexpected total, check the model revision, source and time window. A second developer needs all three to reproduce what you saw. Review the result fields your AI client will send to its model provider before connecting a production source.

## What changes when a team connects to a remote service?

Imagine two analysts with different permissions. The finance analyst can inspect the refund model. A contractor can only inspect a training project. Have each user ask the agent which account, server and project it can access. The answers and returned resources should match those permissions.

Datus documents a remote Studio MCP connection for Codex and Claude Code, including access to an official or self-hosted Studio with MCP enabled. A user can inspect available workspaces and metric definitions, download an authorized model, or prepare a change for review according to the tools and permission scopes exposed. The local DOSI server and remote Studio server can be configured independently. <a href="https://github.com/Datus-ai/dosi-plugins#connect-datus-studio-optional" rel="nofollow noopener">Datus plugin setup</a>

One useful test is to connect only Studio and ask for the refund definition. Check the model owner and revision. Then download the model into a new local workspace and ask DOSI to execute it there. The local runtime still needs its own database connection. Having permission to download a model tells you what the measure means. The database decides whether the configured identity may read the underlying rows.

## Use the same acceptance test in Codex and Claude Code

Start a new conversation in each client after configuring its MCP connections. The following questions are a test script you can adapt to your environment.

| Ask the agent | Evidence to inspect |
| --- | --- |
| “Which tools can you use to find Finance's refund measure?” | The expected server, project and metric identifier |
| “Which date puts a refund in a reporting month?” | The reviewed definition and model revision |
| “Show the query for March and April before you run it.” | Settlement date in the filter or grouping and the intended data source |
| “Run it on the one-order fixture.” | March $0 and April $20, or an explicit account of missing access |
| “Which result would change if Finance switched to order date?” | The $20 moves to March. The two-month total stays $20. |

## Conclusion

Ask where the definition comes from, where the SQL runs and whose permissions apply. Those three answers make a coding agent's result reproducible across clients and help a team choose a local connection, a remote service or a combination.

## Frequently asked questions

### Does MCP give an agent database access automatically?

Access depends on the tools the server exposes and the credentials accepted by the data source. Test with the same account and source the analyst will use.

### Can two coding agents share a metric definition?

Yes, if both can access the intended model and revision. Check the time window, filters, execution profile and permissions before comparing their results.

### When is a local sample enough?

A sample is useful for reviewing joins, date rules and expected totals. A question about current production totals also needs authorized access to the relevant data and freshness information.

### Does a coding agent need access to production to preview a query?

Inspect the tools exposed by the configured server. For a reviewed model, query preview lets the analyst check the intended SQL before requesting execution. Test the calculation on a small database first. <a href="https://dosi.datus.ai/mcp/" rel="nofollow noopener">DOSI tool reference</a>

## Related articles

- [DOSI as a semantic layer for agents over MCP](/blog/dosi-mcp-semantic-layer-for-agents/)
- [ChatGPT data analysis with a semantic layer](/blog/chatgpt-data-analysis-semantic-layer/)
- [Claude Code integration](/integrations/claude-code/)
- [Data engineering agents and Claude Code](/blog/data-engineering-agent-vs-claude-code/)
