---
title: "What Is Decision Intelligence? BI, Ontology and AI Agents"
description: "Learn what decision intelligence is, how it differs from BI, and how semantic models, ontology and AI agents support a practical decision intelligence platform."
author: "Evan Paul"
date: "2026-11-30"
lastmod: "2026-12-01"
heroImage: "/images/decision-intelligence/cover-option-c.jpg"
heroImageAlt: "Retail customers connect to purchase, return and metric evidence cards reviewed by a human decision-maker"
head:
  - - meta
    - name: keywords
      content: "decision intelligence, what is decision intelligence, decision intelligence examples, decision intelligence framework, decision intelligence platform, decision intelligence architecture, decision intelligence vs business intelligence, ontology, semantic models"
  - - link
    - rel: canonical
      href: https://datus.ai/blog/decision-intelligence/
---

# What Is Decision Intelligence? BI, Ontology and AI Agents

## TL;DR

Decision intelligence connects business choices to evidence, rules, actions and outcome review. BI supplies the facts; semantic models and ontology clarify their meaning; AI agents help evaluate options within an explicitly authorized workflow.

## What is decision intelligence?

**Decision intelligence (DI) is a discipline for designing and improving business decisions by connecting objectives, evidence, models, available actions and feedback.** It combines business expertise with analytics and, where useful, AI. Its central unit is a decision with an owner and measurable outcomes: which customers to invite, which inventory to replenish, or which account needs investigation.

A decision intelligence platform brings supporting capabilities into a working system. It may combine shared definitions, business rules, predictive models, optimization, agent tools and operational integrations. Some implementations prepare evidence for people; others execute narrowly scoped decisions automatically. Neither generative AI nor full automation is required to practice DI.

For example, Northstar Living, a fictional retailer, wants to review customers for Premier membership. A margin report helps, but the manager also needs eligibility conditions, existing membership records and authority to approve an invitation. DI organizes these inputs around that choice. The goal is a decision someone can justify and evaluate afterward.

This article uses Northstar's existing synthetic data example. The customer classifications were rechecked through DOSI against a rebuilt sample database. The proposed decision workflow is illustrative; the example does not execute membership changes or measure their business impact.

<figure><picture><source media="(max-width: 600px)" srcset="/images/decision-intelligence/decision-brief-mobile.svg"><img src="/images/decision-intelligence/decision-brief.svg" alt="A decision brief connects the goal, supporting evidence and accountable owner" loading="lazy" decoding="async"></picture></figure>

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

The agent's execution authority is a separate design choice. An analytical agent may only prepare a review packet, while an operational agent may have explicitly approved write tools. A tool connection does not by itself guarantee policy compliance or complete auditability. Teams must define identity, permissions, confirmation and error handling for each action.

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

The manager now has a concrete choice to review, but still needs to consider budget, existing commitments and the intended policy scope. A stricter rule creates a smaller eligible population; it does not prove a better commercial outcome. Keeping that boundary visible is part of a useful decision intelligence system.

## Typical decision intelligence platform architecture and solutions

A decision intelligence platform usually combines data access, business context, decision logic, workflow and outcome monitoring. It can sit alongside existing warehouses, BI and operational applications. The exact design depends on whether the task needs an explanation for a person, a recommendation or an executable decision service.

The following architecture is a reference pattern, not a universal standard or a claim that one product supplies every layer. Security, versioning and observability span the whole system. Batch data can be sufficient for a weekly membership review; streaming is appropriate only when the decision requires fresher state.

<figure><picture><source media="(max-width: 600px)" srcset="/images/decision-intelligence/platform-architecture-mobile.svg"><img src="/images/decision-intelligence/platform-architecture.svg" alt="Data sources feed shared metrics and ontology, which support decision logic and agents; authorized workflows connect decisions to operational applications and outcome records" loading="lazy" decoding="async"></picture></figure>

| Capability | Typical implementation | Question to settle before deployment |
| --- | --- | --- |
| Data access | Warehouse queries, APIs or event ingestion | Is the evidence fresh enough, complete and correctly scoped? |
| Business context | Semantic models, ontology, policy documents and reviewed SQL | Which definition is authoritative, and what version applies? |
| Decision logic | Decision tables, rules, predictive models or optimization | Are we classifying eligibility, predicting an outcome or optimizing an action? |
| Agent and workflow | Tool calls, orchestration, review queues and approvals | What can the agent propose, and what can it execute? |
| Operational integration | Permissioned APIs to CRM, ERP or other systems | How are approvals, duplicate requests, failures and retries handled? |
| Outcome evaluation | Decision records, monitoring and experiment analysis | Can we connect a choice to later observations without overstating its effect? |

### Rules and decision services

A rules-based solution suits explicit conditions such as eligibility or approval thresholds. Business owners specify the policy, engineers test its execution, and applications call the resulting service. The <a href="https://www.omg.org/dmn/" rel="nofollow noopener">OMG Decision Model and Notation (DMN)</a> standard provides a way to describe decisions and rules, including decision tables. DMN is one implementation option, not a requirement for DI or a claim about DOSI's model format.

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
| Evaluation | Test boundary cases and compare the process with the existing human or rules-based baseline |
| Operational safety | Show what happens when approval expires, an API fails or the same action is requested twice |
| Feedback | Record the choice and outcome, then propose a reviewed change rather than silently changing policy |

Access remains essential when results leave chat and become reports. A regional manager may legitimately see fewer customer records than headquarters, even when both use the same metric definition. Our [row-level security guide](/blog/row-level-security-ai-analytics/) explains that distinction. Validation also needs ownership: the [business-rule validation guide](/blog/validate-business-rules-ai-agents/) covers how candidate knowledge becomes suitable for reuse.

Start with one recurring decision whose inputs and current process can be checked. Establish a baseline for review effort, errors or outcomes, then evaluate the proposed workflow against it. Broader automation should follow demonstrated reliability and explicit authorization. A small, inspectable process is easier to improve than an ambitious system with unclear authority.

## Where Datus fits in a decision intelligence architecture

Datus supplies the business-context and analytical foundation for agent-assisted decisions. Datus Agent helps teams turn supported source knowledge into models that people review; DOSI executes supported requests over shared semantic definitions and ontology mappings. Agents can then use those definitions to prepare evidence through chat, reports, dashboards or applications. This places Datus between existing data sources and the decision experience, while the organization retains ownership of policy and action authority.

<figure><picture><source media="(max-width: 600px)" srcset="/images/decision-intelligence/datus-fit-mobile.svg"><img src="/images/decision-intelligence/datus-fit.svg" alt="Existing data and expert knowledge support a reviewed Datus and DOSI context layer; agents consume it through multiple interfaces, while approvals and operational actions remain separately authorized" loading="lazy" decoding="async"></picture></figure>

Northstar demonstrates this foundation: DOSI produces the sample classifications and mapped record queries, while an agent can explain how those facts relate to a membership review. The <a href="https://docs.datus.ai/dev/subagent/ontology_analyst/">OntologyAnalyst documentation</a> describes concept-oriented analysis, and the <a href="https://dosi.datus.ai/reference/ontology/">DOSI ontology reference</a> documents supported mappings and currently marks that interface experimental. Confirm the deployed version and supported constructs before designing around them. The example does not demonstrate automatic membership approval, causal optimization or a complete operational decision platform.

For teams seeking reusable business meaning across supported warehouses and agent interfaces, start with the [Datus ontology solution](/solutions/ontology/) or explore it in <a href="https://studio.datus.ai/">Datus Studio</a>. Existing decision services can remain responsible for formal approvals and operational changes. Datus Agent is open source under Apache 2.0; DOSI is source-available under Elastic License 2.0, and Studio is commercial. Apache Ossie provides the open modeling standard; portability depends on the constructs supported by each consumer.

## Conclusion

Decision intelligence starts with a choice and builds the evidence, rules, authority and feedback needed to improve it. BI, semantic models, ontology and AI agents contribute different parts of that process. Northstar shows why the boundaries matter: a correct qualification result can inform a decision without creating a membership or proving a commercial benefit.

Begin with one recurring decision, shared definitions and an accountable reviewer. Add prediction, optimization or automated action when the problem calls for them and the implementation can be evaluated. The useful result is a decision process your team can inspect and improve.

## Frequently asked questions

### What is a decision intelligence platform?

A decision intelligence platform combines capabilities for assembling evidence, applying decision logic, supporting or executing choices, and reviewing outcomes. Implementations may include rules, predictive models, optimization, agents and operational integrations. The scope varies: some support human decisions, while others automate bounded tasks under explicit policies.

### What is the difference between business intelligence and decision intelligence?

BI emphasizes reporting and analysis; DI explicitly models the choice, available actions, constraints, owner and feedback. They work together. A dashboard supplies evidence, while the decision process establishes how that evidence should inform an authorized action and how the result will be evaluated.

### Does decision intelligence require ontology or AI agents?

No. A well-designed human process or deterministic decision service can practice DI without either. Ontology helps when related business concepts and statuses need explicit meaning. Agents help when gathering evidence, clarifying intent and comparing alternatives involve multiple tools or sources. Their value depends on the task.

### Does ontology make a decision causal or explainable?

Ontology makes concepts and relationships explicit, which can improve traceability. It does not automatically prove cause and effect or validate a recommendation. Causal claims require supporting assumptions and evidence; a useful explanation also needs the applicable definitions, calculations and decision logic.

### Can Datus automate every part of decision intelligence?

This example demonstrates business-context construction, semantic execution and agent-assisted analytical review. It does not demonstrate complete approval orchestration, operational write-back or causal optimization. Teams can connect analytical evidence to a separately authorized decision workflow and evaluate that integration against their own requirements.

## Related articles

- [Data Ontology Example: A Retail Model for AI Agents](/blog/data-ontology-example/)
- [How Should AI Agents Validate Business Rules Before Reusing Them?](/blog/validate-business-rules-ai-agents/)
- [Row-Level Security for AI Analytics](/blog/row-level-security-ai-analytics/)
