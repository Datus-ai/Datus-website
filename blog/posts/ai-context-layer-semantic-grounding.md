---
title: "AI Context Layer: Why AI Agents Need Semantic Grounding"
description: "Raw text-to-SQL guesses. An AI context layer grounds agents in governed metrics, relationships and permissions. Learn the framework and where Datus fits."
heroImage: "/images/ai-context-layer-semantic-grounding/cover-generated.jpg"
heroImageAlt: "Editorial illustration: a luminous violet lens turns scattered data fragments into a single grounded answer."
author: "Joanna He"
date: 2026-12-30
lastmod: 2026-12-30
head:
  - - meta
    - name: keywords
      content: "AI context layer, semantic grounding, semantic layer for AI agents, text-to-SQL, governed metrics, data context layer, metric definitions, Datus"
  - - meta
    - property: og:title
      content: "AI Context Layer: Why AI Agents Need Semantic Grounding"
  - - meta
    - property: og:description
      content: "Raw text-to-SQL guesses. An AI context layer grounds agents in governed metrics, relationships and permissions. Learn the framework and where Datus fits."
  - - meta
    - property: og:type
      content: article
  - - meta
    - property: og:url
      content: https://datus.ai/blog/ai-context-layer-semantic-grounding/
  - - meta
    - property: og:image
      content: https://datus.ai/logo_dark.svg
  - - meta
    - name: twitter:card
      content: summary_large_image
  - - link
    - rel: canonical
      href: https://datus.ai/blog/ai-context-layer-semantic-grounding/
---

# AI Context Layer: Why AI Agents Need Semantic Grounding

## TL;DR

- **Raw text-to-SQL asks a model to reconstruct business meaning from storage metadata.** A schema names tables, columns and types; it does not say which definition of revenue is approved, how datasets may join, or which rows the caller may read.
- **Three failures recur in production.** Metric ambiguity drifts formulas apart, grain mismatches inflate totals through join fan-out, and permission boundaries fail when a query runs under a shared connection identity.
- **An AI context layer is a superset of the semantic layer.** The core supplies certified metrics, dimensions, explicit joins and access policies; the wider layer adds a glossary, natural-language guidance, exclusions, lineage and external context.
- **Semantic grounding changes the task.** The model selects governed objects and a compiler applies formulas, grain rules and, where supported, caller-scoped security.
- **Delivery and evaluation close the loop.** MCP standardizes how agents reach a context layer but does not enforce permissions by itself; evals and regression tests check whether a definition change helped.

**An AI context layer** is the governed boundary between raw data and an AI agent. It supplies approved definitions for metrics and dimensions, rules for joining them, the caller's permitted row scope, and the business context needed to interpret an answer. It replaces open-ended “write SQL from these tables” with a narrower operation: select the right governed objects, compile them, execute under policy, and return the result with evidence.

## 1. Why raw text-to-SQL fails in enterprise AI

Raw text-to-SQL is the shortest path from a question to a number. An agent gets the prompt and physical metadata — tables, columns, types and keys — writes SQL and runs it. It looks strong in a demo. Production adds many tables, several valid definitions and real consequences for a confident wrong answer.

The core problem is that a schema describes storage, not business meaning. Column names and types record how data is persisted; they do not encode which revenue definition Finance approved, which customers belong in an active-logo count, or which row filter satisfies a regional access rule. A model can know the entire schema and still know none of the decisions that make the number defensible.

### 1.1 The anarchy of ungoverned inference

Without an authoritative layer, the model fills that gap on every request. It chooses a table, assembles a formula, guesses a join and invents a scope. The same prompt can produce different SQL on repeat runs; two users asking slightly different versions of one question can receive answers to different questions. This is ungoverned inference: each response is a fresh interpretation of rules that were never written down in the schema. The [failure patterns](/blog/why-text-to-sql-fails-without-a-semantic-layer/) are structural, not a model-capability gap.

### 1.2 Three failures that reach the numbers

Three failure modes account for much of the damage. They differ in mechanism but share a property: the SQL can execute while the answer is wrong, so no error prompts the user to check.

**Metric ambiguity and formula drift.** Revenue exists in more than one place: a bookings table may hold order value, a `recognised_revenue` ledger records earned revenue for a period, and a pre-computed annual recurring revenue table holds another measure. Each is real and available to the agent. Without an approved definition, the model may choose the wrong one or combine them in a novel way. Formula drift is the result over time: the model, a dashboard and two prompt variants each derive “revenue” slightly differently. The business risk is loss of confidence: a VP of Sales and a VP of Finance receive numbers that differ by millions, and both are hard to defend.

**Grain mismatch and invalid joins.** Grain is the level of detail one row represents. A subscriptions table may hold one row per account per month, while `invoice_items` holds one row per invoice line, several per invoice. Joining them directly repeats each subscription row for every matching line; a `SUM` of subscription revenue then counts the account more than once. This join fan-out multiplies rows before aggregation. The query runs and the number looks plausible. The business risk is a math error that survives review because every table and column name is real.

**Permission-boundary failures.** Raw text-to-SQL runs with the database identity behind the agent's connection, which may see every tenant, region and salary record even though the person asking is not entitled. Row-level security (RLS) adds a predicate so a caller can read only the records in their scope. A prompt that says “show only my region” is a request to the model, not an access control; the model can be talked out of it or skip it. The business risk is a privacy or compliance breach, cross-tenant exposure and an audit trail that cannot explain who could see what.

## 2. What an AI context layer is

An AI context layer is a governed execution and context boundary between raw data sources and the interfaces that ask questions: agents, BI tools, coding assistants and MCP clients. It combines a semantic core with business context and delivery. It does not answer questions by itself; it gives a consumer what it needs to produce a defensible answer.

Data sources sit below, the context layer sits in the middle, and consumers sit above. A single governed route lets agents, BI interfaces, APIs and MCP clients reuse the same definitions instead of each rebuilding meaning from schema metadata.

<figure><picture><source media="(max-width: 600px)" srcset="/images/ai-context-layer-semantic-grounding/context-layer-map-mobile.svg"><img src="/images/ai-context-layer-semantic-grounding/context-layer-map.svg" alt="Diagram: raw data sources feed an AI context layer containing a semantic layer core (metrics, dimensions, explicit joins, access policies) plus business glossary, natural-language guidance, exclusions and rules, lineage and external context; it delivers the result to AI agents, BI dashboards, coding assistants and applications." loading="lazy" decoding="async"></picture><figcaption>Figure 1. The semantic layer is the deterministic core. The AI context layer wraps it with business context, delivery and the wider rules an agent needs to choose the right definition.</figcaption></figure>

### 2.1 The semantic layer core and the context superset

The semantic layer core is the deterministic part. It holds certified metric and dimension definitions, valid join topologies and access policies expressed as code: which expression defines `recognised_revenue`, which field is `region`, which relationship is allowed, and which row filter applies. A semantic layer can exist without an agent; [what a semantic layer is](/blog/what-is-semantic-layer/) covers that foundation.

An AI context layer is the superset an autonomous agent needs. Around that core it places a business glossary, natural-language guidance for choosing the right metric, known exclusions such as test accounts or employee purchases, lineage, and external context retrieved through MCP. MCP (the Model Context Protocol) is an open standard that lets an AI client discover and call tools or context servers. Through it an agent can read a Jira issue or incident log in the same turn as a metric query, which is how it can explain not only what changed but why.

| | Semantic layer core | AI context layer |
| --- | --- | --- |
| Job | Define and compile governed metrics and dimensions | Supply everything an agent needs to choose, execute and explain a governed answer |
| Contains | Certified metrics, dimensions, explicit joins, access policies | The semantic core plus glossary, natural-language guidance, exclusions, lineage and external context |
| Scope | Structured warehouse queries | Structured queries, interpretation, discovery and explanation |
| Boundary | Executes what is in the model | Does not replace the semantic layer; wraps it with wider context |

### 2.2 The anatomy of semantic grounding

Semantic grounding gives the model a small set of typed choices instead of an open-ended SQL synthesis task. Metrics are governed definitions such as `recognised_revenue` or `logo_churn_rate`; dimensions are standard attributes such as `subscription_tier`, `region` or `created_at_day`; explicit joins define valid relationship paths and cardinality; access policies apply caller-scoped filters and masks during compilation.

<figure><picture><source media="(max-width: 600px)" srcset="/images/ai-context-layer-semantic-grounding/semantic-grounding-flow-mobile.svg"><img src="/images/ai-context-layer-semantic-grounding/semantic-grounding-flow.svg" alt="Diagram: a question is asked; the agent selects a certified metric and dimensions; the semantic engine compiles the formula, grain and allowed joins; the caller's row and column policy is enforced; and the answer returns with SQL and provenance." loading="lazy" decoding="async"></picture><figcaption>Figure 2. Semantic grounding changes the task from writing SQL from scratch to selecting governed objects. The semantic engine owns the formula, join path, grain and access policy.</figcaption></figure>

| Primitive | Example | What it constrains |
| --- | --- | --- |
| Metric | `recognised_revenue`, `logo_churn_rate` | Formula, filters, aggregation and time logic |
| Dimension | `subscription_tier`, `region`, `created_at_day` | Valid ways to slice, group or filter the metric |
| Explicit join | Subscriptions joined to invoice items through an approved path | Relationship, cardinality and grain transformation |
| Access policy | Row filter or masked column evaluated from caller attributes | Which records and fields a request can reach |

When a question maps to these objects, the model selects the metric and dimensions and leaves compilation to the engine. That is narrower than guessing from column names. It also creates a clear failure mode: if no certified metric matches, the right answer is to say so or ask for a definition, not to create one from raw columns.

## 3. Raw text-to-SQL vs semantic metric grounding

The contrast is not between a system that writes SQL and one that does not. Both approaches can end with warehouse SQL. The difference is who owns the definition and the transformation: a model improvising from schema metadata, or a semantic engine compiling from reviewed definitions.

| Dimension | Raw text-to-SQL on schema prompts | Semantic metric grounding |
| --- | --- | --- |
| Primary mechanism | The model reads tables, columns and samples, then writes a query from scratch on each request | The agent selects certified metrics and dimensions; the engine compiles them with declared joins, grain rules and policies |
| Metric consistency | Formula is re-derived per prompt, model and run; two answers can be valid SQL and still disagree | One reviewed definition serves every consumer, so `recognised_revenue` and `logo_churn_rate` mean the same thing in each client |
| Execution accuracy | Depends on the task set, model, schema documentation and query; the failure may execute without error | Often higher on benchmark questions inside the model's scope; measures whether the selected metric, filters and grain match the question, not a universal guarantee |
| Security enforcement | Whatever the database connection is allowed to read; a prompt instruction is not a control | Policies can be resolved at compilation from caller attributes; coverage varies by runtime and path, and warehouse policies still matter |
| Failure profile | Visible syntax errors plus silent wrong logic; joins and filters are recomputed each time | Wrong metric selection or a stale definition remains possible; structural guessing and fan-out are reduced where the compiler can prove a safe path |

### What independent studies and benchmarks show

Independent research now measures the difference more directly. A 2026 IEEE Cloud Summit paper evaluated four LLMs on 60 business questions over a synthetic enterprise SaaS schema. Its three-part semantic layer — a business metadata glossary, schema relationship mapping and curated metric definitions — improved execution accuracy by 15.0–18.3 percentage points across the models, with statistically significant results (<a href="https://doi.org/10.1109/CloudSummit68932.2026.00049" rel="nofollow noopener">Ortiz et al., 2026</a>). A 2026 arXiv preprint used a paired design on 99 questions over a Contoso retail schema in ClickHouse; adding a hand-authored semantic-layer document raised the analytical pass rate from 45.5–50.5% to 67.7–68.7% across three frontier models (<a href="https://arxiv.org/abs/2604.25149" rel="nofollow noopener">Rumiantsau and Fokeev, 2026</a>). The magnitudes differ because the schemas, prompts, models and grading differ. Both point in the same direction.

Those results test adding written semantic context to a prompt; they are not tests of an executable semantic layer. The arXiv benchmark's semantic-layer condition is a 4 KB hand-authored markdown document, not compiled metrics and enforced joins. The IEEE paper defines its layer as metadata glossary, relationship mapping and curated definitions. Read either as evidence that semantic context reduces ambiguity, not as a test of compile-time governance.

BIRD is a peer-reviewed academic benchmark on raw-schema text-to-SQL. Its paper reports GPT-4 at 54.89% execution accuracy against 92.96% for humans (<a href="https://arxiv.org/abs/2305.03111" rel="nofollow noopener">Li et al., 2023</a>). As of December 2026, the <a href="https://bird-bench.github.io/" rel="nofollow noopener">BIRD leaderboard</a> lists 83.62% at the top of the test set, still below that human baseline. The rise shows how quickly the raw-schema baseline moves; it does not show that a model has selected the approved business definition.

<a href="https://spider2-sql.github.io/" rel="nofollow noopener">Spider 2.0</a> (ICLR 2025) is another independent benchmark. Its paper describes 632 real-world enterprise text-to-SQL workflow problems over databases that often exceed 1,000 columns and span systems such as BigQuery and Snowflake. It covers schema exploration, multiple SQL dialects, long contexts, project code and execution. Its task is harder and not identical to BIRD, so the two leaderboards should not be combined into one ranking.

Other independent suites isolate other risks. TrustSQL tests whether a model answers or abstains appropriately; Dr.Spider perturbs databases, questions and SQL to test robustness; ScienceBenchmark uses complex real scientific databases; LiveSQLBench refreshes its databases and tasks over time to reduce contamination and includes CRUD queries. Choose the benchmark for the risk you need to test, then run your own representative questions as the final acceptance check.

Taken together, the evidence supports a narrower claim: when a question is covered by a governed model, moving from SQL synthesis to metric selection removes several classes of error. It does not establish a universal accuracy number, or that a semantic layer fixes a wrong model. Ask about the task set, rubric, coverage denominator and failure modes.

## 4. The pillars of trust: definitions, joins and security

A context layer earns trust in three places. A definition says what a number means; a join rule says which records may combine and at what grain; an access policy says who may read them. No pillar substitutes for another: a well-defined metric with an ungoverned join can be inflated, and a correct join under a shared connection can expose the wrong tenant.

### 4.1 Certified metrics, dimensions and ai_context

Certified metrics and dimensions turn business vocabulary into executable definitions. A metric such as `recognised_revenue` or `logo_churn_rate` is declared in a version-controlled model, reviewed by the team responsible and reused by every consumer. “Certified” describes a review and ownership state, not a special YAML keyword; the expression, filters and time logic live together rather than inside a prompt or a dashboard's private query.

The model also carries context for using a definition correctly. `description` gives a short human definition. `ai_context.instructions` sets operating boundaries: which population to use, which exclusions apply, which nearby metric is a tempting mismatch. Synonyms and verified sample questions may live there too. This metadata guides selection; it does not enforce a filter — the expression still has to implement the rule.

[Apache Ossie](/apache-ossie/) is the open specification for these semantic models, and this illustrative fragment follows its metric shape. It is not a complete executable model:

```yaml
metrics:
  - name: logo_churn_rate
    description: >-
      Share of customer accounts (logos) active at the start of the period
      that are no longer active at the end of it.
    ai_context:
      instructions: >-
        A logo is a customer account, not a user or a contract. Use the
        approved monthly account snapshot and the opening active base.
        Exclude internal, employee and test accounts. Do not count a failed
        payment as churn until the subscription status is inactive.
```

A YAML file can be syntactically valid and still encode an unapproved rule. The review question is not only “does this parse?” but “did the right people agree that this is logo churn, for this population, at this grain?” A metric name is a label; the definition, instructions and tests make it usable by an agent. [A worked context-building sequence](/blog/build-ai-context-layer/) records the source and the decision, not only the final expression.

### 4.2 Explicit joins and grain protection

Grain is the level of detail one row represents. Subscriptions in the earlier example sit at a monthly account grain — one row per account per month. `invoice_items` sits at a line-item grain — several rows per invoice. A metric that sums monthly recurring revenue is defined at the subscription grain; joining it to line items without an aggregation step changes the unit of analysis.

Fan-out is the damage. If one account has three invoice lines, a direct join on `account_id` turns its single subscription row into three. `SUM` of the subscription column adds the same monthly revenue three times. The query runs and passes a syntax review; the engine cannot know the sum is wrong unless the model says the relationship multiplies rows and the metric must be aggregated first.

Explicit joins encode that knowledge. The model declares valid relationship paths, the cardinality on each side and any grain transformation the compiler must apply before combining datasets. That removes the need to infer a join key from foreign-key names. It also makes the decision reviewable: a wrong relationship produces wrong SQL, but the error is a named, versioned object rather than a fresh improvisation on every prompt.

### 4.3 Compile-time security and multi-tenancy

Compile-time security means the policy is applied while the query is built, before it runs. For a user request, the engine can read trusted caller attributes — tenant, region, role or entitlement — and inject a filter or mask. Row-level security adds a predicate such as `tenant_id = 'org_8921'`; column masking redacts sensitive fields; tenant isolation keeps one customer's data disjoint through a scoped connection, schema or row policy. The filter must also apply before aggregation: a company-wide percentage cannot be filtered to a region after the fact.

The identity is the crux. If every request runs through one shared service account, a warehouse policy keyed on the database user may filter for the service account, not the person asking. The application or an execution gateway must carry a trusted caller context to the enforcement point, or the warehouse must receive the end user's identity through a supported pattern. The model should never choose the tenant identifier.

Coverage needs precision. Access-control support depends on workload and runtime path: a metric compiled through a policy-aware engine may be filtered while raw SQL, a dashboard, a cached result, a scheduled job or an export takes another path. Warehouse policies still matter, least-privilege credentials remain important, and a team should test each read path with two users who should see different rows.

| Pillar | Question it answers | Example control | What it cannot guarantee alone |
| --- | --- | --- | --- |
| Certified metrics and dimensions | What does this number mean? | A reviewed metric expression, its `description` and `ai_context` guidance | The definition is approved by the right owner, or that source data is correct |
| Explicit joins and grain | Which rows combine, at what level? | A relationship and cardinality declaration, plus a grain-aware aggregate | That the declared relationship reflects the business process; owners still decide |
| Compile-time security and tenancy | Who may read which rows and fields? | Row filters, column masking and tenant scoping from caller attributes | Coverage of every runtime path, or that warehouse policies are unnecessary |

## 5. Delivery and verification: MCP, provenance and evals

### 5.1 MCP standardizes the interface, not the control

MCP gives an AI client one way to discover and call a context server instead of a custom integration for every assistant. A governed model can then serve an IDE agent, a chat assistant or an internal application without each reimplementing the model lookup. The interface is shared; the content and policy still belong to the server.

The exact tools are implementation details. Names such as `pickModel`, `pickTopic` and `getData` describe one possible design, not mandatory endpoints. A useful server lets a client see which models and topics its grant permits, narrow to relevant metrics, execute a supported request and receive provenance.

Provenance is part of the answer, not an optional log line. A useful response identifies the metrics, model version, dimensions, filters, SQL dialect and any policy decision the server can report. With that evidence, an analyst can reproduce the number, a reviewer can check the definition and an agent can explain a failure.

MCP also gets a security caveat. Standardizing transport does not make a connected client inherit the boundary of another path. The server must authenticate the caller, check which tools and models that caller may use, apply row and column policy and fail closed when it cannot decide. A client still depends on the identity and credentials it presents, and warehouse policies remain the last line.

### 5.2 Evals and regression before merging a model change

An agent that answers enterprise data questions is a production system, so changes need tests. Evals (evaluations) are automated regression suites: representative natural-language prompts paired with known-correct answers or reference SQL, plus expected metric, filters, grain and row scope. Include ambiguous questions and questions the system should refuse.

When an engineer edits a semantic model, changes `ai_context` or tunes a tool, the suite runs against that branch. Results are compared with the baseline and reviewed before merge. Each failure is classified: wrong metric, missing filter, wrong grain, unmapped synonym, missing join path or a failed access boundary.

The suite should test answer correctness, the certified definition, the time window and the caller's scope. Include questions outside the model's coverage where the correct outcome is a clarifying question or a gap report; otherwise the tests reward confident guessing. Re-run after model, prompt, connector and policy changes.

Evals are evidence about a sample, not proof. Treat each corrected answer as a candidate case, compare changes with a baseline and keep failures visible. That is how context improves without becoming an untested pile of assertions.

## 6. What an AI context layer does not fix

It does not make source data correct or settle ownership. If the bookings table and the revenue ledger disagree because a pipeline drops late-arriving events, governing definitions makes the gap easier to see but not to close. Someone must decide whether a churned logo is an account that cancelled, failed to renew or is merely past due. `ai_context` can carry that decision once made; it cannot make it. Data quality checks, reconciliation and named owners remain separate work.

It does not cover every question or remove security work. Most possible questions never get a certified metric; the right response is to surface the gap, ask a clarifying question or route to an analyst. Access-control support depends on runtime and path, and every new agent, dashboard, export or API adds another path to test.

It does not remove the model layer. A bad prompt, weak model or ambiguous term can still select the wrong certified metric. Evals, constrained tool surfaces and a clear “cannot answer” path reduce the risk; they do not eliminate interpretation.

## 7. How Datus maps to the AI context layer

Datus is one implementation of the architecture in this article, not the only way to build one. It positions itself as an enterprise data context layer built on an Apache Ossie semantic model and ontology over the warehouse the customer owns. Apache Ossie supplies the open model of datasets, relationships, dimensions, metrics and `ai_context`; the ontology adds business concepts and relationships on top of it. The warehouse stays with the customer and remains where supported queries execute.

Datus Agent, the open-source Apache 2.0 component, helps an analytics engineer author and refine a model from existing knowledge such as warehouse metadata, SQL history and documentation. Its job is assisted authoring, not automatic truth: a person reviews proposed definitions before they are served. Dosi validates compatible Apache Ossie models and compiles supported metric requests to native SQL for 16 dialects. Validation and compilation reduce structural guessing; they do not prove that the chosen metric is the right business definition.

The context engine is broader than a semantic layer. A physical catalog and a logical subject tree — domains, topics and subtopics — organize what exists and what a team asks about. Reference SQL (reviewed reference queries), business rules and user feedback capture how the team has answered questions in practice. That context is meant to evolve: a corrected query, a reviewed rule or a dismissed suggestion can inform the next request rather than being lost in a chat transcript.

External agents can reach definitions through Dosi's MCP server and Datus's MCP support. A client can discover a model or topic, request a metric and receive the result with its SQL and provenance; the [Dosi MCP guide](/blog/dosi-mcp-semantic-layer-for-agents/) shows the server's tool surface. The exact tools vary by build. What matters is that model choice, metric scope and query execution happen on the server side of the connection.

Datus Studio's SQL Policy uses server-resolved user attributes to apply row filters and column masking to supported SQL and Dosi metric reads. That is a real control on those paths, not a claim that every connection or artifact is covered: coverage depends on the runtime and path, and warehouse policies still need review. The [row-level security guide](/blog/row-level-security-ai-analytics/) describes how to test direct queries, metric requests, dashboards and exports against the boundary a team intends.

Validation and evaluation belong in the same loop. Datus supports semantic model validation and lets feedback and Reference SQL feed back into context; the [semantic model validation](/blog/semantic-model-validation/) walkthrough shows why a model that parses may not match its warehouse. None of this is a universal accuracy claim: results depend on definitions, questions, data and runtime path.

Datus is complementary to an existing semantic layer, not a replacement. A team already serving metrics through Cube, MetricFlow or a warehouse semantic view can keep that path and test Datus where additional context, authoring or MCP delivery helps. A team with only a small, ad hoc BI workload may not need a full context-layer project yet. A repeated question with a disputed definition is a better starting point.

## 8. The AI context layer mental model

The argument reduces to a division of labour. The model interprets the question and chooses among governed options; the semantic layer owns formulas, dimensions, relationships and compilation; the access layer resolves caller scope; the warehouse executes; evals check the result. When a layer is missing, the model fills the gap with a confident guess.

Raw text-to-SQL collapses those decisions into one prompt. The context layer makes them explicit: not just a metric catalogue but the business vocabulary, exclusions, lineage, external context and the caller's scope. Security is an execution-time control, not a model property. MCP is the delivery interface; evals return evidence to the definitions.

| Concern | The check to keep in mind |
| --- | --- |
| Raw text-to-SQL risk | Can the agent name the approved metric, join and row scope before it writes SQL? |
| The context layer as a superset | Beyond executable definitions, do we have glossary, guidance, exclusions, lineage and external context? |
| Semantic grounding | Does the request map to a certified metric and dimension instead of an invented formula? |
| Security | Is the caller's row and column scope enforced and tested on this exact path? |
| MCP delivery | Does the client receive a scoped model, and is the server enforcing per-caller authorization? |
| Evals | Does a representative suite pass before a model, prompt or policy change ships? |

The request-to-verified-answer flow is the shortest version. A request arrives with a trusted caller identity; the agent chooses a model and topic; it maps the question to certified metrics and dimensions or reports no match; the semantic engine compiles with explicit joins and grain rules; the access layer resolves scope; the warehouse runs the query and the server returns provenance with the result. Evaluations compare outcomes with known-good answers and turn corrections into new context and tests.

If a step is missing, the system can still produce a plausible number. The context layer makes the missing step visible — an error, a clarifying question, a failed eval — instead of letting the model invent it. A useful way to put it is this: the semantic layer is not just documentation; it is the deterministic control plane for the structured part of AI analytics, within the scope it covers.

## Conclusion

The choice is not raw text-to-SQL versus no SQL; it is where meaning, grain and permission live. Raw schema prompts leave those decisions to the model, and their failures often hide inside a query that runs. An AI context layer puts them in a governed boundary, wraps a semantic core with the context agents need, and exposes it with evidence and tests. Build it where repeated questions carry consequence, and be precise about coverage.

## Frequently asked questions

### Is an AI context layer the same as a semantic layer?

No. A semantic layer is the deterministic core that defines certified metrics, dimensions, explicit joins and access policies. An AI context layer is a superset: it adds a business glossary, natural-language guidance, exclusions, lineage and external context, then delivers all of it to agents. A team that already has a semantic layer has the core; the context layer is the wider layer around it.

### Is raw text-to-SQL always wrong?

No. Simple, familiar schemas and low-stakes exploratory questions can work well, and a capable model may write correct SQL. The risk rises when questions repeat, definitions are contested, joins cross grains or access rules depend on the caller. In those settings, raw schema prompts leave business rules to per-request inference. Test the approach on your own questions instead of assuming a benchmark number will transfer.

### Does MCP alone enforce permissions?

No. MCP is an interface standard for clients and servers to exchange context and tool calls. It helps one governed model serve several clients, but the server still has to authenticate the caller, authorize tools, scope results and return provenance. A connected client does not automatically inherit every control from another path, and warehouse policies still matter.

### How should a team measure whether semantic grounding helps?

Build a representative evaluation set with known answers or reference SQL, including the correct metric, filters, grain and access behaviour. Run it against a baseline and against the branch that changes the model, then inspect failure types rather than one aggregate score. Re-run it when the model, prompt, connectors or policies change. Results are task- and model-specific, so no universal accuracy figure follows.

### Where does Datus fit?

Datus is one implementation of the architecture. It combines an Apache Ossie semantic model and ontology over the customer's warehouse with Datus Agent for assisted authoring, Dosi for validation and SQL compilation, a broader context engine of catalog, subject tree, Reference SQL and feedback, MCP delivery, SQL Policy and validation and evals. It is complementary to an existing semantic layer, not a replacement.

### Do we need a full context-layer project if our BI workload is small?

Not necessarily. The operating cost — owners, definitions, lineage, tests and policy review — has to match the value. If questions are infrequent, ad hoc and low-stakes, simpler schema context and human review may be enough. Start with a repeated question that carries financial or compliance consequence, and expand only after the definitions and controls prove useful.

## Related articles

- [Why Text-to-SQL Fails Without a Semantic Layer](/blog/why-text-to-sql-fails-without-a-semantic-layer/) — the failure modes in more detail, including the benchmark caveats.
- [What Is a Semantic Layer?](/blog/what-is-semantic-layer/) — metrics, dimensions and joins as the deterministic core.
- [Building an AI Context Layer from SQL, Docs and Data Models](/blog/build-ai-context-layer/) — a worked sequence for assembling context from source evidence.
- [Dosi MCP Semantic Layer for Agents](/blog/dosi-mcp-semantic-layer-for-agents/) — how a Dosi MCP server exposes semantic models to agents.
- [Row-Level Security for AI Analytics](/blog/row-level-security-ai-analytics/) — testing RLS across query paths, dashboards and exports.
- [Semantic Model Validation: Does the Warehouse Agree?](/blog/semantic-model-validation/) — checking a model's claims against the data underneath it.
