---
title: "How Much Human Review Does an AI-Generated Semantic Model Need?"
description: "Use trusted reference SQL, conflicting definitions, and exceptions to focus human review of an AI-generated semantic model. Field notes from an inventory pilot."
heroImage: "/images/review-ai-generated-semantic-model/cover.jpg"
heroImageAlt: "An orange pencil points to the one hole that does not line up across two punched cards."
author: "Joanna He"
date: 2026-12-29
lastmod: 2026-12-29
tags: insight
---

# How Much Human Review Does an AI-Generated Semantic Model Need?

A question I hear from customers goes something like this: if an agent can get a SQL query wrong, what gives me confidence in a semantic model the agent writes? If a developer has to check every definition from scratch, it is hard to see where the team saves time.

My starting point is to ask what the team has **already verified**. In a recent inventory pilot, developers had SQL they had used to investigate expiry risk. It encoded business logic they understood and accepted. I would use those queries as the baseline for the same risk, scope, and period. Asking the developers to approve their own SQL all over again would spend their time on a decision they had already made.

## The question that actually needed a developer

As Datus drafted the model, it picked up a conflict. The developer's notes assigned one meaning to each of two status values. The database field comment assigned the meanings the other way round. Both accounts were specific enough to turn into a filter. Reading either source on its own, the agent could have produced perfectly valid SQL.

What helped in that session was that Datus called attention to the disagreement. The developer could answer a narrow question: which interpretation reflects how the application uses those values? The judgment depended on that person's experience with the system. Recording the correction in the project meant the next person could find the explanation alongside the model.

That episode showed me where a few minutes of human attention can be well spent. It left a separate question open: would the generated model identify the expected cases when run on the data?

## Compare the cases behind the count

The pilot had reached initial model generation when our session ended. We still had the reconciliation ahead of us. Here is how I would run it. Take one historical expiry-risk query and the model's corresponding calculation. Give both the same as-of time, data snapshot, and scope. Agree on what identifies a case, such as a store, material, and batch. Compare the case lists in both directions.

| Comparison | What I would ask the team to inspect |
| --- | --- |
| The same case appears in both lists | Keep it as a regression example. Include a case near the expiry boundary if one is available. |
| The reference SQL flags a case the model misses | Trace the first condition that excludes it. Check the status mapping, date boundary, and joins. |
| Only the model flags the case | Check for an exemption or a difference in scope. If the business wants a new rule, record who approved it. |
| A case appears more than once | Check the row grain before comparing totals. A second matching inventory record can make one case look like two. |

For illustration, each query could return ten cases while agreeing on only nine. Comparing the two counts would pass. Comparing the case identifiers would give the developer exactly two cases to investigate. The same test is worth keeping after the model changes.

## Decide what can be checked again without calling a meeting

I would give each kind of uncertainty a different owner. A repeatable database claim, such as whether a join key is unique, belongs in a [model validation check](/blog/semantic-model-validation/). Agreement with an established expiry rule belongs in the comparison with the trusted SQL. A disagreement about what a status means belongs with the developer who knows how it is maintained. A new exemption belongs with the business owner who can decide which cases the team should act on.

Passing a historical comparison gives me confidence about the cases and period it covers. An exemption that has never occurred in that window still needs an example or an explicit business decision. Keeping those open questions visible makes it easier for one project lead to move the work along without repeatedly asking for a full review.

The customer's longer-term ambition is for an agent to suggest risks worth investigating. We discussed two places the work might eventually live in Datus: an ontology could keep track of how stores, materials, and batches relate, and a Decision could carry a warning rule once the business had verified it. Those are possibilities for a later stage. First I want to know whether the team can reproduce one rule it already trusts, explain disagreements, and keep the answers for the next project. For teams just getting to that starting line, I wrote separately about [extracting modeling context from application code](/blog/semantic-model-from-application-code/).
