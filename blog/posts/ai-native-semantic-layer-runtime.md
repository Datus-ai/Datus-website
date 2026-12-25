---
title: "AI-Native Semantic Layer: How to Build a Runtime for Agents"
description: "An AI-native semantic layer is an executable semantic runtime, not just YAML. See how a compiler, typed metrics and tools keep multi-step analysis reliable."
showHeroDescription: false
author: "Evan Paul"
date: 2026-12-25
lastmod: 2026-12-25
heroImage: "/images/ai-native-semantic-layer-runtime/editorial-cover.svg"
heroImageAlt: "Nested rounded layers around a central plus sign, representing a semantic runtime that carries one definition through an agent's analysis."
head:
  - - meta
    - name: keywords
      content: "AI-native semantic layer, semantic runtime, semantic layer for AI agents, Apache Ossie, Dosi, MetricFlow, semantic layer architecture"
  - - link
    - rel: canonical
      href: https://datus.ai/blog/ai-native-semantic-layer-runtime/
---

# AI-Native Semantic Layer: How to Build a Runtime for Agents

An agent can use a semantic layer to retrieve a correct revenue number. A harder question changes the shape of the work. Answering “why did revenue fall?” means checking a trend, comparing dimensions, inspecting orders, attributing the change and reconciling the result. At every step the agent asks for a different number or a different grain. If the semantic layer disappears after the first query, the reasoning loop has to improvise the rest.

This article adapts the engineering account Harrison Zhao, founder of Datus AI, gave at QCon Shanghai 2026: <a href="https://qcon.infoq.cn/2026/shanghai/speaker/10813" rel="nofollow noopener">如何构建 AI Native 的数据语义层</a>. The <a href="https://www.bilibili.com/video/BV1atC7zFEFi/" rel="nofollow noopener">recorded talk</a> is in Chinese. For the requirements themselves, see [What Makes a Semantic Layer Truly AI-Native?](/blog/ai-native-semantic-layer/); this is about how to build the runtime that meets them.

## TL;DR

- An **AI-native semantic layer** is an executable semantic runtime, not a prompt or a YAML catalogue. It compiles one business definition into correct SQL throughout an agent's analysis.
- A conventional semantic layer protects a metric query. A full investigation also needs dimension cuts, row-level detail, attribution and verification; the same definition has to hold at every hop.
- The runtime must reject or rewrite joins that fan out rows, align grains before arithmetic, and know which metrics can be rolled up or recomputed.
- A useful tool surface lets an agent list, describe, compile, query, drill down and attribute; structured errors with candidates keep the reasoning loop moving.
- Apache Ossie is the interchange contract. A compiler is still required to turn it into SQL, and an ontology can sit above metrics as a more deterministic navigation layer.

## 1. The unit of work is an analysis chain

A semantic layer solves a familiar problem: the same revenue definition appears in a dashboard, a spreadsheet and a query written by an analyst. Put that definition in one place and every consumer can request a metric rather than write SQL. An agent fits this model for its first question. It calls a metric, receives an aggregate, and the answer is done.

A real analysis rarely stops there. In the talk's example, a business user asks why revenue declined. That question becomes a sequence: look at the trend, split it by dimensions such as region, channel and category, inspect the orders behind a surprising group, attribute the change, and check whether the parts add back to the whole. The talk's slide deck counts 6–9 tool calls for one such question and 6–11 for an agent session. The exact number will vary by model and task; the shape does not. The analysis is a chain of interdependent questions.

That changes what the semantic layer is protecting. In a business-intelligence workflow it can be the last stop before a chart. In an agent workflow it is called repeatedly, in the middle of reasoning, with incomplete information. After the first aggregate the agent may need a different grain, a filter on a group that only showed up then, the rows under that group, or a formula that explains the gap. Every one of those steps is a chance to return to raw tables and invent a join. The definition has to travel with the work, not end at the first response.

The [semantic layer in the agent loop](/blog/semantic-layer-in-the-agent-loop/) is therefore the right mental model: the layer is not just a place to look up metrics. It is a deterministic participant in a loop whose state is still being discovered.

## 2. Four places a traditional semantic layer breaks

The talk names four breakpoints. They are useful because they are not abstract complaints; each one produces a plausible, runnable query.

### 2.1 The metric ends where the SQL begins

A metric is more than a formula. It carries its filters, eligible dimensions, time-window semantics and rules for rolling up to a higher grain. All of those are part of its meaning. When an agent moves from “revenue by region” to “show me the orders in the West region”, many semantic layers only cover the aggregate. The agent writes a detail query from table descriptions, and the metric's definition quietly disappears: a filter changes, a join changes, or a date is taken from a different column.

The fix is not to stop agents from looking at rows. It is to make detail a query against the same model. The grain, joins, filters and grain-dependent calculations remain governed in both the aggregate and the row-level request. Without that, there is no way to answer “why is this number what it is?” because the rows used for the explanation no longer belong to the same definition.

### 2.2 A query can run while the number is wrong

SQL execution succeeds far more easily than business meaning does. The talk describes four recurring failure modes.

| Failure | What goes wrong | What the runtime must do |
| --- | --- | --- |
| Join fan-out | A duplicated dimension key turns one order row into several | Detect the cardinality, aggregate at the right grain first, or refuse the join |
| Non-additive metrics | An average of averages or a rolled-up distinct count is not the original metric | Keep aggregate semantics and recompute from the supported components |
| Grain mismatch | Revenue and cost are measured on different grains and subtracted directly | Align to a shared grain before comparing or combining them |
| Ambiguous join paths | A flight and an airport can be connected through several relationships | Show the valid paths to the agent or use ontology context to choose one |

The first two are often invisible in SQL. Joining a dimension table looks harmless until a duplicate key multiplies the rows. Taking the average of an average looks sensible until the weights differ. An `AVG` cannot simply be rolled up for a region, and `COUNT(DISTINCT)` does not add across groups. A semantic runtime has to carry the aggregation type through its plan; it can recompute a ratio from a numerator and denominator, or reject an operation it cannot preserve. It should not let a model choose a different formula without saying so.

The next two are about alignment. A cost table and a revenue table may be at different grains; comparing them without bringing both to a shared grain yields a number that may look reasonable and is wrong. Joining several fact tables needs the same discipline: aggregate each to the requested grain first, join the results, then apply filters. When no correct plan exists, the honest response is an error. “The query ran” is not evidence that the metric was computed.

### 2.3 Definitions multiply instead of compose

The third breakpoint is the metric catalogue itself. A team may define US GMV, US iOS GMV and US iOS new-user GMV as three separate metrics. Repeat that idea for every region, platform, user segment and reporting window, and a company ends up with thousands of definitions. The problem is not only maintenance. It becomes harder for an agent to find the right metric at all.

A good semantic model composes those variations. A filter changes the population; a parameter changes a window or threshold; a derived metric builds a new calculation from approved inputs. The difference between “retention in September” and “retention in October” is a query parameter, not a new metric for each month. The [parameterized metrics](https://dosi.datus.ai/parameterized-metrics/) page describes one implementation of this idea. The point is to make the metric tree a compact DAG rather than a long list of near-duplicates.

A compact catalogue also improves discovery without a retrieval system. The talk's speaker says the team deliberately kept complex RAG out of the semantic layer. A list of a few dozen metrics, each with a description and reachable dimensions, is naturally browsable: the agent lists metrics, describes the promising one, inspects the fields it accepts, then queries. That is staged discovery. If an organisation really has thousands of metrics, search or a higher ontology layer may help, but it belongs above the semantic layer rather than inside every query call.

### 2.4 Failure feedback is not actionable

The fourth breakpoint is the experience of being wrong. An agent will make mistakes in a long loop; the cost question is how quickly it can recover. The talk contrasts a large Python stack trace from a failed MetricFlow call with an error that names the problem and offers a next step. The stack trace consumes context and can hide the few words that would help the model: an unknown field, a missing required grouping, an invalid combination of metrics.

A runtime designed for a reasoning loop returns structured errors. A useful message carries a stable code, a short explanation, and candidates such as the field the query probably meant or the allowed dimensions. It also distinguishes a retryable argument error from a model problem that no SQL variation can fix. This is part of the tool design, not a logging detail. The faster the agent sees which decision to change, the fewer tokens and warehouse queries it spends exploring dead ends.

## 3. From MetricFlow to Apache Ossie: a specification needs a runtime

Datus's data engineering agent used a semantic layer from its first day, and the team began with MetricFlow. Zhao describes over a year of modifying it for production use, then moving to Apache Ossie in early 2026. His account separates three limits.

The first was the standard. A metric definition should be portable across tools, reviewers and eventually a larger ecosystem. The second was runtime cost: a Python process can take two or three seconds to start and import its dependencies, which is acceptable in a dashboard request but is paid repeatedly inside an agent loop whose database calls are already sub-second. The third was expressiveness: complex windows, nested derived metrics, detail queries and the connection to an ontology were not covered by the existing implementation.

[Apache Ossie](https://github.com/apache/ossie), formerly Open Semantic Interchange, is the resulting open specification. It defines how to describe datasets, relationships and metrics so that tools can exchange them. What its repository does not supply is a query engine. The relationship is the same as the one between a SQL standard and a database engine: the standard describes the language; an engine plans and executes it. Our earlier article on [why OSI needs an execution engine](/blog/why-osi-needs-execution-engine/) covers that gap in detail.

Dosi is the runtime built for that role. A model in Ossie describes three things: a dataset and its grain, the relationships and join logic between datasets, and metrics that define calculations over them. Dosi compiles a metric request through a semantic intermediate representation, a logical plan and then a physical plan for the target SQL dialect, before producing the query it runs. That is why the talk calls it a compiler rather than a prompt layer. The published connector list currently covers 20 dialects, and the engine is written in Rust. The [benchmark page](https://dosi.datus.ai/benchmarks/) gives its methodology and measured differences from earlier engines; use those results to test your own model rather than as a universal speed claim.

The practical point is more important than the implementation language. A specification can make definitions portable, but a deterministic runtime is what makes them repeatable in execution. A YAML file is useful for review; only the compiler can refuse a join that will double-count orders.

## 4. The deterministic checks the runtime must own

If an agent can already write SQL, why insist on a runtime? Because the model is probabilistic and the semantic layer is the part meant to be deterministic. The runtime should decide the questions that have a correct answer, rather than hoping the model remembers to ask them.

**Join correctness.** A relationship declares how two datasets relate. If a query would join a many-to-many path that fans out a fact table, the runtime should compute at the correct grain first, use the supported level-of-detail construct, or reject the request. When several relationship paths connect the same concepts, it should return them as candidates rather than choose silently. An ontology can later record which path the business means.

**Grain.** Grain is not a property of a report or a dashboard filter; it is part of what a metric means. Datasets declare their keys and time dimensions, and relationships declare how they join. Comparing a revenue metric with a cost metric means bringing them to the same grain before any subtraction. A query compiled by a runtime can enforce this because the model provides the information to do so.

**Aggregation behaviour.** The same word “total” hides different operations. A sum is additive; an average or a distinct count is not, and a ratio must be recomputed from its numerator and denominator. The runtime should carry these types through its plan. That lets an agent ask to roll up or combine a metric without inventing a new formula. When the operation is not valid, it should say so with a specific error rather than emit an approximate answer.

**Detail and explanation.** The tool checks do not stop at the aggregate. A detail query from the semantic model keeps the metric's frames, filters and grain. Attribution decomposes a metric along its definition or across dimensions. The answer remains a view of the same model, so a row count at the bottom can be traced back to the number at the top.

These checks are not a guarantee that every number is true. They are a guarantee that the code computes the definition the team agreed on. That is a different and more achievable goal than asking an LLM to never make a mistake.

## 5. Put the semantic layer inside the reasoning loop

The API surface is where a runtime becomes useful to an agent. It should not be one opaque “ask a question” function. In the talk's design, the tools follow the way an analyst works. Discovery starts with metric lists and descriptions. Compilation and query tools return the SQL, the logical plan and the result. Detail is a first-class select operation rather than an escape hatch. Attribution answers which dimensions explain a change. The [Dosi MCP server](/blog/dosi-mcp-semantic-layer-for-agents/) exposes the same model through tools that an MCP-capable agent can call.

Three design choices matter as much as the individual tools.

**The model can still write SQL.** The talk rejects a binary choice between natural language to SQL and natural language to metrics. A team that is still building its semantic layer can keep both tools and use instructions or skills to try the governed path first. Some questions will remain outside the model and need free-form SQL. The trade-off is accuracy versus flexibility, and the right answer changes as coverage improves. When the model is complete, a team can remove the general SQL path or make the semantic query mandatory for a category of questions. That is a deliberate policy, not a side effect.

**Ontology is navigation, not another definition layer.** Metrics answer “what is the number?” An ontology adds the objects, properties and relationships around that number. In the talk's airline example, two concepts can be connected by more than one relationship path; the ontology says which path the business means. It can also attach a business context's allowed value range and rules that a metric catalogue cannot express. The useful build order is to derive much of the ontology from an existing metric model and add a small number of concept mappings. Rebuilding a huge knowledge graph from scratch is not a prerequisite. [Ontology for AI agents: five approaches](/blog/ontology-for-ai-agents-five-approaches/) compares the architectural choices.

**Retrieval belongs above the layer.** A small semantic model does not need embeddings over its metric names. The agent can list metrics and read descriptions directly. When the catalogue is large, search may sit in an agent or knowledge layer, and an ontology can provide deterministic links between concepts. Keeping these layers separate means a semantic layer stays a small, testable library of definitions and tools rather than becoming a second search product.

Finally, errors have to be designed for the loop. A model that passes a field it inferred from a conversation needs a candidate field, not a 40-line traceback. A query that asks for two metrics at incompatible grains needs to know which constraint failed. This is how a semantic layer turns a recoverable mistake into a short correction instead of another round of guessing.

## 6. An end-to-end example: from a revenue drop to a checkable answer

The talk closes with the analysis chain it opened with. A revenue metric is down from the previous quarter. The agent asks for the trend, then splits revenue by region, channel and category. One region contributes a disproportionate share. Instead of narrating that as the cause, the agent asks for the relevant orders, inspects the cancellations in that region, and follows the object relationship from an order to the customer or product involved. An attribution tool quantifies how much of the change each dimension value explains. A final check asks whether the components add back to the total and whether the remaining gap supports the explanation.

Each of those moves needs a different query shape: a time series, a grouped metric, a detail selection, an attribution and a validation. The semantic layer makes the sequence coherent because every query still starts from the same definition of revenue. A model using hand-written SQL has to re-decide the join, filter and grain at each step. A model using a semantic runtime can focus its reasoning on which question to ask next.

This is also why a single successful text-to-SQL answer is a poor test of a data agent. The right test is longer: choose a metric with multiple dimensions and a separate detail table, ask for a change, follow the chain, and check whether each intermediate answer uses the same definition. The runtime does not make the reasoning infallible. It gives the reasoning a stable object to reason about.

## Conclusion

The first generation of semantic layers helped people agree on a number. An AI-native semantic layer has a larger job: it must keep that number trustworthy while an agent moves from the number to the reason. That is an execution problem. It needs a compiler that understands joins and grain, a metric catalogue that composes instead of repeats, and a tool interface that tells an agent what to do after a failed call.

The quality of the semantic layer sets the lower bound on what a data agent can discover. Give the agent an accurate model, detail queries and attribution tools, and its exploration starts from something stable. Give it only a chat prompt and a schema dump, and every step is a fresh chance to invent a different metric. Start with one analysis chain, make every hop use the same definitions, and let the runtime refuse the shortcuts that make a number wrong.

## Frequently asked questions

### What is an AI-native semantic layer?

An AI-native semantic layer is a semantic layer designed to be called repeatedly inside an agent's reasoning loop. It keeps metric definitions, grain, joins and rollup rules in an executable model, and exposes tools for discovery, compilation, detail queries and attribution. Unlike a catalogue used only by dashboards, it has to preserve the same meaning through a multi-step analysis.

### What is a semantic runtime?

A semantic runtime is the engine that reads a semantic model and turns a metric request into a plan and SQL for a particular warehouse. It validates the model, resolves relationships and grain, applies aggregation rules and runs or explains the resulting query. Apache Ossie defines the model format; a runtime such as Dosi supplies the execution that the format alone does not provide.

### Why does an agent need a semantic layer if it can write SQL?

An agent can produce a query that runs without preserving the agreed definition. It may choose another join path, fan out rows, average an average or subtract metrics at different grains. A semantic layer holds those decisions in a reviewed model and computes or rejects the request deterministically. It moves the business rules out of every prompt and into a compiler that can enforce them.

### How do you prevent join fan-out?

Declare the keys and cardinality of each relationship, then let the planner check the join before running it. For a many-to-many path, aggregate the fact to the relevant grain before joining, use a supported level-of-detail pattern, or refuse the operation. Returning a valid-looking number is worse than returning an error the agent can act on.

### Should a semantic layer use RAG to find metrics?

Not as its default interface. A compact metric catalogue can be explored with list and describe calls, which are deterministic and cheap. RAG or semantic search is useful above that layer when a catalogue is very large or spans many business domains. Keeping retrieval outside the layer also keeps the metric model small enough to review.

### When is MetricFlow still the right choice?

MetricFlow is a mature choice when definitions live in dbt and its semantic layer already serves the team well. The case for moving grows when many agents call the layer inside a long loop, when definitions must run across multiple SQL engines, or when detail, complex windows and ontology navigation are central. Test a candidate runtime on your actual models before treating the migration as mechanical.

## Related articles

- [What Makes a Semantic Layer Truly AI-Native?](/blog/ai-native-semantic-layer/) — the requirements a semantic layer has to meet
- [Why OSI Needs an Execution Engine](/blog/why-osi-needs-execution-engine/) — the difference between an interchange format and a runtime
- [The Semantic Layer in the Agent Loop](/blog/semantic-layer-in-the-agent-loop/) — why the layer is called repeatedly during analysis
- [Dosi vs MetricFlow](/blog/dosi-vs-metricflow/) — when an OSI-native runtime is worth considering
- [Ontology for AI Agents: Five Approaches](/blog/ontology-for-ai-agents-five-approaches/) — how business objects and relationships complement metrics
