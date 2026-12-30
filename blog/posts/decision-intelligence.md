---
title: "What Is Decision Intelligence? BI, Ontology and AI Agents"
description: "Learn what decision intelligence is, how it differs from BI, and how semantic models, ontology and AI agents support a practical decision intelligence platform."
author: "Evan Paul"
date: "2026-11-30"
lastmod: "2026-12-24"
heroImage: "/images/decision-intelligence/cover-editorial.jpg"
heroImageAlt: "From Insight to Decision: evidence branches to parallel Review, Hold and Investigate options"
head:
  - - meta
    - name: keywords
      content: "decision intelligence, what is decision intelligence, decision intelligence examples, decision intelligence framework, decision intelligence platform, decision intelligence architecture, decision intelligence vs business intelligence, AI decisioning, decision services, ontology, semantic models"
  - - link
    - rel: canonical
      href: https://datus.ai/blog/decision-intelligence/
---

# What Is Decision Intelligence? BI, Ontology and AI Agents

## TL;DR

Decision intelligence connects a business choice to evidence, policy and outcome review. Semantic models and ontology establish business meaning; agents assemble context. When a choice becomes automated, tested decision logic and explicit action permissions belong in the design.

## What is decision intelligence?

**Decision intelligence (DI) is a discipline for designing and improving business decisions by connecting objectives, evidence, models, available actions and feedback.** It combines business expertise with analytics and, where useful, AI. Its central unit is a decision with an owner and measurable outcomes: which customers to invite, which inventory to replenish, or which account needs investigation.

A decision intelligence platform brings supporting capabilities into a working system. An **AI decisioning platform** focuses more specifically on turning repeatable operational choices into maintained, executable logic. DI is the broader discipline; a decision service is one way to put it into production. A team can practice DI through human review before it automates any action.

Forrester’s <a href="https://www.forrester.com/report/the-ai-decisioning-platforms-landscape-q4-2026/RES200000279" rel="nofollow noopener">The AI Decisioning Platforms Landscape, Q4 2026</a>, published December 4, highlights business ownership of decision logic, controls for agent-driven decisions and evaluation against outcomes. For a data team, the architectural question is concrete: where do shared facts end, where does policy execute, and who authorizes the resulting action?

For example, Northstar Living, a fictional retailer, wants to review customers for Premier membership. A margin report helps, but the manager also needs eligibility conditions, existing membership records and authority to approve an invitation. DI organizes these inputs around that choice. The goal is a decision someone can justify and evaluate afterward.

This article uses Northstar's existing synthetic data example. The customer classifications were rechecked through DOSI against a rebuilt sample database. The proposed decision workflow is illustrative; the example does not execute membership changes or measure their business impact.

<figure><picture><source media="(max-width: 600px)" srcset="/images/decision-intelligence/decision-brief-mobile.svg"><img src="/images/decision-intelligence/decision-brief.svg" alt="A decision brief connects the goal, supporting evidence and accountable owner" loading="lazy" decoding="async"></picture></figure>

## Watch the hotel team weigh a cancellation fee

A hotel manager wants to add a late-cancellation fee to every corporate contract after a guest cancels a nine-night stay. In this fictional example, see how the team uses Datus and DOSI to trace the booking and check whether the proposed rule would have applied.

<div class="post-video">
  <iframe src="https://www.youtube-nocookie.com/embed/62q7WoLN2fs?rel=0" title="Room for Doubt: Who Pays for Nine Canceled Nights?" loading="lazy" allow="encrypted-media; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>
</div>

English · 4:42 · [Watch on YouTube](https://www.youtube.com/watch?v=62q7WoLN2fs)

## Business intelligence vs. decision intelligence

**Business intelligence makes performance visible; decision intelligence explicitly organizes how evidence leads to a choice and how that choice is evaluated.** BI remains an important input to DI. A dashboard can reveal a declining margin, while a decision process asks which response is appropriate given policy, budget and uncertainty.

The distinction is about emphasis, rather than a strict boundary between product categories. BI teams already support decisions, and modern BI can include forecasts, alerts and workflows. DI makes the decision itself an explicit object of design instead of assuming the user will work out every next step after viewing a report.

| Dimension | Business intelligence emphasis | Decision intelligence emphasis |
| --- | --- | --- |
| Starting point | A business question, dataset or performance measure | A named decision with an owner, options and constraints |
| Main question | What happened, what is happening, and where? | What should we do, under which conditions, and how will we evaluate it? |
| Main artifact | A metric, report, dashboard or analysis | A recommendation or decision record linked to evidence and action |
| Time perspective | Historical and current analysis; may include forecasts | Current choices and expected outcomes, informed by historical evidence |
| Execution | Usually a person or separate workflow acts on the analysis | Support, augmentation or authorized automation is designed into the process |
| Feedback | Tracks performance and trends | Connects the choice, policy version and subsequent observations |

At Northstar, BI might show contribution margin by customer. DI asks whether a customer should enter a membership review, what conditions apply, whether membership already exists and who can approve the next action. Both use the same underlying facts. The difference is the decision context wrapped around those facts.

<figure><picture><source media="(max-width: 600px)" srcset="/images/decision-intelligence/bi-vs-di-mobile.svg"><img src="/images/decision-intelligence/bi-vs-di.svg" alt="BI connects data to reporting; DI connects evidence to options, an authorized decision and outcome review" loading="lazy" decoding="async"></picture></figure>

## How does decision intelligence work?

A practical DI workflow moves from a defined choice to evidence, evaluation, authorized action and feedback. Each stage should have a clear output. Teams can begin with a human review process and add automation where the rules and risks justify it.

### Define the decision and its boundaries

Name the decision, responsible owner, available options and success measure before selecting an algorithm. For Northstar, the initial task is to prepare a Premier membership review list. The options include recommending a candidate, retaining an existing status or requesting more evidence. This scope avoids confusing an analytical classification with permission to grant benefits.

### Assemble evidence under agreed definitions

Calculate the relevant measures using a reviewed semantic model, then connect them to the relevant business entities and records. The evidence should retain its period, grain, source and access scope. A customer margin for one reporting window cannot silently stand in for lifetime value or expected future profit.

### Evaluate options against rules and objectives

A deterministic rule can establish eligibility; a predictive model can estimate an uncertain outcome; an optimizer can compare allocations under constraints. These tools answer different questions and can be combined when the use case needs them. A qualification threshold alone cannot identify the most profitable offer or establish what caused a customer to return a purchase.

### Make or authorize the choice

Decide how much authority the system has. The same evidence may support different levels of automation depending on the business risk and available integrations. A practical separation is:

| Mode | System contribution | Human and operational responsibility |
| --- | --- | --- |
| Decision support | Assembles evidence, comparisons and open questions | A person evaluates options and decides |
| Decision augmentation | Proposes an action with supporting rationale and uncertainty | A person approves, changes or rejects the recommendation |
| Decision automation | Executes a bounded choice through an authorized integration | Owners define policy, limits, monitoring and escalation |

Confidence scores are useful only when their meaning and calibration are established. A language model expressing confidence does not itself justify an operational action. Permission checks and approval requirements must operate independently of how persuasive the answer sounds.

### Record the outcome and review the process

Retain the inputs, applicable rule version, selected option, approver and execution status in a decision record. Later connect that record to observed outcomes and investigate differences from expectations. A business rule change should go through review rather than emerge silently from agent memory. Improvements may require correcting data, changing a definition or testing a different policy.

This feedback loop supports learning, but it does not automatically establish causality. If an invited customer buys again, seasonality or an unrelated promotion may explain the purchase. Measuring the effect of the invitation needs a suitable experiment or other defensible evaluation design.

<figure><picture><source media="(max-width: 600px)" srcset="/images/decision-intelligence/decision-workflow-mobile.svg"><img src="/images/decision-intelligence/decision-workflow.svg" alt="Define the choice, gather evidence, evaluate options, authorize action and review outcomes; reviewed changes feed back into the next decision" loading="lazy" decoding="async"></picture></figure>

## How ontology, semantic models and AI agents support DI

Semantic models, ontology and agents have complementary roles. The semantic model defines calculations, ontology represents business concepts and relationships, and the agent uses these resources to investigate a question. Separating those responsibilities makes the resulting recommendation easier to inspect.

### Semantic models establish the facts

A semantic model defines measures such as contribution margin, delivered orders and order return rate, including their data mappings and aggregation rules. Northstar's model combines revenue, refunds, product costs and specified variable costs at the intended grain. Its return-rate measure counts returned orders rather than returned units. Those distinctions matter because changing the calculation can change who qualifies.

A shared definition makes computation more consistent, but data quality, freshness and access still need checks. The model also needs an explicit period and units. Northstar's example uses delivered orders from September 20, 2025 up to September 20, 2026, with returns and refunds cut off before October 20, 2026 UTC; customer amounts are expressed in dollars.

### Ontology connects the facts to business meaning

Ontology represents concepts such as Customer, Order, Refund and Membership, with named relationships between them. It helps distinguish a calculated eligibility condition from a recorded membership state. A customer can qualify under a proposed policy without already holding benefits under that policy. Our [retail ontology example](/blog/data-ontology-example/) shows the model, mappings and reproduction artifacts.

An ontology can represent constraints and, when explicitly modeled, causal hypotheses. A relationship graph alone does not establish causality, guarantee clean data or enforce every described rule. The implementation must specify which constraints execute, which serve as context and which require a separate review. These distinctions are important when an agent interprets a business concept rather than merely returns a number.

### AI agents assemble and explain the evidence

An agent can clarify the request, discover relevant definitions, call approved tools, compare scoped results and summarize the alternatives. It can present the evidence through chat, an HTML report, a dashboard or an application. These are different consumption formats for the same definitions; they do not need to form a sequential workflow.

An agent can assist on both sides of a policy: help an expert draft and test it, then call the reviewed version during an investigation. These are different permissions. At Northstar, the assistant may propose a higher margin threshold, but the membership reviewer decides whether that change should take effect. Publishing the approved rule must remain separate from generating a plausible suggestion.

At runtime, the agent can submit scoped facts to a decision service and explain the returned reason. Connecting that service through an API or MCP makes it callable; the service and surrounding workflow still need to check identity, rule version and action authority. A result such as “eligible for review” gives the agent evidence to present. An invitation or benefits change requires a separately authorized operation.

<figure><picture><source media="(max-width: 600px)" srcset="/images/decision-intelligence/decision-layers-mobile.svg"><img src="/images/decision-intelligence/decision-layers.svg" alt="A semantic model supplies metrics, ontology distinguishes customer qualification from membership, and an agent prepares evidence for a human decision" loading="lazy" decoding="async"></picture></figure>

## Decision intelligence example: reviewing Premier membership

Northstar's rule A requires at least $3,000 in contribution margin, six distinct delivered orders and an order return rate no greater than 20%. These are fictional policy choices, not recommended retail thresholds. The following values come from the verified synthetic fixture.

| Customer | Contribution margin | Delivered orders | Order return rate | Rule A result |
| --- | ---: | ---: | ---: | --- |
| Maya Chen | $7,325.24 | 8 | 12.50% | Qualifies |
| Daniel Brooks | $3,308.16 | 7 | 0.00% | Qualifies |
| Sofia Rivera | $3,188.49 | 6 | 16.67% | Qualifies |
| Lucas Martin | $5,415.29 | 9 | 33.33% | Fails return-rate condition |
| Priya Shah | $4,359.59 | 5 | 0.00% | Fails order-count condition |

Lucas has a high margin but fails the return condition; Priya meets the margin and return thresholds but has too few orders. An agent should explain those specific conditions. It should then inspect recorded membership before recommending any next step. The classification does not tell the manager whether an invitation will improve retention.

Northstar can also inspect an alternative. Rule B raises the margin threshold to $4,000 and retains the other conditions: only Maya qualifies, while Daniel and Sofia no longer meet the margin requirement. Existing membership records still refer to rule A and their original benefits. Comparing B with A changes the analytical result without rewriting the historical record.

<figure><picture><source media="(max-width: 600px)" srcset="/images/decision-intelligence/policy-review-mobile.svg"><img src="/images/decision-intelligence/policy-review.svg" alt="Rule A qualifies Maya, Daniel and Sofia; proposed rule B qualifies Maya only; recorded memberships remain under their original rule" loading="lazy" decoding="async"></picture></figure>

The manager now has a concrete choice to review, but still needs to consider budget, existing commitments and the intended policy scope. A stricter rule creates a smaller eligible population; it does not prove a better commercial outcome. Before adopting rule B, the team should compare both versions against the same customer evidence, review everyone whose classification changes, and keep a way to restore the previous policy.

The next test is whether the decision behaves properly at its boundaries. These are proposed acceptance cases for Northstar, separate from the fixture results above:

| Test case | Expected behavior before release |
| --- | --- |
| Exactly $3,000 margin, ten delivered orders and two returned orders | Pass rule A: the margin and 20% return-rate boundaries are inclusive |
| $2,999.99 margin, with those same order counts | Fail the margin condition and return that reason |
| Refund evidence is missing for the required period | Flag incomplete evidence for review; do not silently treat missing refunds as zero |
| A customer qualifies but already holds Premier membership | Show the existing membership and avoid proposing a duplicate enrollment |

These tests cover different responsibilities: metric calculations, policy evaluation, data completeness and operational state. Passing a SQL query checks only part of the process. The business owner should agree on the expected behavior before the team turns a review aid into an automated service.

## Typical decision intelligence platform architecture and solutions

A decision intelligence platform usually combines data access, business context, decision logic, workflow and outcome monitoring. It can sit alongside existing warehouses, BI and operational applications. The exact design depends on whether the task needs an explanation for a person, a recommendation or an executable decision service.

A useful design separates the evidence request, the policy decision and the action. The agent coordinates the request; a shared model supplies consistent measures; reviewed policy determines the permitted result; the receiving application applies the required authorization. Those roles can live in one product or several services. Batch data can be sufficient for a weekly membership review; streaming is appropriate only when the decision requires fresher state.

<figure><picture><source media="(max-width: 600px)" srcset="/images/decision-intelligence/platform-architecture-mobile.svg"><img src="/images/decision-intelligence/platform-architecture.svg" alt="Shared definitions provide evidence to an agent; a separately reviewed policy service returns a decision; an authorized workflow handles actions and records the outcome" loading="lazy" decoding="async"></picture></figure>

| Capability | Typical implementation | Question to settle before deployment |
| --- | --- | --- |
| Data access | Warehouse queries, APIs or event ingestion | Is the evidence fresh enough, complete and correctly scoped? |
| Business context | Semantic models, ontology, policy documents and reviewed SQL | Which definition is authoritative, and what version applies? |
| Decision logic | Decision tables, rules, predictive models or optimization | Are we classifying eligibility, predicting an outcome or optimizing an action? |
| Agent and workflow | Tool calls, orchestration, review queues and approvals | What can the agent propose, and what can it execute? |
| Operational integration | Permissioned APIs to CRM, ERP or other systems | How are approvals, duplicate requests, failures and retries handled? |
| Outcome evaluation | Decision records, monitoring and experiment analysis | Can we connect a choice to later observations without overstating its effect? |

### Rules and decision services

A rules-based solution suits explicit conditions such as eligibility or approval thresholds. Business owners specify the policy, engineers test its execution, and applications call the resulting service. A policy update should have a reviewed version, an effective period, regression cases and a deployment or rollback path. The <a href="https://www.omg.org/dmn/" rel="nofollow noopener">OMG Decision Model and Notation (DMN)</a> standard is one way to express decision logic, including decision tables; it is separate from Apache Ossie’s semantic modeling role.

Dedicated decisioning products address this operational layer. For example, <a href="https://www.ibm.com/products/decision-intelligence" rel="nofollow noopener">IBM Decision Intelligence</a> describes policy-assisted authoring, testing and deployment of decision flows. A team evaluating such a runtime should test its own approval, explanation and change-management requirements. A semantic query engine supplies a different part of that architecture: consistent evidence for the decision.

### Predictive and optimization solutions

Predictive models estimate uncertain quantities such as demand or churn. Optimization selects an action under a stated objective and constraints, such as allocating a limited benefit budget. Either can extend a rules-based system, but the team must validate its assumptions and evaluate performance on the actual decision. A forecast is not an action policy, and an objective function does not decide which trade-offs the organization should accept.

### Agent-assisted solutions built around the existing data stack

A composable approach keeps the warehouse, shared definitions and existing operational systems, while an agent coordinates analytical requests and presents evidence. This works well when subject-matter expertise and review remain central. It also makes responsibility for the approval system and write-back integration explicit. Teams that need high-volume automated decisions should evaluate the rules runtime, operational reliability and audit capabilities alongside the agent experience.

## Implementation challenges and what to evaluate

A credible DI implementation needs more than a compelling recommendation. Buyers should ask for a complete example that begins with a business question and ends with an inspectable choice or action. The demonstration should also include a case where the system lacks enough evidence and must stop or request clarification.

| Evaluation area | Ask the team or vendor to demonstrate |
| --- | --- |
| Business meaning | Resolve conflicting definitions, retain the owner and identify the effective version |
| Evidence quality | Show the period, grain, freshness and source behind a recommendation |
| Access and authority | Apply the requesting user's data scope and separate read access from action permission |
| Policy release | Run threshold and missing-data tests; compare a proposed policy against the current version on the same inputs |
| Outcome evaluation | Measure review effort, errors and later business results against an agreed baseline |
| Operational safety | Show what happens when approval expires, an API fails or the same action is requested twice |
| Feedback | Connect the policy version and chosen action to later outcomes; show who can approve the next change |

Access remains essential when results leave chat and become reports. A regional manager may legitimately see fewer customer records than headquarters, even when both use the same metric definition. Our [row-level security guide](/blog/row-level-security-ai-analytics/) explains that distinction. Validation also needs ownership: the [business-rule validation guide](/blog/validate-business-rules-ai-agents/) covers how candidate knowledge becomes suitable for reuse.

Choose the first use case by the decision you can inspect. A weekly membership review needs explainable eligibility and existing-customer context. A replenishment decision adds stock freshness, lead times and capacity constraints. An automated offer adds consent, budget and response measurement. These examples create different evaluation requirements, even if each product is marketed as decision intelligence.

For Northstar, count how often reviewers need to correct an eligibility result and how long a review takes. Evaluate commercial outcomes separately: repeat purchasing after an invitation is not proof that the invitation caused it. Decide how those outcomes will be compared before using them to revise policy. Better feedback starts with a reliable decision record and an agreed evaluation method.

## Where Datus fits in a decision intelligence architecture

Datus provides trusted enterprise data context for AI agents. It helps teams turn business knowledge from documents, SQL and data structures into semantic models and ontology that people review. DOSI executes supported analytical requests over those shared definitions. Agents can reuse the resulting context through chat, reports, dashboards or applications, while the organization retains ownership of policy and action authority.

<figure><picture><source media="(max-width: 600px)" srcset="/images/decision-intelligence/datus-fit-mobile.svg"><img src="/images/decision-intelligence/datus-fit.svg" alt="Existing data and expert knowledge support a reviewed Datus and DOSI context layer; agents consume it through multiple interfaces, while approvals and operational actions remain separately authorized" loading="lazy" decoding="async"></picture></figure>

Northstar demonstrates this foundation: DOSI produces the sample classifications and mapped record queries, while an agent explains their relevance to a membership review. The <a href="https://docs.datus.ai/dev/subagent/ontology_analyst/">OntologyAnalyst documentation</a> describes concept-oriented analysis, and the <a href="https://dosi.datus.ai/reference/ontology/">DOSI ontology reference</a> documents the supported mappings as experimental. Teams can pass this evidence to a manager or a separately implemented decision service. Policy releases, approvals and operational changes need their own tested integration; this example stops at analytical review.

For teams seeking reusable business meaning across supported warehouses and agent interfaces, start with the [Datus ontology solution](/solutions/ontology/) or explore it in <a href="https://studio.datus.ai/">Datus Studio</a>. Existing decision services can remain responsible for formal approvals and operational changes. Datus Agent is open source under Apache 2.0; DOSI is source-available under Elastic License 2.0, and Studio is commercial. Apache Ossie provides the open modeling standard; portability depends on the constructs supported by each consumer.

## Conclusion

Decision intelligence starts with a choice and builds the evidence, rules, authority and feedback needed to improve it. BI, semantic models, ontology and AI agents contribute different parts of that process. Northstar shows why the boundaries matter: a correct qualification result can inform a decision without creating a membership or proving a commercial benefit.

Begin with one recurring decision, shared definitions and an accountable reviewer. Add prediction, optimization or automated action when the problem calls for them and the implementation can be evaluated. The useful result is a decision process your team can inspect and improve.

## Frequently asked questions

### What is a decision intelligence platform?

A decision intelligence platform combines capabilities for assembling evidence, applying decision logic, supporting or executing choices, and reviewing outcomes. Implementations may include rules, predictive models, optimization, agents and operational integrations. The scope varies: some support human decisions, while others automate bounded tasks under explicit policies.

### How is AI decisioning different from decision intelligence?

Decision intelligence is the broader discipline of designing choices, evidence and feedback. AI decisioning emphasizes the maintained software that evaluates repeatable choices within an application, workflow or agent. A useful evaluation checks how a policy is tested, released, called and changed, alongside how its inputs are calculated.

### What is the difference between business intelligence and decision intelligence?

BI emphasizes reporting and analysis; DI explicitly models the choice, available actions, constraints, owner and feedback. They work together. A dashboard supplies evidence, while the decision process establishes how that evidence should inform an authorized action and how the result will be evaluated.

### Does decision intelligence require ontology or AI agents?

No. A well-designed human process or deterministic decision service can practice DI without either. Ontology helps when related business concepts and statuses need explicit meaning. Agents help when gathering evidence, clarifying intent and comparing alternatives involve multiple tools or sources. Their value depends on the task.

### Does ontology make a decision causal or explainable?

Ontology makes concepts and relationships explicit, which can improve traceability. It does not automatically prove cause and effect or validate a recommendation. Causal claims require supporting assumptions and evidence; a useful explanation also needs the applicable definitions, calculations and decision logic.

### Can Datus automate every part of decision intelligence?

This example demonstrates business-context construction, semantic execution and agent-assisted analytical review. It does not demonstrate complete approval orchestration, operational write-back or causal optimization. Teams can connect analytical evidence to a separately authorized decision workflow and evaluate that integration against their own requirements.

## Related articles

- [AI-Assisted Decision Making With a Human Review Trail](/blog/ai-assisted-decision-making/)

- [Data Ontology Example: A Retail Model for AI Agents](/blog/data-ontology-example/)
- [How Should AI Agents Validate Business Rules Before Reusing Them?](/blog/validate-business-rules-ai-agents/)
- [Row-Level Security for AI Analytics](/blog/row-level-security-ai-analytics/)
