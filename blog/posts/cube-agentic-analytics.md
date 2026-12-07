---
title: "Cube.dev Agentic Analytics: Semantic Layer and AI Agents"
description: "Understand Cube.dev agentic analytics: Cube Core, model authoring, MCP, caching and Ossie conversion. Compare the architecture with Datus and plan a pilot."
author: "Evan Paul"
date: 2026-06-09
lastmod: 2026-12-06
heroImage: "/images/cube-agentic-analytics/editorial-cover.svg"
heroImageAlt: "Shared business definitions connect different analytics experiences"
head:
  - - meta
    - name: keywords
      content: "Cube.dev agentic analytics, Cube semantic layer, Cube Core, Cube D3, Cube MCP server, Cube data models, Apache Ossie, Datus"
  - - meta
    - property: og:title
      content: "Cube.dev Agentic Analytics: Semantic Layer and AI Agents"
  - - meta
    - property: og:description
      content: "Understand Cube.dev agentic analytics: Cube Core, model authoring, MCP, caching and Ossie conversion. Compare the architecture with Datus and plan a pilot."
  - - meta
    - property: og:type
      content: article
  - - meta
    - property: og:url
      content: https://datus.ai/blog/cube-agentic-analytics/
  - - meta
    - property: og:image
      content: https://datus.ai/images/cube-agentic-analytics/editorial-cover.svg
  - - meta
    - name: twitter:card
      content: summary_large_image
  - - link
    - rel: canonical
      href: https://datus.ai/blog/cube-agentic-analytics/
---

## TL;DR

Cube.dev combines a semantic layer with agents for modeling, analysis and presentation. Cube Core supplies the open-source foundation; the commercial platform adds integrated experiences. Evaluate the model, permissions, query path and review workflow together. Datus offers another approach centered on reusable business context and Apache Ossie-native execution through DOSI.

**Cube.dev agentic analytics** connects AI-assisted work to a shared semantic model: people and agents can build definitions, investigate questions and present results. This article concerns Cube.dev, the analytics platform, rather than Cube the financial-planning product. For the broader category, start with [what agentic analytics means](/blog/what-is-agentic-analytics/).

The useful evaluation question is what happens after someone asks, “Why did sales fall?” A platform must select the intended measure, execute an appropriate query, preserve access restrictions and show enough evidence for a person to check the explanation. A polished conversation demonstrates the interface; the workflow behind the conversation determines whether the answer is usable.

## Cube Core, the commercial platform and the former D3 name

Cube Core and the commercial Cube platform are related products with different scopes. Cube's <a href="https://cube.dev/blog/cube-core-and-cube" rel="nofollow noopener">explanation of the two products</a> places modeling, access control, caching and APIs in the open-source foundation. The commercial platform brings those capabilities together with integrated analytics experiences. Compare the component you intend to operate, rather than assuming a Core installation includes every cloud feature.

**D3 is an earlier product name.** Cube introduced D3 in June 2025, then announced general availability as Cube Agentic Analytics and dropped the D3 name in October 2025. The <a href="https://cube.dev/blog/cube-agentic-analytics" rel="nofollow noopener">GA announcement</a> describes a Semantic Model Agent, Analytics Chat, workbooks, dashboards and embedded experiences. Older D3 material remains useful background, but the current product is broader than an analyst chatbot placed above a static model.

The licensing distinction also matters when evaluating deployment. The <a href="https://github.com/cube-js/cube/blob/master/README.md#license" rel="nofollow noopener">Cube Core repository</a> identifies Apache 2.0 for its backend and MIT for its client libraries. Those licenses do not make the commercial cloud product open source. Likewise, an open-source runtime does not by itself supply your hosting, operational ownership or commercial support arrangement. Establish those boundaries before comparing prices or estimating migration effort.

## How Cube's semantic layer and agents work together

The architecture separates the analytics experience from the definitions and execution underneath it. Cube's <a href="https://docs.cube.dev/docs/introduction" rel="nofollow noopener">architecture introduction</a> describes agents working through Semantic SQL against the governed model. The model resolves business members and the runtime applies its configured rules before the request reaches an execution path. That is the important relationship to inspect: which layer decides what the number means, and which layer is allowed to calculate it?

<picture>
  <source media="(max-width: 640px)" srcset="/images/cube-agentic-analytics/architecture-mobile.svg">
  <img src="/images/cube-agentic-analytics/architecture.svg" alt="Cube analytics architecture: humans and external agents use interfaces to reach the governed model and query runtime. Matching pre-aggregations and warehouse execution are separate paths. External MCP tools supply surrounding context, not metric definitions." loading="lazy" width="1120" height="760">
</picture>

Model authoring is part of this workflow. Cube's <a href="https://docs.cube.dev/docs/data-modeling/concepts/syntax" rel="nofollow noopener">model syntax documentation</a> specifies YAML and JavaScript; Python and Jinja support dynamic YAML generation. Review the model files and any generation logic that determines their contents. For an evaluator, the practical artifact is the proposed model change: the selected source, measure expression, dimensions and relationships that a reviewer can inspect.

Serving and acceleration are separate responsibilities. Cube's <a href="https://docs.cube.dev/docs/pre-aggregations/matching-pre-aggregations" rel="nofollow noopener">pre-aggregation matching documentation</a> explains that an eligible query can use a matching pre-aggregation; otherwise it falls back to the upstream source unless rollup-only mode applies. A diagram that sends every request through Cube Store obscures that distinction. So does a blanket latency claim that ignores model shape, cache state, warehouse work and concurrency.

The distinction becomes visible during exploration. An executive's weekly regional total may match an existing rollup, while a follow-up question adds a product attribute or a different date grain. Evaluate both requests. Record the path each one used, the data's freshness and the time needed to obtain a complete answer. A fast first chart tells you little about the cost of the investigation that follows it.

Modeling, access control and query acceleration also need different review owners. An analytics engineer may check joins, a security owner may check the requesting identity, and an operator may check refresh behavior. Combining those capabilities in a platform can simplify the workflow, but it does not eliminate the individual checks. Keep the accepted definition and the evidence from those checks together so later model changes can be assessed against the same expectations.

## Follow one question from intent to evidence

An agentic workflow should preserve the business question across follow-ups. Consider a fictional retail example with two completed weeks, a single currency and the same store population. Gross sales rise from $120,000 to $125,000. Refunds rise from $10,000 to $20,000. If the business reviews net sales after refunds, the relevant comparison is $110,000 against $105,000: a $5,000 decline, even though gross sales increased.

| Question to settle | What to inspect | Why it changes the answer |
|---|---|---|
| Which sales measure? | The definition of net sales and eligible transactions | Gross and net sales move in opposite directions in this example |
| Which refund period? | Refund date or original-order date | The two choices answer different business questions |
| Which population? | Store scope, customer scope and permitted rows | A regional result cannot silently become a company-wide claim |
| Which execution? | Selected members, filters, dates and generated query | A familiar metric name does not prove the intended request ran |
| Which explanation? | Contributions and supporting records | Locating a decline does not establish its business cause |

The first useful agent action is to clarify the definition when the request is ambiguous. “Sales” could mean booked orders, fulfilled orders or recognized revenue. A semantic model makes a chosen definition reusable, but the agent still has to select the appropriate definition for the question. A calculation can be correct under one measure and still answer the wrong business question. Ask the pilot user to inspect that selection before treating the result as a finding.

The second action is to preserve the comparison. Both weeks should use the same currency, store population, status rules and treatment of refunds. If the second week is incomplete, the agent should identify that limitation rather than interpret the gap as a completed-period decline. If the refund policy changed, establish which effective definition applies. These are acceptance conditions for the analysis, independent of the platform that produces it.

The next action is to investigate without losing those conditions. A store breakdown can show where the $5,000 change occurred. An order-level follow-up can supply records for review. Neither result, by itself, proves that a promotion, delivery problem or product issue caused the decline. A useful answer separates the calculated change, the evidence that supports an explanation and the questions that remain open.

Finally, inspect the deliverable that leaves the chat. A screenshot with a large number is difficult to reconcile later. A report should preserve the measure, scope, comparison period and relevant evidence, while respecting the audience's access. Keep this simple example as a regression case when changing a model or adding another agent interface. It tests whether the workflow keeps its meaning, rather than whether a model can repeat a successful prompt.

Also check what the agent leaves out. Suppose a response includes a preview of ten stores while the analysis covers a much larger population. The summary should establish whether the calculation used the complete result, a deliberate sample or the preview alone. A legitimate subtotal can become a misleading company-wide answer when that boundary disappears. Ask the evaluator to trace one displayed figure back to its complete query result and compare it with the trusted reference. This tests the handoff between execution, analysis and presentation rather than another variation of the opening prompt.

## External agents and external tools are different MCP connections

Cube's MCP server lets an external assistant reach Cube; MCP Connectors let Cube's agent reach external tools. These are opposite directions of access. The current <a href="https://docs.cube.dev/docs/integrations/mcp-server" rel="nofollow noopener">MCP server documentation</a> describes authenticated clients, role-dependent tools and administrator controls. Its tool surface includes query and discovery as well as model and analytics-content operations. Connecting an assistant is therefore a permission decision, not merely pasting an endpoint into a settings screen.

For an initial read-only pilot, inspect what the user can discover and query before enabling authoring. A client may be technically capable of invoking an editing tool while the particular user should only inspect results. Test the actual account and deployed configuration, including a request that should be refused. A successful login establishes connectivity; it does not establish an appropriate access boundary for every tool the server exposes.

Cube's <a href="https://cube.dev/blog/introducing-mcp-connectors" rel="nofollow noopener">MCP Connectors announcement</a> describes the other direction: administrator-enabled tools bring documents, tickets or other contextual material into the agent's workflow. This also applies to model-building work. The tools can support both the creation of definitions and the analysis that consumes them. Inspect which context reaches each activity and how a reviewer checks it.

A document retrieved through a connector supplies evidence that still needs interpretation. For example, a note about a return-policy change may explain why an analyst should compare two refund definitions. It should not silently override the reviewed metric in the middle of an answer. Establish who may promote a discovered rule into the shared model, what evidence accompanies that proposal and which existing reports need to be retested. The interface standard does not make those governance decisions for the team.

## Evaluate correctness, permissions and performance separately

A useful Cube pilot tests more than whether the agent returns a plausible answer. Keep a trusted reference result for the net-sales case, an expected refusal for a restricted user and a record of the requests used during exploration. Those artifacts let different reviewers discuss the same workflow without treating an attractive chart as evidence for every underlying capability. They also make it possible to repeat the comparison after a model change.

Start with a definition test that includes an easy-to-miss boundary. A refunded order may produce multiple line records, or a customer may have several memberships. Ask how those relationships affect aggregation. If an agent proposes a new measure, review its population and grain before reusing it. The fact that a query compiles is useful evidence about syntax and supported semantics; the business owner must still confirm that the chosen rule answers the intended question.

Next, repeat the question as users with different access. Look for the identity that reaches the runtime, which objects remain discoverable and what the denied request returns. Repeat the check for a shared artifact, because a previously generated result and a fresh query can have different distribution risks. A correct regional total does not justify attaching unrestricted underlying records. Define the expected audience before generating an export or sharing an analytical summary.

Include one report that needs to remain useful after its author leaves the project. A reviewer should be able to find the owner of the measure, identify the version behind the reported value and determine how the next refresh will run. Ask what happens if that owner's access changes or the source is temporarily unavailable. These questions turn a successful personal demonstration into an operating plan. They are particularly useful when choosing between a self-managed semantic runtime and a managed analytics platform, because the products may leave different responsibilities with your team.

Then test performance with the requests that investigation actually generates. Include a familiar aggregate and a less predictable follow-up. Ask how the team will notice a stale pre-aggregation, an expensive fallback query or a result that was truncated before the agent summarized it. Evaluate the total work required to reach a checked conclusion, including human review. Avoid treating a vendor benchmark, a warm-cache demonstration or one fast response as the expected result for your own workload.

## What Apache Ossie portability carries—and what it does not

**A portable model file and a portable analytics deployment are different deliverables.** Cube's <a href="https://docs.cube.dev/docs/integrations/apache-ossie" rel="nofollow noopener">Apache Ossie integration documentation</a>, checked in December 2026, describes bidirectional conversion in preview, activated through support. Export produces an Ossie model; import produces Cube model files. For a team evaluating another runtime, this provides a concrete conversion path to test before deciding how the definition will be maintained.

Conversion still requires review. The documentation explains that Cube-specific features, including pre-aggregations and access policies, can remain in Cube extensions that other tools ignore. It also documents conversion issues around constructs such as fan-out-sensitive measures and templated files. A file that converts successfully is therefore a starting artifact for validation. Do not assume the target runtime enforces a source policy because the policy's configuration text appears somewhere in the exported YAML.

Test portability with a measure that represents your real requirements. Include its joins, time interpretation and a restricted consumer. Compare the source result with the target result at the intended grain, then inspect any warnings and extensions. Repeat the restricted-user test separately. The acceptance criterion is a working definition under the required execution and access rules, rather than a clean-looking file or a vendor's participation in an interoperability initiative.

Choose one owner for each accepted definition if two runtimes remain in use. Record how changes move between them and what happens when a construct has no equivalent. A pair of independently edited models can diverge even when their metric names match. Treat [Apache Ossie and semantic models](/apache-ossie/) as the interchange foundation, with an explicit review process around the supported mappings. That keeps a useful migration experiment from becoming an unnoticed second source of business logic.

## Where Datus fits in this architecture

Datus focuses on making business knowledge reusable across data work and analytical experiences. [Datus Agent](https://github.com/Datus-ai/Datus-agent) can help author SQL and semantic models using existing context; people review the proposed definitions and results. DOSI provides Apache Ossie-native execution for supported models. The relevant difference is the authoring and runtime arrangement your team wants, rather than a claim that Cube's agents consume models while Datus's agents alone build them.

| Decision | Cube-centered workflow | Datus-centered workflow |
|---|---|---|
| Shared definition | Cube models, with documented Ossie conversion in preview | Apache Ossie models executed by DOSI, with supported Datus extensions |
| Modeling work | Cube's model authoring and agent assistance | Datus Agent works with existing SQL, documents and data context; people review drafts |
| Analysis experience | Integrated chat, workbooks, dashboards and embedding | Datus Studio analysis, scoped agents, HTML reports and dashboards |
| External agents | Cube's authenticated MCP tools | DOSI semantic tools through MCP or supported agent integrations |
| Performance design | Model-dependent caching and pre-aggregation paths | DOSI compiles and pushes supported metric queries to the configured data source |
| Operating choice | Open-source Core or the commercial platform, with different scopes | Apache 2.0 Datus Agent, commercial Studio and ELv2 DOSI |

An existing Cube deployment may already meet the requirement for governed metrics and embedded analytics. Adding a second runtime needs a specific reason: an Ossie model the team wants to execute directly, a different agent-oriented workflow or a requirement to reuse definitions outside the current serving arrangement. Datus is not a drop-in replacement for Cube Store or Cube's embedding components. A conversion experiment also does not establish an automatic, bidirectional synchronization service between the products.

For teams starting from scattered SQL and business documents, the [Datus semantic layer workflow](/solutions/semantic-layer/) shows how model authoring, review and reuse fit together. The [DOSI documentation](https://dosi.datus.ai/) describes the native runtime and its interfaces; its extensions need compatibility checks in other consumers. Datus Agent is open source under Apache 2.0; DOSI uses Elastic License 2.0 and Studio is commercial. Choose the operating model alongside the modeling approach, especially when hosting and access responsibilities affect procurement.

## Run a pilot around a checked business answer

Begin with an existing measure and the people who own its meaning. Choose a completed comparison period, one authorized audience and a trusted result. Have the user ask the initial question and a follow-up that changes the breakdown without changing the measure. Save what the agent selected and how the runtime calculated it. This produces a much more useful evaluation artifact than a collection of unrelated successful prompts.

Use a proposed definition change to test the maintenance path. For the retail example, ask what should happen when refunds switch from original-order date to refund date. The expected outcome is a reviewed change with an explicit scope, not a silent alteration of historical reports. Check which consumers adopt the change and which comparisons need to be rerun. Ask the team to explain how it would recover if the proposal were incorrect.

Have procurement and the technical owner review the same evidence. The pilot should identify which required capabilities belong to the selected product and plan, which are provided by existing infrastructure and which still need implementation. Capture the expected workload and support responsibilities without turning a small demonstration into a capacity promise. If a second runtime is being proposed, record the specific requirement that justifies operating it. That makes the buying decision more concrete than comparing the longest feature lists or counting how many assistants can connect to an endpoint.

Finish by identifying the work required after the demonstration: modeling, permissions, refresh, hosting and ongoing review. If the workflow is already well served by Cube, retain that investment while testing any additional requirement separately. If reusable business context and an Ossie-native runtime are the missing pieces, [discuss a Datus evaluation](/book-a-demo/) using the same measure and reference result. A bounded pilot makes the selection about your stack and responsibilities rather than a general contest between product labels.

## Conclusion

Cube.dev now spans model authoring, analytics and presentation, with an open-source semantic foundation and a broader commercial platform. Evaluate that current architecture. For Datus, the useful comparison is how reviewed business context and DOSI's Ossie-native execution support the workflow your team needs. Select the arrangement that preserves meaning, access and evidence through both the first answer and the next change.

## Frequently asked questions

### What is Cube.dev?

Cube.dev is an analytics platform built on a semantic layer, with experiences for modeling, exploration and presentation. Cube Core is its open-source foundation; the commercial platform adds integrated capabilities. It is distinct from Cube the financial-planning product. When evaluating it, identify whether you need to operate the semantic layer itself, use the commercial analytics experience or embed analytics in an application. Those choices involve different implementation and operating responsibilities.

### Is Cube D3 still the current product name?

No. Cube introduced D3 as an agentic analytics offering in June 2025, then dropped that name when announcing Cube Agentic Analytics in general availability in October 2025. Older D3 articles explain the product's origins, but current documentation should guide an implementation. Check the commercial product and the specific account features you intend to use rather than treating an early preview description as today's capability list.

### Can Cube agents build semantic models as well as query them?

Yes. Cube documents model-building assistance alongside analytics and presentation. Its MCP server also documents authoring operations governed by user roles and administrator settings. The meaningful evaluation question is how proposed changes are reviewed and published, and how the team verifies their effects on existing measures. An agent's ability to produce a model does not replace the need to establish business meaning, check data mappings and test representative results.

### Is Cube's agentic analytics platform open source?

Cube Core is open source, but the commercial platform has a broader scope. The upstream repository distinguishes Apache 2.0 backend licensing from MIT client-library licensing. Do not assume every commercial agent, collaboration or operational feature is included in a Core deployment. Compare the specific component, license and hosting arrangement against your requirements. Datus likewise has distinct licenses for Datus Agent, Studio and DOSI.

### Can I move a Cube model to Apache Ossie?

Cube documents import and export in preview, with account activation through support. Inspect the conversion issues and the constructs carried in vendor extensions before relying on the output in another runtime. Measures, joins, time rules and access controls need separate validation; preserving configuration in an extension does not make a different engine execute it. The right test is a representative result and permission check in the intended target environment.

### When should a Cube user consider Datus?

Consider Datus when there is a concrete requirement around business-context authoring, direct execution of an Apache Ossie model or the team's agent-oriented analysis workflow. Existing Cube metrics and embedded applications may already satisfy the current need. If both products are involved, establish the authoritative definition, supported mapping, permission boundary and update process. Compare them using the same business question and trusted results rather than assuming the two models stay synchronized automatically.

## Related articles

- [Cube.dev alternatives](/blog/cube-semantic-layer-alternatives/) — a separate guide to replacement and coexistence decisions.
- [dbt Semantic Layer and MetricFlow](/blog/dbt-semantic-layer-metricflow/) — the dbt-centered modeling and serving path.
- [What Is a Semantic Layer?](/blog/what-is-semantic-layer/) — the role of shared definitions in an analytics architecture.
