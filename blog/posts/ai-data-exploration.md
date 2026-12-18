---
title: "AI Data Exploration: Why Did Customer Value Drop?"
description: "Follow a retail team as it uses AI to investigate a drop in margin per customer, compare two months, check refund timing and trace the change to orders."
author: "Evan Paul"
date: "2026-11-30"
lastmod: 2026-12-18
heroImage: "/images/ai-data-exploration/cover-editorial.jpg"
heroImageAlt: "Follow the Evidence: a highlighted chart point connects to a segment matrix and detail records"
head:
  - - meta
    - name: keywords
      content: "AI data exploration, ai for database exploration, natural language querying business data, exploratory analysis, shared metrics, Datus"
  - - link
    - rel: canonical
      href: https://datus.ai/blog/ai-data-exploration/
---

# AI Data Exploration: Why Did Customer Value Drop?

## TL;DR

**Customer value fell. Did shoppers buy less, or did more refunds land this month?** AI data exploration starts by turning a broad question into a series of checks. In this retail example, the team defines customer value as margin per purchasing customer, compares two complete months and inspects the orders behind the biggest change.

## Start with a question the team can check

Try this prompt with a dataset that has a reviewed margin definition and a way to identify eligible customers.

> Compare margin per purchasing customer for the last two complete months. Show total margin, eligible customer count and the ratio for each month. Keep the eligibility rules fixed. Break down the largest change by region and show which refund records I should check. Flag any missing data before drawing a conclusion.

If the average fell while total margin grew, look at the customer count first. A larger denominator can explain the arithmetic. To understand what changed for shoppers, the team still needs to inspect the order mix, costs and timing of refunds.

This walkthrough follows Northstar Living, a fictional retailer. Its conversation and diagrams illustrate an investigation. The video shows a separate Datus and DOSI demonstration.

<figure><video controls playsinline preload="none" poster="/product/ai-bi-hero/datus-dosi-flash-poster.jpg" style="width:100%;height:auto;aspect-ratio:16/9;border-radius:8px"><source src="/product/ai-bi-hero/datus-dosi-flash-web.mp4" type="video/mp4">Your browser cannot play this video.</video><figcaption>Datus and DOSI use shared metric definitions to move from a question to a report in this product demo.</figcaption></figure>

## Clarify what customer value means before querying it

The opening question contains several possible calculations. Customer value could mean lifetime revenue, margin over a period or average margin per customer. A campaign manager might want a fixed cohort, while Finance wants the full reporting population. Selecting one silently can produce a correct calculation for the wrong question.

An effective conversation makes those choices explicit. For this example, assume Northstar has reviewed period margin and a compatible customer-count definition. The analyst chooses average margin per eligible purchasing customer for two complete, comparable months. Refund treatment and the date convention belong to that definition; they are not new assumptions the agent should invent for the investigation.

> **Analyst:** Customer value fell. Can you explain the change?
>
> **Agent:** Do you mean lifetime value or margin per purchasing customer? Which complete months should I compare, and should I use the reviewed refund treatment?
>
> **Analyst:** Compare the last two complete months using the reviewed margin-per-customer definition and the same customer eligibility rules.

This clarification is part of the analysis, not conversational overhead. It determines the denominator, time range and relevant data. If Northstar has not defined that metric, the agent should identify the gap and propose modeling or a clearly labeled exploratory calculation. It should not present a newly invented formula as an established company KPI. Our [semantic model examples](/blog/semantic-model-examples/) show how calculations and source mappings can be inspected.

## Use the model as a calculation contract

Datus provides a metric-oriented analysis path alongside more general data work. The agent identifies a relevant definition and supplies the requested scope; DOSI resolves supported semantic requests and compiles the calculation for the database. This lets subsequent questions reuse the model instead of reconstructing its formula from prose. It does not remove the agent's responsibility to choose the appropriate definition.

For Northstar, the request should preserve the metric identity, customer population, period boundaries and refund policy. Ask for the underlying components as well as the average: margin and the eligible customer count. A ratio can fall because its numerator changes, its denominator changes, or both. Looking at the components makes that difference visible before a narrative takes shape.

The <a href="https://github.com/Datus-ai/Datus-agent/blob/main/datus/agent/node/ask_metrics_agentic_node.py">AskMetrics workflow</a> supports questions over available semantic metrics. The working requirement is that the model exposes the necessary calculations and grouping fields. A request for a new segment can require model work rather than another query against the current catalog. State that boundary so the analyst knows whether a result reused an accepted definition or introduced a new assumption.

<figure><a href="/product/screenshots/studio-semantic-explorer.webp" target="_blank" rel="noopener"><img src="/product/screenshots/studio-semantic-explorer.webp" alt="Studio semantic explorer connects the orders amount field to a revenue metric and lists order count, unique customers, average order value and total margin" loading="lazy" decoding="async"></a><figcaption>An existing Studio model view illustrates the link between source fields and metric definitions. This separate example is not the margin-per-customer model assumed in the Northstar walkthrough.</figcaption></figure>

## Check whether the comparison is valid

Before explaining a decline, check whether the two results represent comparable observations. The same metric name can still be queried with a partial month, a different eligibility filter or a delayed refund source. These issues can create an apparent business change. Comparing the numbers before checking their scope risks explaining an artifact of the query.

Northstar should inspect the available dates, population counts and completeness of the supporting sources. A complete calendar month does not guarantee complete data. Refunds may arrive later than purchases, and a newly connected store might appear in only one period. The relevant checks depend on the source contracts and the question, so the agent should make missing evidence explicit rather than substitute a generic confidence statement.

> **Analyst:** Before investigating causes, check that both periods use the same population and that the purchase and refund data are complete enough to compare.
>
> **Agent:** I will keep the definition and period scope fixed, inspect the supporting counts and available dates, and flag any completeness checks the current sources cannot establish.

This is a proposed dialogue, not a promise that every completeness test is automatic. If freshness metadata is unavailable, the result should say so and request a source check. If the team changes the population to make periods comparable, that is a new scoped comparison and should be labeled accordingly. The analyst needs to understand which question the revised result answers.

## Break the change into useful parts

Once the comparison is defensible, the agent can investigate the calculation and its groups. Begin with an explicit hypothesis: did margin change, did the customer count change, or did the mix of customers shift? Then examine a small set of relevant dimensions that exist in the model. Avoid searching many arbitrary cuts and presenting the most dramatic one without showing how it was selected.

For supported metrics, DOSI provides formula and dimension attribution. Formula attribution allocates the measured change across a metric's calculation; dimension attribution allocates it across groups. The <a href="https://dosi.datus.ai/attribution/">attribution guide</a> explains those operations and their limits. They are ways to account for a change, not evidence of the business mechanism that caused it.

In the Northstar scenario, a contribution concentrated in one region would justify inspecting that region. It would not prove that a regional manager, a campaign or delivery performance caused the decline. A formula contribution from refunds would justify checking the refund records and policy timing. The next question should follow that evidence, not a story selected before the data was examined.

<figure><picture><source media="(max-width: 600px)" srcset="/images/ai-data-exploration/investigation-mobile.svg"><img src="/images/ai-data-exploration/investigation.svg" alt="A scoped customer-value question leads to a comparable baseline, competing explanations and record inspection; evidence guides the next question" loading="lazy" decoding="async"></picture><figcaption>An illustrative investigation. Alternative explanations are candidates to check, not findings; the metric definition stays explicit across follow-ups.</figcaption></figure>

### How do I tell a business change from a data issue?

Before explaining a change in Northstar’s margin per customer, check three things against the original dashboard.

- **Freshness.** Did both months finish loading? Compare the last successful refresh and row counts with the source.
- **Coverage.** Is a segment missing? Check join keys and empty region labels before treating an absent row as zero.
- **Filters.** Did the dates, customer population or refund rules change? Rerun both periods with the same definition and filters.

Save the SQL, the data timestamp and one competing explanation. Ask the business owner what evidence would distinguish them. For example, a late refund feed and a genuine increase in returns call for different follow-up work.

The [DOSI order-value breakdown](https://dosi.datus.ai/attribution/) uses a separate Orders dataset. It illustrates how to inspect a missing group, independently of the Northstar calculation.

## Follow a business relationship to the records

A breakdown tells the analyst where to look, while detail records help check what actually happened. Northstar's business concepts connect customers to orders, order lines, refunds and membership records. Supported concept mappings can help an agent identify the relevant relationships without treating every similar-looking key as interchangeable. The [retail ontology example](/blog/data-ontology-example/) provides concrete concepts and mappings for that domain.

Datus's <a href="https://docs.datus.ai/dev/subagent/ontology_analyst/">OntologyAnalyst</a> supports a concept-oriented analysis workflow. DOSI can execute supported mapped requests, while the agent uses their results to decide what to inspect next. This does not mean that every descriptive relationship is executable or that every mapped path is appropriate for the business question. Check the available mapping, runtime support and any ambiguity in the relationship role.

For the refund hypothesis, inspect whether the relevant refund records belong to the orders and customers in the scoped comparison. Check the dates and units before aggregating their amounts. A refund posted this month for an older order can be treated differently under different policies. The investigation should preserve the selected policy rather than switch dates because another column is easier to query.

The same care applies to membership. A customer qualifying under a modeled rule is not necessarily an approved member. If the analyst asks whether members account for the change, use membership records or the explicitly chosen qualification definition and label the population. Mixing those interpretations can alter the analysis even when the joins execute correctly. The ontology makes the distinction inspectable; the requester still has to select the intended meaning.

<figure><a href="/images/semantic-layer-lod-ontology/studio-ontology-concepts-premier-rule.jpg" target="_blank" rel="noopener"><img src="/images/semantic-layer-lod-ontology/studio-ontology-concepts-premier-rule.jpg" alt="Northstar Studio demonstration with an ontology graph on the left and an agent explanation distinguishing customer qualification from activating membership benefits on the right" loading="lazy" decoding="async"></a><figcaption>An existing Northstar Studio demonstration connects the concept graph to an agent's explanation. Its membership-rule example and sample figures are separate from this proposed customer-value investigation.</figcaption></figure>

## Keep a clear boundary between clues and explanations

A useful investigation compares plausible alternatives. The analyst can ask whether the pattern remains when using the same stores, separating new and returning customers, or inspecting an unusual refund category. Those are candidate checks whose availability depends on the modeled fields and source data. They should not be described as completed tests unless the system actually ran them.

| Candidate explanation | Evidence to inspect | What the observation alone cannot establish |
| --- | --- | --- |
| Customers purchased less | Purchase components, customer counts and comparable populations | Why purchase behavior changed |
| Refunds affected margin | Linked refund records, timing and treatment | The cause of the refund or an appropriate remedy |
| The customer mix changed | Defined customer groups and their contributions | That a segment's identity caused the outcome |
| The comparison is incomplete | Source freshness, coverage and late-arriving records | A real decline in business performance |

An exploratory association can be a useful lead without authorizing action. A region with more refunds might need operational investigation, but a targeted intervention needs its own rationale and approval. Keep alternative explanations and untested assumptions in the final summary. [Validating business rules before reuse](/blog/validate-business-rules-ai-agents/) explains why an interesting pattern should not become an approved rule merely because an agent discovered it.

## Turn the investigation into an inspectable answer

The final answer should connect a finding to the requests and evidence that support it. Include the metric, period, population and relevant data limitations. Distinguish what was calculated, what remains a hypothesis and what further evidence would change the conclusion. This is more useful than a confident paragraph that hides the route from question to result.

An illustrative closing response might say: “The next step is to inspect the linked refund cases in the identified segment. We have not established whether the pattern reflects a product issue, timing or a source-data problem.” That statement deliberately does not invent a measured decline or a winning hypothesis. In an actual session, fill the summary with the tool results and record references that were obtained.

Datus can organize analysis into a report or dashboard through its supported visual-generation workflows. The format should suit the task: an HTML report can preserve a bounded investigation, while a dashboard supports recurring observation. A report containing a data snapshot is not automatically refreshed or safe to distribute to every reader. Preserve the intended audience and distinguish embedded data from live, authorized queries.

## What the data team still prepares

A useful agent investigation relies on prepared foundations: source access, known definitions, relevant mappings and reviewable examples. Start with the questions analysts already investigate repeatedly. Identify which parts can use the existing model and which require additional authoring. A narrower, inspectable workflow is a better starting point than promising an agent can explain every business change.

Permissions remain part of every read. The regional analyst and headquarters may be allowed to inspect different populations, so matching numbers across those users is not always the correct outcome. The agent should stay on the configured protected execution path, including follow-up details. The [row-level security guide](/blog/row-level-security-ai-analytics/) covers the difference between a shared definition and the user's permitted records.

Evaluate the complete investigation rather than the first answer alone. Check whether clarification selected the intended metric, comparisons kept the same scope and the final explanation stayed within the evidence. Retain failed cases as candidates for review and regression checks. Improving a model or instruction is a deliberate correction; it should not automatically promote every conversational observation into shared company knowledge.

## Conclusion

AI data exploration is useful when each result helps determine the next question without losing the meaning of the calculation. Datus Agent provides an analytical workflow, DOSI executes supported definitions, and the reviewer checks whether the evidence justifies the answer. The value is a more inspectable investigation, not a promise of automatic causal discovery.

Explore the [Datus AI/BI solution](/solutions/ai-bi/) or [Datus Studio](https://studio.datus.ai/) with one question your team can verify. Reuse a reviewed metric, inspect the follow-ups and preserve the unresolved questions alongside the result.

## Frequently asked questions

### What is AI data exploration?

It is an iterative use of AI to help investigate data: clarify a question, identify relevant definitions, run queries and choose follow-ups from the results. It goes beyond generating one chart or SQL statement. The quality depends on the data, business context, tools and checks surrounding the agent.

### How is exploration different from a dashboard?

A dashboard usually presents a planned set of recurring views. Exploration follows an evolving question whose next useful step depends on the previous result. Both can use the same semantic definitions. A dashboard can reveal the change that prompts an investigation, and a completed investigation can suggest a useful recurring view.

### Does a semantic layer guarantee the answer is correct?

No. It provides a reusable calculation for supported requests, while the agent can still choose the wrong metric, period or scope. Source data can also be incomplete or incorrect. Inspect both the definition and the evidence behind its use in the specific investigation.

### Does attribution explain what caused the change?

Attribution accounts for the measured change across formula components or groups under the supported method. It does not establish why those components changed or prove a causal mechanism. Use it to decide where to investigate next and obtain additional evidence before recommending an intervention.

### Can we explore a question that has no existing metric?

Yes, exploratory work can identify the need for a new calculation or model. Keep that result distinct from accepted definitions and label any assumptions. If the calculation should become reusable, review its business meaning and check its behavior before sharing it as a governed metric.

## Related articles

- [Semantic Model Examples](/blog/semantic-model-examples/)
- [Data Ontology Example: A Retail Model for AI Agents](/blog/data-ontology-example/)
- [How Should AI Agents Validate Business Rules Before Reusing Them?](/blog/validate-business-rules-ai-agents/)

For the full path from a business question to a checked report, read [Generative AI for Data Analytics: A Verified Workflow](/blog/generative-ai-data-analytics/).

For an executable counts-to-report example, see [SQL and Python for AI Data Analysis: A Practical Workflow](/blog/sql-python-ai-analysis-workflow/).
