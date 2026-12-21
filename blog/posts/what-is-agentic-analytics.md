---
title: "What Is Agentic Analytics? How It Works and Examples"
description: "Agentic analytics uses AI agents to plan and check multi-step analysis. Explore how it works, business examples, semantic layers, and the limits to test."
author: "Evan Paul"
date: 2026-09-29
lastmod: 2026-12-18
head:
  - - meta
    - name: keywords
      content: "agentic analytics, what is agentic analytics, agent analytics, agentic BI, agentic analytics examples, agentic analytics vs conversational analytics"
  - - meta
    - property: og:title
      content: "What Is Agentic Analytics? How It Works and Examples"
  - - meta
    - property: og:description
      content: "Agentic analytics uses AI agents to plan and check multi-step analysis. Explore how it works, business examples, semantic layers, and the limits to test."
  - - meta
    - property: og:type
      content: article
  - - meta
    - property: og:url
      content: https://datus.ai/blog/what-is-agentic-analytics/
  - - meta
    - property: og:image
      content: https://datus.ai/images/what-is-agentic-analytics/resource-cover.svg
  - - meta
    - name: twitter:card
      content: summary_large_image
  - - link
    - rel: canonical
      href: https://datus.ai/blog/what-is-agentic-analytics/
---

# What Is Agentic Analytics? How It Works and Examples

## TL;DR

Agentic analytics lets AI agents plan, run, and revise an investigation using data tools and business context. Shared metrics help keep calculations consistent; people still need to check the question, permissions, evidence, and any proposed action.

**Agentic analytics is an approach to data analysis in which an AI agent coordinates several steps toward a business goal.** It selects tools, inspects their results, and decides what to examine next within configured limits. The output may be an explanation, a report, or a recommendation for someone to review.

Consider a familiar request: “Which customers qualify for our Premier program, and why was this customer excluded?” An analyst would find the qualification rule, calculate its measures, check the exception, and explain the result. An agentic workflow gives an agent responsibility for coordinating those checks. It still needs the business rule and a way to verify what it finds.

## How agentic analytics works

The core is an iterative investigation. An agent receives a goal, takes a permitted step, reads the result, then continues or stops. <a href="https://www.snowflake.com/en/blog/agentic-analytics-explained/" rel="nofollow noopener">Snowflake’s explanation</a> emphasizes this control over the next analytical step. It is a useful distinction from a workflow whose entire sequence is fixed in advance.

<picture>
  <source media="(max-width: 640px)" srcset="/images/what-is-agentic-analytics/analysis-loop-mobile.svg" width="720" height="1134">
  <img src="/images/what-is-agentic-analytics/analysis-loop.svg" alt="An agent frames a business question, plans a check, queries permitted data, inspects the evidence, and sends an answer for review. Incomplete evidence sends it back to planning." width="1240" height="420" loading="lazy">
</picture>

### Establish the question and its scope

A question such as “Why did sales fall?” leaves important choices open. Does sales mean booked order value or revenue after refunds? Which period, region, and currency should be compared? The agent can consult maintained context or ask the user to clarify. Choosing a plausible interpretation without telling the user can produce a correct calculation for the wrong business question.

Define a stopping condition as well. “Identify the largest changes in net sales by store, with supporting queries” is a bounded task. “Explain everything affecting sales” gives the agent no clear way to know when it has gathered enough evidence. A useful goal names the expected output and the decisions that remain with a person.

### Select a tool and run a check

An analytical tool might retrieve a metric definition, query a warehouse, inspect detail records, or search an approved business document. Tool descriptions help the agent decide which operation fits the next question. The application controls which tools and sources are available; a request written in natural language should not expand those permissions.

For recurring measures, a [semantic layer](/blog/what-is-semantic-layer/) can provide a named calculation and its supported dimensions. Other questions may need reviewed SQL or a separate analytical method. The important requirement is that the calculation and its source remain inspectable, rather than being hidden inside an explanation.

### Inspect the result and revise the investigation

After a query, the agent needs to check what actually returned. An empty result can mean no qualifying activity, an unavailable period, or an incorrect filter. A surprisingly large total can reflect business growth or a duplicated join. Tool output should guide the next check, rather than simply become material for a fluent summary.

This is where agentic behavior becomes useful. If a customer passes the margin threshold but fails eligibility, the agent can inspect the other conditions without waiting for a person to specify every query. It should also recognize when a question needs information it does not have. Another query is not always the right response; sometimes it needs clarification or an analyst’s judgment.

### Return evidence and a reviewable result

The answer should identify the measure, scope, relevant findings, and unresolved questions. Depending on the workflow, the supporting evidence may include SQL, a metric definition, source records, or a linked document. A concise explanation is useful when the reader can open the evidence behind its important claims.

Some systems also support actions, such as creating a task or changing an operational setting. That is a separate permission decision. An agent can perform meaningful multi-step analysis while remaining read-only. Teams can introduce it for investigation first, then evaluate any action-taking workflow separately.

## A business example: who qualifies for Premier?

The fictional Northstar retail example uses a reviewed Premier rule: customer margin of at least **$3,000**, at least **six delivered orders**, and an order return rate no higher than **20%**. These are recorded demonstration rules and figures, not customer results or a production performance claim. The [retail analytics example](/solutions/retail-analytics/) shows the same cohort and definition.

The question is: “Which customers qualify, and why does Lucas Martin miss the cut?” A useful investigation keeps the rule stable while checking each relevant measure.

| Check | What the agent needs to inspect | Northstar finding |
| --- | --- | --- |
| Read the eligibility rule | Thresholds, period, and whether all conditions must pass | Margin, delivered orders, and return rate must all qualify |
| Calculate the measures | The reviewed definitions and corresponding customer results | Lucas has $5,415.29 margin and nine delivered orders |
| Examine the failed condition | Returned orders and the denominator used for the rate | Three of nine delivered orders were returned: 33.3% |
| Explain the classification | The result of each condition | Lucas passes margin and order count, but exceeds the return-rate limit |
| Prepare the response | The rule, figures, and source references | Explain the exclusion without changing the rule |

The useful result is not just a customer list. It is an explanation a colleague can check: Lucas is excluded by the return-rate condition, even though his margin and order count pass. The agent does not need to invent a reason for the returns or recommend removing him from another customer program. Those are different questions requiring additional evidence and authority.

This example also separates analysis from policy ownership. The agent can apply the current rule, but a business owner decides whether the threshold is appropriate. If the team changes the rule, it should review the definition and recheck the result. Quietly relaxing the threshold to make an answer more helpful would change the business policy.

## Agentic analytics vs. conversational analytics and BI

These categories describe different aspects of an analytical workflow, so they can overlap. **Conversational** describes an interface; **agentic** describes how work is coordinated. A chat interface can contain an agent that runs several checks. A dashboard can also display the result of an agent-led investigation.

| Approach | Main role | What happens between requests | Typical output |
| --- | --- | --- | --- |
| Traditional BI | Present maintained views for recurring questions | People explore the views; configured refreshes update data | A dashboard or scheduled report |
| Augmented analytics | Assist parts of an analyst’s work | Features help prepare data, suggest views, or surface patterns | A chart, suggestion, or assisted analysis |
| Conversational analytics | Let people ask questions in natural language | A system answers and supports follow-up questions; its implementation may be agentic | A conversation with tables or charts |
| Agentic analytics | Coordinate a multi-step investigation toward a goal | An agent selects checks and tools based on intermediate results | A supported explanation, report, or proposed action |

A scheduled task is not automatically agentic: it may simply repeat a predefined query. Conversely, an agent does not need to initiate every investigation on its own. A person can ask the initial question and approve the final output while the agent coordinates the work in between. The distinction to test is how the system handles an unexpected result, not whether its interface looks like a chatbot.

For more on the neighboring categories, see [conversational BI](/blog/what-is-conversational-bi/) and [augmented analytics](/blog/augmented-analytics/). They solve related needs and can coexist in the same product.

## Where agentic analytics is useful

### Investigating a change in a business metric

An operations manager sees net sales fall and wants to know which stores or product groups contributed most. An agent can clarify the comparison period, request the relevant breakdowns, and inspect unusually large changes. The analyst can then review those results and decide which explanation needs more investigation.

This is useful when the next question depends on the previous answer. A fixed dashboard might show the initial decline, while the investigation follows a store, a return category, or an incomplete reporting period. A contribution analysis identifies where a change appears in the numbers. It does not, by itself, establish the cause of that change.

### Explaining a customer or account classification

Eligibility questions combine business rules with several measures, as in the Northstar example. An agent can check the conditions and explain why an account qualifies or fails. The evidence should expose each condition rather than produce an unexplained label.

Keep the scope of that explanation clear. A customer’s return rate can explain why they failed a qualification rule; it does not explain why they returned products. The second question might require product defects, delivery records, or customer-service notes. An agent should distinguish a rule-based classification from an explanation of customer behavior.

### Preparing a recurring review with follow-up analysis

A team can use maintained reporting views for its weekly meeting and ask an agent to investigate exceptions before drafting a short report. The value comes from combining the stable measures with the specific questions that arise that week. The report should keep the time period and source references visible.

This does not remove the work of maintaining refreshes, access, and published content. A static HTML report may preserve figures from the time it was created. A live dashboard needs a supported query runtime. The team should decide which kind of output it needs before sharing either one.

## Benefits and limits to measure

The potential benefit is less manual coordination between a business question and the checks needed to answer it. An agent may handle routine follow-ups, assemble evidence, and produce a first report while an analyst focuses on ambiguous cases. That is more useful to measure than the speed of producing a paragraph.

The same idea appears in <a href="https://www.thoughtspot.com/data-trends/analytics/agentic-analytics" rel="nofollow noopener">ThoughtSpot’s discussion of agentic analytics</a>, which ties value to trustworthy analytical outcomes. It is a vendor’s perspective, rather than an independent benchmark. A trial should establish the benefit for your questions and data.

Measure the total effort for a completed, reviewed answer. Record how often the result agrees with a trusted reference, how long verification takes, and what happens when the agent cannot answer. Track query and model costs as well: a multi-step investigation may perform more work than a single query. An apparently faster answer can still be a poor trade if checking it creates a larger backlog.

## What can still go wrong?

### A consistent metric can answer the wrong question

A semantic layer can standardize a calculation, but it cannot establish that the agent selected the intended metric, period, or population. The model can also contain an incorrect business definition. Treat shared definitions as maintained inputs that need review, not as proof that every conclusion is correct.

For the Premier example, the system could apply the correct thresholds to the wrong date range. Every arithmetic operation might be valid while the qualification decision remains wrong. Tests need to cover business scope as well as execution success. <a href="https://www.databricks.com/blog/what-is-agentic-analytics" rel="nofollow noopener">Databricks’ overview</a> similarly places data foundations and governance alongside agent orchestration.

### Permissions can change between analysis and sharing

A data connection may run under a service identity that has broader access than the person asking. An exported report may contain values calculated for its author rather than for its readers. Neither issue is solved by adding a sentence to the prompt asking the agent to respect permissions.

Access checks belong on the relevant data and publication paths. Test with users who should see different records, and inspect what is copied into a shared artifact. The guide to [row-level security for AI analytics](/blog/row-level-security-ai-analytics/) explains these boundaries in more detail. Permission to generate a report is not necessarily permission to publish all of its contents.

### A plausible explanation can outrun the evidence

A change that appears after a promotion may be associated with the promotion without being caused by it. A customer segment may account for most of a decline without explaining why customers behaved differently. An agent should separate observed results, hypotheses, and proposed next checks.

Build this distinction into the expected answer. “Returns account for this portion of the difference” is a narrower claim than “the promotion caused returns.” A reviewer needs to see where the evidence stops. The useful behavior is to identify an unanswered question clearly, rather than fill it with a confident explanation.

## How Datus supports this workflow

Datus combines an Agent workflow with reusable business context. In Datus Studio, a team can bring together data sources, business documents, and existing SQL, then use the Agent to investigate questions and review the resulting queries and outputs. Its [AI/BI solution](/solutions/ai-bi/) shows conversations, dashboards, and reports using a shared Northstar definition.

Where DOSI is configured, the Agent can use reviewed semantic definitions expressed in Apache Ossie. DOSI validates compatible models and compiles supported metric requests into native SQL for the selected source. The <a href="https://dosi.datus.ai/">DOSI documentation</a> describes the compiler and its interfaces. These checks address modeled query semantics; they do not validate every conclusion the Agent might draw.

Datus also documents <a href="https://docs.datus.ai/dev/integration/mcp/">MCP access to its data and context tools</a>, so supported external clients can participate in a configured workflow. The important implementation choice is which tools, definitions, and permissions that client actually receives. A shared definition can travel across interfaces without implying that every client or database supports the same behavior.

The Datus Agent is open-source. DOSI uses Elastic License 2.0, and Apache Ossie is the open standard underneath its model format. This approach lets teams review the business definition separately from the interface that consumes it. A practical starting point is to [try Datus Studio](/products/studio/) with one familiar question and compare the answer with a result your team already trusts.

### How would an agent investigate a drop in average order value?

> **Worked example · Orders demo, January–February 2025**
>
> Datus Agent can help a team draft the metric definition. In the public DOSI Orders demo, divide total order amount by order count. The average fell from **687.36 per order in January to 581.00 in February**, a change of **−106.36 per order**.
>
> DOSI allocates that overall change across regions. West contributed **−262.40**, East **−38.69** and orders with no recorded region **+194.73**. The three contributions sum to **−106.36**. West’s own average fell by 1,150.00, a different quantity from its contribution to the overall decline.
>
> February has no row for orders without a region. Check whether the source started filling in missing labels or whether a join dropped those orders. The breakdown gives the team a question to investigate. [Reproduce the calculation with demo data](https://dosi.datus.ai/attribution/).

## A practical evaluation before adopting it

Choose one business question, one owner, and a small reference set. Include an ordinary case, a boundary case, a missing-data case, and a user with restricted access. Ask the agent to show its scope and evidence, not just its conclusion. A difficult case that it escalates appropriately can be a better result than an unsupported answer.

For Premier eligibility, test a customer just below each threshold, a customer with no qualifying orders, and a changed rule. Confirm which errors the agent can recover from and which ones it should send to a person. Check that a follow-up question does not silently change the period or definition. Keep action-taking disabled while you establish the quality of the analysis.

Then compare the reviewed result, verification effort, and operating cost with the existing workflow. If you are evaluating products, the [agentic analytics platforms guide](/blog/agentic-analytics-platforms/) covers platform-selection questions. This article’s definition is a starting point; the trial establishes whether a particular setup can do useful work for your team.

## Conclusion

Agentic analytics gives an agent more responsibility for coordinating analysis. Its value depends on the work it completes and the evidence a person can verify. Start with a bounded question, maintain the business definitions underneath it, and test how the system behaves when the data, permissions, or explanation are incomplete.

## Frequently asked questions

### What is agentic analytics in simple terms?

It is a way to let an AI agent carry out several analytical checks toward a goal. The agent uses tools, reads their results, and chooses a next step. People and application rules still determine its access, scope, and approval requirements.

### Is agentic analytics the same as conversational analytics?

No, but they can overlap. Conversational analytics describes asking questions through a natural-language interface. Agentic analytics describes the system coordinating a multi-step investigation. A conversational interface can use an agent internally, so the categories are not mutually exclusive.

### Does agentic analytics require a semantic layer?

Not every analytical task needs one. Reviewed SQL, documented datasets, and other tools can support bounded investigations. A semantic layer is particularly useful when several questions or interfaces need to reuse the same business metrics. Its definitions, mappings, and resulting queries still need review.

### Does an analytics agent have to take actions automatically?

No. A read-only agent can investigate a question and return evidence for a person to review. Writing to an operational system needs separate permissions, controls, and testing. Analytical autonomy and authority to change a business system are different decisions.

### How should we evaluate agentic analytics software?

Use representative questions with known answers and explicit access boundaries. Check the selected metric and period, query evidence, handling of missing information, verification effort, and total cost. Test failure cases and follow-up questions as carefully as the initial answer.

## Related articles

- [AI data exploration](/blog/ai-data-exploration/) — follow a business question through successive checks
- [Agentic analytics platforms compared](/blog/agentic-analytics-platforms/) — evaluate a complete analytical workflow
- [What is a semantic layer?](/blog/what-is-semantic-layer/) — understand the definitions underneath shared metrics
