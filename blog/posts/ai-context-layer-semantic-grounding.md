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

- **Raw text-to-SQL makes the model rebuild your business rules from the schema.** A schema lists tables, columns and types. It doesn't say which revenue definition Finance approved, which join is valid, or which rows a user can see.
- **Three failures do most of the damage.** Metric ambiguity produces different formulas, grain mismatches double-count through join fan-out, and permission gaps slip through when every query runs as one shared database user.
- **An AI context layer is the semantic layer plus the context around it.** The core holds certified metrics, dimensions, explicit joins and access policies. The wider layer adds a glossary, plain-language guidance, known exclusions, lineage and external context.
- **Semantic grounding changes the task.** Instead of writing SQL from scratch, the agent picks governed objects. A compiler applies the formula, grain rules and, where supported, the caller's permissions.
- **Delivery and evaluation close the loop.** MCP gives agents a standard way in, but it doesn't enforce permissions by itself. Evals and regression tests tell you whether a model or definition change actually helped.

**An AI context layer** is the governed layer between your data and an AI agent. It gives the agent approved metric and dimension definitions, valid joins, the caller's allowed row scope, and the business context needed to read the answer correctly. It changes the job from “write some SQL from these tables” to “pick the right governed objects, compile them, run the query under policy, and return the answer with its evidence.”

<div id="1.-why-raw-text-to-sql-fails-in-enterprise-ai" class="legacy-heading-anchor" aria-hidden="true"></div>

## Why raw text-to-SQL fails in enterprise AI

Raw text-to-SQL is the shortest route from a question to a number. The agent gets the prompt and physical metadata — tables, columns, types, keys — writes its own SQL and runs it. In a demo, that often looks great. In production, it has to handle many tables, several plausible definitions of the same metric, and real consequences when a confident answer is wrong.

The core problem is simple: a schema tells you how data is stored, not what it means. Column names and types don't say which revenue definition Finance approved, which customers count as an active logo, or which region filter a user should get. The model can know the entire schema and still miss every business decision that makes the number trustworthy.

<div id="1.1-when-the-model-fills-in-the-rules" class="legacy-heading-anchor" aria-hidden="true"></div>

### When the model fills in the rules

Without a trusted source for those definitions, the model fills the gap on every request. It picks a table, stitches together a formula, guesses a join and invents a scope. Run the same prompt twice and you can get different SQL. Two people asking slightly different versions of one question can get answers to two different questions. That's what we mean by ungoverned inference: every answer reinterprets rules that were never written down in the schema. These [failure patterns](/blog/why-text-to-sql-fails-without-a-semantic-layer/) aren't a model-capability problem. They're structural.

<div id="1.2-three-ways-the-number-goes-wrong" class="legacy-heading-anchor" aria-hidden="true"></div>

### Three ways the number goes wrong

Three failure modes show up again and again. They work differently, but they share one bad property: the SQL runs without an error and the number is still wrong.

**Metric ambiguity and formula drift.** “Revenue” can live in several places. A bookings table might hold order value, a `recognised_revenue` ledger records revenue earned in a period, and a prebuilt ARR table holds another number altogether. All three are real and available to the agent. Without an approved definition, the model may pick the wrong one or blend them in a new way. Even if it picks something sensible today, the formula drifts: the model, a dashboard and two prompt variants each end up computing “revenue” a little differently. Then a VP of Sales and a VP of Finance compare numbers that differ by millions, and neither side can point to a definition that settles the argument.

**Grain mismatch and bad joins.** Grain is the level of detail a row represents. A subscriptions table might have one row per account per month. `invoice_items` has one row per invoice line, and an invoice can have many lines. Join them directly and each subscription row repeats for every matching item. A `SUM` of subscription revenue then counts the same account several times. The query runs, the result looks reasonable, and the error survives review because every table and column name is real.

**Permission-boundary failures.** Raw text-to-SQL runs as the database identity behind the agent's connection. That user may be allowed to see every tenant, region and salary row, even when the person asking is not. Row-level security (RLS) adds a filter so the caller can read only their own rows. A prompt that says “show only my region” is still just a request to a model. It isn't an access control. The model can skip it or be talked out of it. The result can be a privacy incident, a cross-tenant leak, and an audit trail that can't explain who saw what.

<div id="2.-what-an-ai-context-layer-is" class="legacy-heading-anchor" aria-hidden="true"></div>

## What an AI context layer is

An AI context layer is the governed execution and context boundary between raw data and the interfaces that ask questions: agents, BI tools, coding assistants and MCP clients. It combines a semantic core with business context and delivery. It doesn't answer the question for them. It gives them what they need to produce an answer you can defend.

Data sources sit at the bottom, the context layer sits in the middle, and consumers sit on top. The benefit is one governed route: agents, BI dashboards, APIs and MCP clients all reuse the same definitions instead of each one working out what the data means again.

<figure><picture><source media="(max-width: 600px)" srcset="/images/ai-context-layer-semantic-grounding/context-layer-map-mobile.svg"><img src="/images/ai-context-layer-semantic-grounding/context-layer-map.svg" alt="Diagram: raw data sources feed an AI context layer containing a semantic layer core (metrics, dimensions, explicit joins, access policies) plus business glossary, natural-language guidance, exclusions and rules, lineage and external context; it delivers the result to AI agents, BI dashboards, coding assistants and applications." loading="lazy" decoding="async"></picture><figcaption>Figure 1. The semantic layer is the deterministic core. The AI context layer wraps it with the context, delivery and business rules an agent needs to choose the right definition.</figcaption></figure>

<div id="2.1-the-semantic-layer-core-and-the-context-around-it" class="legacy-heading-anchor" aria-hidden="true"></div>

### The semantic layer core and the context around it

The semantic layer core is the deterministic part. It holds certified metric and dimension definitions, valid join paths and access policies as code: which expression defines `recognised_revenue`, which field is `region`, which relationship is allowed, and which row filter applies. A semantic layer can exist without an agent. [What a semantic layer is](/blog/what-is-semantic-layer/) covers that part.

An AI context layer is the bigger package an autonomous agent needs. Around the core it adds a business glossary, plain-language guidance for picking the right metric, known exclusions such as test accounts or employee purchases, lineage, and external context pulled in through MCP. MCP is the Model Context Protocol, an open standard that lets an AI client discover and call tools or context servers. It lets an agent read a Jira issue or an incident log in the same turn as a metric query. That's how it can explain not just what changed, but why.

| | Semantic layer core | AI context layer |
| --- | --- | --- |
| Job | Define and compile governed metrics and dimensions | Supply everything an agent needs to choose, execute and explain a governed answer |
| Contains | Certified metrics, dimensions, explicit joins, access policies | The semantic core plus glossary, natural-language guidance, exclusions, lineage and external context |
| Scope | Structured warehouse queries | Structured queries, interpretation, discovery and explanation |
| Boundary | Executes what is in the model | Does not replace the semantic layer; wraps it with wider context |

<div id="2.2-what-semantic-grounding-gives-the-model" class="legacy-heading-anchor" aria-hidden="true"></div>

### What semantic grounding gives the model

Semantic grounding gives the model a small menu of typed choices instead of an open-ended SQL-writing task. A metric is a governed definition like `recognised_revenue` or `logo_churn_rate`. A dimension is a standard attribute like `subscription_tier`, `region` or `created_at_day`. An explicit join says which relationship paths are valid and at what cardinality. An access policy applies caller-specific filters and masks during compilation.

<figure><picture><source media="(max-width: 600px)" srcset="/images/ai-context-layer-semantic-grounding/semantic-grounding-flow-mobile.svg"><img src="/images/ai-context-layer-semantic-grounding/semantic-grounding-flow.svg" alt="Diagram: a question is asked; the agent selects a certified metric and dimensions; the semantic engine compiles the formula, grain and allowed joins; the caller's row and column policy is enforced; and the answer returns with SQL and provenance." loading="lazy" decoding="async"></picture><figcaption>Figure 2. Semantic grounding swaps “write SQL from scratch” for “choose governed objects.” The semantic engine owns the formula, join path, grain and access policy.</figcaption></figure>

| Primitive | Example | What it constrains |
| --- | --- | --- |
| Metric | `recognised_revenue`, `logo_churn_rate` | Formula, filters, aggregation and time logic |
| Dimension | `subscription_tier`, `region`, `created_at_day` | Valid ways to slice, group or filter the metric |
| Explicit join | Subscriptions joined to invoice items through an approved path | Relationship, cardinality and grain transformation |
| Access policy | Row filter or masked column evaluated from caller attributes | Which records and fields a request can reach |

When a question maps onto these objects, the model picks the metric and dimensions. Compilation is the engine's job. That's a much narrower task than guessing from column names — and it gives you a clear failure mode. If no certified metric fits, the answer is to say so or ask for a definition, not invent one from raw columns.

<div id="3.-raw-text-to-sql-vs-semantic-metric-grounding" class="legacy-heading-anchor" aria-hidden="true"></div>

## Raw text-to-SQL vs semantic metric grounding

Both raw text-to-SQL and semantic grounding can end with SQL running in your warehouse. The difference isn't whether a model writes SQL. It's who owns the definition and the transformation: a model improvising from schema metadata, or a semantic engine compiling reviewed definitions.

| Dimension | Raw text-to-SQL on schema prompts | Semantic metric grounding |
| --- | --- | --- |
| Primary mechanism | The model reads tables, columns and samples, then writes a query from scratch on each request | The agent selects certified metrics and dimensions; the engine compiles them with declared joins, grain rules and policies |
| Metric consistency | Formula is re-derived per prompt, model and run; two answers can be valid SQL and still disagree | One reviewed definition serves every consumer, so `recognised_revenue` and `logo_churn_rate` mean the same thing in each client |
| Execution accuracy | Depends on the task set, model, schema documentation and query; the failure may execute without error | Often higher on benchmark questions inside the model's scope; measures whether the selected metric, filters and grain match the question, not a universal guarantee |
| Security enforcement | Whatever the database connection is allowed to read; a prompt instruction is not a control | Policies can be resolved at compilation from caller attributes; coverage varies by runtime and path, and warehouse policies still matter |
| Failure profile | Visible syntax errors plus silent wrong logic; joins and filters are recomputed each time | Wrong metric selection or a stale definition remains possible; structural guessing and fan-out are reduced where the compiler can prove a safe path |

### What independent studies and benchmarks show

Independent research is starting to measure the gap. A 2026 IEEE Cloud Summit paper tested four LLMs on 60 business questions over a synthetic enterprise SaaS schema. Adding a three-part semantic layer — a business metadata glossary, schema relationship mapping and curated metric definitions — raised execution accuracy by 15.0–18.3 percentage points across the four models. The result was statistically significant (<a href="https://doi.org/10.1109/CloudSummit68932.2026.00049" rel="nofollow noopener">Ortiz et al., 2026</a>). A 2026 arXiv preprint paired 99 questions over the Contoso retail schema in ClickHouse. With a hand-written semantic-layer document added to the prompt, the three frontier models moved from a 45.5–50.5% analytical pass rate to 67.7–68.7% (<a href="https://arxiv.org/abs/2604.25149" rel="nofollow noopener">Rumiantsau and Fokeev, 2026</a>). The exact numbers vary with the schema, prompt, model and grading. But both studies point the same way.

Be careful about what those studies compare. Both add written semantic context to a prompt. Neither tests an executable semantic layer. In the arXiv benchmark, the semantic-layer condition is a 4 KB hand-authored markdown document, not compiled metrics and enforced joins. The IEEE paper defines its layer as a metadata glossary, relationship mapping and curated definitions. Read both as evidence that semantic context reduces ambiguity, not as a test of compile-time governance.

On the raw-schema side, BIRD is the benchmark people keep coming back to. It's peer-reviewed and built on large, messy databases with raw schemas and no semantic layer. In the paper, GPT-4 gets 54.89% execution accuracy; humans get 92.96% (<a href="https://arxiv.org/abs/2305.03111" rel="nofollow noopener">Li et al., 2023</a>). As of December 2026, the <a href="https://bird-bench.github.io/" rel="nofollow noopener">BIRD leaderboard</a> has 83.62% at the top of the test set — better, but still below the human baseline. That tells you raw-schema systems are improving quickly. It doesn't tell you the model picked the business definition your company approved.

<a href="https://spider2-sql.github.io/" rel="nofollow noopener">Spider 2.0</a> (ICLR 2025) tests a harder and more enterprise-shaped set of tasks. It covers 632 real-world text-to-SQL workflow problems over databases that often exceed 1,000 columns, on systems such as BigQuery and Snowflake. The model has to explore schemas, handle different SQL dialects and long context, read project code and actually execute. The task isn't the same as BIRD, so don't stack their leaderboard scores together.

Other independent suites focus on specific risks. TrustSQL checks whether a model answers or abstains when it should. Dr.Spider perturbs databases, questions and SQL to test robustness. ScienceBenchmark uses complex real scientific databases. LiveSQLBench keeps refreshing its databases and tasks to reduce contamination, and covers both CRUD and analytical queries. Pick the benchmark that tests the risk you care about. Then run your own representative questions before you ship.

Taken together, the evidence supports a narrower claim: when a question is covered by a governed model, moving from SQL synthesis to metric selection removes several classes of error. It doesn't establish a universal accuracy number, or that a semantic layer can fix a wrong model. Ask about the task set, rubric, coverage denominator and failure types.

<div id="4.-what-has-to-hold-up%3A-definitions%2C-joins-and-security" class="legacy-heading-anchor" aria-hidden="true"></div>

## What has to hold up: definitions, joins and security

A context layer earns trust in three places. A definition says what a number means. A join rule says which rows may combine, and at what grain. An access policy says who may read them. You need all three. A well-defined metric with an ungoverned join can still be inflated. A correct join under a shared connection can still expose the wrong tenant's rows.

<div id="4.1-certified-metrics%2C-dimensions-and-ai_context" class="legacy-heading-anchor" aria-hidden="true"></div>

### Certified metrics, dimensions and ai_context

Certified metrics and dimensions turn business language into something a machine can execute. A metric such as `recognised_revenue` or `logo_churn_rate` lives in a version-controlled model, gets reviewed by the team that owns it, and is reused by every consumer. “Certified” means someone reviewed and owns it. It isn't a magic YAML keyword. The expression, filters and time logic stay together in the model, not inside a prompt or a dashboard's private SQL.

The model also carries instructions for using a definition correctly. `description` is the short human definition. `ai_context.instructions` sets the boundaries: which population to use, which exclusions apply, and which nearby metric is the tempting wrong answer. Synonyms and verified sample questions can live there too. This metadata guides the model's choice. It doesn't enforce a filter. The metric expression still has to do that.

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

A YAML file can be valid and still encode a rule nobody approved. So the review question isn't just “does this parse?” It's “did the right people agree that this is logo churn, for this population, at this grain?” A metric name is a label. The definition, instructions and tests are what make it usable by an agent. [A worked context-building sequence](/blog/build-ai-context-layer/) shows how to record the source and the decision, not just the final expression.

<div id="4.2-explicit-joins-and-grain-protection" class="legacy-heading-anchor" aria-hidden="true"></div>

### Explicit joins and grain protection

Grain is the level of detail one row represents. In our earlier example, subscriptions are at the monthly-account grain — one row per account per month. `invoice_items` is at the line-item grain — several rows per invoice. A metric that sums monthly recurring revenue is defined at the subscription grain. Join it to line items without aggregating first and the unit of analysis changes.

The damage is fan-out. If one account has three invoice lines, joining on `account_id` turns one subscription row into three. Now `SUM` counts the same monthly revenue three times. The query is valid SQL and still wrong. The engine can't know unless the model describes how the relationship multiplies rows and says the metric needs to be aggregated first.

Explicit joins capture that knowledge. The model declares valid relationship paths, cardinality on each side, and any grain change the compiler has to apply before mixing datasets. Nobody has to infer the join key from foreign-key names. Better still, the decision is reviewable: a wrong join still produces wrong SQL, but it's a named, versioned object instead of a fresh improvisation on every prompt.

<div id="4.3-compile-time-security-and-multi-tenancy" class="legacy-heading-anchor" aria-hidden="true"></div>

### Compile-time security and multi-tenancy

Compile-time security means the policy is applied while the query is built, before it runs. For a given request, the engine can read trusted caller attributes such as tenant, region, role or entitlement, and add a filter or mask. Row-level security adds a predicate like `tenant_id = 'org_8921'`. Column masking hides sensitive fields. Tenant isolation keeps one customer's data apart through a scoped connection, schema or row policy. One more catch: the filter has to apply before aggregation. You can't filter a company-wide percentage down to a region after you've already calculated it.

Identity is where this gets tricky. If every request runs as one shared service account, a warehouse policy keyed to the database user filters for that service account, not for the person asking. The application or an execution gateway has to pass a trusted caller identity to the enforcement point. Or the warehouse has to get the end user's identity through a supported path. The model should never choose the tenant ID.

And coverage matters. Access-control support depends on the workload and the runtime path. A metric compiled through a policy-aware engine may be filtered, while raw SQL, a dashboard, a cached result, a scheduled job or an export might take a different route. Warehouse policies still matter. Least-privilege credentials still matter. Test each read path with two users who should see different rows.

| Pillar | Question it answers | Example control | What it cannot guarantee alone |
| --- | --- | --- | --- |
| Certified metrics and dimensions | What does this number mean? | A reviewed metric expression, its `description` and `ai_context` guidance | The definition is approved by the right owner, or that source data is correct |
| Explicit joins and grain | Which rows combine, at what level? | A relationship and cardinality declaration, plus a grain-aware aggregate | That the declared relationship reflects the business process; owners still decide |
| Compile-time security and tenancy | Who may read which rows and fields? | Row filters, column masking and tenant scoping from caller attributes | Coverage of every runtime path, or that warehouse policies are unnecessary |

<div id="5.-delivery-and-verification%3A-mcp%2C-provenance-and-evals" class="legacy-heading-anchor" aria-hidden="true"></div>

## Delivery and verification: MCP, provenance and evals

<div id="5.1-mcp-standardizes-the-interface%2C-not-the-control" class="legacy-heading-anchor" aria-hidden="true"></div>

### MCP standardizes the interface, not the control

MCP gives an AI client one way to discover and call a context server, instead of a separate integration for every assistant. A governed model can then serve an IDE agent, a chat assistant or an internal app without each one rebuilding the model lookup. The interface is shared. The content and policy still live on the server.

The exact tools are implementation details. Names such as `pickModel`, `pickTopic` and `getData` describe one possible design, not mandatory endpoints. A useful server lets a client see which models and topics its grant permits, narrow to relevant metrics, run a supported request and receive provenance.

Provenance belongs in the answer, not in an optional log line. A useful response identifies the metrics, model version, dimensions, filters, SQL dialect and any policy decision the server can report. With that evidence, an analyst can reproduce the number, a reviewer can check the definition and an agent can explain a failure.

MCP also has a security caveat. Standardizing transport doesn't make a connected client inherit the controls from another path. The server still has to authenticate the caller, check which tools and models that caller can use, apply row and column policy, and fail closed when it can't decide. A client still relies on the identity and credentials it presents. Warehouse policies remain the last line.

<div id="5.2-evals-and-regression-before-merging-a-model-change" class="legacy-heading-anchor" aria-hidden="true"></div>

### Evals and regression before merging a model change

An agent that answers enterprise data questions is production software, so changes need tests. Evals are automated regression suites: a set of natural-language prompts with known-good answers or reference SQL, plus the metric, filters, grain and row scope you expect. Include ambiguous questions, and questions the system should refuse.

When someone edits a semantic model, changes `ai_context` or tunes a tool, the suite runs against that branch. Compare the results with the baseline before merging. Sort each failure by type: wrong metric, missing filter, wrong grain, unmapped synonym, missing join path or an access boundary that didn't hold.

Test correctness, the certified definition, the time window and the caller's scope. Include questions outside the model's coverage, where the right result is a clarifying question or a gap report. Otherwise your tests reward confident guessing. Re-run them after model, prompt, connector or policy changes.

Evals are evidence from a sample, not a proof. When someone corrects an answer, add it as a candidate case, compare the change with the baseline and keep failures visible. That's how the context gets better without turning into an untested pile of assertions.

<div id="6.-what-an-ai-context-layer-does-not-fix" class="legacy-heading-anchor" aria-hidden="true"></div>

## What an AI context layer does not fix

It doesn't make source data correct, and it doesn't settle ownership. If the bookings table and the revenue ledger disagree because a pipeline drops late-arriving events, governing the definitions makes the gap easier to see, not easier to close. Someone still has to decide whether a churned logo is an account that cancelled, failed to renew or is just past due. `ai_context` can carry that decision once it's made. It can't make it. Data quality checks, reconciliation and named owners remain separate work.

It doesn't cover every question or remove the security work. Most possible questions will never have a certified metric. The right response is to show the gap, ask a clarifying question or route the question to an analyst. Access-control coverage depends on runtime and path, and every new agent, dashboard, export or API adds another path to test.

It doesn't remove the model layer. A bad prompt, a weak model or an ambiguous term can still make it select the wrong certified metric. Evals, restricted tool surfaces and a clear “I can't answer” path lower the risk. They don't eliminate interpretation.

<div id="7.-how-datus-maps-to-the-ai-context-layer" class="legacy-heading-anchor" aria-hidden="true"></div>

## How Datus maps to the AI context layer

Datus is one implementation of the architecture this article describes — not the only way to build it. It positions itself as an enterprise data context layer built on an Apache Ossie semantic model and an ontology over the customer's own warehouse. Apache Ossie provides the open model for datasets, relationships, dimensions, metrics and `ai_context`; the ontology adds business concepts and relationships on top. The warehouse stays with you and remains where supported queries run.

Datus Agent is the open-source, Apache 2.0 component. It helps an analytics engineer author and refine a model from existing knowledge such as warehouse metadata, SQL history and documentation. It's an authoring assistant, not an oracle: a person reviews proposed definitions before they're served. Dosi validates compatible Apache Ossie models and compiles supported metric requests into native SQL for 16 dialects. Validation and compilation cut down structural guessing. They don't prove the chosen metric is the right business definition.

The context engine is bigger than the semantic layer. A physical catalog and a logical subject tree — domains, topics and subtopics — organize what exists and what the team asks about. Reference SQL, business rules and user feedback capture how the team has answered questions in practice. That context is supposed to keep changing: a corrected query, a reviewed rule or a dismissed suggestion can shape the next request instead of disappearing into a chat transcript.

External agents reach the definitions through Dosi's MCP server and Datus's MCP support. A client can discover a model or topic, ask for a metric, and get back the result with its SQL and provenance. The [Dosi MCP guide](/blog/dosi-mcp-semantic-layer-for-agents/) shows what the server exposes. The exact tools vary by build. The important part is that model choice, metric scope and query execution happen on the server side of the connection.

Datus Studio's SQL Policy uses server-resolved user attributes to add row filters and column masks to supported SQL and Dosi metric queries. That's a real control on those paths, not a claim that it covers every connection or artifact. Coverage depends on runtime and path, and warehouse policies still need a review. The [row-level security guide](/blog/row-level-security-ai-analytics/) walks through how to test direct queries, metric requests, dashboards and exports against the boundary you intend.

Validation and evaluation belong in the same loop. Datus supports semantic model validation and lets feedback and Reference SQL feed back into context. The [semantic model validation](/blog/semantic-model-validation/) walkthrough shows why a model that parses can still disagree with the warehouse. None of this is a universal accuracy claim: results depend on definitions, questions, data and runtime path.

Datus is meant to complement an existing semantic layer, not replace it. If you already serve metrics through Cube, MetricFlow or a warehouse semantic view, you can keep that path and try Datus where extra context, authoring or MCP delivery helps. A small, ad hoc BI workload may not need a full context-layer project yet. A repeated question with a disputed definition is a better place to start.

<div id="8.-the-ai-context-layer-mental-model" class="legacy-heading-anchor" aria-hidden="true"></div>

## The AI context layer mental model

The whole argument comes down to who does what. The model interprets the question and picks from governed options. The semantic layer owns formulas, dimensions, relationships and compilation. The access layer works out the caller's scope. The warehouse runs the query. Evals check the result. When one layer is missing, the model fills the gap with a confident guess.

Raw text-to-SQL puts all of those decisions into one prompt. The context layer makes them explicit: not just a metric catalog, but the business vocabulary, exclusions, lineage, external context and the caller's scope. Security is a control enforced at execution time, not a model property. MCP is the delivery interface. Evals feed what they learn back into the definitions.

| Concern | The check to keep in mind |
| --- | --- |
| Raw text-to-SQL risk | Can the agent name the approved metric, join and row scope before it writes SQL? |
| The context layer as a superset | Beyond executable definitions, do we have glossary, guidance, exclusions, lineage and external context? |
| Semantic grounding | Does the request map to a certified metric and dimension instead of an invented formula? |
| Security | Is the caller's row and column scope enforced and tested on this exact path? |
| MCP delivery | Does the client receive a scoped model, and is the server enforcing per-caller authorization? |
| Evals | Does a representative suite pass before a model, prompt or policy change ships? |

The shortest version is a request-to-verified-answer flow. A request comes in with a trusted caller identity. The agent chooses a model and topic. It maps the question to certified metrics and dimensions, or reports that there is no match. The semantic engine compiles with explicit joins and grain rules. The access layer works out scope. The warehouse runs the query, and the server returns provenance with the result. Evaluations compare outcomes with known-good answers and feed corrections back into context and tests.

When a step is missing, the system can still produce a plausible number. The context layer is supposed to make that missing step visible: an error, a clarifying question, a failed eval. The alternative is letting the model fill it in.

Put simply, the semantic layer isn't just documentation. For the structured part of AI analytics, it's the deterministic control plane — within the scope it covers.

## Conclusion

The choice isn't raw text-to-SQL or no SQL. It's where the meaning, grain and permission live. With raw schema prompts, those decisions stay with the model, and the failures can hide inside a query that runs. An AI context layer puts them in a governed boundary, wraps a semantic core with the context agents need, and exposes it with evidence and tests. Build one where repeated questions carry real consequences. And be precise about how much it covers.

## Frequently asked questions

### Is an AI context layer the same as a semantic layer?

No. Think of the semantic layer as the core: certified metrics, dimensions, explicit joins and access policies. An AI context layer is the bigger thing around it. It adds a business glossary, plain-language guidance, exclusions, lineage and external context, then delivers all of that to agents. If your team already has a semantic layer, you have the core. The context layer is the wider layer built around it.

### Is raw text-to-SQL always wrong?

No. Simple, familiar schemas and low-stakes exploratory questions can work well, and a capable model may write correct SQL. The risk rises when questions repeat, definitions are contested, joins cross grains or access rules depend on the caller. In those settings, raw schema prompts leave business rules to per-request inference. Test the approach on your own questions instead of assuming a benchmark number will transfer.

### Does MCP alone enforce permissions?

No. MCP is an interface standard for clients and servers to exchange context and tool calls. It helps one governed model serve several clients, but the server still has to authenticate the caller, authorize tools, scope results and return provenance. A connected client doesn't automatically inherit every control from another path. Warehouse policies still matter.

### How should a team measure whether semantic grounding helps?

Start with a representative evaluation set that has known answers or reference SQL — including the correct metric, filters, grain and access behavior. Run it against a baseline and against the branch that changes the model. Then look at failure types instead of one aggregate score. Re-run it when the model, prompt, connectors or policies change. Results depend on the task and the model, so there's no universal accuracy figure to quote.

### Where does Datus fit?

Datus is one implementation of the architecture. It combines an Apache Ossie semantic model and ontology over the customer's warehouse with Datus Agent for assisted authoring, Dosi for validation and SQL compilation, a broader context engine of catalog, subject tree, Reference SQL and feedback, MCP delivery, SQL Policy, validation and evals. It complements an existing semantic layer; it doesn't replace one.

### Do we need a full context-layer project if our BI workload is small?

Not necessarily. The operating cost — owners, definitions, lineage, tests and policy review — has to be worth it. If questions are infrequent, ad hoc and low-stakes, simpler schema context and human review may be enough. Start with a repeated question that carries financial or compliance consequences. Expand only after the definitions and controls prove useful.

## Related articles

- [Why Text-to-SQL Fails Without a Semantic Layer](/blog/why-text-to-sql-fails-without-a-semantic-layer/) — the failure modes in more detail, including the benchmark caveats.
- [What Is a Semantic Layer?](/blog/what-is-semantic-layer/) — metrics, dimensions and joins as the deterministic core.
- [Building an AI Context Layer from SQL, Docs and Data Models](/blog/build-ai-context-layer/) — a worked sequence for assembling context from source evidence.
- [Dosi MCP Semantic Layer for Agents](/blog/dosi-mcp-semantic-layer-for-agents/) — how a Dosi MCP server exposes semantic models to agents.
- [Row-Level Security for AI Analytics](/blog/row-level-security-ai-analytics/) — testing RLS across query paths, dashboards and exports.
- [Semantic Model Validation: Does the Warehouse Agree?](/blog/semantic-model-validation/) — checking a model's claims against the data underneath it.
