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

A coding agent can answer a business question when it can find an approved definition, run the corresponding query with the right identity and return evidence for the result. **Local and remote MCP servers put those steps in different places.** A local server can open a sample database on your laptop. A remote service can expose your team's reviewed models to authorized users. Some workflows use both.

Suppose an analyst asks Codex or Claude Code, “How much did we refund in March?” Installing a plugin is only the start. Can the agent find the same refund policy Finance uses? Which database will receive the query? Which account can read the result?

## TL;DR

| Decision | Local MCP | Remote MCP |
| --- | --- | --- |
| Where does the tool run? | Usually a process started on the user's machine | At a service endpoint reachable by the client |
| Where do permissions come from? | The process, files and database credentials configured locally | The identity and scopes accepted by the service, plus its data access rules |
| What can the team share? | A model file and reproducible test data | A catalog of reviewed definitions and workflows exposed by the service |
| What proves it works? | Reproduce a known result from the intended model and source | Discover the expected resources as the intended user and inspect what each tool can do |

MCP defines how a client discovers and calls tools. Each server determines which capabilities it exposes. A remote server might run queries, serve metadata, or do both. Check its documented tools before picking an architecture. <a href="https://modelcontextprotocol.io/docs/learn/architecture" rel="nofollow noopener">MCP architecture</a>

## Follow one refund through a local connection

Start with a small, shareable fixture. An order for $100 ships on March 29 and receives a $20 refund settled on April 2. If Finance reports refunds by settlement date, March should show zero and April should show $20. The example has one purpose. A wrong date field should produce an obvious wrong answer.

With local DOSI, keep the reviewed model and sample database in a workspace the local runtime can access. Ask the client to inspect the measure, identify the date field, preview the SQL and execute the two months separately. Look for the settlement timestamp in the SQL. A plausible $20 total for the two months combined would hide an incorrect date choice.

If discovery works and execution fails, check which connection profile the local process is using. If execution succeeds with an unexpected total, check the model revision, source and time window. A second developer needs all three to reproduce what you saw. Local tool execution also has a narrower meaning than local-only processing. Review what your chosen AI client sends to its model provider when it receives a tool result.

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

Choose the setup by the task. For a developer checking a proposed formula, a local model and a small database make errors easy to reproduce. For an analyst finding the definition Finance approved, a shared service gives the team one place to manage identity and versions. For a proposed change, retrieve the approved model, test the revision against the fixture and use the team's review workflow before making it available to others.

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
