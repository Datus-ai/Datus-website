---
title: "How to Build an Ontology on StarRocks for AI Agents"
description: "An ontology on StarRocks turns metrics into business concepts, rules and relationship paths for AI agents. See the model, queries and materialized views."
showHeroDescription: false
author: "Evan Paul"
date: 2026-12-25
lastmod: 2026-12-25
heroImage: "/images/ontology-on-starrocks/cover-generated.webp"
heroImageAlt: "A concept map of ivory and purple nodes rises from layered semantic-layer tiles on a charcoal background, an editorial cover for building an ontology on StarRocks."
head:
  - - meta
    - name: keywords
      content: "ontology on StarRocks, StarRocks semantic layer, ontology for AI agents, Apache Ossie, semantic layer, business ontology, AI data agents"
  - - link
    - rel: canonical
      href: https://datus.ai/blog/ontology-on-starrocks/
---

# How to Build an Ontology on StarRocks for AI Agents

Ask an agent the same business question twice and it can return two different numbers. Both queries may run without a SQL error, and both numbers may look reasonable. The failure is not always in the SQL syntax. It can be in the join path chosen to answer the question, the order in which a ratio was aggregated, or the fact that “active customer” means something more specific than a column in the `customers` table.

At NEXT QUERY 2026, Datus AI co-founder Harrison Zhao described how a semantic layer and an ontology on top of it change that picture for agents running on StarRocks. This article follows the engineering ideas behind that <a href="https://youtu.be/fZBGHgwJQWw" rel="nofollow noopener">recorded talk</a>: what the semantic layer fixes, where an ontology adds another kind of control, and how the pieces execute on StarRocks.

<div style="position:relative;aspect-ratio:16/9;margin:1.5rem 0"><iframe src="https://www.youtube.com/embed/fZBGHgwJQWw" title="Harrison Zhao: Building an Ontology on StarRocks at NEXT QUERY 2026" loading="lazy" style="position:absolute;width:100%;height:100%;border:0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div>

For the general architecture of a semantic-layer-based ontology, see [Semantic-Layer-Based Ontology: Agent Context on Apache Ossie](/blog/semantic-layer-based-ontology/). This article focuses on the concrete controls and the warehouse runtime.

## TL;DR

- A semantic layer tells an agent how to compute a metric. An **ontology on StarRocks** adds the business concepts, rules and relationship paths that say what the metric is about.
- Start from an existing semantic model. Map concepts to datasets and relationships to joins at load time; do not rebuild a separate knowledge graph from scratch.
- The ontology can reject invalid values, call out a missing filter and narrow ambiguous join paths. In the talk's aviation model, equivalences reduce four Flight–Airport paths to two.
- StarRocks executes the compiled SQL: its cost-based optimizer, runtime filters and colocated joins handle the heavy joins while the semantic runtime produces plain SQL.
- The same engine serves aggregate and detail queries. Its stable SQL can become a materialized view, so the design needs no separate pre-aggregation store or embedded RAG.

## The semantic layer is a compiler for data

The talk starts with the same problem most data teams see in an agent demo. For a simple question, the model writes a query. The query returns a number in seconds. Ask again in another session and the number changes, because the model chose another join or a different aggregation order. The SQL ran; the result was not the same metric.

![Slide: Models got smarter. We still don’t trust the SQL. It contrasts saturated text-to-SQL benchmarks and agents creating most new databases with two different answers to the same question: $1.24M and $1.31M.](/images/ontology-on-starrocks/slides/02-models-got-smarter.webp)

> NEXT QUERY 2026 slide 2. Models got smarter. We still don’t trust the SQL.

A useful analogy is a compiler. Mathematics has Lean, which turns a proof into a checkable form. Programming languages have compilers and tests that turn a set of instructions into a deterministic result. A [semantic layer](/blog/what-is-semantic-layer/) plays a related role for business data: a model declares the dataset grain, the relationships, and the calculation of each metric, and a runtime compiles that model into SQL for the target database.

A semantic layer reduces the room for error, but a model can still generate SQL in four familiar ways. The talk groups them explicitly:

| Failure | What happens | Where the problem starts |
| --- | --- | --- |
| Join fan-out | One passenger row appears three times after a join to a table with three delay records | The relationship and the grain |
| Aggregation order | An average of averages is not the overall average for an average order value metric | The calculation and its rollup rule |
| Business concept mapping | “Active customer” does not map cleanly to a column named `status` | The meaning of a business term |
| Grain alignment | A delay fact and a flight fact live at different grains and are joined in one step | The combination of facts |

A semantic layer is well suited to the first two: the relationships tell the planner about joins, and metric definitions preserve operations such as ratios, rolling windows and year-over-year calculations. The last two need something more. A business term has to be mapped to entities and rules, and the runtime has to know which of several relationship paths answers the question a person actually asked. That is where an ontology enters.

![Slide: four places where an LLM’s SQL goes wrong — join and fan-out, complex metric calculation, business concept mapping, and grain alignment.](/images/ontology-on-starrocks/slides/03-four-places-where-sql-goes-wrong.webp)

> NEXT QUERY 2026 slide 3. Four places where an LLM’s SQL goes wrong

The examples matter because none of them looks like a syntax error. Join 2,102 passenger rows to three delay records for the same flight and each passenger can appear three times; a sum of passengers is now over-counted. An average of averages gives a small region the same weight as a large one. A year-over-year ratio has to define both periods on the same grain before the two can be compared. The result looks ordinary, which is why an agent cannot catch the error by checking whether SQL executed.

The same examples also show why one layer should not own every rule. Relationship cardinality and aggregation order belong in the semantic model. The meaning of “active customer”, a role such as departure airport, and the set of valid statuses belong in the ontology. A team can review those contracts separately: finance and analytics own the metric definition; the domain owner owns the concept and its allowed relationships.

![Slide: what a semantic layer gives you. One definition for every consumer, metrics chosen instead of SQL, additivity and attribution, and forecasts derived from the model.](/images/ontology-on-starrocks/slides/04-what-a-semantic-layer-gives-you.webp)

> NEXT QUERY 2026 slide 4. What a semantic layer gives you

![Slide: From OSI to Apache Ossie. Open Semantic Interchange began with Snowflake, dbt, Salesforce and others; Apache Ossie adds open governance, and converters connect existing tools.](/images/ontology-on-starrocks/slides/05-from-osi-to-apache-ossie.webp)

> NEXT QUERY 2026 slide 5. From OSI to Apache Ossie

![Slide: Iceberg made tables portable; Ossie makes metrics portable. A table format is separate from an engine, and a metric definition is separate from the engine that compiles it.](/images/ontology-on-starrocks/slides/06-iceberg-for-tables-ossie-for-metrics.webp)

> NEXT QUERY 2026 slide 6. Iceberg made tables portable. Ossie makes metrics portable.

## What an ontology adds above the semantic layer

An ontology is not a second set of metrics and it is not a graph drawn on a whiteboard. In this architecture it is a small, executable layer above the semantic model. It names the business concepts, maps those concepts to datasets, specifies roles for relationships, and adds rules that a query must respect.

![Slide: ontology modeling on top of dimensional modeling. Concepts, relationships, measures and value domains map to the dimensional model; rules add constraints and relationships beyond joins.](/images/ontology-on-starrocks/slides/07-ontology-modeling-on-dimensional-modeling.webp)

> NEXT QUERY 2026 slide 7. Ontology modeling on top of dimensional modeling

The talk describes three building blocks:

- **Concept.** A business object such as Flight or Airport, with an identity and a set of represented properties and roles.
- **Concept mapping.** The link from that concept to the underlying datasets and keys. It lets one business concept reuse the semantic model instead of rebuilding the tables.
- **Relationship.** A connection between concepts with role meaning. A Flight departs from an Airport; it may also arrive at one, or pass through another in the route data.

![Slide: Apache Ossie ontology — concepts, mappings and relationships. Flight and Airport are concepts with properties and value domains; mappings bind them to datasets; relationships have direction and role.](/images/ontology-on-starrocks/slides/15-apache-ossie-ontology-concepts-mappings-relationships.webp)

> NEXT QUERY 2026 slide 15. Apache Ossie ontology: concepts, mappings, relationships

There is also a rules layer. It describes the [value domain](https://dosi.datus.ai/reference/ontology/) a field accepts and constraints on a valid question. The semantic model can say that `delay_minutes` is a number. The ontology can say that a flight status has two allowed values, or that a count needs a filter before it means anything.

![Slide: rules — value domains and requires. A select query using an undefined FlightAlert status is refused with value_not_in_domain; another panel shows a requires rule.](/images/ontology-on-starrocks/slides/17-rules-value-domains-and-requires.webp)

> NEXT QUERY 2026 slide 17. Rules — value domains and requires

The practical gain is how these pieces load. In the talk's implementation the Apache Ossie YAML is split into a semantic-model file, an ontology file and a mapping file. At load time, a concept becomes a dataset mapping and a relationship becomes join logic. The planner then works through its ordinary validate → compile → plan path. The ontology does not start a second query engine. It gives the same runtime more context for the plan.

![Slide: mapping — concepts bound to the dimensional model. The YAML names the ontology and semantic model, and maps Flight to the flights dataset and its identify_by keys.](/images/ontology-on-starrocks/slides/16-mapping-concepts-to-dimensional-model.webp)

> NEXT QUERY 2026 slide 16. Mapping — concepts bound to the dimensional model

This separation also allows one ontology to connect several semantic models from different domains. The mapping file is what makes that possible. It is one of the team's contributions to Apache Ossie, and it is why the design can start from the data definitions a company already has.

## Start from the model you already have

The lowest-risk way to adopt this architecture is not a greenfield ontology project. The talk's cold-start argument is that the SQL and dashboards already in production contain much of the context a semantic model needs. An agent can use that history to propose datasets, keys, relationships and metrics; a person still reviews the result. From there, the ontology adds only the concepts and roles that business questions keep exposing.

1. **Recover the semantic model first.** List the tables and grains that the important analysis actually uses. Declare primary keys, time dimensions, relationships and a small set of metrics. Validate the [Apache Ossie](https://github.com/apache/ossie) model and check a few results against the numbers people already trust.
2. **Add the concepts that appear in real questions.** For each important business object, write an identity and map it to the datasets that represent it. A concept may map to more than one dataset; that is a normal part of a cross-domain model.
3. **Give relationships their business role.** Distinguish departure from arrival and record when two paths express the same relationship. This is the point where an ontology prevents a wrong join rather than explaining it after the fact.
4. **Add one rule at a time.** Start with a value domain or a required filter. When a query violates it, return the allowed candidates and the constraint that failed. Every new rule should make the next tool call more useful, not just make the error message longer.

This order keeps the project testable. A semantic model can already answer a metric correctly; an ontology should make a previously ambiguous or misunderstood question safely rejectable or resolvable. If a change cannot change a query plan, an error or a result, it is documentation rather than executable context. Keep it in the model only when it does one of those things.

![Slide: ten minutes to a semantic layer on StarRocks. It shows five shell commands and the compiled StarRocks SQL.](/images/ontology-on-starrocks/slides/13-ten-minutes-to-starrocks-semantic-layer.webp)

> NEXT QUERY 2026 slide 13. Ten minutes to a semantic layer on StarRocks

## The aviation example: nine concepts and eleven relationships

The ontology example in the talk is an aviation model, based on the Flight example that appears in Palantir and Apache Ossie material. It has nine concepts and eleven relationships, with Flight at the centre. The size is deliberately modest. The point is not to build a large graph; it is to show the few extra statements that prevent a plausible wrong query.

![Slide: The semantic layer is the territory. The ontology is the map. The aviation diagram shows nine concepts and eleven relationships, with Flight at the centre.](/images/ontology-on-starrocks/slides/14-semantic-layer-territory-ontology-map.webp)

> NEXT QUERY 2026 slide 14. The semantic layer is the territory. The ontology is the map.

One statement is relational. A Flight can connect to an Airport through more than one join path: a departure airport, an arrival airport, an origin or destination recorded through a route. Four paths may all be valid in the underlying schema. The ontology declares `depart_from` equivalent to the route origin and `arrive_at` equivalent to the route destination. That cuts the four possibilities to two. The agent can look up the meaning instead of learning it by writing failed SQL and retrying.

![Slide: relationships — four paths, two meanings. departs_from and arrives_at are equivalent to follows_route.origin and follows_route.destination, collapsing four Flight–Airport paths to two.](/images/ontology-on-starrocks/slides/18-relationships-four-paths-two-meanings.webp)

> NEXT QUERY 2026 slide 18. Relationships — four paths, two meanings

Another statement is a rule about values. If the semantic model declares a flight status domain containing only `open` and `resolved`, a request for a status outside that set is not sent to the warehouse. The runtime rejects it and returns the valid candidates. The next tool call can use a real value. The same idea applies to required filters: a rule can say that an aggregate is meaningful only when a field is constrained, and the error can tell the agent the constraint it missed.

These controls address the part of trust that a metric definition cannot. The metric can be compiled correctly and still answer the wrong concept. An ontology closes that gap by making the concepts, their relationship roles and their allowed values explicit. The result is an error before execution, with enough information for the next attempt, rather than a number that is wrong for an understandable business reason.

## Follow one question through the layers

Consider a question about which airports contribute most to a delay metric. The agent asks for the metric and the departure-airport dimension. The semantic layer has already declared how the delay fact joins to a flight fact and how each is aggregated. The ontology narrows the possible Flight-to-Airport paths to the departure role, then rejects a filter value that is outside the declared status domain and returns the valid options. The runtime compiles the corrected request to StarRocks SQL and runs it.

The follow-up question — “show me the flights in that airport's delay spike” — does not send the agent back to table metadata. It is a detail query from the same semantic model. The ontology can traverse from the airport to a related flight object, and the same join and grain rules apply. This is the concrete benefit of making the ontology part of the executable model rather than a separate graph that the agent has to reconcile with SQL on its own.

## Why StarRocks is a good execution layer for this model

The ontology tells the runtime which relationships and grains a question needs. StarRocks is where the resulting plan actually runs. The talk connects the two layers through four properties.

![Slide: Why StarRocks is the best query engine for semantic layers and ontologies. It cites low-latency star joins, unified lake and real-time tables, hybrid search and materialized views.](/images/ontology-on-starrocks/slides/19-why-starrocks-query-engine-for-semantics-and-ontologies.webp)

> NEXT QUERY 2026 slide 19. Why StarRocks is the best query engine for semantic layers and ontologies

**The optimizer handles the joins the model describes.** A semantic query can join several tables and compute a ratio over a window, while a detail query can ask for the rows behind one group. StarRocks can execute both shapes on the same engine, using its cost-based optimizer, runtime filters and colocated joins. A metric plan can therefore stay a normal SQL query instead of requiring a warehouse-specific workaround.

**One catalog covers different data locations.** An agent can query a lakehouse table and a real-time engine through the same StarRocks deployment. Its semantic model does not need a separate serving copy for each location. That makes the warehouse a practical base for one catalog across different storage engines.

**An ontology can span more than one semantic model.** A company often has a semantic model for sales, another for logistics, and another for support. Each can define its own metrics. Concept mappings let one ontology connect the business objects across them and generate a query that needs more than one domain. The model stays modular while the query spans domains.

**Materialized views do not need a new store.** The runtime emits stable select-project-join-group-by SQL that can be turned into a `CREATE MATERIALIZED VIEW` statement on StarRocks. That lets the warehouse's own materialized-view capability hold any precomputation. The semantic layer does not introduce a Cube-like store, duplicate aggregates or an embedded RAG index. The query engine remains the place where data is shaped and optimized.

![Slide: AI-native #4 — no cube, no pre-aggregation, no embedded RAG. Dosi emits stable SQL that can become a materialized view; a metric catalog beats vector search, and retrieval stays above the semantic layer.](/images/ontology-on-starrocks/slides/12-ai-native-4-no-cube-no-rag.webp)

> NEXT QUERY 2026 slide 12. AI-native #4 — No cube, no pre-aggregation, no embedded RAG

The plan shapes benefit from this. A rolling window over a ratio may become a window clause; nested metrics may become nested CTEs. Those are ordinary constructs for StarRocks's cost-based optimizer to rewrite. The talk notes that a pre-aggregation layer with its own storage can add `DISTINCT` clauses that block those optimizations. Keeping the plan in plain SQL avoids that cost.

These properties also matter for a second reason: an agent calls a semantic layer several times in one loop. A warehouse that executes common joins in sub-second time sets a high bar for the compiler. The talk contrasts earlier Python implementations — where compiling a complex YAML model could take seconds — with a small Rust runtime. Dosi, the semantic runtime described in the talk, is distributed as a single static Rust binary with no runtime dependencies. The talk slide puts it at 60 MB and 16 SQL dialects; the current connector list covers 20. The same engine is exposed through CLI, REST/Arrow, MCP and Python. The form factor shortens the path from a validated model to generated SQL for an agent.

![Slide: A spec is not enough. So we built Dosi. It lists a 60 MB Rust single binary, 16 SQL dialects, and four doors: CLI, REST/Arrow, MCP and Python.](/images/ontology-on-starrocks/slides/08-a-spec-is-not-enough-dosi.webp)

> NEXT QUERY 2026 slide 8. A spec is not enough. So we built Dosi.

![Slide: AI-native #1 — performance matters because every reasoning step is a compile. It compares Dosi, MetricFlow and Cube on warm compile, cold start and throughput.](/images/ontology-on-starrocks/slides/09-ai-native-1-performance.webp)

> NEXT QUERY 2026 slide 9. AI-native #1 — Performance matters: every reasoning step is a compile

![Slide: AI-native #2 — fewer metrics, more expressive, easier to search. It contrasts metric explosion with semantic compression and shows a parameterized retention example.](/images/ontology-on-starrocks/slides/10-ai-native-2-fewer-metrics.webp)

> NEXT QUERY 2026 slide 10. AI-native #2 — Fewer metrics, more expressive, easier for an agent to search

![Slide: AI-native #3 — structured errors, a well-designed MCP and fully local. It shows a fan_out_risk error with code, candidates and a suggested_retry field.](/images/ontology-on-starrocks/slides/11-ai-native-3-structured-errors.webp)

> NEXT QUERY 2026 slide 11. AI-native #3 — Structured errors, a well-designed MCP, and fully local

## Where the ontology sits in the data stack

A common picture of the modern data stack has four layers: a catalog service, a query engine, a table format and a file format. The talk adds a fifth layer between the catalog and the query engine: the semantic layer and the ontology. This is the part that knows what a number means to the business, rather than which column stores it or which engine scans it.

![Slide: an open ontology layer for the data stack. A semantic layer and ontology sit above the query engine, table format and file format, and below the catalog.](/images/ontology-on-starrocks/slides/20-open-ontology-layer-data-stack.webp)

> NEXT QUERY 2026 slide 20. An open ontology layer for the data stack

Apache Ossie itself has several interface levels. The lowest expresses measures, filters and derived fields. Above it is a relational query interface of the kind a BI tool uses. A wide-table interface exposes metrics and dimensions to an agent without making the agent write joins. At the top, the ontology maps business concepts onto those metrics and datasets.

![Slide: four layers of Apache Ossie and four layers of Datus. Ontology, wide-table query, relational query and expression language map to Studio, Agent, Dosi and Ossie.](/images/ontology-on-starrocks/slides/21-four-layers-of-apache-ossie-and-datus.webp)

> NEXT QUERY 2026 slide 21. Four layers of Apache Ossie · four layers of Datus

That arrangement keeps responsibilities clear. The semantic model is executable and reviewable. The ontology supplies the business vocabulary, role definitions and rules around it. StarRocks executes the compiled query. An agent can move between a metric, its detailed rows and a related business object without leaving the governed stack.

The <a href="https://www.starrocks.io/" rel="nofollow noopener">StarRocks</a> execution model is a natural partner for this stack: one engine can plan a multi-table join, apply runtime filters and use colocated joins, then return the result to an agent that needs to act while the context is still fresh. The ontology is not a promise that the model will always be right. It is a way to make the two layers together produce a query that is either correct or clearly rejected.

## Conclusion

The most useful shift in this design is not the number of concepts in the ontology. It is that the ontology has an execution consequence. Its rules can reject a bad request; its role declarations can remove an ambiguous join; its mappings can turn a business term into a query the core model already understands.

The sequence is deliberately boring: define the metric, map the concept, resolve the path, compile the plan, execute it, and read a result or a corrective error. That predictability is the point. An agent can only explore a business when the definitions underneath do not move.

Start with the semantic model your tables and dashboards can support. Give one important concept a name, map it to existing datasets, declare a value rule and a relationship role. Then try a question that previously produced two plausible answers. If the next query returns the same answer and can explain which path it used, the ontology is doing its job. StarRocks gives that answer a fast execution layer; the semantic model and ontology give the agent a reason to trust it.

## Frequently asked questions

### What is an ontology on StarRocks?

An ontology on StarRocks is a business-concept layer above a semantic model. It maps concepts such as Flight and Airport to existing datasets, gives relationship paths business roles, and adds value-domain and filter rules. A runtime lowers it into the same semantic plan and compiles that plan into StarRocks SQL.

### Does an ontology replace the semantic layer?

No. The semantic layer defines datasets, grain, relationships and metrics. The ontology adds concepts, mappings, roles and rules on top. Metrics still come from the governed definition; the ontology names the business objects around them and constrains how an agent may ask about them.

### Do I need a graph database or an extra storage layer?

No. In this architecture the ontology is part of the Apache Ossie model and is lowered at load time to dataset mappings and joins. The runtime emits normal SQL for StarRocks. Teams can use StarRocks materialized views instead of introducing a separate pre-aggregation store.

### How does an ontology choose between multiple joins?

It can declare which paths mean the same thing. In the talk's aviation example, `depart_from` is equivalent to the route origin and `arrive_at` to the route destination, reducing four candidate Flight–Airport paths to two. If ambiguity remains, the runtime can return candidates rather than silently choosing a path.

### What kinds of rules can the ontology enforce?

The talk shows value domains and query preconditions. A flight status outside its declared set is rejected with the valid options, and a missing filter can be flagged with a hint. Rules turn many would-be SQL mistakes into structured errors before the warehouse runs a query.

### Does a StarRocks semantic layer need RAG?

Not in the semantic layer itself. Agents can list and describe metrics to discover the definition they need, and the ontology supplies named concepts and paths. If a deployment needs retrieval over a much larger knowledge base, that belongs in an upper knowledge or agent layer, not inside every metric query.

## Related articles

- [Semantic-Layer-Based Ontology: Agent Context on Apache Ossie](/blog/semantic-layer-based-ontology/) — concepts, mappings, roles and query functions in depth
- [From Semantic Layer to Ontology: Architecture for AI Agents](/blog/from-semantic-layer-to-ontology/) — where an ontology begins to add value
- [Semantic Layer vs Ontology: Why AI Agents Need Both](/blog/semantic-layer-vs-ontology/) — the distinction that makes the layers useful
- [Ontology for AI Agents: Five Approaches to Business Context](/blog/ontology-for-ai-agents-five-approaches/) — how teams define the business layer
- [Why OSI Needs an Execution Engine](/blog/why-osi-needs-execution-engine/) — why an open definition format still needs a runtime
