---
title: "Building a Semantic Model When the Business Logic Lives in Code"
description: "Where do you start a semantic model without a ready-made spec? Follow one team from Java code and existing queries to a short brief a modeling agent can use."
heroImage: "/images/semantic-model-from-application-code/cover.jpg"
heroImageAlt: "A strip of paper marked with lines of code folds into three purple arches."
author: "Joanna He"
date: 2026-12-29
lastmod: 2026-12-29
tags: insight
---

# Building a Semantic Model When the Business Logic Lives in Code

When I ask a team what they can give a modeling agent, I often suggest SQL or an ETL script. That question assumes the team keeps its business logic somewhere an analyst would think to look. In a recent working session, the answer came from the customer's own developers: to understand what some warehouse fields meant, they would have to read the Java code that set them.

The person leading the pilot had several projects on his desk. He wanted to spend less time going back to developers to ask what a field meant, especially if someone had already asked the same question last month. Giving him a generated model would only help if he could also see where its definitions came from.

## Start with one decision the team already understands

We picked an inventory question the team had already worked through with the business: could a product still be on sale after its last batch had expired? The team had used SQL to investigate that risk before. That made the question a good first test. We could start with a known rule and eventually compare the model with work the team already trusted.

The report we had in mind would tell a store manager which cases met the risk rule, why each one was flagged, and when an exemption applied. That gave us a way to judge whether the model would be useful. A count of flagged items alone would leave the manager with the same investigation to do.

It also narrowed the first request to engineering. Asking someone to document an inventory system is a substantial project. Asking which records tell you that a product was still on sale, where the batch expiry date comes from, and which conditions change the relevant status gives the developer somewhere specific to start.

<figure id="workflow" style="max-width:560px;margin:1.5rem auto"><img src="/images/semantic-model-from-application-code/workflow.svg" width="560" height="541" style="display:block;width:100%;margin:0" alt="The team scopes one expiry rule. A developer reviews Java and SQL outside Datus. The team submits the modeling context and uses Datus to draft datasets and metrics and refine their definitions. Reconciliation and report review are next."><figcaption>The team used the reviewed context to draft the first datasets and metrics. The dashed step shows the review still to come.</figcaption></figure>

## Let the people who know the code choose what to extract

In this team's workflow, the developer uses a coding agent **outside Datus** to read the relevant Java code and existing queries. The useful output is a short account of how the application maintains the fields that matter. A column type can tell an analyst that a status fits in an integer. The code that writes it can show which event changes it and under what conditions.

Here is the handoff I would ask for on a first pass. These are prompts a team can adapt to its own systems.

| Put this in the brief | A question the developer can answer |
| --- | --- |
| The decision and its scope | What should appear on the risk list, and what would the business exempt? |
| The relevant records | Which table and field provide each input? What does one row represent? |
| The field's behavior | Which code path writes it? When does it change? Is there a known exception or delay? |
| Evidence someone can revisit | Which code reference, test, or existing query supports that explanation? Where do two sources disagree? |
| A result to compare later | Which query has the team used for this risk, and for what period and population? |

A team with good ETL documentation might start there. This customer chose Java because that was where its developers had implemented the rules. I would let that decision follow the customer's system.

## What goes into Datus

The development team submits reviewed business rules, calculation rules, the table list, and reference SQL to the Datus project. Developers then use that context in Datus to draft datasets and metrics with the agent and refine their definitions. The historical risk queries have a second job: they give the team a reference when it comes time to [review the generated model](/blog/review-ai-generated-semantic-model/).

During the session we created the project, uploaded inventory knowledge, and saw the first datasets and metrics take shape. We also found a disagreement between the written notes and a field comment. We had more knowledge to add. The risk report and the comparison with business results were still ahead of us when we stopped.

One possible future integration we discussed was a Datus plugin for the team's coding agent. Developers could submit the reviewed context directly to the project from the tool where they prepared it. They would still be responsible for confirming the definitions.

The next time a team tells me it has no SQL ready to share, the question I want to ask is simpler: **If this rule changed tomorrow, who would change it, and where would they make the edit?** Their answer gives us a person and a place to start.
