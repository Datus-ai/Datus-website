---
title: "How to Use DeepSeek Harness With Your Team’s Metrics"
description: "Connect DeepSeek Harness to Datus Studio to find a shared metric, check its business rules and test how a change in policy affects a result in a local example."
showHeroDescription: false
heroImage: "/images/deepseek-harness-business-metrics/cover.jpg"
heroImageAlt: "A blue whale holds a violet lens over a ledger, bringing one row of business metrics into focus."
heroLayout: stacked
author: "Evan Paul"
date: 2026-12-28
lastmod: 2026-12-28
head:
  - - meta
    - name: keywords
      content: "DeepSeek Harness, Datus Studio, DOSI plugin, business metrics, semantic layer"
  - - link
    - rel: canonical
      href: https://datus.ai/blog/deepseek-harness-business-metrics/
---

# How to Use DeepSeek Harness With Your Team’s Metrics

## TL;DR

**Give DeepSeek Harness the same starting point as the analyst who publishes the number.** Connect the DOSI plugin to Datus Studio, ask it to find your team's metric and read back the counting rule. Once you agree on the definition, use a configured data source to check a period you already know. You can try the calculation below with three sample orders before connecting a company account.

## Start with the number you would put in a report

Suppose a regional lead asks for net sales last quarter. An agent with access to order data can subtract refunds and produce a plausible total. The harder question is whether employee purchases counted that quarter. Finance may even have changed the policy halfway through. More access to order rows will tell the agent who bought what. It takes a business definition to tell it which purchases count.

This is a good first job for Harness. Give it the name people actually use, the team that owns the report and one period you know well. Ask it to find the definition before it calculates. If it discovers two measures called “net sales,” the most useful answer might be a question: *Do you mean sales by order date or revenue by recognition date?* That distinction is worth settling before asking for a chart.

## Connect the project you want to ask about

Open **Plugins → Add plugin** in the Harness profile you use and enter `https://github.com/Datus-ai/dosi-plugins`. The installation needs `pnpm` on your path. Restart Harness, open a session in your project folder and look for **Dosi** in the right sidebar. Its project view shows the local model’s metrics and datasets when a model is present. For local work, the agent runs the DOSI CLI in that session’s directory. [DOSI installation guide](https://dosi.datus.ai/agents/deepseek-harness/)

For a definition maintained by your team, open **Dosi → Datus Studio** in Harness 0.3 or later with the updated plugin. Check the Studio address against the one your team uses. Select **Sign in**, review the permissions in the browser on the same computer and return to Harness. Check the displayed account, especially if you use more than one Studio workspace. Changing the address also changes the DOSI transfer destination used by Codex and Claude Code on that computer. <a href="https://github.com/Datus-ai/dosi-plugins/blob/main/docs/studio-mcp.md#deepseek-harness" rel="nofollow noopener">Plugin guide to Studio sign-in</a>

<section id="try-harness" class="northstar-cta" aria-labelledby="harness-prompt-title">
<h3 id="harness-prompt-title">Find the metric your team already uses</h3>
<p>Copy this into a session in the connected Harness profile. Replace “net sales” with the name from your own report. Paste the prompt into your installed desktop app or an existing Harness browser tab. New to Harness? Follow the <a href="https://dosi.datus.ai/agents/deepseek-harness/">plugin setup guide</a> first.</p>

```harness-prompt
Using my Datus Studio connection, call get_current_user to confirm the Studio server. Ask me which workspace or project to use if there is more than one. Find the published metric my team calls “net sales.” Show its exact name, reporting date, treatment of refunds and exclusions, and where you found the definition. Mark any rule the model does not specify. If there are multiple matches, show the difference and let me choose. Stop after reading the definition.
```

</section>

A useful response gives you something you can check against the report: a named metric, its source and the rule that decides whether a return changes this month or last month. If the search comes back empty, check the account and project shown by the plugin. If several definitions are visible, ask their owners which one the report uses. A successful sign-in establishes whose catalog Harness can read. Running a calculation also requires a model mapped to a data source the runtime can access.

## See how much one rule can change the answer

You can test the distinction without a Studio workspace. Download the [three-order sample](/examples/agent-memory-approved-metrics/example.zip), extract it into an empty folder and open a Harness session there. The bundle includes the model, order rows, reference SQL and a Python check. The only policy choice is when employee purchases stop counting.

| If Finance applies this policy | Q4 net sales | Why |
| --- | ---: | --- |
| Employee purchases count for the whole quarter | $570 | Both employee orders count alongside $270 in regular sales after a refund. |
| Exclude employee purchases from November 1 onward | $470 | The October employee order contributes $200. The November employee order contributes zero. |
| Restate the entire quarter under the new rule | $270 | Only the regular sale, less its refund, remains. |

Ask Harness: **“In this sample folder, check the DOSI version and run `python3 verify.py`. Show the three base-case totals. Which order explains the $100 difference between the old policy and the rule effective November 1? Quote the condition in the generated SQL.”**

We ran the sample with Python 3 and DOSI 0.2.3. The script compiled PostgreSQL-target SQL with DOSI, ran that SQL unchanged in an in-memory SQLite database and independently checked the $470 result. The $100 difference is the November 5 employee order. A further check adds orders immediately before and on the effective date to test the boundary. The script prints the SQL and results, so you can inspect both even if you run it directly from a terminal.

## Take the check back to your own report

Pick a closed month and one transaction whose treatment you know. Ask Harness to identify the approved model version, the metric, the date field and the filters for that period. With an authorized data connection, ask for the result and generated SQL. Compare them with the published report. If the totals differ, following that one transaction through the rule often tells you more than comparing two grand totals. Save the metric name and version with the answer so a colleague can repeat the check after the next policy change.

## Frequently asked questions

### Do I need Datus Studio for the local example?

The sample runs with Python 3 and the DOSI CLI. Studio sign-in is useful when you want Harness to find definitions shared in your team's workspace.

### Can I use the prompt in the regular DeepSeek chat website?

The prompt uses tools supplied by the DOSI plugin in DeepSeek Harness. Open the installed Harness application or your running Harness web profile and use the session where the plugin is loaded.

### Why can I see a metric but still have no result?

Studio can supply the definition. For a live result, check which project folder the session uses, which source the model maps to and whether that connection has access to the underlying data. The local sample includes its own rows so you can test that part independently.

### How do I check which Studio account the agent is using?

Check the account on the Dosi sidebar and ask Harness to run `get_current_user`. Compare the returned server with your team's Studio address. Use **Switch account** if you need a different identity. Studio uses the account signed into the browser during consent.

## Related articles

- [How AI coding agents access business data](/blog/local-vs-remote-mcp-for-business-data/)
- [When agent memory conflicts with approved metrics](/blog/agent-memory-approved-metrics/)
- [Before you create a metric, check what already exists](/blog/reuse-or-create-a-metric/)
