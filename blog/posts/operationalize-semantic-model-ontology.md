---
title: "Operationalizing Semantic Models and Ontology with Datus"
description: "Operationalize semantic models and ontology with Datus: turn existing knowledge into reviewed definitions, manage them in Git, and reuse them across agents."
author: "Evan Paul"
date: "2026-11-30"
lastmod: "2026-11-30"
heroImage: "/images/operationalize-semantic-model-ontology/cover-shared-model.jpg"
heroImageAlt: "A shared relationship graph connects four geometric windows, expressing one semantic model reused through different experiences"
head:
  - - meta
    - name: keywords
      content: "operationalizing semantic models, operationalize ontology, semantic model lifecycle, ontology for AI agents, Datus, DOSI"
  - - link
    - rel: canonical
      href: https://datus.ai/blog/operationalize-semantic-model-ontology/
---

# Operationalizing Semantic Models and Ontology with Datus

## TL;DR

A semantic model becomes operational when people and agents can discover, execute and check its definitions in everyday work. Datus helps turn existing knowledge into model drafts; people review them, Git records accepted changes, and DOSI serves supported definitions to agents and applications.

## The model needs a working life beyond its first answer

A regional manager asks which customers deserve attention before the next membership campaign. An analyst knows how returns affect customer value. Another expert knows that qualifying for membership and holding an approved membership are different things. If every new agent needs those explanations again, the organization has automated the conversation without making the underlying knowledge reusable.

Operationalizing semantic models and ontology means connecting that knowledge to a repeatable working process. Someone supplies the evidence, an agent helps express it, a reviewer checks the interpretation, and consumers use the accepted definitions. When a rule changes, the change belongs in the shared model and its supporting context, rather than in a private correction buried in one chat.

This article follows Northstar Living, a fictional retailer, from that business question to reusable analysis. It is an implementation example, not a customer deployment or a captured product session. The workflow separates supported product capabilities from the review, release and testing practices a team establishes around them. Existing examples provide concrete model artifacts without requiring a new enterprise-wide ontology project.

## Start with a decision and the knowledge it requires

Choose a question with an identifiable owner and a result someone can check. For Northstar, that question is: “Which customers meet our high-value criteria, and which already have approved membership?” The useful distinction is between an analytical qualification and a recorded business status. Meeting a rule does not itself approve membership or authorize a campaign.

Ask the owner to explain the decision in ordinary language before asking an agent to generate a model. What period applies? Does customer value include refunds? Which records establish membership status? What happens when evidence is incomplete? A short explanation of these choices is more useful than a long list of fields with no intended use.

Keep that scope small enough to review. Customer, Order, OrderLine, Refund and Membership may be sufficient for the first investigation. The model can expand when a real question needs more concepts. Our [retail data ontology example](/blog/data-ontology-example/) shows a concrete Northstar graph and mappings; this article concentrates on how those artifacts enter everyday work.

<figure><picture><source media="(max-width: 600px)" srcset="/images/operationalize-semantic-model-ontology/decision-mobile.svg"><img src="/images/operationalize-semantic-model-ontology/decision.svg" alt="A decision defines the model scope: Business question — Which customers qualify?, Who already has membership?; Owner defines scope — Value after refunds, Period, exceptions, approval; First model boundary — Customer + purchases, Refunds + membership" loading="lazy" decoding="async"></picture><figcaption>Qualification is an analytical result; approved membership is a separate recorded status.</figcaption></figure>

## Bring existing knowledge into the authoring workflow

The inputs are business evidence and technical evidence together. Business documents explain terminology, rules and exceptions. Source schemas show available tables, fields and relationships. Existing SQL and ETL development scripts reveal implemented transformations. Supported BI integrations can contribute the queries and dataset information behind existing charts. None of those sources is automatically the final authority for every question.

For Northstar, an analyst might provide the membership policy, the customer and transaction schemas, and an existing margin query. The agent needs to preserve what each source actually says. A legacy report might calculate sales before refunds because it served a different audience. Its popularity does not make that formula the intended definition of customer value. Differences should become review questions rather than disappear during generation.

Datus Agent helps organize these inputs into a model draft using supported sources and tools. The team's task is to supply the relevant materials and the modeling goal, not merely a request to “understand our business.” Start with actual schema evidence and named questions, and retain unknowns when a source does not establish a rule. Connection support, permissions and the available adapters determine what the agent can read.

The <a href="https://docs.datus.ai/dev/subagent/semantic_modeling/">semantic-modeling guide</a> documents the authoring workflow. For example, the requested output can distinguish customer value calculations from membership records and include questions about refund timing that require owner confirmation. An agent-generated draft is a useful proposal. It should not be described as a business-approved model before that review occurs.

<figure><picture><source media="(max-width: 600px)" srcset="/images/operationalize-semantic-model-ontology/inputs-mobile.svg"><img src="/images/operationalize-semantic-model-ontology/inputs.svg" alt="Give the agent evidence, not a data dump: Business knowledge — Policy and exceptions, Owner explanations; Technical evidence — Schema + SQL / ETL, Supported BI queries; Agent model draft — Map fields and definitions, Keep conflicts for review" loading="lazy" decoding="async"></picture><figcaption>Input access depends on supported integrations, formats and permissions.</figcaption></figure>

## Give documents, semantic models and ontology distinct jobs

These artifacts complement one another. A knowledge document preserves the reason for a rule and where it applies. A semantic model defines a calculation, its data mapping and the dimensions used to inspect it. An ontology identifies business concepts and their relationships, helping an agent find the relevant subject and evidence. Combining these roles does not require flattening them into one prompt.

For the membership investigation, the document explains why the business separates qualification from approval. The semantic model defines customer margin and return-related measures at the intended grain. The ontology connects Customer to orders, refunds and membership records. A business reviewer can then inspect both the arithmetic and what the resulting classification means.

A relationship is not automatically a causal explanation, and a descriptive rule is not automatically an executable expression. DOSI compiles the constructs it supports; an agent or application may need to inspect additional conditions and evidence. The <a href="https://github.com/Datus-ai/osi-engine/blob/main/docs/reference/ontology.md">ontology reference</a> documents the supported interface and currently labels it experimental. Check the deployed version and mapping support rather than assuming every business sentence can run as a query.

<figure><picture><source media="(max-width: 600px)" srcset="/images/operationalize-semantic-model-ontology/artifacts-mobile.svg"><img src="/images/operationalize-semantic-model-ontology/artifacts.svg" alt="Three artifacts, three different jobs: Knowledge document — Why refunds affect value, When the rule applies; Semantic model — Customer margin, Calculation + source mapping; Ontology — Customer → Order → Refund, Customer → Membership" loading="lazy" decoding="async"></picture><figcaption>Meaning, calculation and relationships work together; one artifact does not replace the others.</figcaption></figure>

## Review the draft before sharing the definition

Review must address both technical validity and business intent. A model can parse and execute while representing the wrong period or population. Northstar's reviewer should inspect which customer identifier is used, how refunds affect value and whether aggregating order lines duplicates a customer. The business owner checks the intended meaning; the data team checks how that meaning maps to data.

Use a few boundary records alongside a trusted aggregate. A customer can qualify analytically without an approved membership record. Another customer can have high gross purchases but substantial refunds. A third may have incomplete evidence. These cases help distinguish the intended rule from a calculation that happens to match one overall total. The examples are proposed review cases, not results from a new evaluation run.

The agent can help revise the model and run supported checks, while people resolve disputed policy. If a source fails to establish the refund period, keep that question open. Do not turn a successful query into evidence of approval. [Validating business rules before reuse](/blog/validate-business-rules-ai-agents/) explains why checking a calculation and approving a business interpretation remain separate responsibilities.

<figure><picture><source media="(max-width: 600px)" srcset="/images/operationalize-semantic-model-ontology/review-mobile.svg"><img src="/images/operationalize-semantic-model-ontology/review.svg" alt="Check the meaning as well as the calculation: Agent draft — Proposed margin formula, Proposed customer mapping; Reviewer + data team — Check scope and edge cases, Compare trusted results; Review outcome — Accept supported definition, Or revise / leave unresolved" loading="lazy" decoding="async"></picture><figcaption>Illustrative review cases: refunds change value; eligibility alone does not approve membership.</figcaption></figure>

## Use Git to manage accepted changes

Git can record model files, mappings, supporting explanations and test expectations together. A proposed change then has an inspectable diff: which formula changed, which concept was renamed, or which relationship now resolves differently. The repository does not have to mirror every generated conversation. It should preserve the artifacts another person needs to understand and reproduce the accepted definition.

For Northstar, a pull request might change the high-value threshold and update the explanation of when it takes effect. Reviewers compare the proposed behavior with the existing one and rerun the relevant examples. They can then approve the change through the team's normal process. This is a recommended engineering workflow, not a claim that Datus automatically configures Git review or manages the organization's release pipeline.

Merging a file does not by itself update every consumer. The team must ensure the intended deployed model uses the accepted revision and check which agents, reports or applications still reference older definitions. Keep an explicit record of the revision used for important recurring outputs. If historical reports should retain the earlier policy, represent that requirement deliberately rather than silently rewriting their meaning.

<figure><picture><source media="(max-width: 600px)" srcset="/images/operationalize-semantic-model-ontology/git-mobile.svg"><img src="/images/operationalize-semantic-model-ontology/git.svg" alt="Version the definition and its evidence: Proposed revision — - Previous threshold, + Reviewed new threshold; Git review — Model + mapping + rationale, Updated expected cases; Release separately — Load intended revision, Check consuming clients" loading="lazy" decoding="async"></picture><figcaption>Git merging records an accepted change; deployment to consumers is a separate team-managed step.</figcaption></figure>

## Make shared execution part of each consumer's workflow

A shared definition is useful when consumers actually use it. DOSI resolves supported metric and concept requests against compatible models and compiles SQL for a supported execution target. The database still performs the data work. The agent chooses the question, scope and next investigation; the runtime supplies the modeled calculation. A stable formula does not guarantee that the agent selected the right period or customer population.

Datus Agent can use these definitions during analysis. Codex and Claude can consume semantic tools through a configured, supported MCP integration, rather than maintaining private copies of the margin formula. Applications can also use supported DOSI interfaces directly. Each integration needs the correct model, connection and authorization context; installing an agent alone does not establish shared semantics or identical access.

The <a href="https://dosi.datus.ai/agents/">DOSI agent integration guide</a> provides the relevant connection starting points. Northstar should test the same scoped question through each intended client and inspect the metric identity and filters before comparing numbers. Differences may arise from permissions, freshness or different date ranges. Identical numbers do not prove that the clients used the same definition unless that execution context is also checked.

<figure><picture><source media="(max-width: 600px)" srcset="/images/operationalize-semantic-model-ontology/execution-mobile.svg"><img src="/images/operationalize-semantic-model-ontology/execution.svg" alt="Several agents, one modeled calculation: Configured clients — Datus Agent, Codex / Claude; DOSI runtime — Discover metric or concept, Compile supported request; Your database — Execute compiled SQL, Return results for inspection" loading="lazy" decoding="async"></picture><figcaption>The agent chooses scope; the model supplies supported calculations; the database executes.</figcaption></figure>

## Organize the results for different kinds of work

The output format can change while the model remains shared. A conversation supports an evolving question, a report organizes evidence for a decision, and a dashboard supports recurring observation. A business application can combine those calculations with a workflow of its own. What needs to remain explicit is the source of the calculation and the authority to act on it.

| Consumer experience | Northstar example | What to inspect |
| --- | --- | --- |
| Chatbot analysis | Ask why a customer qualifies; inspect refunds and margin | Metric, concept path, filters and evidence |
| HTML report | Prepare a membership-campaign review | Definition, period, limitations and snapshot date |
| Dashboard | Monitor the eligible population over time | Refresh behavior, shared calculations and viewer access |
| Application | Surface eligible customers beside membership records | Identity, query policy and human confirmation before actions |

Datus provides <a href="https://docs.datus.ai/dev/subagent/gen_visual_dashboard/">HTML dashboard</a> and <a href="https://docs.datus.ai/dev/subagent/gen_visual_report/">report-generation workflows</a>. Their role is to turn analysis into an appropriate presentation, not to make every generated output automatically governed by the model. When a workflow starts from custom SQL, review that calculation separately. A generated interface should not quietly create a second definition of a shared metric.

An application's action layer remains separate. Showing a qualifying customer is an analytical result; approving membership or sending an offer is an operational action with its own permissions and confirmation requirements. The model can support the evidence without authorizing the action. Our [composable analytics solution](/solutions/composable-analytics/) describes how the presentation layer can vary around reusable definitions.

<figure><picture><source media="(max-width: 600px)" srcset="/images/operationalize-semantic-model-ontology/outputs-mobile.svg"><img src="/images/operationalize-semantic-model-ontology/outputs.svg" alt="DOSI executes shared business definitions from the semantic model and supported ontology, reused in parallel by chatbot, HTML report, dashboard and business application" loading="lazy" decoding="async"></picture><figcaption>Four parallel consumer experiences reuse DOSI's shared business definitions. Each consumer still needs the intended query scope, access controls and freshness configuration.</figcaption></figure>

## Apply permissions to live reads and review what gets shared

An approved definition does not grant access to every underlying record. Northstar's regional manager may need a regional customer population, while headquarters can review a wider one. Apply the appropriate warehouse controls and the supported Datus policy path to those reads. Verify the actual user identity and execution path rather than assuming an instruction such as “only show my region” enforces security.

Datus SaaS includes SQL Policy mechanisms for supported row and column restrictions. Those controls depend on configuration and how the request reaches the backend. An embedded or authenticated viewer needs the intended identity association, and follow-up requests must stay on the protected path. The [row-level security guide](/blog/row-level-security-ai-analytics/) discusses these implementation boundaries and why a shared service identity needs particular care.

A static HTML export is a different sharing event. If permitted rows or aggregates are already embedded in the file, distributing that file can expose its contents without another live query. Review the audience, included detail and export behavior separately. IT can centralize supported query controls while still requiring a deliberate distribution policy for reports and downloaded artifacts.

<figure><picture><source media="(max-width: 600px)" srcset="/images/operationalize-semantic-model-ontology/permissions-mobile.svg"><img src="/images/operationalize-semantic-model-ontology/permissions.svg" alt="Identity and policy shape the permitted result: Regional manager — Authenticated caller, Assigned regional scope; Protected query path — Configured SQL Policy, Warehouse access controls; Permitted result — Authorized records / values, Review any static export" loading="lazy" decoding="async"></picture><figcaption>Illustrative configured path. A downloaded HTML file needs its own distribution review.</figcaption></figure>

## Treat feedback as a proposed change to the right artifact

When an answer looks wrong, identify what actually failed before editing the model. The agent may have chosen the wrong time window, the model may have an incorrect relationship, the source may be stale, or the business definition may have changed. These failures need different remedies. A correction in a chat does not automatically belong in the company's reusable knowledge.

For Northstar, “this customer should not qualify” might reveal a refund that has not arrived in the warehouse. Changing the eligibility rule would hide the freshness issue. Alternatively, it might reveal that the policy now excludes a category of purchases. That change belongs in the definition, explanation and relevant tests, followed by review and deployment through the team's chosen process.

Keep a small set of representative questions and boundary records for recurring checks. Revisit them when mappings, source structures, definitions or access policies change. This is an operating practice the team owns, not a promise of automatic drift detection or a universal release gate. Start with the workflow people already need, and add coverage as real usage reveals new questions.

<figure><picture><source media="(max-width: 600px)" srcset="/images/operationalize-semantic-model-ontology/feedback-mobile.svg"><img src="/images/operationalize-semantic-model-ontology/feedback.svg" alt="Send feedback to the source of the problem: Observed problem — Wrong period? Late refund?, Changed business policy?; Targeted correction — Query scope / source data, Or model definition; Review + rerun checks — Accept the justified change, Update intended consumers" loading="lazy" decoding="async"></picture><figcaption>Feedback proposes a correction. It does not automatically approve or deploy a new company rule.</figcaption></figure>

## Conclusion

Operational models connect knowledge, executable definitions and everyday use. Datus helps teams build and consume that context; reviewers establish the meaning, Git records accepted changes, and DOSI executes supported definitions across configured consumers. The feedback loop works when proposed corrections return to review rather than becoming unexamined shared rules.

Start with one decision, one accountable owner and a few questions whose answers can be checked. Explore the [Datus semantic layer](/solutions/semantic-layer/) or [Datus Studio](https://studio.datus.ai/) to bring that workflow into a working project. Datus Agent is open source; DOSI is source-available under Elastic License 2.0, and Studio is commercial.

## Frequently asked questions

### Do we need an enterprise-wide ontology before using Datus?

No. Start with the concepts, measures and relationships needed for one decision. Expand when another question requires additional meaning or data. A smaller model with reviewed scope is easier to inspect than a broad graph whose concepts have not been checked.

### Can we start from existing BI reports and ETL scripts?

Yes, where the available integrations and source-reading workflows support those inputs. Their queries, datasets and transformation logic provide evidence for modeling. They do not establish business authority by themselves. Review the original purpose, current applicability, supported format and access permissions before reusing their logic.

### Does Git automatically publish a model to every agent?

No. Git manages changes and supports review; deployment and consumer configuration remain separate steps. Confirm which model revision each important execution path uses. The workflow described here recommends Git as an engineering practice, without assuming a built-in universal deployment pipeline.

### Can Datus Agent, Codex and Claude use the same definitions?

They can consume compatible definitions through supported, configured semantic interfaces. That requires the appropriate model, tools, connection and authorization. Compare the metric, scope and freshness when testing consistency. Shared definitions do not make different user permissions disappear.

### Does an ontology automatically authorize a business action?

No. Concepts and supported rules help locate evidence and compute classifications. An application or person still decides whether an action is permitted and appropriate. In Northstar's example, qualifying for membership is distinct from approving it, and both are distinct from sending a marketing campaign.

## Related articles

- [Data Ontology Example: A Retail Model for AI Agents](/blog/data-ontology-example/)
- [How Should AI Agents Validate Business Rules Before Reusing Them?](/blog/validate-business-rules-ai-agents/)
- [Row-Level Security for AI Analytics](/blog/row-level-security-ai-analytics/)
